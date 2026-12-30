// NOTHING NEW DURING A RIDE. A shader that is compiled or a picture that goes to
// the card in the middle of a ride stops it for a moment. So everything that
// belongs to the venue is made ready behind the loading screen, also what the
// first picture did not show: water and sand that a hoof will throw up, leaves
// round a fence, a tent behind the camera. tools/cost-hitches.mjs lists what
// still comes late.
import * as T from 'three'
import {sendShapes} from './send'
import type {Parts} from './parts'
import {settled as inBlocks} from './squeeze'
import {ensureUberUbos} from './shader-uber'
const small=()=>new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,colorSpace:T.LinearSRGBColorSpace})
const hasParallelCompile=(r:T.WebGLRenderer)=>!!r.extensions?.has?.('KHR_parallel_shader_compile')
type ProgramExt={isReady():boolean,getUniforms():unknown}
// Drawing asks for one shader, waits until the driver has it, and then asks for
// the next. A driver works on several at once if it knows them. So all shaders of
// the place are named to it before the first picture needs any of them.
// The pair waits until the light of the place has been measured (light/bounce.ts),
// because that writes new lines into its materials.
export function naming(r:T.WebGLRenderer,sc:T.Scene,camera:T.Camera,of:T.Object3D){ensureUberUbos(r);const was=r.getRenderTarget(),room=small();r.setRenderTarget(room);r.compile(of,camera,sc);r.setRenderTarget(was);room.dispose()}
export function early(r:T.WebGLRenderer,sc:T.Scene,camera:T.Camera,pair:T.Object3D){
 const name=(of:T.Object3D)=>naming(r,sc,camera,of)
 // Whoever else rides here is lit like the pair, and would be named twice.
 const all=sc.children,before=sc.onBeforeRender,late=all.filter(o=>o===pair||o.name.startsWith('Placed ')||o.userData.beside);let depth=0
 try{sc.children=all.filter(o=>!late.includes(o));name(sc)}finally{sc.children=all}
 sc.onBeforeRender=(...about)=>{
  depth++;try{before.apply(sc,about)}finally{depth--}
  if(!depth&&about[2]===camera){sc.onBeforeRender=before;late.forEach(name)}
 }
}
// The pictures that a pair wears.
export function picturesOf(root:T.Object3D){
 const coats=new Set<T.Texture>()
 root.traverse(o=>{for(const m of [(o as T.Mesh).material].flat())if(m)for(const t of Object.values(m))if((t as T.Texture|null)?.isTexture&&t.version>0&&t.image&&!t.isRenderTargetTexture)coats.add(t)})
 return coats
}
// Non-blocking drain of pending shader links when KHR_parallel_shader_compile is active:
// only calls getUniforms() on programs that already report isReady() === true so driver
// threads finish linking in parallel instead of stalling the main thread synchronously.
function* drainPrograms(r:T.WebGLRenderer,most:number):Parts<void>{
 const list=(r.info.programs??[]) as unknown as ProgramExt[]
 if(!list.length)return
 const parallel=hasParallelCompile(r),pending=new Set(list)
 let since=performance.now()
 if(parallel){
  // Poll ready programs first without blocking; give driver threads slices to finish in parallel.
  for(let round=0;pending.size&&round<8;round++){
   let progressed=false
   for(const p of pending){
    if(p.isReady()){
     p.getUniforms();pending.delete(p);progressed=true
     if(performance.now()-since>most){yield;since=performance.now()}
    }
   }
   if(pending.size&&!progressed){yield;since=performance.now()}
  }
 }
 for(const p of pending){
  p.getUniforms()
  if(performance.now()-since>most){yield;since=performance.now()}
 }
}
// The first picture asks every shader for its values and takes every shape and picture to the
// card, all in one go. Before it, whoever has time shows the place to four pixels, one thing
// after the other, and gives way every `most` milliseconds. Of the pair, which waits for its light,
// only the pictures go.
export function* unpack(r:T.WebGLRenderer,sc:T.Scene,camera:T.Camera,pair:T.Object3D,most=45):Parts<void>{
 const lights=sc.children.filter(o=>(o as T.Light).isLight||o.userData.light),things=sc.children.filter(o=>o!==pair&&!lights.includes(o)&&o.visible)
 yield* inBlocks()
 let since=performance.now()
 // Upload pair textures first while background driver threads compile shaders in parallel.
 const coats=picturesOf(pair)
 for(const t of coats){r.initTexture(t);if(performance.now()-since>most){yield;since=performance.now()}}
 yield* drainPrograms(r,most)
 since=performance.now()
 for(const o of things){
  // Whoever does something of his own when he is drawn, such as sand that lays out its grains
  // round the lens, waits for the first picture, or his work is done for the wrong one.
  let own=o.parent!==sc;o.traverse(q=>{own||=Object.hasOwn(q,'onBeforeRender')||Object.hasOwn(q,'onAfterRender')})
  if(own)continue
  const all=sc.children,before=sc.onBeforeRender,was=r.getRenderTarget(),room=small(),held:T.Object3D[]=[],{autoUpdate,needsUpdate}=r.shadowMap
  o.traverse(q=>{if(q.frustumCulled){held.push(q);q.frustumCulled=false}})
  try{
   sc.children=[...lights,o];sc.onBeforeRender=()=>{};r.shadowMap.autoUpdate=r.shadowMap.needsUpdate=false
   r.setRenderTarget(room);r.render(sc,camera)
  }finally{
   sc.children=all;sc.onBeforeRender=before;r.shadowMap.autoUpdate=autoUpdate;r.shadowMap.needsUpdate=needsUpdate
   for(const q of held)q.frustumCulled=true
   r.setRenderTarget(was);room.dispose()
  }
  if(performance.now()-since>most){yield;since=performance.now()}
 }
}
// Which shader the shadow of a thing takes, as far as three tells them apart.
export function shadowKind(o:T.Object3D){
 const mats=[(o as T.Mesh).material].flat() as (T.MeshStandardMaterial|undefined)[]
 const m=mats[0]
 const dyed=o instanceof T.InstancedMesh&&!!o.instanceColor
 if(o.customDepthMaterial)return ['own '+o.customDepthMaterial.customProgramCacheKey(),o instanceof T.InstancedMesh,dyed,o instanceof T.SkinnedMesh].join()
 if(!(o instanceof T.Mesh)||!o.castShadow)return undefined
 return ['plain',o instanceof T.InstancedMesh,dyed,o instanceof T.SkinnedMesh,o instanceof T.BatchedMesh,!!m?.map,!!m?.alphaMap,(m?.alphaTest??0)>0,m?.shadowSide??m?.side??0,!!o.geometry.morphAttributes.position].join()
}
// three has one shader material for all plain shadows and only asks for another shader of it when
// a single thing follows many of a kind or the other way round. Whether that one knows of
// pictures hangs on who comes first. So here each kind follows the other, with what is there.
function turns(sc:T.Scene){
 const found=new Map<string,T.Mesh>(),row=new T.Group()
 sc.traverse(o=>{
  if(!(o instanceof T.Mesh)||o instanceof T.SkinnedMesh||o instanceof T.BatchedMesh||!o.castShadow||o.customDepthMaterial||Array.isArray(o.material)||(o.material as T.Material).alphaTest>0||(o.geometry as T.InstancedBufferGeometry).isInstancedBufferGeometry)return
  const m=o.material as T.MeshStandardMaterial,kind=[o instanceof T.InstancedMesh?o.instanceColor?'dyed':'many':'one',m.map?'map':'',m.shadowSide??m.side].join();if(!found.has(kind))found.set(kind,o)
 })
 // Some of a sort only come during the ride, such as what a hoof throws up. Any other thing stands in for them.
 const any=[...found].find(([k])=>k.endsWith(',,0'))?.[1];if(any)for(const k of ['one,,0','many,,0','dyed,,0'])if(!found.has(k))found.set(k,any)
 // It asks when one follows many, or those with a colour each those without, and then for what the new one has:
 // a picture or none, one side or two. So each comes once after one of another sort.
 const sort=(kind:string)=>kind.split(',')[0]
 for(const kind of [...found.keys()].flatMap(k=>[[...found.keys()].find(j=>sort(j)!==sort(k)),k])){
  if(!kind)continue
  const [many]=kind.split(','),{geometry,material}=found.get(kind)!,q=many==='one'?new T.Mesh(geometry,material):new T.InstancedMesh(geometry,material,1)
  if(q instanceof T.InstancedMesh){q.setMatrixAt(0,new T.Matrix4());if(many==='dyed')q.setColorAt(0,new T.Color(1,1,1))}
  q.castShadow=true;q.receiveShadow=found.get(kind)!.receiveShadow;q.frustumCulled=false;row.add(q)
 }
 return row
}
// The shadow on a face (faces/face-shadow.ts) is drawn when a lens is near enough to see it, and
// the first one is that of the finish. Whoever draws something of his own before a face is asked
// once for a lens at a metre.
function close(r:T.WebGLRenderer,sc:T.Scene){
 const lens=new T.PerspectiveCamera(20),at=new T.Vector3();let whose:T.Skeleton|undefined
 sc.traverseVisible(o=>{
  if(!(o instanceof T.SkinnedMesh)||!Object.hasOwn(o,'onBeforeRender')||whose&&whose!==o.skeleton)return
  const head=o.skeleton.getBoneByName('Head');if(!head)return
  whose=o.skeleton;lens.position.setFromMatrixPosition(head.matrixWorld).z+=1;lens.lookAt(at.setFromMatrixPosition(head.matrixWorld));lens.updateMatrixWorld()
  o.onBeforeRender(r,sc,lens,o.geometry,o.material as T.Material,undefined as unknown as T.Group)
 })
}
// Check whether an InstancedBufferGeometry has valid backing storage for >= 1 instance.
function canBumpInstanced(g:T.InstancedBufferGeometry){
 for(const a of Object.values(g.attributes))if(a instanceof T.InstancedBufferAttribute&&a.count<1)return false
 return !!g.attributes.position&&g.attributes.position.count>0
}
// Check if an ancestor is a Light (never unhide hidden lights, which would alter light counts!).
function underHiddenLight(o:T.Object3D){
 for(let q:T.Object3D|null=o;q;q=q.parent)if((q as T.Light).isLight&&!q.visible)return true
 return false
}
// What it answers with is asked before each picture of the ride: a picture from a file that
// came later goes to the card alone, one in a frame, and not all of them when the lens finds them.
// In parts: the shaders, the pictures, and the shapes.
// They are not there until something is touched.
const later=/^(Brushed off|Dust of a knock|Tomek|Hanneke|Compacted sand|Thrown footing|Clods|Shade of clods|Take-off spot|Single hairs|What they wave|Near public in motion|The public, near|Scanned people)$/
export function* warm(r:T.WebGLRenderer,sc:T.Scene,camera:T.Camera):Parts<()=>void>{
 ensureUberUbos(r)
 // Clods, sand, fragments and blades get their colours with the first hoof, and with them another
 // shader. White from the start is the same picture.
 sc.traverse(o=>{if(o instanceof T.InstancedMesh&&!o.instanceColor&&o.instanceMatrix.count>0&&(!o.count&&(!o.name||o.name.startsWith('Loose')||o.name==='Compacted sand'||o.name==='Thrown footing')||later.test(o.name)))o.setColorAt(0,new T.Color(1,1,1))})
 const into=(f:()=>void)=>{const was=r.getRenderTarget(),room=small();r.setRenderTarget(room);try{f()}finally{r.setRenderTarget(was);room.dispose()}}
 // Compile all primary materials + any swapped userData.faint materials in one parallel batch first.
 const faintSwaps:[T.Mesh,T.Material|T.Material[]][]=[],faintSeen=new Set<T.Material>()
 sc.traverse(o=>{
  if(o instanceof T.Mesh&&o.userData.faint instanceof T.Material&&!faintSeen.has(o.userData.faint)){
   faintSeen.add(o.userData.faint);faintSwaps.push([o,o.material])
  }
 })
 into(()=>{
  r.compile(sc,camera)
  if(faintSwaps.length){
   for(const [m] of faintSwaps)m.material=m.userData.faint
   try{r.compile(sc,camera)}finally{for(const [m,was] of faintSwaps)m.material=was}
  }
 })
 // The sky to come, if the weather turns. three makes a set of blurred copies of
 // a sky when it first lights something.
 const next=sc.userData.nextEnvironment as T.Texture|undefined,now=sc.environment
 if(next&&next!==now){
  yield;into(()=>{sc.environment=next;try{r.compile(sc,camera)}finally{sc.environment=now}})
  yield;into(()=>r.compile(sc,camera))
 }
 yield
 const seen=new Set<T.Texture>(),late=new Set<T.Texture>(),known=(t:T.Texture)=>onCard(r,t),show=(v:unknown)=>{
  if(Array.isArray(v)){if((v[0] as T.Texture|undefined)?.isTexture)v.forEach(show);return}
  const t=v as T.Texture|undefined
  if(!t?.isTexture||t.isRenderTargetTexture||seen.has(t))return
  seen.add(t)
  if(known(t))return
  if(t.version>0&&t.image)r.initTexture(t);else late.add(t)
 }
 sc.traverse(o=>{
  const {material,customDepthMaterial}=o as T.Mesh
  const extras=[material,customDepthMaterial,o.userData.faint instanceof T.Material?o.userData.faint:undefined]
  for(const m of extras.flat() as (T.Material|undefined)[])if(m){
   const own=(r.properties.get(m) as {uniforms?:Record<string,T.IUniform>}).uniforms??(m as T.ShaderMaterial).uniforms
   if(own)for(const u of Object.values(own))show(u?.value)
   show((m as T.MeshStandardMaterial).map)
  }
 })
 // Drain parallel shader compiles before the 4x4 render pass so driver threads overlap with texture init.
 yield* drainPrograms(r,20)
 // One picture of everything, four pixels wide, also of what stands behind the camera, hidden
 // dynamic meshes (first-person saddle sleeves, crowd near-LOD, clods, hooves), inactive LOD levels,
 // and zero-count instanced meshes so zero shaders compile late during the ride.
 yield
 const held:T.Object3D[]=[],hidden:T.Object3D[]=[],{autoUpdate}=r.shadowMap
 const flat:T.Object3D[]=[],kinds=new Set<string>(),lods:[T.LOD,boolean][]=[],zeroInst:[T.InstancedMesh,number][]=[],zeroGeo:[T.InstancedBufferGeometry,number][]=[],savedHooks:[T.Object3D,T.Object3D['onBeforeRender']][]=[],savedRanges:[T.BufferGeometry,number,number][]=[],noop=()=>{}
 const show_=(o:T.Object3D)=>{
  if(underHiddenLight(o))return
  for(let q:T.Object3D|null=o;q;q=q.parent){
   if((q as T.Light).isLight)break
   if(!q.visible){hidden.push(q);q.visible=true}
  }
 }
 sc.traverse(o=>{
  if(o.frustumCulled){held.push(o);o.frustumCulled=false}
  if(o instanceof T.LOD){
   if(o.autoUpdate){lods.push([o,true]);o.autoUpdate=false}
   for(const lv of o.levels)show_(lv.object)
  }
  const renderable=o instanceof T.Mesh||o instanceof T.Points||o instanceof T.Line||o instanceof T.Sprite
  if(!renderable)return
  const geo=(o as T.Mesh).geometry as T.BufferGeometry|undefined
  const hasVerts=o instanceof T.Sprite||!!(geo?.attributes.position&&geo.attributes.position.count>0)
  let bumped=false
  if(!o.visible&&hasVerts&&(later.test(o.name)||o.userData.saddle||renderable)){
   show_(o);bumped=true
  }
  if(o instanceof T.InstancedMesh&&o.count===0&&o.instanceMatrix.count>0&&hasVerts){
   zeroInst.push([o,0]);o.count=1;bumped=true
  }else if(o instanceof T.Mesh&&(o.geometry as T.InstancedBufferGeometry).isInstancedBufferGeometry&&(o.geometry as T.InstancedBufferGeometry).instanceCount===0&&canBumpInstanced(o.geometry as T.InstancedBufferGeometry)){
   const ig=o.geometry as T.InstancedBufferGeometry
   zeroGeo.push([ig,0]);ig.instanceCount=1;bumped=true
  }
  if(o instanceof T.Mesh&&geo&&geo.drawRange.count===0&&hasVerts){
   savedRanges.push([geo,geo.drawRange.start,geo.drawRange.count]);geo.setDrawRange(0,Math.min(3,geo.index?geo.index.count:geo.attributes.position.count));bumped=true
  }
  // Suspend per-object culling onBeforeRender hooks (e.g. in-sight.ts, forest.ts, crowd-figures.ts)
  // that would otherwise zero count/instanceCount right before draw during the 4x4 warm pass.
  if(bumped&&!(o instanceof T.SkinnedMesh)&&Object.hasOwn(o,'onBeforeRender')){
   savedHooks.push([o,o.onBeforeRender]);o.onBeforeRender=noop
  }
  const kind=shadowKind(o);if(kind&&!kinds.has(kind)){kinds.add(kind);show_(o);if(!o.castShadow){flat.push(o);o.castShadow=true}}
 })
 const row=turns(sc);sc.add(row)
 r.shadowMap.autoUpdate=false;r.shadowMap.needsUpdate=true
 try{into(()=>r.render(sc,camera))}finally{
  sc.remove(row)
  for(const o of row.children)if(o instanceof T.InstancedMesh)o.dispose()
  for(const [o,fn] of savedHooks)o.onBeforeRender=fn
  for(const [g,st,cn] of savedRanges)g.setDrawRange(st,cn)
  for(const [ig,cn] of zeroGeo)ig.instanceCount=cn
  for(const [im,cn] of zeroInst)im.count=cn
  for(const [lod,au] of lods)lod.autoUpdate=au
  for(const o of held)o.frustumCulled=true
  for(const o of hidden)o.visible=false
  for(const o of flat)o.castShadow=false
  r.shadowMap.autoUpdate=autoUpdate;r.shadowMap.needsUpdate=true
 }
 close(r,sc)
 yield* sendShapes(r,sc)
 return rest(r,late)
}
// One picture that was still on its way when the place was built, each time. In a function of its own: one written inside
// warm() would keep every list that warm() made as long as the place stands, with all shapes that have left it since.
const onCard=(r:T.WebGLRenderer,t:T.Texture)=>!!(r.properties.get(t) as {__webglInit?:boolean}).__webglInit
function rest(r:T.WebGLRenderer,late:Set<T.Texture>){
 return ()=>{for(const t of late){if(onCard(r,t)){late.delete(t);continue}if(t.version>0&&t.image){late.delete(t);r.initTexture(t);return}}}
}
// A driver may still be at work on a shader long after it was asked for, and the
// first picture that needs it waits. Ask each for its list of values here: that
// answer comes only when it is done.
// Whether they are, asked without waiting for them.
export const linked=(r:T.WebGLRenderer)=>(r.info.programs??[]).every(p=>(p as unknown as {isReady():boolean}).isReady())
// How many of them are, from 0 to 1.
export const share=(r:T.WebGLRenderer)=>{const all=r.info.programs??[];return all.filter(p=>(p as unknown as {isReady():boolean}).isReady()).length/Math.max(1,all.length)}
export function settled(r:T.WebGLRenderer){for(const p of r.info.programs??[])(p as unknown as {getUniforms():unknown}).getUniforms()}
// The place that goes takes its shaders along, and the next one asks for nearly the same
// again: between two rounds in one ring that is almost every one of them. So the shaders of
// the last place stay until the place after the next, also for the way back from the
// jump-off to a course with water. Then what nobody uses goes as it always went.
type Program={usedTimes:number,destroy():void}
const held=new WeakMap<Program,number>()
export function hold(r:T.WebGLRenderer){
 const all=(r.info.programs??[]) as unknown as Program[],used=all.filter(p=>p.usedTimes>(held.get(p)??0)),old:T.Material[]=[]
 for(const p of used){p.usedTimes++;held.set(p,(held.get(p)??0)+1)}
 return {
  // three knows a shader of our own by its material, and forgets it with the last one.
  // A material that takes pictures along when it goes is not kept for its shader.
  spare(m:T.Material){if(((m as unknown as {_listeners?:{dispose?:unknown[]}})._listeners?.dispose?.length??0)>1)m.dispose();else old.push(m)},
  release(){
   for(const m of old.splice(0))m.dispose()
   for(const p of used.splice(0)){held.set(p,held.get(p)!-1);if(--p.usedTimes===0){const i=all.indexOf(p);if(i>=0){all[i]=all[all.length-1];all.pop()}p.destroy()}}
  }
 }
}
// What a venue read from files for itself alone, its map from above, hills and
// sky, leaves the card with it. Shared pictures carry a name and stay.
export function letGo(r:T.WebGLRenderer,m:T.Material){
 const own=(r.properties.get(m) as {uniforms?:Record<string,T.IUniform>}).uniforms
 if(own)for(const u of Object.values(own)){const t=u?.value as T.Texture|undefined;if(t?.isTexture&&!t.name&&!t.isRenderTargetTexture&&t.image instanceof HTMLImageElement)t.dispose()}
}
// What the last place showed and this one does not leaves the card immediately on
// transition (or via farewell() callback after the first settled frame): maps of the
// wind over a meadow, sheets of water, whatever some module keeps for the next time.
const worth=1<<18 // 256 KB threshold (was 1 MB) for tighter VRAM hygiene
function* shownIn(r:T.WebGLRenderer,root:T.Object3D):Generator<T.Texture>{
 const seen=new Set<T.Material>(),all:T.Material[]=[];root.traverse(o=>{const q=o as T.Mesh;for(const m of [q.material,q.customDepthMaterial,q.customDistanceMaterial].flat())if(m&&!seen.has(m)){seen.add(m);all.push(m)}})
 for(const m of all){
  const own=(r.properties.get(m) as {uniforms?:Record<string,T.IUniform>}).uniforms??(m as T.ShaderMaterial).uniforms
  for(const v of [...Object.values(m),...Object.values(own??{}).map(u=>u?.value)])if((v as T.Texture|null)?.isTexture&&!(v as T.Texture).isRenderTargetTexture)yield v as T.Texture
 }
}
const sizeOf=(t:T.Texture)=>{const i=t.image as {width?:number,height?:number,depth?:number}|null;return 4*(i?.width??0)*(i?.height??0)*(i?.depth??1)}
export function farewell(r:T.WebGLRenderer,old:T.Object3D){
 const was=new Set<WeakRef<T.Texture>>(),had=new Set<T.Texture>()
 for(const t of shownIn(r,old))if(!had.has(t)&&sizeOf(t)>=worth){had.add(t);was.add(new WeakRef(t))}
 return (now:T.Object3D)=>{const stays=new Set(shownIn(r,now));let n=0;for(const w of was){const t=w.deref();if(t&&!stays.has(t)){n+=sizeOf(t);t.dispose()}}was.clear();return n}
}
// Immediate old-venue GPU texture eviction hook for web/scene.ts transition (zero 30s delay).
export function evictOldVenue(r:T.WebGLRenderer,old:T.Object3D,now:T.Object3D){
 return farewell(r,old)(now)
}
