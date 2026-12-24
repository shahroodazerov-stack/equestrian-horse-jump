// Bodies. All horses share one sculpture. This file bends it into others: one
// smooth displacement of space round the standing horse. Whatever is on the horse
// goes through the same function, skin, tack, mane, eyes, bit and the named points,
// so nothing floats and nothing sinks in.
//
// What must not move, because the riding core and the rider count on it: the joints
// of the legs and the back, the hooves on the ground, and the piece of the trunk that
// saddle, girth and the rider's leg lie on. The height at the withers is the same for
// all. A pony looks like one by what it carries on that frame.
//
// Every number is 0 on the horse the game began with, and then nothing here runs. 1 is
// a lot for its breed, most horses stay within a half. Any mixture is allowed.
import * as T from 'three'
import {clip} from '../mesh'
import {fit} from '../fit'
import {seeded,type HorseRecord} from '../../content/horse'
import type {Horse} from '../../content/wardrobe'
import {known,marksOf,owned} from './marks'
import {careFrom,keptAs} from './care'

export type Build={
 neck:number      // thicker, deeper at the throat; below 0 slender
 crest:number     // a crest that stands up and is broad; below 0 a dip before the withers
 reach:number     // the neck 7 cm longer; below 0 shorter
 belly:number     // hangs lower and rounder
 tuck:number      // drawn up towards the flank like a racehorse
 girth:number     // deeper through the heart
 barrel:number    // wider behind the rider's leg and below it
 chest:number     // wider in front
 withers:number   // sharp and high; below 0 round and flat
 topline:number   // muscle over loin and croup and in front of the withers; below 0 hollow
 quarters:number  // round and wide; below 0 flat
 hip:number       // longer from the hip to the buttock
 croup:number     // higher; below 0 it slopes away to a low tail
 bone:number      // stronger legs, below 0 fine ones
 head:number      // longer from the eye to the nose, 5 cm
 coarse:number    // a heavy head; below 0 a dry, fine one
 brow:number      // broad between the eyes
 face:number      // the line of the nose: below 0 dished, above 0 roman
 age:number       // hollows over the eyes, a back that has dropped
 feather:number   // long hair on heels and fetlocks, 0 to 1
}
export const standard:Readonly<Build>=Object.freeze({neck:0,crest:0,reach:0,belly:0,tuck:0,girth:0,barrel:0,chest:0,withers:0,topline:0,quarters:0,hip:0,croup:0,bone:0,head:0,coarse:0,brow:0,face:0,age:0,feather:0})
const of=(b:Partial<Build>):Readonly<Build>=>Object.freeze({...standard,...b})
// The three frames that a horse person tells apart as black outlines.
export const breeds={
 warmblood:standard,
 thoroughbred:of({neck:-.85,crest:-.55,reach:.75,belly:-.5,tuck:1,girth:.75,barrel:-.6,chest:-.6,withers:.9,topline:-.25,quarters:-.7,hip:1,croup:.15,bone:-.8,head:.25,coarse:-.6,brow:-.2}),
 pony:of({neck:1,crest:1,reach:-1,belly:.95,tuck:-.6,girth:.1,barrel:1,chest:1,withers:-.6,topline:.7,quarters:1,hip:-.4,croup:-1,bone:1,head:-1,coarse:.35,brow:1,face:-.15,feather:.8})
}
export type Breed=keyof typeof breeds
export const blend=(a:Readonly<Build>,b:Readonly<Build>,t:number):Build=>Object.fromEntries((Object.keys(standard) as (keyof Build)[]).map(k=>[k,a[k]+(b[k]-a[k])*t])) as Build
const from=(breed:Breed,share:number,own:Partial<Build>)=>of({...blend(standard,breeds[breed],share),...own})
// The six everybody knows, in the order of mounts. Their ways of going are in style-table.ts.
export const builds:readonly Readonly<Build>[]=[
 standard,                                                                                          // Thalia: the pattern
 from('thoroughbred',.95,{girth:.9,face:.35}),                                                      // Orion: long and lean, a plain nose
 from('pony',.42,{neck:.10,crest:.35,belly:.1,tuck:.2,barrel:.25,face:-1,head:-.75,brow:.7,bone:-.15,feather:0,quarters:.55}), // Sienna: small, compact, a dished face
 of({neck:.25,crest:.85,reach:.2,topline:.8,quarters:.45,belly:.2,barrel:.2,face:.1,brow:.3,coarse:-.2}), // Selene: round, schooled topline
 from('pony',.62,{neck:.9,crest:.6,reach:-.15,belly:.9,head:.35,coarse:1,brow:.5,face:1,bone:1,croup:-.6,feather:.35}), // Mistral: heavy, a roman nose, big bone
 from('thoroughbred',.55,{withers:.8,topline:-.6,neck:-.35,crest:-.35,reach:.35,croup:.5,head:-.1,face:-.35})  // Vesper: dry and tight, high behind
]
builds.forEach((b,i)=>owned(b,known[i]))
const within=(x:number,a=-1,b=1)=>Math.min(b,Math.max(a,x))
// The body of a horse with a record: its shape sets the frame, what it has inherited
// pulls it a little to one side, and food, work and years do the rest.
export function buildOf(h:Pick<HorseRecord,'shape'|'genes'|'id'|'age'|'health'|'training'|'traits'|'sex'>):Build{
 const r=seeded(h.id,0x6b1d,h.shape),dice=(by:number)=>(r()+r()-1)*by,b={...builds[h.shape]??standard}
 // Dun and silver came with ponies and heavy horses, grey runs in the light breeds.
 const has=(k:keyof HorseRecord['genes'],a:string)=>h.genes[k].filter(x=>x===a).length
 const cob=.10*has('dun','D')+.12*has('silver','Z')+.10*has('tobiano','TO')+dice(.22),blood=.07*has('grey','G')+dice(.22)+.004*(h.traits.temper-50)
 Object.assign(b,blend(b,breeds.pony,clip(cob)));Object.assign(b,blend(b,breeds.thoroughbred,clip(blood)))
 const fat=(h.health.condition-50)/50,fitness=(h.training.strength-50)/50
 b.belly+=.9*fat+dice(.2);b.barrel+=.6*fat;b.tuck-=.4*fat;b.crest+=.4*fat+dice(.35)+(h.sex===2?.7:0);b.neck+=.25*fat+dice(.3)+(h.sex===2?.35:0)
 b.topline+=.8*fitness+dice(.2);b.quarters+=.35*fitness+dice(.25);b.bone+=dice(.4);b.head+=dice(.35);b.brow+=dice(.4);b.face+=dice(.7);b.croup+=dice(.5);b.withers+=dice(.3)
 b.age=clip((h.age-13)/11);b.topline-=.6*b.age
 for(const k in b)b[k as keyof Build]=within(b[k as keyof Build],-1.1,1.15)
 // Its scars and whorls come with its number, so whoever wears this body wears them too.
 b.feather=clip(b.feather);return keptAs(owned(b,marksOf(h.id,(h as {name?:string}).name)),careFrom(h))
}
export const plainBody=(b:Readonly<Build>):boolean=>b===standard||(Object.values(b) as number[]).every(v=>v===0)

