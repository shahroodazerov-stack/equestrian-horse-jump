// The saddle comes off. What the horse wears is one mesh for each kind of stuff, made for its
// skin; here each is cut in two: what stays on, bridle and boots, and what goes with the
// saddle. The saddle is a thing of its own from then on and lies wherever `put` says.
import * as T from 'three'
type Actor={root:T.Object3D,horse:T.SkinnedMesh,saddle:T.Object3D}
// Behind the root of the neck and above the forearm there is nothing but the saddle, its
// cloth, the girth and the straps to the breast.
const off=(x:number,y:number)=>x<.86&&y>.80
// Girth and breastplate are undone and hang down. Whoever carries a saddle has them over it.
const carried=(x:number,y:number,z:number)=>x<.50&&y>1.15&&!(x>.02&&x<.26&&y<1.36&&Math.abs(z)<.20)
export type Saddle=ReturnType<typeof unsaddle>
export function unsaddle(actor:Actor,scene:T.Scene){
 const tack=actor.root.getObjectByName('Tack')!,place=new T.Object3D(),count=actor.horse.skeleton.bones.length,undo:(()=>void)[]=[]
 // The parts are drawn by shaders that ask for bones. All of them are this one place.
 place.matrixAutoUpdate=false;const bones=Array.from({length:count},()=>place as unknown as T.Bone),skeleton=new T.Skeleton(bones,bones.map(()=>new T.Matrix4())),parts:T.SkinnedMesh[]=[]
 scene.add(place)
 for(const o of [...tack.children])if(o instanceof T.SkinnedMesh&&o.geometry.index){
  const g=o.geometry,p=g.attributes.rest??g.attributes.position,list=g.index!,stay:number[]=[],goes:number[]=[]
  for(let i=0;i<list.count;i+=3){
   const t=[0,1,2].map(k=>list.getX(i+k)),x=t.reduce((s,k)=>s+p.getX(k),0)/3,y=t.reduce((s,k)=>s+p.getY(k),0)/3,z=t.reduce((s,k)=>s+p.getZ(k),0)/3
   if(!off(x,y))stay.push(...t);else if(carried(x,y,z))goes.push(...t)
  }
  if(stay.length===list.count)continue
  const cut=(l:number[])=>{const n=new T.BufferGeometry();for(const [k,a] of Object.entries(g.attributes))n.setAttribute(k,a as T.BufferAttribute);n.setIndex(new T.Uint32BufferAttribute(l,1));n.userData={part:g.userData.part};n.boundingSphere=new T.Sphere(new T.Vector3(0,1.4,0),3);return n}
  const left=cut(stay);o.geometry=left;if(!stay.length)o.visible=false;undo.push(()=>{o.geometry=g;o.visible=true;left.dispose()})
  if(goes.length){
   const own=new T.SkinnedMesh(cut(goes),o.material);own.name='Saddle '+o.name;own.bind(skeleton,new T.Matrix4());own.frustumCulled=false;own.castShadow=own.receiveShadow=true;own.matrixAutoUpdate=false;scene.add(own);parts.push(own)
  }
 }
 // The leathers belong to the saddle too, and the end of the reins is in somebody's hand.
 actor.root.traverse(o=>{if((o.name==='Leather'||o.name==='Rein bight'||o.name==='Rein bight strap')&&o.visible){o.visible=false;undo.push(()=>{o.visible=true})}})
 return {
  put(m:T.Matrix4){place.matrix.copy(m);place.matrixWorld.copy(m)},get at(){return place.matrixWorld},
  // Run up under the flap, where they hang while a saddle is carried.
  irons:()=>[-1,1].map(s=>place.matrixWorld.clone().multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(s*-.12,s*1.35,.05,'ZXY')).setPosition(.115,1.50,s*.262))),
  drop(){for(const p of parts){p.removeFromParent();p.geometry.dispose()}place.removeFromParent();skeleton.dispose();for(const f of undo)f()}}
}
