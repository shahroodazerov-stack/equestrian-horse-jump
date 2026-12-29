// What stands in the puddles: rails and wings, the pair, the stands, the trees
// and the sky. Once a frame the place is drawn from below the ring, as large as
// half the picture, before the picture itself. The wet film of
// web/light/soak.ts looks up in it: sharp where water stands, long and soft
// where the sand is only soaked.
//
// The ring is level, so one mirror at the height of the ground serves all of it.
// Landscapes have hills and keep the picture of the pair in web/nature/mirror.ts.
import * as T from 'three'
import {economy} from '../lite'
import {glassOf,wetNow} from './soak'

// What can't be seen in a puddle, or lies on the ground that is the mirror.
const leave=/surface|blades|grass|mist|reflection|shade|halo|glare|dust|water|lash|whiskers|forelock|^Rein |rope|small lights|flash/i
const low=.30 // metres: whatever stays below this is ground
// How wet it must be before anything of the mirror is seen. The film on the ground (web/light/soak.ts)
// takes it in from .05 on, and on sand, which has the thickest, that is at a wetness of .392. From .30
// on London, damp by .34, drew its whole ring a second time for a picture that nobody saw.
export const shows=.39
export function puddles(sc:T.Scene,floor:T.Mesh){
 const target=new T.WebGLRenderTarget(16,16,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter}),eye=new T.PerspectiveCamera(),glass=glassOf(target.texture)
 const plane=new T.Plane(),clip=new T.Vector4(),q=new T.Vector4(),look=new T.Vector3(),up=new T.Vector3(),turn=new T.Matrix4(),box=new T.Box3(),size=new T.Vector2(),was=floor.onBeforeRender
 const none=new T.Color(),before=new T.Color()
 let hidden:T.Object3D[]|undefined,busy=false
 // Which things stay out is asked once, when the place is complete.
 const list=()=>{const out:T.Object3D[]=[];sc.traverse(o=>{
  // The dome goes round everything. A slanted near plane would leave it out.
  if(o.name==='Cloud layer'||o.name==='Surveyed horizon')o.frustumCulled=false
  if(o===floor||o instanceof T.Sprite||o instanceof T.Points)out.push(o)
  else if(o instanceof T.Mesh){
   const own=o.name||o.parent?.name||''
   if(leave.test(own)){out.push(o);return}
   if(o instanceof T.SkinnedMesh||o instanceof T.InstancedMesh||(o.geometry as T.InstancedBufferGeometry).isInstancedBufferGeometry)return
   box.setFromObject(o);if(box.max.y<low)out.push(o)
  }
 });return out}
 const draw=(r:T.WebGLRenderer,lens:T.PerspectiveCamera)=>{
  glass.seen.value=0
  if(wetNow()<shows||lens.position.y<.05)return
  busy=true
  const to=r.getRenderTarget(),automatic=r.shadowMap.autoUpdate,clears=r.autoClear,world=sc.matrixWorldAutoUpdate
  if(to)size.set(to.width,to.height);else r.getDrawingBufferSize(size)
  const w=Math.max(16,size.x>>1),h=Math.max(16,size.y>>1);if(target.width!==w||target.height!==h)target.setSize(w,h)
  // The lens as it stands under the ground, looking up.
  const e=lens.matrixWorld.elements
  eye.position.set(e[12],-e[13],e[14]);look.set(e[12]-e[8],-e[13]+e[9],e[14]-e[10]);up.set(e[4],-e[5],e[6])
  eye.up.copy(up);eye.lookAt(look);eye.near=lens.near;eye.far=lens.far;eye.updateMatrixWorld();eye.projectionMatrix.copy(lens.projectionMatrix)
  turn.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse);glass.at.value.copy(turn)
  // Nothing below the ground may stand in the way: the near plane is the ground (Lengyel's oblique near plane).
  plane.set(up.set(0,1,0),-.004).applyMatrix4(eye.matrixWorldInverse);clip.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant)
  const p=eye.projectionMatrix.elements
  q.set((Math.sign(clip.x)+p[8])/p[0],(Math.sign(clip.y)+p[9])/p[5],-1,(1+p[10])/p[14]);clip.multiplyScalar(2/clip.dot(q))
  p[2]=clip.x;p[6]=clip.y;p[10]=clip.z+1;p[14]=clip.w;eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert()
  const off=(hidden??=list()).filter(o=>o.visible)
  for(const o of off)o.visible=false
  // Where nothing stands there is the colour of the air.
  const alpha=r.getClearAlpha();r.getClearColor(before);r.setClearColor((sc.fog as T.FogExp2|null)?.color??none,1)
  r.shadowMap.autoUpdate=false;r.autoClear=true;sc.matrixWorldAutoUpdate=false
  const brief=economy(true)
  try{r.setRenderTarget(target);r.state.buffers.depth.setMask(true);r.render(sc,eye);glass.seen.value=1}
  finally{economy(brief);r.setClearColor(before,alpha);sc.matrixWorldAutoUpdate=world;r.autoClear=clears;r.shadowMap.autoUpdate=automatic;for(const o of off)o.visible=true;r.setRenderTarget(to);busy=false}
 }
 // Before a picture begins. In the middle of it, where the footing is drawn, every lit material would take on the lamps of the
 // mirror and then those of the picture again, and that takes longer than the drawing. A lens that has never shown the footing is met there.
 const known=new WeakSet<T.Camera>(),first=sc.onBeforeRender,due=function(this:T.Scene,...all:Parameters<T.Scene['onBeforeRender']>){
  if(!busy&&known.has(all[2]))draw(all[0],all[2] as T.PerspectiveCamera)
  first.apply(this,all)
 }
 sc.onBeforeRender=due
 floor.onBeforeRender=(r,scene,lens,...rest)=>{
  was.call(floor,r,scene,lens,...rest)
  if(busy||scene!==sc||!(lens instanceof T.PerspectiveCamera)||known.has(lens))return
  known.add(lens);draw(r,lens)
 }
 return {dispose(){if(sc.onBeforeRender===due)sc.onBeforeRender=first;floor.onBeforeRender=was;glass.seen.value=0;target.dispose()}}
}