const S=(x:number,a:number,b:number)=>{let t=(x-a)/(b-a);t=t<0?0:t>1?1:t;return t*t*(3-2*t)}
const G=(x:number,m:number,w:number)=>{const t=(x-m)/w;return Math.exp(-t*t)}
// A straight line that starts softly at 0.
const soft=(x:number,w:number)=>x<=0?0:x<w?x*x/(2*w):x-w/2
const {SQRT1_2:q2,abs,sign}=Math,long=.735
// Moves one point. Neck and head first, in frames of their own, then the trunk, then
// the legs. All parts read the place in the standing horse, so their order is no matter.
export function displace(b:Readonly<Build>,x:number,y:number,z:number,out:number[]|Float64Array){
 let dx=0,dy=0,dz=0;const a=abs(z)
 if(x>.12&&y>1.0){
  // s runs from the root of the neck to the poll, h from throat to crest.
  const s=((x-.56)*q2+(y-1.44)*q2)/long,h=((y-1.44)-(x-.56))*q2
  const face=S(x+.35*(y-1.75),1.00,1.18),shift=.075*b.reach*Math.max(face,S(s,.05,.98)*S(x,.40,.62))
  dx+=q2*shift;dy+=q2*shift
  const on=S(s,-.10,.34)*(1-face)*S(x,.42,.60)
  if(on>0){
   const under=h<0?.22*Math.tanh(h/.22)*S(s,.05,.45):.30*h,rise=(1-face)*S(x,.42,.70)
   dz+=.24*b.neck*on*z;const up=.22*b.neck*on*under+(.034*b.crest*G(s,.56,.34)*S(h,.03,.19)+.012*b.topline*G(s,.22,.18)*S(h,.05,.2))*rise
   dx-=q2*up;dy+=q2*up;dz+=.30*b.crest*z*G(s,.56,.32)*S(h,.06,.17)*rise
  }
  if(face>0){
   // t runs down the face from the forehead to the lips, k from the jaw to the nose.
   const t=(x-1.16)*.64-(y-1.93)*.768,k=(x-1.16)*.768+(y-1.93)*.64
   const along=.155*b.head*soft(t-.10,.12)*face,down=S(t,.02,.24)*face
   const across=.13*b.coarse*(k+.07)*down+.015*b.face*G(t,.27,.095)*S(k,-.09,.03)*face-.007*b.face*G(t,.46,.07)*S(k,-.07,.02)*face-.010*Math.max(0,b.brow)*G(t,.10,.13)*S(-k,.05,.20)*face
   dx+=.64*along+.768*across;dy+=-.768*along+.64*across
   dz+=z*face*(.10*b.coarse*down+.13*b.brow*G(t,.06,.15))-sign(z)*.010*b.age*G(x,1.208,.026)*G(y,1.927,.030)*S(a,.03,.07)*face
  }
 }
 if(x<1.02&&y>.62&&y<1.86){
  // Skin of the legs that reaches up beside the belly stays with the legs.
  const fore=S(x,.36,.46)*S(a,.075,.14)*S(y,1.06,.94),hind=S(x,-.34,-.48)*S(a,.08,.17)*S(y,1.16,1.02),free=(1-Math.max(fore,hind))*S(y,.64,.86)
  const low=S(y,1.16,.93)*free,mid=S(x,-.66,-.30)*(1-S(x,.22,.50))
  dy-=.058*b.belly*mid*low
  dy+=.085*b.tuck*G(x,-.40,.20)*S(y,1.28,1.0)*free+.02*b.tuck*G(x,-.15,.16)*low
  dy-=.042*b.girth*G(x,.36,.19)*S(y,1.12,.93)*free
  // Width only where neither saddle nor leg of the rider lies.
  const side=S(y,.64,.86)*Math.max(S(y,1.06,.95),S(x,-.30,-.46))*S(x,-.80,-.58)*(1-S(x,.30,.44))*(1-.7*hind)
  dz+=z*side*(.14*b.barrel+.05*b.belly)
  const breast=S(x,.44,.62)*S(y,1.0,1.12)*(1-S(y,1.28,1.56))
  dz+=.15*b.chest*z*breast;dx+=.030*b.chest*S(x,.66,.84)*G(y,1.29,.17)
  // Top line. The leather ends at .42 in front and at -.36 behind.
  const front=S(x,.34,.44)*(1-S(x,.50,.66)),top=S(y,1.50,1.62)
  dy+=.026*b.withers*front*top;dz-=.26*b.withers*z*front*S(y,1.44,1.60)
  const loin=G(x,-.44,.13)*S(x,-.27,-.38)
  dy+=(.014*b.topline-.022*b.age)*loin*S(y,1.42,1.56);dz+=.07*b.topline*z*S(x,-.30,-.46)*S(y,1.34,1.50)
  if(x<-.28){
   const rump=S(x,-.36,-.58)*S(y,.84,1.06)
   dz+=z*.17*b.quarters*rump*G(y,1.13,.24)
   dx-=(.030*b.quarters*S(y,.98,1.12)*S(y,1.52,1.36)+.040*b.hip*S(y,.96,1.12))*S(x,-.62,-.90)
   dy+=.052*b.croup*S(x,-.40,-.88)*S(y,1.28,1.52)+.014*b.quarters*G(x,-.60,.16)*S(y,1.48,1.60)
  }
 }
 if(b.bone&&y<1.0&&a>.03){
  // Bone and sinew, thicker about the middle of the leg. The sole keeps its place.
  const ahead=x>0,c=ahead?(y>.544?.62-.13*(y-.544)/.406:y>.178?.612:.612+.079*(1-y/.178)):(y>.56?-.845+.335*(y-.56)/.395:y>.178?-.80-.045*(y-.178)/.382:-.80+.09*(1-y/.178))
  const on=S(y,.055,.13)*(1-S(y,ahead?.80:.74,ahead?.98:.93))*(1-S(abs(x-c),.12,.19))
  if(on>0){const by=.20*b.bone*on;dx+=by*(x-c);dz+=by*(z-sign(z)*.167)}
 }
 out[0]=x+dx;out[1]=y+dy;out[2]=z+dz
}
export function moved(b:Readonly<Build>,p:readonly number[]):[number,number,number]{const o=[0,0,0];displace(b,p[0],p[1],p[2],o);return o as [number,number,number]}

