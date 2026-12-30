// Ultra-cheap depth-only opaque Z-prepass for heavy screen-covering occluders
// (arena floor, terrain, grandstands, walls, buildings). Populates the stage
// depth buffer with colorWrite=false and a +2 ULP polygonOffset so the main
// PBR color pass achieves near-100% hardware Early-Z rejection with zero
// Z-fighting and zero overdraw behind major occluders.
import * as T from 'three'

export type ZPrepassOptions={
 enabled?:boolean
 maxOccluders?:number
 minRadius?:number
 maxMeshTris?:number
 maxTotalTris?:number
}

type Occluder={
 mesh:T.Mesh
 ancestors:T.Object3D[]
 radius:number
 tris:number
 score:number
}

type SceneCache={
 childCount:number
 list:Occluder[]
}

const DEFAULT_MAX_OCCLUDERS=8
const DEFAULT_MIN_RADIUS=4.0
const DEFAULT_MAX_MESH_TRIS=10000
const DEFAULT_MAX_TOTAL_TRIS=24000

// Names/keys that never belong in a static depth-only Z-prepass (animated, alpha-cutout,
// water, sky, crowd, foliage, decals, moving hero parts, or high-poly open/decorative trim).
const SKIP_NAME=/\b(palm|palms|crag|crags|cypress|cane|flag|flags|cloth|thuja|boat|boats|vehicle|vehicles|car|cars|crane|cranes|passing|led|banner|banners|airy|wind|sway|wave|waves|water|pond|river|lake|sky|cloud|clouds|horizon|blade|blades|grass|tuft|tufts|leaf|leaves|foliage|crown|crowns|tree|trees|public|crowd|seated|standing|flower|flowers|petal|petals|plant|plants|planting|planter|planters|hedge|bush|horse|rider|hair|mane|tail|rein|reins|loose|thrown|mark|marks|print|prints|pool|pools|shade|shadow|dust|mist|rain|fog|halo|glare|frame|stair|stairs|iron|vault|rail|rails|fence|fences|chair|chairs|seat|seats|bench|benches|lamp|lamps|post|posts|pole|poles|sign|signs|clock|screen|trim|lattice|balustrade|truss|pergola)\b/i

// Detect custom vertex displacement in onBeforeCompile source (including escaped `\ntransformed`
// inside single-line JS strings) so vertex-displaced meshes never enter the static depth prepass.
const VERTEX_DISPLACE=/(?:^|[^\w$]|\\n)transformed\s*(?:\.[xyz]+)?\s*[+\-*\/]?=|(?:^|[^\w$]|\\n)gl_Position\s*(?:\.[xyzw]+)?\s*[+\-*\/]?=/

const caches=new WeakMap<T.Scene,SceneCache>()
const safeCompile=new WeakMap<T.Material,boolean>()
const frustum=new T.Frustum()
const projScreen=new T.Matrix4()
const sphere=new T.Sphere()
const scaleV=new T.Vector3()
const visible:T.Object3D[]=[]
const depths:number[]=[]
const emptyChildren:T.Object3D[]=[]
let depthMat:T.MeshBasicMaterial|undefined
let warmGeo:T.BufferGeometry|undefined
let zScene:T.Scene|undefined

function getDepthMaterial(){
 if(!depthMat){
  // +2 ULP polygonOffset pushes prepass depth ~1e-7 deeper than exact surface Z,
  // guaranteeing zero self-occlusion / Z-fighting across GPU/ANGLE drivers while
  // still rejecting 100% of occluded fragments behind walls, stands and terrain.
  depthMat=new T.MeshBasicMaterial({
   colorWrite:false,
   depthWrite:true,
   depthTest:true,
   fog:false,
   toneMapped:false,
   side:T.FrontSide,
   polygonOffset:true,
   polygonOffsetFactor:0,
   polygonOffsetUnits:2
  })
  depthMat.name='Z-prepass depth'
 }
 return depthMat
}

