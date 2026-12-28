// The reins when the rider's hands are open: engine/soft/reins.h lets them slide and fall. Here is what they lie on, read from the coat
// once: neck, head, ears, back and forelegs as bars.
import {Vector3,type BufferGeometry,type Matrix4,type SkinnedMesh} from 'three'
import type {EngineNeck} from '../engine/neck'
import {engineReins,type Bar} from '../engine/reins'
import type {beside} from '../costume/beside'
import type {rein} from '../costume/rein'
import type {bight} from '../bight'
import type {Lying} from './lying'
const {hypot,max,min,abs}=Math
type P2=readonly [number,number]
const known=new WeakMap<BufferGeometry,readonly Bar[]>()
// Cuts across the horse, each square to the line from `a` to `b`, and `rows` bars one over the other from cut to cut, as thick as he is
// there. `of`: bones whose skin counts.
function cuts(horse:SkinnedMesh,a:P2,b:P2,at:readonly number[],rows:number,of:readonly string[],most:number):Bar[]{
 const {position:p,skinIndex:J,skinWeight:W}=horse.geometry.attributes,bones=horse.skeleton.bones,own=new Set(of.map(n=>bones.findIndex(b=>b.name===n))),long=hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/long,uy=(b[1]-a[1])/long
 const slices=at.map(()=>[] as {v:number,z:number,bone:number}[])
 for(let i=0;i<p.count;i++){
  const x=p.getX(i)-a[0],y=p.getY(i)-a[1],u=x*ux+y*uy;if(u<at[0]*long-.05||u>at[at.length-1]*long+.05)continue
  let bone=0,w=0;for(let k=0;k<4;k++)if(W.getComponent(i,k)>w){w=W.getComponent(i,k);bone=J.getComponent(i,k)}
  if(!own.has(bone))continue
  at.forEach((s,k)=>{if(abs(u-s*long)<.03)slices[k].push({v:y*ux-x*uy,z:abs(p.getZ(i)),bone})})
 }
 const rings=slices.map((list,k)=>{
  const top=max(...list.map(q=>q.v)),low=min(...list.map(q=>q.v))
  return Array.from({length:rows},(_,r)=>{
   // How wide he is at that height, and no bar comes out over the top or the bottom.
   const wide=(v:number)=>{const near=list.filter(q=>abs(q.v-v)<.03);return near.length?near.reduce((m,q)=>q.z>m.z?q:m):list[0]}
   let v=top+(low-top)*(r+.5)/rows,r_=min(most,wide(v).z)
   for(let n=0;n<4;n++){if(!r)v=top-r_;else if(r===rows-1)v=low+r_;r_=min(most,(top-low)/2,wide(v).z)}
   const u=at[k]*long
   return {x:a[0]+ux*u-uy*v,y:a[1]+uy*u+ux*v,r:r_,bone:wide(v).bone}
  })
 })
 return rings.slice(1).flatMap((ring,k)=>ring.map((q,r):Bar=>{const o=rings[k][r];return [o.x,o.y,0,o.bone,q.x,q.y,0,q.bone,o.r,q.r]}))
}
function barsOf(horse:SkinnedMesh){
 const had=known.get(horse.geometry);if(had)return had
 const {bones}=horse.skeleton,n=(name:string)=>bones.findIndex(b=>b.name===name),spine=n('Spine')
 const bars:Bar[]=[
  ...cuts(horse,[.36,1.36],[1.08,1.93],[.02,.22,.44,.66,.88],4,['Spine','NeckRoot','Neck','Nape','LFBlade','RFBlade'],.24),
  ...cuts(horse,[1.10,1.96],[1.40,1.54],[.02,.45,.95],2,['Poll','Jaw'],.12),
  // Withers and the saddle on them, and the barrel.
  [.30,1.46,0,spine,-.36,1.46,0,spine,.20,.22],[.45,1.22,0,spine,-.36,1.28,0,spine,.27,.31]
 ]
 for(const [i,s] of ['L','R'].entries()){
  const z=i?1:-1,at=(x:number,y:number,o:number)=>[x,y,z*o] as const
  bars.push([...at(1.16,2.06,.075),n(s+'Ear'),...at(1.215,2.155,.095),n(s+'Ear'),.026,.012],[...at(.52,.98,.17),n(s+'FLower'),...at(.61,.56,.155),n(s+'FLower'),.085,.05],[...at(.61,.56,.155),n(s+'FCannon'),...at(.61,.20,.155),n(s+'FCannon'),.048,.04])
 }
 known.set(horse.geometry,bars);return bars
}
export function looseReins(horse:SkinnedMesh,neck:ReturnType<typeof beside>,reins:readonly ReturnType<typeof rein>[],spare:ReturnType<typeof bight>|undefined){
 const [left,right]=reins;if(!neck.engine||!left?.engine||!right?.engine||!spare?.engine)return
 const strong=engineReins(neck.engine as EngineNeck,left.engine,spare.engine,right.engine,barsOf(horse)),bits=[new Vector3(),new Vector3()],go=new Vector3();let was:number|undefined
 return {
  // After the rider has been laid, whose hands had them a moment ago. world: of the horse.
  to(world:Matrix4,lies:Lying,clock:number,speed:number){
   bits[0].copy(left.first);bits[1].copy(right.first)
   const dt=was===undefined?0:clock-was
   // A picture that does not follow on the last one begins with the reins in the hands.
   if(was===undefined||dt<0||dt>.12)strong.drop(world,bits,go.setFromMatrixColumn(world,0).multiplyScalar(speed))
   strong.lay(world,bits,lies.floor,dt>0&&dt<=.12?dt:0);was=clock;left.freed();right.freed()
  },
  held(){was=undefined}
 }
}
