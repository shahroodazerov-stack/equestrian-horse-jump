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
// Every number is 0 on the horse the game began with, and then only his head is bent: by the mean of
// the photographs (head-mean.ts), which every horse gets before its own numbers. 1 is a lot for its
// breed, most horses stay within a half. Any mixture is allowed.
import * as T from 'three'
import {derivedIn,numbersIn} from '../engine/kept'
import {clip} from '../mesh'
import {fit} from '../fit'
import {seeded,type HorseRecord} from '../../content/horse'
import type {Horse} from '../../content/wardrobe'
import {known,marksOf,owned} from './marks'
import {careFrom,keptAs} from './care'
import {mean} from './head-mean'
import {boned,lidded,winged} from './head-form'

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
 head:number      // longer from the eye to the nose, 6 cm
 coarse:number    // a heavy, deep head; below 0 a narrow, fine one
 brow:number      // broad between the eyes
 face:number      // the line of the nose: below 0 dished, above 0 roman
 // A groom knows each of his horses by the head alone, in the dark of the aisle. This is what he goes by.
 dry:number       // bone and hollows under a thin skin; below 0 all of it is soft and filled
 jowl:number      // a round, deep cheek; below 0 a flat one
 muzzle:number    // square and deep; below 0 it tapers to a small one
 nostril:number   // large
 lip:number       // a full lower lip and chin; below 0 small and tight
 throat:number    // thick where the head is set on; below 0 clean cut
 poll:number      // the poll stands up behind the ears
 eye:number       // a large eye; below 0 a small one
 low:number       // the eye sits farther down the face
 bulge:number     // and stands out; below 0 it lies deep under the brow
 ear:number       // long ears, below 0 short ones
 shell:number     // wide ears, below 0 narrow
 apart:number     // set wide apart and low; below 0 close together on top of the head
 tips:number      // the tips turn in to each other
 // How he looks when he feels nothing in particular: ears.ts, face-skin.ts and eyes.ts begin from here.
 lid:number       // a heavy upper lid; below 0 it stands wide open
 worry:number     // the lid is drawn up into a corner, and a little white shows behind
 slack:number     // the lower lip hangs, 0 to 1
 lop:number       // the ears hang out to the side; below 0 they stand straight up
 turned:number    // and their openings look outwards; below 0 straight ahead
 listens:number   // one ear always a little behind him, the left one; below 0 the right one
 age:number       // hollows over the eyes, a back that has dropped
 feather:number   // long hair on heels and fetlocks, 0 to 1
 work:number      // what training puts on: neck before the withers, loin, croup, buttock; below 0 it is missing there
}
export const standard:Readonly<Build>=Object.freeze({neck:0,crest:0,reach:0,belly:0,tuck:0,girth:0,barrel:0,chest:0,withers:0,topline:0,quarters:0,hip:0,croup:0,bone:0,head:0,coarse:0,brow:0,face:0,dry:0,jowl:0,muzzle:0,nostril:0,lip:0,throat:0,poll:0,eye:0,low:0,bulge:0,ear:0,shell:0,apart:0,tips:0,lid:0,worry:0,slack:0,lop:0,turned:0,listens:0,age:0,feather:0,work:0})
const of=(b:Partial<Build>):Readonly<Build>=>Object.freeze({...standard,...b})
// The three frames that a horse person tells apart as black outlines.
export const breeds={
 warmblood:standard,
 thoroughbred:of({neck:-.85,crest:-.55,reach:.75,belly:-.5,tuck:1,girth:.75,barrel:-.6,chest:-.6,withers:.9,topline:-.25,quarters:-.7,hip:1,croup:.15,bone:-.8,head:.4,coarse:-.6,brow:-.3,dry:.8,jowl:-.3,muzzle:-.35,nostril:.6,throat:-.7,ear:.35,shell:-.3,apart:-.4}),
 pony:of({neck:1,crest:1,reach:-1,belly:.95,tuck:-.6,girth:.1,barrel:1,chest:1,withers:-.6,topline:.7,quarters:1,hip:-.4,croup:-1,bone:1,head:-.85,coarse:.35,brow:1,face:-.15,dry:-.6,jowl:.2,muzzle:.2,throat:.7,eye:.3,ear:-.9,shell:.1,apart:.2,feather:.8})
}
export type Breed=keyof typeof breeds
export const blend=(a:Readonly<Build>,b:Readonly<Build>,t:number):Build=>Object.fromEntries((Object.keys(standard) as (keyof Build)[]).map(k=>[k,a[k]+(b[k]-a[k])*t])) as Build
const from=(breed:Breed,share:number,own:Partial<Build>)=>of({...blend(standard,breeds[breed],share),...own})
// The six everybody knows, in the order of mounts. Their ways of going are in style-table.ts.
export const builds:readonly Readonly<Build>[]=[
 // Thalia: the pattern. A noble, balanced head with a straight nose.
 standard,
 // Orion: long and lean. A long dry narrow head with a high bridge, every bone to be seen, big nostrils, long ears close together.
 from('thoroughbred',.95,{girth:.9,head:.75,coarse:-.80,brow:-.85,face:.42,dry:1,jowl:-.55,muzzle:0,nostril:.85,lip:-.2,throat:-.9,poll:.35,eye:-.05,low:-.35,ear:.85,shell:-.55,apart:-.95,tips:.25,lid:-.1,lop:-.6,turned:-.3}),
 // Sienna: small and compact. A short head, broad between big dark eyes that sit low, a little dished, a square soft muzzle, small ears turned in.
 from('pony',.42,{neck:.10,crest:.35,belly:.1,tuck:.2,barrel:.25,reach:-.585,bone:-.15,feather:0,quarters:.55,head:-.62,coarse:-.02,brow:.42,face:-.62,dry:.25,jowl:.30,muzzle:.22,nostril:.55,lip:.10,throat:-.6,poll:-.2,eye:.42,low:.45,bulge:.10,ear:-.75,shell:-.05,apart:.1,tips:1,lid:-.05,lop:-.45,turned:-.2}),
 // Selene: round, a schooled topline. A long quiet head with a straight, strong nose, a deep soft cheek, large ears that hang a little, and a calm eye under a heavy lid.
 of({neck:.40,crest:.95,reach:.2,topline:.8,quarters:.45,belly:.2,barrel:.2,face:.45,head:.30,coarse:.42,brow:.05,dry:-.35,jowl:.80,muzzle:.42,nostril:.40,lip:.50,throat:1,poll:.8,eye:.15,low:-.10,bulge:-.05,ear:.40,shell:.55,apart:.60,tips:.30,lid:.85,slack:.12,lop:.75,turned:.45}),
 // Mistral: heavy, big bone. A long deep head with a roman nose, a square muzzle with a big lip that hangs, a small deep eye, wide ears that hang out.
 from('pony',.62,{neck:.9,crest:.6,reach:-.15,belly:.9,bone:1,croup:-.6,feather:.35,head:.75,coarse:.85,brow:.1,face:1.15,dry:-.1,jowl:.55,muzzle:.72,nostril:.25,lip:.62,throat:1,poll:-.4,eye:-.95,low:-.45,bulge:-1,ear:.25,shell:.9,apart:.6,tips:-.2,lid:.45,slack:.60,lop:.9,turned:.5}),
 // Vesper: dry and tight, high behind. A short wedge from the broad forehead to a small shut mouth, dished, the worried eye, ears wide apart that are never still.
 from('thoroughbred',.55,{withers:.8,topline:-.6,neck:-.35,crest:-.35,reach:.35,croup:.5,head:-.10,coarse:-.02,brow:.12,face:-.45,dry:.60,jowl:-.25,muzzle:-.12,nostril:.45,lip:-.45,throat:-.8,poll:.1,eye:.12,low:-.35,bulge:.20,ear:.35,shell:.05,apart:.30,tips:.45,lid:-.6,worry:1,lop:-.1,listens:.9})
]
builds.forEach((b,i)=>owned(b,known[i]))
const own:readonly (readonly [keyof Build,number])[]=[['dry',.8],['jowl',.8],['muzzle',.9],['nostril',.8],['lip',.9],['throat',.5],['poll',.7],['eye',.9],['low',.8],['bulge',.7],['ear',1],['shell',.9],['apart',.9],['tips',.9],['lid',.7],['worry',.6],['slack',.4],['lop',.8],['turned',.8],['listens',.8]]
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
 b.work=within((h.training.strength-58)/25);b.topline+=.8*fitness+dice(.2);b.quarters+=.35*fitness+dice(.25);b.bone+=dice(.4);b.head+=dice(.5);b.brow+=dice(.5);b.face+=dice(.85);b.croup+=dice(.5);b.withers+=dice(.3)
 b.age=clip((h.age-13)/11);b.topline-=.6*b.age
 // The head is his own: two of one shape in one yard have another eye, another ear and another mouth. A stallion has the
 // cheek of a stallion and a mare the finer head. Years let the lip and the lid hang and bring the bones out.
 for(const [k,by] of own)b[k]+=dice(by)
 const he=h.sex===2,she=h.sex===0;b.jowl+=he?.50:she?-.12:0;b.coarse+=he?.15:she?-.18:0;b.muzzle-=she?.15:0;b.throat+=he?.25:she?-.1:0;b.worry-=.25
 b.dry+=.55*b.age;b.lid+=.35*b.age;b.slack+=.55*b.age-.15;b.lop+=.25*b.age;b.lip+=.3*b.age
 for(const k in b)b[k as keyof Build]=within(b[k as keyof Build],-1.1,1.15)
 // Its scars and whorls come with its number, so whoever wears this body wears them too.
 b.lip=within(b.lip,-1,.45);b.muzzle=within(b.muzzle,-.5,.65);b.low=within(b.low,-.9,1);b.jowl=within(b.jowl,-1,1);b.lid=within(b.lid,-1,1);b.coarse=within(b.coarse,-.7,1);b.nostril=within(b.nostril,-.15,1);b.feather=clip(b.feather);b.slack=clip(b.slack);b.worry=clip(b.worry);return keptAs(owned(b,marksOf(h.id,(h as {name?:string}).name)),careFrom(h))
}
// No number of his own: trunk and legs are the sculpture as it is.
export const plainBody=(b:Readonly<Build>):boolean=>b===standard||(Object.values(b) as number[]).every(v=>v===0)
// Whether this body leaves a geometry as it is: no number, and no part of it on the head or the upper neck.
const heads_=new WeakMap<T.BufferGeometry,boolean>()
function onHead(g:T.BufferGeometry){let on=heads_.get(g);if(on===undefined){const p=g.attributes.position;on=false;for(let i=0;i<p.count&&!on;i++)on=p.getX(i)+.35*(p.getY(i)-1.75)>1&&p.getY(i)>1||p.getX(i)>.60&&p.getY(i)>1.5;heads_.set(g,on)}return on}