function getZScene(){
 if(!zScene){
  zScene=new T.Scene()
  zScene.name='Z-prepass stage'
  zScene.matrixAutoUpdate=false
  zScene.matrixWorldAutoUpdate=false
  zScene.background=null
  zScene.overrideMaterial=getDepthMaterial()
 }
 return zScene
}

function isStaticVertexMaterial(m:T.Material){
 const known=safeCompile.get(m)
 if(known!==undefined)return known
 let ok=true
 if(m.name&&SKIP_NAME.test(m.name))ok=false
 if(ok&&Object.hasOwn(m,'customProgramCacheKey')){
  const key=m.customProgramCacheKey()
  if(key&&SKIP_NAME.test(key))ok=false
 }
 if(ok&&Object.hasOwn(m,'onBeforeCompile')){
  try{
   const src=Function.prototype.toString.call(m.onBeforeCompile)
   if(VERTEX_DISPLACE.test(src))ok=false
  }catch{
   ok=false
  }
 }
 safeCompile.set(m,ok)
 return ok
}

// Only hilly cross-country terrain occludes distant objects behind ridges; flat arena floors
// ('Competition surface' / 'Surrounding ground') are already sorted last by order.ts.
function isHillyTerrain(o:T.Object3D){
 return o.name==='Countryside'&&!!o.userData.groundGrid
}

function isFlatFloor(o:T.Object3D){
 return o.name==='Competition surface'||o.name==='Surrounding ground'||(!!o.userData.groundGrid&&o.name!=='Countryside')
}

function triCount(g:T.BufferGeometry,o:T.Mesh){
 const idx=g.index
 const base=idx?Math.min(idx.count,g.drawRange.count)/3:g.attributes.position?Math.min(g.attributes.position.count,g.drawRange.count)/3:0
 return o instanceof T.InstancedMesh?base*o.count:base
}

function buildCache(world:T.Scene,maxOccluders:number,minRadius:number,maxMeshTris:number,maxTotalTris:number):SceneCache{
 const found:Occluder[]=[]
 world.traverse(o=>{
  if(!(o instanceof T.Mesh))return
  if(o instanceof T.SkinnedMesh||o instanceof T.BatchedMesh)return
  if((o as T.Mesh&{pieces?:unknown}).pieces)return
  if(o.renderOrder<0||o.renderOrder>=20)return
  if(isFlatFloor(o))return
  const g=o.geometry
  if(!g||!g.attributes.position||g.morphAttributes.position)return
  if((g as T.InstancedBufferGeometry).isInstancedBufferGeometry&&!(o instanceof T.InstancedMesh))return
  if(Array.isArray(o.material))return
  const m=o.material
  if(!(m instanceof T.MeshStandardMaterial||m instanceof T.MeshLambertMaterial||m instanceof T.MeshPhysicalMaterial||m instanceof T.MeshPhongMaterial))return
  if(m.transparent||m.alphaTest>0||m.depthWrite===false||m.depthTest===false||m.colorWrite===false||m.wireframe||m.polygonOffset||m.side!==T.FrontSide||m.visible===false)return
  const hill=isHillyTerrain(o)
  if(!hill){
   if(Object.hasOwn(o,'onBeforeRender')||Object.hasOwn(o,'onAfterRender'))return
   const name=o.name||o.parent?.name||''
   if(SKIP_NAME.test(name))return
   if(o.userData.noZPrepass||o.userData.ownShade||o.userData.dynamicShadow)return
   if(!isStaticVertexMaterial(m))return
  }
  const tris=triCount(g,o)
  const cap=hill?Math.max(maxMeshTris,16000):maxMeshTris
  if(tris<12||tris>cap)return
  if(!g.boundingSphere)g.computeBoundingSphere()
  const bs=g.boundingSphere
  if(!bs||bs.radius<=0)return
  scaleV.setFromMatrixScale(o.matrixWorld)
  const radius=bs.radius*Math.max(Math.abs(scaleV.x),Math.abs(scaleV.y),Math.abs(scaleV.z))
  if(!hill&&radius<minRadius)return
  const ancestors:T.Object3D[]=[]
  for(let p=o.parent;p&&p!==world;p=p.parent)ancestors.push(p)
  // Rank by occlusion area per triangle so low-poly solid walls/buildings beat high-poly trim.
  const score=(hill?1e5:0)+(radius*radius)/Math.sqrt(Math.max(tris,64))
  found.push({mesh:o,ancestors,radius,tris,score})
 })
 found.sort((a,b)=>b.score-a.score)
 const chosen:Occluder[]=[]
 let totalTris=0
 for(let i=0;i<found.length&&chosen.length<maxOccluders;i++){
  const item=found[i]
  if(totalTris+item.tris>maxTotalTris)continue
  chosen.push(item)
  totalTris+=item.tris
 }
 const entry:SceneCache={childCount:world.children.length,list:chosen}
 caches.set(world,entry)
 return entry
}

