// The part of tools/cost.mjs that runs in the page. It builds a venue, asks for
// a Follow frame and counts every draw call on the way to the card.
import {everyPicture,origin} from './origin'
import * as T from 'three'
import {open as openShoot,type Ask,type Way} from '../shoot/page'
import {partOf,parts,type Part} from './parts'

type Count={calls:number,triangles:number,inside?:number}
type Row={part:Part,file:string,name:string,scene:Count,shadow:Count,mirror:Count}
declare const meter:any,keeper:any
// The share of an instanced batch that stands inside what this camera sees.
// The rest is sent to the card and thrown away there.
const reach=new T.Sphere(),grid=new T.Matrix4(),cone=new T.Frustum()
function inside(m:T.InstancedMesh,camera:T.Camera){
 if(!m.geometry.boundingSphere)m.geometry.computeBoundingSphere()
 cone.setFromProjectionMatrix(grid.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
 let n=0
 for(let i=0;i<m.count;i++){m.getMatrixAt(i,grid);if(cone.intersectsSphere(reach.copy(m.geometry.boundingSphere!).applyMatrix4(grid.premultiply(m.matrixWorld))))n++}
 return n/m.count
}
// Who made a texture, what it is called and what it is made of.
type Kept={o:unknown,w:number,h:number,d?:number,levels:number,f:number,bytes:number}
export function named(r:T.WebGLRenderer,list:Kept[]){
 const of=new Map<unknown,T.Texture>()
 for(const t of everyPicture()){const on=(r.properties.get(t) as any).__webglTexture;if(on)of.set(on,t)}
 return list.sort((a,b)=>b.bytes-a.bytes).map(q=>{
  const t=of.get(q.o),im=(t as any)?.image??(t as any)?.source?.data,one=Array.isArray(im)?im[0]:im
  const src=String(one?.currentSrc||one?.src||'').replace(/^.*?:\/\/[^/]+/,'').replace(/\?.*/,'')
  const from=t?origin(t):[]
  return {mb:+(q.bytes/1048576).toFixed(2),w:q.w,h:q.h,d:q.d,levels:q.levels,format:q.f.toString(16),name:t?.name||src||t?.type&&t.constructor.name||'?',kind:one?.constructor?.name??'?',from:from.slice(0,3)}
 })
}
export async function open(){
 const {shoot,view}=await openShoot(keeper.canvas),r=view.r as T.WebGLRenderer
 const render=r.render.bind(r),shadow=(r.shadowMap.render as any).bind(r.shadowMap),draw=r.renderBufferDirect.bind(r)
 const lists=new Set<ArrayLike<number>&{byteLength:number}>()
 let rows:Map<string,Row>|undefined,stage:'scene'|'shadow'|'mirror'|'pass'='pass',passes={calls:0,triangles:0,screens:0}
 const none=()=>({calls:0,triangles:0})
 r.render=((scene:T.Scene,camera:T.Camera)=>{
  const was=stage,to=r.getRenderTarget() as T.WebGLRenderTarget|null
  stage=scene!==view.scene?'pass':to?.depthTexture&&to.width===r.domElement.width&&to.height===r.domElement.height?'scene':'mirror'
  try{render(scene,camera)}finally{stage=was}
 }) as typeof r.render
 ;(r.shadowMap as any).render=(...a:unknown[])=>{const was=stage;stage='shadow';try{shadow(...a)}finally{stage=was}}
 r.renderBufferDirect=(camera,scene,geometry,material,object,group)=>{
  if(!rows)return draw(camera,scene,geometry,material,object,group)
  const {calls,triangles}=r.info.render
  draw(camera,scene,geometry,material,object,group)
  const c=r.info.render.calls-calls,t=r.info.render.triangles-triangles
  if(!c)return
  const mesh=object as any
  for(const a of [...Object.values(geometry.attributes),geometry.index,mesh.instanceMatrix,mesh.instanceColor,(geometry.userData as any).lite] as any[])if(a)lists.add((a.data??a).array)
  if(stage==='pass'){passes.calls+=c;passes.triangles+=t;return}
  const {part,file}=partOf(object as any,origin(object),view.actor.root as any)
  let name=object.name;for(let q=object.parent;!name&&q;q=q.parent)name=q.name
  const mat=material as T.Material,key=[part,file,name].join('|')
  let row=rows.get(key);if(!row)rows.set(key,row={part,file,name:name||mat.name||'(no name)',scene:none(),shadow:none(),mirror:none()})
  row[stage].calls+=c;row[stage].triangles+=t
  if(mesh.isInstancedMesh&&mesh.count>1)row[stage].inside=(row[stage].inside??0)+t*inside(mesh,camera)
 }
 const listen=(go:()=>void)=>{
  rows=new Map();passes={calls:0,triangles:0,screens:0}
  const dp0=(r as unknown as {__directPasses?:{calls:number,triangles:number}}).__directPasses
  const dc0=dp0?.calls??0,dt0=dp0?.triangles??0
  try{
   go()
   const dp1=(r as unknown as {__directPasses?:{calls:number,triangles:number}}).__directPasses
   if(dp1){passes.calls+=dp1.calls-dc0;passes.triangles+=dp1.triangles-dt0}
   return {rows:[...rows.values()],passes}
  }finally{rows=undefined}
 }
 const total=(list:Row[],stage:'scene'|'shadow'|'mirror',part?:Part)=>list.filter(q=>!part||q.part===part).reduce((n,q)=>({calls:n.calls+q[stage].calls,triangles:n.triangles+q[stage].triangles}),none())
 return async(ask:Ask,way:Way)=>{
  const t0=performance.now()
  // Two frames bring the trees near the horse. The third is the one we count.
  let first:Row[]|undefined
  const real=view.draw
  view.draw=(...a:any[])=>{if(first)return real(...a as Parameters<typeof real>);first=listen(()=>real(...a as Parameters<typeof real>)).rows}
  try{await shoot(ask,way)}finally{view.draw=real}
  // Forget what is bound, so that every texture in use shows itself.
  lists.clear();r.resetState();meter.begin()
  const {rows:list,passes}=listen(()=>(window as any).again()),memory={...meter.end(),geometryBytes:[...lists].reduce((n,a)=>n+(a?.byteLength??0),0)}
  const pictures=named(r,(meter as any).last),idle=named(r,(meter as any).idle)
  const byPart=Object.fromEntries(parts.map(p=>[p,{scene:total(list,'scene',p),shadow:total(list,'shadow',p),mirror:total(list,'mirror',p)}]))
  const far=total(first??[],'shadow'),near=total(list,'shadow')
  const {drawn,...rest}=memory
  return {drawn,ms:Math.round(performance.now()-t0),size:[r.domElement.width,r.domElement.height],info:{calls:r.info.render.calls,triangles:r.info.render.triangles},
   scene:total(list,'scene'),shadow:near,mirror:total(list,'mirror'),passes,parts:byPart,
   // The map of everything that stands still is drawn when the ride starts and when the window moves on.
   still:{calls:Math.max(0,far.calls-near.calls),triangles:Math.max(0,far.triangles-near.triangles)},
   memory:{...rest,pictures,idle},rows:list.sort((a,b)=>b.scene.triangles+b.shadow.triangles-a.scene.triangles-a.shadow.triangles)}
 }
}