const S=(x:number,a:number,b:number)=>{let t=(x-a)/(b-a);t=t<0?0:t>1?1:t;return t*t*(3-2*t)}
const G=(x:number,m:number,w:number)=>{const t=(x-m)/w;return t*t>18?0:Math.exp(-t*t)}
// A straight line that starts softly at 0.
const soft=(x:number,w:number)=>x<=0?0:x<w?x*x/(2*w):x-w/2
const {SQRT1_2:q2,abs,sign}=Math,long=.735
// The head. The big forms, how long, deep, broad and dished it is, run over the whole of it. The globe of the eye is a ball
// and the ear a shell with a bridle behind it: there the big forms only carry them along, by what they do in the middle of
// the eye and at the root of the ear. So a lid lies on its ball on every head, and then eye and ear get their own size and place.
const F=[0,0,0],M=[0,0,0],L=[0,0,0],[EX,EY]=fit.eye,EZ=abs(fit.eye[2]),[RX,RY]=fit.ear,RZ=abs(fit.ear[2])
// The ear as in ears.ts: along it, where it opens, and across, which is in towards the other ear.
const A=[.67159,.686069,.27976],O=[.6419,-.7273,.2428],I=[A[1]*O[2]-A[2]*O[1],A[2]*O[0]-A[0]*O[2],A[0]*O[1]-A[1]*O[0]]
const seg=(x:number,y:number,a:number,b:number,c:number,d:number)=>{const p=c-a,q=d-b;let t=((x-a)*p+(y-b)*q)/(p*p+q*q);t=t<0?0:t>1?1:t;const u=x-a-p*t,v=y-b-q*t;return Math.sqrt(u*u+v*v)}
function skull(b:Readonly<Build>,X:number,Y:number,Z:number,side:number,face:number){
 const w=sign(Z),ex=X-EX,ey=Y-EY,ez=side-EZ,er=Math.sqrt(ex*ex+ey*ey+ez*ez),eye=1-S(er,.036,.102),place=(1-S(er,.030,.125))*S(side,0,.05),ride=1-S(er,.034,.118)
 const rx=X-RX,ry=Y-RY,rz=side-RZ,u=rx*A[0]+ry*A[1]+rz*A[2],v=rx*O[0]+ry*O[1]+rz*O[2],i=rx*I[0]+ry*I[1]+rz*I[2]
 let root=0,ear=0;if(Y>1.90&&side>.005){const past=u<0?u:u>.16?u-.16:0,far=Math.sqrt(past*past+v*v+i*i);ear=S(u,-.012,.030)*(1-S(far,.062,.098));root=ear+(1-ear)*(1-S(far,.030,.084))}
 const x=X-ride*ex-root*rx,y=Y-ride*ey-root*ry,a=side-ride*ez-root*rz,z=w*a
 // t runs down the face from the forehead to the lips, k from the jaw to the nose.
 const t=(x-1.16)*.64-(y-1.93)*.768,k=(x-1.16)*.768+(y-1.93)*.64,down=S(t,.02,.24),mouth=S(t,.25,.46),nose=S(k,-.09,.03)
 const along=.185*b.head*soft(t-.10,.12)
 const roman=b.face>0?.024*G(t,.255,.115)*nose-.013*G(t,.47,.07)*S(k,-.09,.02):.021*G(t,.275,.085)*nose-.009*G(t,.46,.07)*S(k,-.07,.02)
 const across=.15*b.coarse*(k+.07)*down+b.face*roman-.010*(b.brow>0&&k<-.05?b.brow*G(t,.10,.13)*S(-k,.05,.20):0)+.16*b.muzzle*(k+.105)*mouth
 let dx=.64*along+.768*across,dy=-.768*along+.64*across,dz=z*(.13*b.coarse*down+.17*b.brow*G(t,.05,.17)+.19*b.muzzle*mouth+.14*b.jowl*G(t,.15,.10)*S(-k,-.01,.12))-w*.010*b.age*G(x,1.208,.026)*G(y,1.927,.030)*S(a,.03,.07)
 if(b.dry&&a>.018&&k>-.17){
  // The crest under the eye, and the hollow over it. The flat before the crest and the hollow under it are wide and shallow:
  // as narrow as the crest they were three ridges side by side, and he looked as if he melted.
  const on=S(a,.018,.050),c=seg(x,y,1.186,1.850,1.250,1.745),d=seg(x,y,1.250,1.745,1.284,1.680),m=Math.min(c,d)
  dz+=w*on*b.dry*(.0032*G(m,0,.0150)-.0030*G(seg(x,y,1.310,1.770,1.378,1.605),0,.030)-.0024*G(seg(x,y,1.240,1.650,1.330,1.632),0,.026)-.0070*G(x,1.206,.025)*G(y,1.924,.028))
 }
 if(b.lip&&x>1.22&&y<1.62){
  // Along the line of the lips and down from it: the upper one keeps its edge.
  const s=(x-1.300)*.727-(y-1.522)*.687,q=-(x-1.300)*.687-(y-1.522)*.727,by=b.lip*G(s,.088,.040)*S(q,-.012,.040)
  dx+=(.0060*.727-.0095*.687)*by;dy-=(.0060*.687+.0095*.727)*by;dz+=.10*z*by
 }
 // The lower edge of the nostril was a ledge with a groove under it, all the way to the front. On a living one it runs out
 // into the lip: the groove fills up, and the edge lies down into the floor of the hole.
 if(x>1.35&&y<1.53){const k=(cx:number,cy:number,cz:number,rx:number,ry:number,rz:number)=>Math.exp(-(((x-cx)/rx)**2)-((y-cy)/ry)**2-((a-cz)/rz)**2),fill=k(1.404,1.4655,.052,.022,.0085,.017),down=k(1.411,1.4835,.052,.017,.0085,.013)
  dx+=.0012*fill-.0008*down;dy+=-.0012*fill+.0002*down;dz+=w*(.0058*fill-.0036*down)}
 dz+=w*boned(x,y,a)*(1+.45*b.dry)
 if(X>1.36){winged(X,Y,side,L);dx+=L[0];dz+=w*L[2]}
 if(b.nostril&&x>1.35){const nx=x-1.4135,ny=y-1.512,nz=a-.050,by=b.nostril*(1-S(Math.sqrt(nx*nx+ny*ny+nz*nz),.012,.060));dx+=.30*nx*by;dy+=(.30*ny+.002)*by;dz+=w*(.26*nz+.0035)*by}
 if(place>0){
  const size=.19*b.eye*eye,low=.017*b.low*place;dx+=size*ex+.64*low;dy+=size*ey-.768*low;let out=size*ez+.0095*b.bulge*place
  if(eye>0&&(b.lid||b.worry)){
   // The upper lid goes round the ball, down like a curtain or up into a corner, and the two ends of the opening stay.
   const back=-.911*ex+.412*ey,up=.412*ex+.911*ey,at=Math.atan2(up,ez),on=S(at,-.12,.60)*(1-S(at,.78,1.46))*eye;if(on>0&&ez>-.01){
    const by=on*((b.lid>0?-.175:-.12)*b.lid+b.worry*(.24*G(back,-.010,.0105)-.13*G(back,.016,.013))),c=Math.cos(by)-1,s=Math.sin(by),du=up*c+ez*s;dx+=.412*du;dy+=.911*du;out+=ez*c-up*s
   }
  }
  if(er<.075){lidded(ex,ey,ez,1-.85*Math.min(1,abs(b.worry)+.7*abs(b.lid)+.3*Math.max(0,-b.eye)),L);dx+=L[0];dy+=L[1];out+=L[2]}
  dz+=w*out
 }
 if(root>0){
  // Seen from the saddle they are rooted nearly a neck's breadth apart. The sculpture had them a finger closer.
  dy-=.007*b.apart*root;let out=(.0165*b.apart+.0110)*root
  if(ear>0){
   const long=.30*b.ear*u*ear,wide=.32*b.shell*ear*S(u,.015,.085),tip=.026*b.tips*S(u,.045,.17)**2*ear-.006*b.tips*G(u,.06,.035)*ear
   dx+=long*A[0]+wide*(v*O[0]+i*I[0])+tip*I[0];dy+=long*A[1]+wide*(v*O[1]+i*I[1])+tip*I[1];out+=long*A[2]+wide*(v*O[2]+i*I[2])+tip*I[2]
  }
  dz+=w*out
 }
 // Before all of that the head of living horses. Round the eye its bend is one push, so the lids lie as they did; the ear goes along with its root.
 const near=1-S(er,.036,.052);mean(X-near*ex-root*rx,Y-near*ey-root*ry,side-near*ez-root*rz,M);F[0]=(dx+M[0])*face;F[1]=(dy+M[1])*face;F[2]=(dz+w*M[2])*face
}
const waist=.13,opens=.26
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
   const base=.028*b.work*G(s,.24,.24)*S(h,.03,.19)*rise
   // From the saddle he had a waist behind the jaw: 14 cm where a living neck has 16 to 18. The crest stays an edge.
   dz+=waist*z*G(s,.77,.19)*(1-S(h,.115,.190))*on
   // And at its foot the neck opens into the shoulders. Whoever sits behind it sees it grow towards him to twice of what it is behind
   // the ears, and past it on both sides the blades: here it came as a plank, 25 cm from the headpiece to the cloth.
   // It ends above the folds of skin at the back of the blade (y 1.34 to 1.40): widened as well, those stood on edge, black from the side.
   dz+=opens*z*G(s,.13,.22)*S(x,.43,.56)*(1-S(h,.100,.200))*S(h,-.16,0)*S(y,1.42,1.56)
   dx-=q2*(up+base);dy+=q2*(up+base);dz+=.30*b.crest*z*G(s,.56,.32)*S(h,.06,.17)*rise+.20*b.work*z*G(s,.26,.26)*S(h,-.02,.14)*rise
  }
  // Behind the ears and under the throat, where the head is set on.
  if(b.throat&&h<0){const by=b.throat*G(s,.70,.20)*(1-.8*face)*S(-h,.02,.15);dx+=q2*.026*by;dy-=q2*.026*by;dz+=.14*z*by}
  // The cheek is a disc, and it grows as one: pushed only downwards it got a corner.
  if(b.jowl){const px=x-1.150,py=y-1.775,far=Math.sqrt(px*px+py*py),k=(x-1.16)*.768+(y-1.93)*.64;if(far<.245&&k<-.045){const by=.165*b.jowl*(1-S(far,.115,.245))*S(-k,.045,.150)*S(1.93-y,0,.11);dx+=px*by;dy+=py*by}}
  if(b.poll)dy+=.016*b.poll*G(x,1.065,.065)*S(y,1.98,2.06)*(1-S(a,.03,.075))
  if(face>0){skull(b,x,y,z,a,face);dx+=F[0];dy+=F[1];dz+=F[2]}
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
  dy+=(.014*b.topline+.011*b.work-.022*b.age)*loin*S(y,1.42,1.56);dz+=(.07*b.topline+.035*b.work)*z*S(x,-.30,-.46)*S(y,1.34,1.50)
  if(x<-.28){
   const rump=S(x,-.36,-.58)*S(y,.84,1.06)
   dz+=z*(.17*b.quarters*G(y,1.13,.24)+.045*b.work*G(y,1.24,.28))*rump
   // The croup is a ridge with a hollow at each side until there is muscle on it.
   dy+=.013*b.work*G(x,-.64,.20)*S(y,1.40,1.54)*(.45+.55*G(a,.11,.08))
   dx-=.016*b.work*S(y,1.0,1.16)*S(y,1.50,1.34)*S(x,-.66,-.90)
   dx-=(.030*b.quarters*S(y,.98,1.12)*S(y,1.52,1.36)+.040*b.hip*S(y,.96,1.12))*S(x,-.62,-.90)
   dy+=.052*b.croup*S(x,-.40,-.88)*S(y,1.28,1.52)+.014*b.quarters*G(x,-.60,.16)*S(y,1.48,1.60)
  }
 }
 if(b.bone&&y<1.0&&a>.03){
  // Bone and sinew, thicker about the middle of the leg. The sole keeps its place.
  // Between the forelegs it begins gently: with a step there, skin under the breast lay on its back and one saw through him in six places.
  const ahead=x>0,c=ahead?(y>.544?.62-.13*(y-.544)/.406:y>.178?.612:.612+.079*(1-y/.178)):(y>.56?-.845+.335*(y-.56)/.395:y>.178?-.80-.045*(y-.178)/.382:-.80+.09*(1-y/.178))
  const on=S(y,.055,.13)*(1-S(y,ahead?.80:.74,ahead?.98:.93))*(1-S(abs(x-c),.12,.19))*S(a,.032,.095)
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
 if(!g.attributes.position||g.attributes.rest||plainBody(b)&&!onHead(g))return g
 const all=copies.get(g)??new Map<string,T.BufferGeometry>(),key=keyOf(b),known=all.get(key);copies.set(g,all)
 if(known)return known
 const p=g.attributes.position,n=g.attributes.normal,t=g.attributes.tangent,flow=g.attributes.flow,count=p.count
 const P=new Float32Array(3*count),N=n&&new Float32Array(3*count),Q=t&&new Float32Array(4*count),F=flow&&new Float32Array(3*count)
 const lift=over?.016*Math.min(1,Math.abs(b.belly)+Math.abs(b.barrel)+Math.abs(b.chest)+Math.abs(b.girth)):0
 const bend=()=>{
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
 }
 // A quarter of a second for each horse, and he stays the same horse.
 const outs=[P,N,Q,F].filter(a=>!!a);derivedIn('body',[numbersIn(g,'position','normal','tangent','flow'),b,lift],outs,bend,'mine')
 const s=new T.BufferGeometry();for(const [name,a] of Object.entries(g.attributes))s.setAttribute(name,a)
 s.setAttribute('position',new T.BufferAttribute(P,3));s.setAttribute('rest',p);if(N)s.setAttribute('normal',new T.BufferAttribute(N,3));if(Q)s.setAttribute('tangent',new T.BufferAttribute(Q,4));if(F)s.setAttribute('flow',new T.BufferAttribute(F,3))
 s.setIndex(g.index);s.setDrawRange(g.drawRange.start,g.drawRange.count);for(const q of g.groups)s.addGroup(q.start,q.count,q.materialIndex);s.userData={part:'body',...g.userData}
 all.set(key,s);return s
}
// The measured places of ears, eyes, bit and dock on this body.
export function fitOf(b:Readonly<Build>):typeof fit&{white?:number,bend?:(p:number[])=>[number,number,number]}{
 const at=(p:number[])=>moved(b,p),line=(list:number[][])=>list.map(([x,y])=>{const q=moved(b,[x,y,0]);return [q[0],q[1]]})
 // What eyes.ts wants to know besides: how large the ball is, how much white shows at rest, and where the lashes go.
 return {...fit,globe:fit.globe*(1+.19*b.eye),white:.38*b.worry,bend:at,ear:at(fit.ear),eye:at(fit.eye),jaw:at(fit.jaw),nostril:at(fit.nostril),mouth:at(fit.mouth),bit:at(fit.bit),dock:at(fit.dock),crest:line(fit.crest),back:line(fit.back)}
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
  // The edge of the jaw is of the head, and that carries the bit with it.
  if(was.getX(i)+.35*(was.getY(i)-1.75)>1)continue
  // Near the hand it hangs well outside of the neck, and the foot of the neck that opens there needs no room from it.
  const x=was.getX(i)-gx,y=was.getY(i)-gy,u=(x*dx+y*dy)/long;if(u<.36||u>.76||Math.abs(x*dy-y*dx)>.10*Math.sqrt(long))continue
  room=Math.max(room,(Math.abs(is.getZ(i))-Math.abs(was.getZ(i)))/Math.sin(Math.PI*u))
 }
 beside.set(g,room);return room
}
// The hand on the standing horse, gripR in rig-points.ts.
const HAND=[.405,1.818] as const
