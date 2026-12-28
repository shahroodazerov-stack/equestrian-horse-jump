// The horses of the yard at their half doors. Somebody comes by on another horse,
// and that is worth a look. They are the game's own horses, dressed as they are in
// the yard, but only as much of them as reaches over a door.
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {horseOf} from '../../content/wardrobe'
import {V,mix,withDetail} from '../mesh'
import {wardrobe} from '../wardrobe'
import {builds} from '../horse/build'
import {chance,ease,loose,type Loose} from '../yard/loose'
import {openings} from './barn'
import {nowAtHome,type Stabled} from './light'
import {barn} from './plan'
let model:T.Object3D|undefined,going:Promise<void>|undefined
export const loadDoorHorses=()=>going??=(typeof document==='undefined'?Promise.resolve():new GLTFLoader().loadAsync('./horse/body-lite.glb').then(q=>{model=q.scene})).catch(()=>{going=undefined})
export const lightHorse=()=>model
// Without a career the six of the single rides live here, and one of them is out.
export function stabled():(Stabled|undefined)[]{
 const {horses,out=0}=nowAtHome(),all:Stabled[]=horses.length?horses:Array.from({length:6},(_,i)=>{const look=horseOf(wardrobe(),i);return {look:{...look,mane:'long',bonnet:'none'},body:builds[i%builds.length],name:look.name} as Stabled})
 return openings.map((_,i)=>all[i]&&!all[i].away&&i!==out?all[i]:undefined)
}
export const slateNames=()=>{const {horses}=nowAtHome();return openings.map((_,i)=>horses.length?horses[i]?.name:horseOf(wardrobe(),i).name)}
// Neck, head and breast: the triangles that lie in front of the elbow.
function front(horse:T.SkinnedMesh){
 const g=horse.geometry,p=g.attributes.position,all=g.index;if(!all)return
 const k=horse.scale.x,keep:number[]=[],ok=(i:number)=>p.getX(i)*k>.26&&p.getY(i)*k>.86
 for(let i=0;i<all.count;i+=3){const a=all.getX(i),b=all.getX(i+1),c=all.getX(i+2);if(ok(a)&&ok(b)&&ok(c))keep.push(a,b,c)}
 g.setIndex(keep);g.setDrawRange(0,Infinity)
}
// Inside the door it is dark. A hand before it the sky reaches them, and only a nose
// that is stretched out over the yard ever has the sun on it.
function inDoor(m:T.Material){
 const before=m.onBeforeCompile,key=m.customProgramCacheKey()
 m.onBeforeCompile=(s,r)=>{before.call(m,s,r)
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
   {vec3 at_=cameraPosition-vViewPosition*mat3(viewMatrix);float out_=smoothstep(${(barn.x1-.50).toFixed(2)},${(barn.x1+1.05).toFixed(2)},at_.x),low_=1.-.30*smoothstep(1.85,2.4,at_.y);
   outgoingLight*=mix(.05,.36,out_)*low_*vec3(.92,1.,1.09);}
   #include <opaque_fragment>`)}
 m.customProgramCacheKey=()=>key+'-door';m.needsUpdate=true
}
type Seat={horse:Loose,x:number,z:number,sill:number,seed:number,keen:number}
export function* doorHorses(root:T.Object3D,low:boolean){
 const seats:Seat[]=[]
 // At the distance of a ring four heads say as much as five, on a small machine two.
 const guests=model?stabled().map((who,i)=>({who,i})).filter(q=>q.who).slice(0,low?2:5):[]
 for(const {who,i} of guests){
  const o=openings[i],seed=40+i*17,horse=withDetail(true,()=>loose(model!,{look:who!.look,who:{seed,lively:.35+.5*chance(i,3)},low:true,body:who!.body}))
  front(horse.horse);horse.tail.visible=false;for(const f of [horse.body,...horse.feet])f.visible=false
  horse.root.traverse(q=>{q.castShadow=false;q.userData.noShadow=true;if(q instanceof T.Mesh)q.frustumCulled=true})
  // The skin moves with the bones and three.js cannot know how far, so it is told once.
  const k=horse.horse.scale.x||1;horse.horse.boundingSphere=new T.Sphere(V(.9/k,1.5/k,0),1.7/k);horse.horse.frustumCulled=true
  horse.mane.getObjectByName('whiskers')?.removeFromParent()
  // They stand under the eave with a dark barn behind them. The shade of the roof
  // is not drawn on them, so their coats take it into account.
  const shaded=new Set<T.Material>();horse.root.traverse(q=>{if(q instanceof T.Mesh)for(const m of [q.material].flat())shaded.add(m)})
  for(const m of shaded)if((m as T.MeshStandardMaterial).isMeshStandardMaterial)inDoor(m)
  horse.root.name='Horse at the door';root.add(horse.root)
  seats.push({horse,x:o.x,z:o.z,sill:o.sill,seed,keen:.3+.7*chance(i,8)});yield
 }
 const you=V(),look=V(),reach=V(),place=V()
 function pose(q:Seat,t:number){
  const away=Math.hypot(you.x-q.x,you.z-q.z),slow=t/(11+7*chance(q.seed,2))+chance(q.seed,5),beat=slow-Math.floor(slow),up=ease(Math.min(1,beat*7))*(1-ease(Math.max(0,(beat-.78)*5))),heed=q.keen*(away<45?1:.35)*mix(.45,1,up)
  // The neck is over the door. Now and then a head goes down to rest on it.
  place.set(q.x-.80,0,q.z+.05*Math.sin(q.seed));reach.set(q.x+.72+.05*Math.sin(t*.5+q.seed),mix(q.sill+.16,1.56,up)+.02*Math.sin(t*.8),q.z+.16*Math.sin(t*.13+q.seed)*(1-heed));look.set(q.x+9,1.5,q.z+4*Math.sin(q.seed*3)).lerp(you,heed)
  q.horse.pose(t+q.seed,{place,heading:.06*Math.sin(q.seed*2),look,heed:.62*Math.max(.3,heed),level:mix(-.55,-.12,up),reach,near:mix(.95,.80,up),hark:[you,away<30?you:undefined],chew:beat>.8?.5:0})
 }
 let turn=0
 for(const q of seats){you.set(q.x+20,1.6,q.z+12);pose(q,3)}
 return {count:seats.length,step(s:Float32Array){
  // Eyes and forelock are something to see from twenty metres on, a mane from thirty.
  for(const q of seats){const d=Math.hypot(s[1]-q.x,s[2]+q.z);q.horse.head.visible=d<20;for(const m of q.horse.mane.children)m.visible=d<(m.name==='lock'?20:30)}
  if(!seats.length||++turn%2)return
  // One at a time, and nobody moves for a rider at the other end of the ring.
  const q=seats[(turn>>1)%seats.length];you.set(s[1],1.7,-s[2]);if(Math.hypot(you.x-barn.x1,you.z-q.z)<70)pose(q,s[0]/120)
 },dispose(){for(const q of seats)q.horse.dispose()}}
}
