// Stands and decks as a show puts them up for a week or keeps them for a season: rows of aluminium planks on
// steel trusses with benches or tip-up seats, raised terraces with a painted front and a railing, scaffold
// towers for the cameras. Everything stands on a face: u along its front, o out of it to the ring.
//
//   bleacher(k,{x,z,yaw,long:20,rows:5,first:.45,up:.32,back:.78,seat:()=>0x1f3358,blocks:2})
//   deck(k,face,{u0:-10,u1:10,o0:-8,o1:0,h:1.2,wall:0x2c5a4a,rail:'flr'})
import {Face} from '../joinery'
import type {P3} from '../body'
import {paint} from '../surfaces'
import {laced,printed} from './laced'
import {alloy,railing} from './pavilion'
import {taken} from '../parts'
import type {Works} from './works'

const {floor,max,min,round,PI}=Math
const plank=()=>paint('zinc',0x94999b),truss=()=>paint('zinc',0x868b8d)
export type Bleacher={
 x:number,z:number,yaw:number,long:number,rows:number,ground?:number,
 // Height of the first tread, rise and depth of a row, blocks between the stairs, width of a stair.
 first?:number,up?:number,back?:number,blocks?:number,aisle?:number
 // Tip-up seats have a colour, a bench has none.
 seat?:(u:number,row:number)=>number,pitch?:number,full?:number
 // What closes the front, the sides and the back: cloth or boards in a colour, or nothing.
 front?:number,sides?:number,rail?:number,stair?:number,frontRail?:boolean
 // Places kept free: u from, u to, row from.
 free?:readonly (readonly [number,number,number])[]
}
export function bleacher(k:Works,p:Bleacher){
 const {b,low}=k,y=p.ground??0,f=new Face(b,p.x,y,p.z,p.yaw),first=p.first??.42,up=p.up??.31,back=p.back??.76,blocks=p.blocks??1,aisle=p.aisle??1.2,L=p.long/2,full=p.full??.95,pitch=p.pitch??(p.seat?.53:.47)
 const ty=(j:number)=>first+j*up,zo=(j:number)=>-j*back,B=(p.long-aisle*(blocks-1))/blocks,start=(i:number)=>-L+i*(B+aisle),A=plank(),step=paint('steel',p.stair??0x9a9fa1),bar=paint('steel',p.rail??0x9ba1a3)
 for(let i=0;i<blocks;i++){
  const u0=start(i),u1=u0+B
  for(let j=0;j<p.rows;j++){
   const v=ty(j),o=zo(j),free=(p.free??[]).some(q=>j>=q[2]&&u0>=q[0]-.1&&u1<=q[1]+.1)
   // Two foot planks with a gap between them, and a riser that keeps bags from falling through.
   f.box(A,u0,u1,v-.045,v,o-back*.52,o,low?'kb':'b');f.box(A,u0,u1,v-.045,v,o-back,o-back*.54,low?'kb':'b')
   if(j)f.sheet(A,u0,v-up+.02,u1,v-.05,o-.012,'u')
   if(!p.seat){for(const d of low?[.5]:[.42,.58])f.box(A,u0+.05,u1-.05,v+.40,v+.44,o-back*d-.07,o-back*d+.07,'');if(!low)for(let q=0,n=max(1,round(B/1.8));q<=n;q++)f.box(truss(),u0+.05+(B-.1)*q/n-.03,u0+.05+(B-.1)*q/n+.03,v,v+.4,o-back*.53,o-back*.47,'b')}
   if(free)continue
   const n=floor((B-.12)/pitch);let here=k.r()<full,left=1+floor(k.r()*4)
   for(let q=0;q<n;q++){
    const u=u0+B/2+(q-(n-1)/2)*pitch,[x,Y,z]=f.at(u,v,o-back*.56);if(p.seat)k.seats.push([x,Y,z,p.yaw,p.seat(u,j),k.open(x,Y+.5,z,0,1,0)])
    if(--left<0){left=floor(k.r()*4);here=k.r()<full}
    if(here&&taken(low,q,j))k.person(...f.at(u,v-(p.seat?0:.02),o-back*(p.seat?.52:.44)),true,p.yaw)
   }
  }
 }
 // Trusses every two metres: legs, a rake and one diagonal.
 const top=ty(p.rows-1),deep=p.rows*back,n=max(1,round(p.long/(low?4:2.1)))
 for(let i=0;i<=n;i++){const u=-L+.06+(p.long-.12)*i/n,T=truss();b.bar(T,f.at(u,first-.09,0),f.at(u,top-.09,-deep+back),.06,.09,false);if(!low){for(let j=0;j<p.rows;j+=2)b.pipe(T,[f.at(u,0,zo(j)-back*.5),f.at(u,ty(j)-.06,zo(j)-back*.5)],.025,5);b.pipe(T,[f.at(u,.06,-.2),f.at(u,.06,-deep+.1)],.022,5);if(i%2===0)b.pipe(T,[f.at(u,.1,-deep+.2),f.at(u,ty(1),-back)],.018,4)}}
 // Stairs between the blocks: half steps with a dark edge, a rail in the middle.
 for(let i=1;i<blocks;i++){
  const u=start(i)-aisle/2;f.box(step,u-aisle/2,u+aisle/2,first/2-.03,first/2,-.02,.36,'b')
  for(let j=0;j<p.rows;j++){const v=ty(j),o=zo(j);f.box(step,u-aisle/2,u+aisle/2,v-.05,v,o-back,o,'b');if(j<p.rows-1)f.box(step,u-aisle/2,u+aisle/2,v,v+up/2,o-back,o-back*.5,'bk');if(!low){f.box(paint('fibre',0x2a2c2d),u-aisle/2+.03,u+aisle/2-.03,v+.001,v+.006,o-.06,o-.01,'bk')}}
  if(!low&&p.rows>3)for(let j=1;j+1<p.rows;j+=3){const e=min(p.rows-1,j+2);b.pipe(bar,[f.at(u,ty(j),zo(j)-.3),f.at(u,ty(j)+.92,zo(j)-.3),f.at(u,ty(e)+.92,zo(e)-.3),f.at(u,ty(e),zo(e)-.3)],.022,6)}
 }
 // Rails: along the back and both ends, sometimes the front.
 const H=top+1.02,post=(u:number,v:number,o:number,h:number)=>b.pipe(bar,[f.at(u,v,o),f.at(u,v+h,o)],.022,low?4:6)
 for(const s of [-1,1]){const u=s*(L-.02),P0=f.at(u,first+.95,-.05),P1=f.at(u,H,-deep+.06);b.pipe(bar,[P0,P1],.024,low?4:6);b.pipe(bar,[f.at(u,first+.5,-.05),f.at(u,top+.55,-deep+.06)],.018,4);for(let j=0;j<=p.rows;j+=2){const t=min(1,j/p.rows);post(u,first+(top-first)*t,-.05+(-deep+.11)*t,.97)}
  if(p.sides!==undefined)b.leaf(paint('canvas',p.sides),f.at(s*L,0,0),f.at(s*L,0,-deep),f.at(s*L,top,-deep),f.at(s*L,first,0),f.way(0,1))}
 for(let i=0,m=max(1,round(p.long/2.1));i<=m;i++)post(-L+.03+(p.long-.06)*i/m,top,-deep+.05,1.02)
 for(const v of [.35,.68,1.02])b.pipe(bar,[f.at(-L,top+v,-deep+.05),f.at(L,top+v,-deep+.05)],v>1?.024:.016,low?4:6)
 if(p.frontRail)railing(k,f,-L,L,first,.02,p.rail??0x1b1d1f)
 if(p.front!==undefined)f.box(paint('timber',p.front),-L,L,0,first-.04,-.03,.03,'b')
 if(p.sides!==undefined)f.box(paint('canvas',p.sides),-L,L,.02,top,-deep-.02,-deep,'bt')
 return {f,top,deep}
}
export type Deck={u0:number,u1:number,o0:number,o1:number,h:number,wall:number,foot?:number,floor?:number,coping?:number,wallAs?:'render'|'timber'|'canvas'|'concrete',rail?:string,railColour?:number,railHeight?:number}
// rail names the sides that have a railing: f front, b back, l and r. With a foot it is a floor over something else.
export function deck(k:Works,f:Face,p:Deck){
 const {b,low}=k,W=paint(p.wallAs??'render',p.wall),{u0,u1,o0,o1,h}=p
 f.box(W,u0,u1,p.foot??0,h-.08,o0,o1,p.foot?'t':'bt');f.box(paint('timber',p.floor??0x8f8a80),u0-.05,u1+.05,h-.08,h,o0-.05,o1+.05,'b')
 if(p.coping!==undefined)f.box(paint('timber',p.coping),u0-.07,u1+.07,h-.16,h+.02,o1,o1+.08,'k')
 const rail=p.rail??'',c=p.railColour,H=p.railHeight,side=(at:P3,turn:number)=>new Face(b,...at,f.yaw+turn)
 if(rail.includes('f'))railing(k,f,u0+.05,u1-.05,h,o1-.08,c,H);if(rail.includes('b'))railing(k,side(f.at((u0+u1)/2,0,o0),PI),-(u1-u0)/2+.05,(u1-u0)/2-.05,h,-.08,c,H)
 if(rail.includes('r'))railing(k,side(f.at(u1,0,(o0+o1)/2),PI/2),-(o1-o0)/2+.05,(o1-o0)/2-.05,h,-.08,c,H);if(rail.includes('l'))railing(k,side(f.at(u0,0,(o0+o1)/2),-PI/2),-(o1-o0)/2+.05,(o1-o0)/2-.05,h,-.08,c,H)
 if(!low)for(let i=1,n=round((u1-u0)/2.44);i<n;i++)f.box(paint('timber',0x3b3a37),u0+(u1-u0)*i/n-.006,u0+(u1-u0)*i/n+.006,h+.001,h+.003,o0,o1,'bkflr')
}
// Steps up to a deck: n treads out of the face, with a rail on both sides.
export function steps(k:Works,f:Face,u:number,w:number,h:number,o:number,c=0x8f8a80,railColour=0x1b1d1f){
 const n=max(1,round(h/.17)),m=paint('timber',c),{b,low}=k;for(let i=0;i<n;i++){const v=h*(n-i)/(n+1),q=o+.29*(i+1);f.box(m,u-w/2,u+w/2,low?0:v-.05,v,q-.31,q,'b')}
 for(const s of [-1,1]){const e=o+.29*n,r=paint('steel',railColour),x=u+s*(w/2+.02);b.bar(m,f.at(x,h-.12,o),f.at(x,.02,e),.05,.24,false);b.pipe(r,[f.at(x,h,o+.03),f.at(x,h+.95,o+.03),f.at(x,h/(n+1)+.95,e-.05),f.at(x,h/(n+1),e-.05)],.021,low?4:6);if(!low)for(let i=1;i<n;i++)b.pipe(r,[f.at(x,h*(1-i/(n+1)),o+.29*i),f.at(x,h*(1-i/(n+1))+.93,o+.29*i)],.009,4)}
}
// A camera for television on three legs: the long lens with its hood, the box behind it, the finder on top of it and two
// handles. Whoever works it stands behind, so it begins half a metre before the point it is given.
function camera(k:Works,f:Face){
 const {b,low}=k,B=paint('fibre',0x17181a),G=paint('fibre',0x34373a),o=.58,y=1.42
 for(let i=0;i<3;i++){const a=PI/3+i*2*PI/3;b.pipe(B,[f.at(0,y-.16,o),f.at(.42*Math.sin(a),0,o+.42*Math.cos(a))],.02,4)}
 f.box(B,-.09,.09,y-.18,y-.08,o-.1,o+.1,'b');f.box(G,-.12,.12,y-.08,y+.20,o-.30,o+.12,'b');f.box(B,-.13,.13,y-.07,y+.19,o+.12,o+.62,'b');if(low)return
 f.box(B,-.145,.145,y-.09,y+.21,o+.62,o+.74,'b');f.box(B,-.10,.10,y+.24,y+.38,o-.22,o-.04,'b');for(const e of [-1,1])b.pipe(B,[f.at(e*.13,y-.06,o-.2),f.at(e*.22,y-.16,o-.48)],.012,4)
}
// A tower of scaffold tubes: decks at the heights given, braces, a ladder, a roof of cloth over the last.
export function tower(k:Works,p:{x:number,z:number,yaw:number,w:number,d:number,decks:readonly number[],roof?:number,skirt?:number,signs?:readonly (number[]|undefined)[],crew?:readonly (readonly [u:number,o:number,turn:number])[],cameras?:boolean}){
 const {b,low}=k,f=new Face(b,p.x,0,p.z,p.yaw),T=alloy(),W=p.w/2,D=p.d/2,last=p.decks[p.decks.length-1],H=last+(p.roof?2.35:1.05),tube=(a:P3,c:P3,r=.024)=>b.pipe(T,[a,c],r,low?4:6)
 for(const u of [-W,W])for(const o of [-D,D]){tube(f.at(u,.0,o),f.at(u,H,o));f.box(paint('zinc',0x8f9598),u-.1,u+.1,0,.012,o-.1,o+.1,'b')}
 let from=.25;for(const v of [...p.decks,last+1.0]){for(const s of [-1,1]){tube(f.at(-W,v,s*D),f.at(W,v,s*D));tube(f.at(s*W,v,-D),f.at(s*W,v,D))}
  if(v<=last){f.box(paint('timber',0x8a7a60),-W,W,v,v+.045,-D,D,'');for(const s of [-1,1]){tube(f.at(-W,from,s*D),f.at(W,v,s*D),.02);if(!low)tube(f.at(s*W,v,-D),f.at(s*W,from,D),.02)}from=v+.05}}
 for(const v of [.5])for(const s of [-1,1]){tube(f.at(-W,last+v,s*D),f.at(W,last+v,s*D),.02);tube(f.at(s*W,last+v,-D),f.at(s*W,last+v,D),.02)}
 /* Dark cloth is woven so close that no sun comes through it. */if(p.skirt!==undefined){const S=paint((p.skirt>>8&255)<0x60?'fibre':'canvas',p.skirt);for(const [i,[g,l]] of ([[f.turned(0,0,D+.07,0),W],[f.turned(W+.07,0,0,PI/2),D],[f.turned(0,0,-D-.07,PI),W],[f.turned(-W-.07,0,0,-PI/2),D]] as const).entries()){laced(g,S,-l,l,last-.55,last+1.0,0,{low,slack:1.7,both:true,hem:true});const pic=p.signs?.[i];if(pic)printed(k.print,g,-l,l,last-.55,last+1.0,.009,pic,{low,slack:1.7,hem:true});if(!low)for(let u=-l+.12;u<l;u+=.46)g.box(T,u-.012,u+.012,last+.965,last+1.03,-.09,.012,'')}}
 if(p.roof!==undefined){const C=paint('canvas',p.roof),e=.25,a=f.at(-W-e,H,D+e),c=f.at(W+e,H,D+e),d=f.at(W+e,H,-D-e),g=f.at(-W-e,H,-D-e),q=f.at(0,H+.7,0);for(const [s,t] of [[a,c],[c,d],[d,g],[g,a]] as const){b.tri(C,s,t,q);b.tri(C,t,s,q);b.leaf(C,[s[0],s[1]-.2,s[2]],[t[0],t[1]-.2,t[2]],t,s,[0,1,0])}}
 if(!low){for(const s of [-1,1])tube(f.at(-W-.12,0,s*.2),f.at(-W-.12,last+1,s*.2),.018);for(let v=.3;v<last;v+=.3)tube(f.at(-W-.12,v,-.2),f.at(-W-.12,v,.2),.012)}
 for(const [i,[u,o,t]] of (p.crew??[]).entries()){k.person(...f.at(u,last+.05,o),false,p.yaw+t);if(p.cameras||!i)camera(k,f.turned(u,last+.05,o,t))}
 return f
}