function getCache(world:T.Scene,maxOccluders:number,minRadius:number,maxMeshTris:number,maxTotalTris:number){
 const cur=caches.get(world)
 if(cur&&cur.childCount===world.children.length)return cur
 return buildCache(world,maxOccluders,minRadius,maxMeshTris,maxTotalTris)
}

// Compile both static and instanced Z-prepass shaders behind the loading screen
// so frame 1+ never incurs a late shader compile (tools/cost-late.mjs).
export function warmZPrepass(r:T.WebGLRenderer){
 if(typeof r.compile!=='function'||typeof r.setRenderTarget!=='function')return
 const mat=getDepthMaterial()
 if(!warmGeo){
  warmGeo=new T.BufferGeometry()
  warmGeo.setAttribute('position',new T.Float32BufferAttribute([0,0,0,1,0,0,0,1,0],3))
 }
 const sc=new T.Scene(),cam=new T.PerspectiveCamera(45,1,.1,10)
 const plain=new T.Mesh(warmGeo,mat),inst=new T.InstancedMesh(warmGeo,mat,1)
 sc.add(plain,inst)
 const was=r.getRenderTarget()
 const rt=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,depthBuffer:true})
 try{
  r.setRenderTarget(rt)
  r.compile(sc,cam)
 }finally{
  r.setRenderTarget(was)
  rt.dispose()
  inst.dispose()
 }
}

export function invalidateZPrepass(world:T.Scene){
 caches.delete(world)
}

export function disposeZPrepass(){
 depthMat?.dispose();depthMat=undefined
 warmGeo?.dispose();warmGeo=undefined
 if(zScene){zScene.children=emptyChildren;zScene.overrideMaterial=null;zScene=undefined}
}

