// The fences of home. Two or three generations of wings, none quite straight, and
// poles in colours that faded in different summers. A plank or a board that somebody
// painted once stands under some of them. How many poles there are and how high they
// lie is said in web/arena/fence-style.ts, as for every fence: the ride counts on it.
import * as T from 'three'
import type {Course,Gate} from '../../content/courses'
import {freeId,risingHere} from '../../content/home'
import {polesAt} from '../arena/fence-style'
import {Craft,M,iron,painted} from '../arena/fences-craft'
import {rand} from '../mesh'
import {pole} from '../poles'
import {postPlace} from '../venue/line-place'
import {cones,faded,wing} from './gear'
import {risingFence} from './rising'
const {max,min,PI}=Math
const whites=[0xc9c1ae,0xbfb7a4,0xd0c8b4,0xb8b09c] as const,strap=iron(0x2b2825,{rough:.55,wear:.8})
export type Hung={rail:T.Group,j:number,b:number,level:number}
export function homeFence(local:T.Group,c:Course,g:Gate,i:number,low:boolean,material:T.Material,finish:T.Material):{parts:T.Group[],order:Hung[],update?:()=>void}{
 if(risingHere(c,g))return risingFence(local,g,i,low,material,finish)
 const parts:T.Group[]=[],order:Hung[]=[],w=g.w/2,h=g.h,q=rand(311+i*57+Math.round(g.p[0]*3+g.p[1])),fence=new Craft(low,100+i),at=new T.Matrix4()
 const piece=(make:(k:Craft)=>void)=>{const k=new Craft(low,200+i*9);make(k);fence.take(k,at)}
 if(!g.k){
  // Nobody times a lesson. Two cones say where it begins and where it ends.
  if(c.id!==freeId&&Math.abs(g.p[0])<ringX&&Math.abs(g.p[1])<ringZ)for(const s of [-1,1]){const at=postPlace(c,g,s)?.at;if(at!==undefined)piece(k=>cones(k,s*at,0,.05*s,1,s>0?0x9c5138:0x8f6a3a))}
 }else if(g.h<.32){
  // A pole on the ground, on two blocks cut from a beam.
  const {front}=polesAt(c,g)
  piece(k=>{for(const s of [-1,1]){k.box(M('oak',0x6a5a47,{wear:.9}),s*(w-.05),max(.03,(h-.05)/2),0,.24,max(.06,h-.055),.26,{ry:.12*s});for(const e of [-1,1])k.box(M('oak',0x5d4e3e,{wear:.9}),s*(w-.05),h-.015,e*.085,.20,.06,.045)}})
  hang(front,0)
 }else{
  const {front,back,room}=polesAt(c,g),tall=max(1.42,h+.24)
  for(const s of [-1,1]){
   // The two sides of a fence are seldom a pair any more.
   const kind=q()<.72?(g.style+(q()<.25?1:0))%3:Math.floor(q()*3),colour=faded[(g.style*2+(s>0&&q()<.42?1:0)+i)%faded.length]
   piece(k=>k.in(s*(w+.10),0,0,()=>wing(k,kind,colour,tall+.06*q(),s<0),{rz:(q()-.5)*.022,ry:(q()-.5)*.05}))
   if(g.l)piece(k=>k.in(s*(w+.10),0,-g.l,()=>wing(k,2,colour,max(1.3,h+.2)+.05*q(),s<0),{rz:(q()-.5)*.02}))
  }
  hang(front,0);if(g.l)hang(back,-g.l)
  if(room>.22)fill(room)
 }
 // The poles, from the top down, first the front of the fence and then the back.
 function hang(count:number,z0:number){
  const j=z0?1:0,top=h-(g.l&&!j?.11:0)
  for(let b=0;b<count;b++){
   const level=top-b*.305,z=z0+.045*b,rail=new T.Group();if(level<.06)continue
   rail.position.set(0,level,z);local.add(rail)
   const pick=Math.floor(q()*faded.length),white=whites[Math.floor(q()*whites.length)],bare=q()<.16,wood=[0x8f7d62,0x86755b,0x998868]
   pole(rail,g.w+.162,0,0,Math.floor(q()*6),low,a=>bare?wood[a%3]:a%2?white:faded[pick],finish,q())
   if(h>=.32)piece(k=>{for(const s of [-1,1]){const x=s*(w+.045);k.box(strap,x,level-.060,z+.012,.066,.014,.115);k.box(strap,x,level-.038,z+.066,.066,.050,.010);k.box(strap,s*(w+.085),level-.055,z*.5+z0*.5+.02,.016,.085,.055)}})
   if(b===0)parts.push(rail);order.push({rail,j,b,level})
  }
 }
 // What stands under the poles.
 function fill(room:number){
  const r=min(room,.62)-.03,kind=(g.style+i)%4;if(r<.16||g.style===1&&i%2)return
  piece(k=>k.in(0,0,.10,()=>{
   if(kind===0){for(let n=0;n<Math.floor(r/.17);n++)k.box(M('wood',[0x776a57,0x6a5d4c,0x857661][n%3],{wear:.8}),(q()-.5)*.09,.10+.175*n,0,g.w-.42-.1*q(),.155,.028,{rz:(q()-.5)*.012});for(const x of [-1.15,.1,1.2])k.box(M('oak',0x5f5142,{wear:.8}),x,r/2,-.032,.07,r,.05)}
   // Somebody painted this one for a birthday, with what was left in the tins.
   else if(kind===1){k.box(painted(0x5c7a74,{wear:.95,rough:.6}),0,.02+r/2,0,g.w-.52,r,.030);for(const [x,c,e] of [[-1.22,0xb99a52,.0],[-.42,0xb0a690,.03],[.44,0xa35a48,-.02],[1.20,0xb99a52,.02]] as const)k.turn(painted(c,{wear:.95,rough:.6}),[[0,.004],[r*.30,.004],[r*.31,0]],x,.02+r*.52+e,.016,{n:16,rx:PI/2});for(const x of [-1.5,1.5])k.box(M('oak',0x65574a,{wear:.8}),x,.06,-.02,.06,.12,.5)}
   else if(kind===2){for(const [x,e] of [[-1.08,.05],[.02,-.03],[1.02,.02]] as const)k.in(x,.02+min(r,.42)/2,e,()=>k.turn(M('oak',0x7a6750,{wear:.8}),[[0,-.50],[min(r,.42)/2,-.50],[min(r,.42)/2,.50],[0,.50]],0,0,0,{n:16,rz:PI/2}),{ry:(q()-.5)*.07})}
   else{for(let x=-1.45;x<1.5;x+=.27+.05*q())k.box(M('wood',[0x7a6c58,0x6c5f4e,0x8a7c67][Math.floor(q()*3)],{wear:.8}),x,.02+(r-.04*q())/2,0,.20,r-.05*q(),.022,{rz:(q()-.5)*.03});k.box(M('oak',0x5f5142,{wear:.8}),0,r*.72,-.026,g.w-.6,.06,.03)}
  },{ry:(q()-.5)*.02}))
 }
 if(fence.idx.length){const o=fence.build(material);o.name='Fence of home';local.add(o)}
 return {parts,order}
}
const ringX=45,ringZ=60