// One copy of each geometry for each build. The place in the standing horse is kept as
// rest, because markings, dapples and sweat are painted by it, and with the first
// geometry the lists of joints, colours and corners are shared. part says: do not
// throw it away with the horse, the next one wears it too.
const copies=new WeakMap<T.BufferGeometry,Map<string,T.BufferGeometry>>()
const keyOf=(b:Readonly<Build>)=>(Object.values(b) as number[]).map(v=>v.toFixed(3)).join()
// over is for what lies on the skin: the plate of the girth is stiff and spans the hollow
// behind the elbow, so on a fuller or deeper body it needs more air under it.
export function shaped(g:T.BufferGeometry,b:Readonly<Build>,over=false){
 if(plainBody(b)||!g.attributes.position||g.attributes.rest)return g
 const all=copies.get(g)??new Map<string,T.BufferGeometry>(),key=keyOf(b),known=all.get(key);copies.set(g,all)
 if(known)return known
 const p=g.attributes.position,n=g.attributes.normal,t=g.attributes.tangent,flow=g.attributes.flow,count=p.count
 const P=new Float32Array(3*count),N=n&&new Float32Array(3*count),Q=t&&new Float32Array(4*count),F=flow&&new Float32Array(3*count)
 const lift=over?.016*Math.min(1,Math.abs(b.belly)+Math.abs(b.barrel)+Math.abs(b.chest)+Math.abs(b.girth)):0
 const o=new Float64Array(3),u=new Float64Array(3),v=new Float64Array(3),w=new Float64Array(3),e=.0015
 for(let i=0;i<count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i);displace(b,x,y,z,o);const air=lift&&lift*S(x,.24,.32)*(1-S(x,.50,.62))*S(y,1.03,.96)*S(y,.70,.80)*(1-S(Math.abs(z),.22,.27)),far=air&&air/(Math.hypot(y-1.15,z)||1)
  P[3*i]=o[0];P[3*i+1]=o[1]+far*(y-1.15);P[3*i+2]=o[2]+far*z
  if(!N&&!Q)continue
  // How the space round this point is stretched turns the normal and the lay of the hair.
  displace(b,x+e,y,z,u);displace(b,x,y+e,z,v);displace(b,x,y,z+e,w)
  for(let k=0;k<3;k++){u[k]=(u[k]-o[k])/e;v[k]=(v[k]-o[k])/e;w[k]=(w[k]-o[k])/e}
  const put=(a:Float32Array,at:number,X:number,Y:number,Z:number)=>{const s=1/(Math.hypot(X,Y,Z)||1);a[at]=X*s;a[at+1]=Y*s;a[at+2]=Z*s}
  if(N){
   const a=n.getX(i),c=n.getY(i),d=n.getZ(i)
   put(N,3*i,a*(v[1]*w[2]-v[2]*w[1])+c*(w[1]*u[2]-w[2]*u[1])+d*(u[1]*v[2]-u[2]*v[1]),
    a*(v[2]*w[0]-v[0]*w[2])+c*(w[2]*u[0]-w[0]*u[2])+d*(u[2]*v[0]-u[0]*v[2]),
    a*(v[0]*w[1]-v[1]*w[0])+c*(w[0]*u[1]-w[1]*u[0])+d*(u[0]*v[1]-u[1]*v[0]))
  }
  for(const [from,to,size] of [[t,Q,4],[flow,F,3]] as const)if(from&&to){
   const a=from.getX(i),c=from.getY(i),d=from.getZ(i);put(to as Float32Array,size*i,a*u[0]+c*v[0]+d*w[0],a*u[1]+c*v[1]+d*w[1],a*u[2]+c*v[2]+d*w[2])
   if(size===4)(to as Float32Array)[4*i+3]=from.getW(i)
  }
 }
 const s=new T.BufferGeometry();for(const [name,a] of Object.entries(g.attributes))s.setAttribute(name,a)
 s.setAttribute('position',new T.BufferAttribute(P,3));s.setAttribute('rest',p);if(N)s.setAttribute('normal',new T.BufferAttribute(N,3));if(Q)s.setAttribute('tangent',new T.BufferAttribute(Q,4));if(F)s.setAttribute('flow',new T.BufferAttribute(F,3))
 s.setIndex(g.index);s.setDrawRange(g.drawRange.start,g.drawRange.count);for(const q of g.groups)s.addGroup(q.start,q.count,q.materialIndex);s.userData={part:'body',...g.userData}
 all.set(key,s);return s
}
// The measured places of ears, eyes, bit and dock on this body.
export function fitOf(b:Readonly<Build>):typeof fit{
 if(plainBody(b))return fit
 const at=(p:number[])=>moved(b,p),line=(list:number[][])=>list.map(([x,y])=>{const q=moved(b,[x,y,0]);return [q[0],q[1]]})
 return {...fit,ear:at(fit.ear),eye:at(fit.eye),jaw:at(fit.jaw),nostril:at(fit.nostril),mouth:at(fit.mouth),bit:at(fit.bit),dock:at(fit.dock),crest:line(fit.crest),back:line(fit.back)}
}
// Whose body a skeleton carries, so that a named point can be found on it.
const worn=new WeakMap<T.Skeleton,Readonly<Build>>()
export const wear=(s:T.Skeleton,b:Readonly<Build>)=>{worn.set(s,b);return b}
export const bodyOf=(s:T.Skeleton)=>worn.get(s)??standard
// Whoever has the records of the horses tells here which body rides this course.
let ask:((course:{entry?:unknown})=>Readonly<Build>|undefined)|undefined
export const onBody=(f:typeof ask)=>{ask=f}
export const bodyFor=(course:{entry?:unknown}|undefined,mount:number):Readonly<Build>=>(course?.entry?ask?.(course):undefined)??builds[mount]??standard
// And which coat, face and legs: a horse of the career rides in what it wears at home.
let dress:((course:{entry?:unknown})=>Horse|undefined)|undefined
export const onCoat=(f:typeof dress)=>{dress=f}
export const coatFor=(course:{entry?:unknown}|undefined)=>course?.entry?dress?.(course):undefined

// How much further out than on the standard horse the rein has to go to pass beside the
// neck: what this neck is thicker, where the straight way from the hand to the bit goes by.
const beside=new WeakMap<T.BufferGeometry,number>()
export function besideNeck(g:T.BufferGeometry){
 const was=g.attributes.rest,is=g.attributes.position;if(!was)return 0
 const known=beside.get(g);if(known!==undefined)return known
 const [gx,gy]=HAND,dx=fit.bit[0]-gx,dy=fit.bit[1]-gy,long=dx*dx+dy*dy;let room=0
 for(let i=0;i<is.count;i++){
  const x=was.getX(i)-gx,y=was.getY(i)-gy,u=(x*dx+y*dy)/long;if(u<.18||u>.76||Math.abs(x*dy-y*dx)>.10*Math.sqrt(long))continue
  room=Math.max(room,(Math.abs(is.getZ(i))-Math.abs(was.getZ(i)))/Math.sin(Math.PI*u))
 }
 beside.set(g,room);return room
}
// The hand on the standing horse, gripR in rig-points.ts.
const HAND=[.405,1.818] as const