// Runs the depth-only opaque occluder prepass into `target`'s depth buffer.
// Uses a dedicated 0-light scratch Scene so `world`'s WebGLRenderState and
// `lights.state.version` are NEVER touched (zero per-frame getProgram churn).
// Returns true if depth was cleared and populated (caller should then render
// the color pass with `r.autoClearDepth = false`).
export function runZPrepass(
 r:T.WebGLRenderer,
 world:T.Scene,
 eye:T.PerspectiveCamera,
 target:T.WebGLRenderTarget|null,
 opts?:ZPrepassOptions
):boolean{
 if(opts?.enabled===false)return false
 if(target&&!target.depthBuffer)return false
 if(typeof r.clearDepth!=='function')return false
 const maxOccluders=opts?.maxOccluders??DEFAULT_MAX_OCCLUDERS
 const minRadius=opts?.minRadius??DEFAULT_MIN_RADIUS
 const maxMeshTris=opts?.maxMeshTris??DEFAULT_MAX_MESH_TRIS
 const maxTotalTris=opts?.maxTotalTris??DEFAULT_MAX_TOTAL_TRIS
 const cache=getCache(world,maxOccluders,minRadius,maxMeshTris,maxTotalTris)
 const list=cache.list
 if(!list.length)return false

 projScreen.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse)
 frustum.setFromProjectionMatrix(projScreen,eye.coordinateSystem)
 const cx=eye.position.x,cy=eye.position.y,cz=eye.position.z

 visible.length=0
 depths.length=0
 for(let i=0;i<list.length;i++){
  const item=list[i],m=item.mesh
  if(!m.visible)continue
  if(m instanceof T.InstancedMesh&&m.count<=0)continue
  let shown=true
  const anc=item.ancestors
  for(let k=0;k<anc.length;k++)if(!anc[k].visible){shown=false;break}
  if(!shown)continue
  if(m.frustumCulled&&!frustum.intersectsObject(m))continue
  const bs=m.geometry.boundingSphere!
  sphere.copy(bs).applyMatrix4(m.matrixWorld)
  const dx=sphere.center.x-cx,dy=sphere.center.y-cy,dz=sphere.center.z-cz
  const dist=Math.sqrt(dx*dx+dy*dy+dz*dz)-sphere.radius
  visible.push(m)
  depths.push(dist)
 }
 if(!visible.length)return false

 // Insertion sort front-to-back (<= 8 items, zero allocation) so the prepass itself gets Early-Z.
 for(let i=1;i<visible.length;i++){
  const d=depths[i],obj=visible[i]
  let j=i-1
  while(j>=0&&depths[j]>d){depths[j+1]=depths[j];visible[j+1]=visible[j];j--}
  depths[j+1]=d;visible[j+1]=obj
 }

 const stage=getZScene()
 const prevShadowAuto=r.shadowMap.autoUpdate,prevShadowNeeds=r.shadowMap.needsUpdate
 const prevAutoClear=r.autoClear
 const prevInfoReset=r.info.autoReset

 r.setRenderTarget(target)
 r.state.buffers.depth.setMask(true)
 r.clearDepth()

 stage.children=visible
 stage.overrideMaterial=getDepthMaterial()
 r.shadowMap.autoUpdate=false
 r.shadowMap.needsUpdate=false
 r.autoClear=false
 r.info.autoReset=false
 // With several samples three.js would now copy the empty colours and drop them. Only the depth is wanted, and only in the next draw.
 const samples=target?.samples??0
 if(target)target.samples=0
 try{
  r.render(stage,eye)
 }finally{
  if(target)target.samples=samples
  stage.children=emptyChildren
  r.shadowMap.autoUpdate=prevShadowAuto
  r.shadowMap.needsUpdate=prevShadowNeeds
  r.autoClear=prevAutoClear
  r.info.autoReset=prevInfoReset
  visible.length=0
 }
 return true
}

// Drop-in replacement for `r.setRenderTarget(target); r.render(world, eye)`:
// executes the opaque Z-prepass once, then renders the full color pass with
// `autoClearDepth = false` (keeping color/background clear intact).
export function renderWithZPrepass(
 r:T.WebGLRenderer,
 world:T.Scene,
 eye:T.PerspectiveCamera,
 target:T.WebGLRenderTarget|null,
 opts?:ZPrepassOptions
){
 if(opts?.enabled===false){
  r.setRenderTarget(target)
  r.render(world,eye)
  return
 }
 const prevMatrixAuto=world.matrixWorldAutoUpdate
 if(prevMatrixAuto){world.updateMatrixWorld();world.matrixWorldAutoUpdate=false}
 try{
  const did=runZPrepass(r,world,eye,target,opts)
  const prevClearDepth=r.autoClearDepth
  if(did)r.autoClearDepth=false
  try{
   r.setRenderTarget(target)
   r.render(world,eye)
  }finally{
   if(did)r.autoClearDepth=prevClearDepth
  }
 }finally{
  world.matrixWorldAutoUpdate=prevMatrixAuto
 }
}
