// Houses, galleries and porches for a place, drawn on a face: u runs along
// the wall, v up it and o out of it. The same window or balcony then fits any
// wall of any house, however it is turned.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {pane} from '../glazing'
import {Body,along,type P3} from './body'
import {crest,lived,lot,settled} from './lived'
import type {Work} from './parts'
import {finishOf,habit,paint} from './surfaces'
import {distant} from './sward'

const {sin,cos,PI,hypot,max,min,round,atan2}=Math
export class Face{
 private c:number;private s:number
 constructor(readonly b:Body,readonly x:number,readonly y:number,readonly z:number,readonly yaw=0){this.c=cos(yaw);this.s=sin(yaw)}
 at(u:number,v:number,o=0):P3{return [this.x+this.c*u+this.s*o,this.y+v,this.z-this.s*u+this.c*o]}
 way(u:number,v:number,o=0):P3{return [this.c*u+this.s*o,v,-this.s*u+this.c*o]}
 // The next wall of the same house, seen from a point on this one.
 turned(u:number,v:number,o:number,by:number){return new Face(this.b,...this.at(u,v,o),this.yaw+by)}
 sheet(m:T.Material,u0:number,v0:number,u1:number,v1:number,o=0,lay:'u'|'v'='u'){if(habit.body&&finishOf(m)==='glass'&&v1-v0<9){this.b.pane(m,this.at(u0,v0,o),this.at(u1,v0,o),v1-v0);return}if(v1-v0>1.6)this.b.wall(m,this.yaw,this.at(u0,v0,o),this.at(u1,v0,o),this.y+v0,this.y+v1,lay==='u'?this.way(1,0):this.way(0,1));this.b.quad(m,this.at(u0,v0,o),this.at(u1,v0,o),this.at(u1,v1,o),this.at(u0,v1,o),lay==='u'?this.way(1,0):this.way(0,1))}
 // skip: l r, b t, k f as in Body.slab.
 box(m:T.Material,u0:number,u1:number,v0:number,v1:number,o0:number,o1:number,skip=''){
  const b=this.b,p=(i:number,j:number,k:number)=>this.at(i?u1:u0,j?v1:v0,k?o1:o0),w=u1-u0,h=v1-v0,d=o1-o0,l=w>=h&&w>=d?this.way(1,0):h>=d?this.way(0,1):this.way(0,0,1)
  if(h>1.6){if(!skip.includes('f'))b.wall(m,this.yaw,p(0,0,1),p(1,0,1),this.y+v0,this.y+v1,l);if(d>3){if(!skip.includes('r'))b.wall(m,this.yaw+PI/2,p(1,0,1),p(1,0,0),this.y+v0,this.y+v1,l);if(!skip.includes('l'))b.wall(m,this.yaw-PI/2,p(0,0,0),p(0,0,1),this.y+v0,this.y+v1,l)}}
  if(!skip.includes('f')){if(habit.body&&h>.5&&h<9&&w>.3&&finishOf(m)==='glass')b.pane(m,p(0,0,1),p(1,0,1),h);else b.quad(m,p(0,0,1),p(1,0,1),p(1,1,1),p(0,1,1),l)}
  if(!skip.includes('k'))b.quad(m,p(1,0,0),p(0,0,0),p(0,1,0),p(1,1,0),l)
  if(!skip.includes('t'))b.quad(m,p(0,1,1),p(1,1,1),p(1,1,0),p(0,1,0),l)
  if(!skip.includes('b'))b.quad(m,p(0,0,0),p(1,0,0),p(1,0,1),p(0,0,1),l)
  if(!skip.includes('r'))b.quad(m,p(1,0,1),p(1,0,0),p(1,1,0),p(1,1,1),l)
  if(!skip.includes('l'))b.quad(m,p(0,0,0),p(0,0,1),p(0,1,1),p(0,1,0),l)
 }
 // Lapped boards, each a little proud of the one above. top cuts them under a gable.
 boards(m:T.Material,u0:number,u1:number,v0:number,v1:number,o=0,step=.19,top?:(u:number)=>number){
  const n=max(1,round((v1-v0)/step)),h=(v1-v0)/n,l=this.way(1,0)
  for(let i=0;i<n;i++){
   const a=v0+i*h,c=a+h;let p=u0,q=u1
   if(top){const mid=(u0+u1)/2,room=(u:number)=>top(u)>=c-.001;if(!room(mid))break;if(!room(p)){let g=mid;for(let k=0;k<14;k++){const f=(p+g)/2;if(room(f))g=f;else p=f}p=g}q=u1-(p-u0)}
   // Each board has weathered by itself, and here and there one is new.
   const t=habit.low?1:1-habit.age*(.09*lot([u0+this.x,i,v0+this.z])+(lot([i,u0+this.z,o])<.04?.13:0));if(!habit.low)this.b.hue=[t,t*.998,t*.99]
   this.b.quad(m,this.at(p,a,o+.028),this.at(q,a,o+.028),this.at(q,c,o+.006),this.at(p,c,o+.006),l);this.b.quad(m,this.at(p,a,o),this.at(q,a,o),this.at(q,a,o+.028),this.at(p,a,o+.028),l);if(!habit.low)this.b.hue=undefined
  }
 }
 // A window with its frame, glazing bars and sill. rooms: a room behind the glass.
 window(k:Work,u:number,v:number,w:number,h:number,o:{frame?:T.Material,bars?:[number,number],out?:number,wide?:number,sill?:boolean,head?:number,clear?:boolean}={}){
  const m=o.frame??paint('timber',0xf1efe7),z=o.out??.03,t=o.wide??.09,[nx,ny]=o.bars??[2,2]
  const g=new T.Group();g.position.set(...this.at(u,v+h/2,z-.02));g.rotation.y=this.yaw;(o.clear?k.glass:k.rooms).add(g);pane(g,0x5d747c,0,0,0,w,h,.02)
  const side=habit.low?'ktb':'k';this.box(m,u-w/2-t,u-w/2,v-t,v+h+t,0,z+.05,side);this.box(m,u+w/2,u+w/2+t,v-t,v+h+t,0,z+.05,side);this.box(m,u-w/2,u+w/2,v+h,v+h+t+(o.head??0),0,z+.05,'klr');this.box(m,u-w/2,u+w/2,v-t,v,0,z+.05,'klr')
  for(let i=1;i<nx;i++)this.box(m,u-w/2+i*w/nx-.018,u-w/2+i*w/nx+.018,v,v+h,z,z+.035,'ktb');for(let i=1;i<ny;i++)this.box(m,u-w/2,u+w/2,v+i*h/ny-.018,v+i*h/ny+.018,z,z+.035,'klr')
  if(o.sill!==false)this.box(m,u-w/2-t-.06,u+w/2+t+.06,v-t-.07,v-t,0,z+.14,'k')
  if(!o.clear)lived(this,u,v,w,h,z,true)
 }
 // A round head over a window: a fan of bars in dark glass, and the stones around it.
 fan(u:number,v:number,r:number,o:{frame:T.Material,stone?:T.Material,out?:number,wide?:number,rise?:number,n?:number,bars?:number}){
  const n=o.n??10,z=o.out??.03,q=o.rise??1,P=(R:number,t:number,k:number)=>this.at(u-R*cos(t),v+R*q*sin(t),k),G=paint('glass',0x26343c),l=this.way(1,0),R=r+(o.wide??.3)
  for(let i=0;i<n;i++){const a=PI*i/n,c=PI*(i+1)/n;this.b.tri(G,this.at(u,v,z),P(r,c,z),P(r,a,z),l);this.b.quad(o.frame,P(r-.1,a,z+.05),P(r-.1,c,z+.05),P(r,c,z+.05),P(r,a,z+.05));if(o.stone){this.b.quad(o.stone,P(r,a,z+.1),P(r,c,z+.1),P(R,c,z+.1),P(R,a,z+.1));this.b.quad(o.stone,P(R,a,z+.1),P(R,c,z+.1),P(R,c,0),P(R,a,0));this.b.quad(o.stone,P(r,c,z+.1),P(r,a,z+.1),P(r,a,z-.05),P(r,c,z-.05))}}
  const k=o.bars??5;for(let i=1;i<k;i++){const a=PI*i/k;this.b.bar(o.frame,P(r*.28,a,z+.04),P(r-.02,a,z+.04),.045,.045,false)}for(let i=0;i<n;i++)this.b.bar(o.frame,P(r*.28,PI*i/n,z+.04),P(r*.28,PI*(i+1)/n,z+.04),.045,.045,false)
 }
 // Posts with a rail and upright bars between them.
 balustrade(m:T.Material,u0:number,u1:number,v:number,o:number,h=1,low=false,gap=.13,every=2.6){
  const n=max(1,round((u1-u0)/every)),w=(u1-u0)/n
  for(let i=0;i<=n;i++)this.box(m,u0+i*w-.055,u0+i*w+.055,v,v+h+.1,o-.055,o+.055,'b')
  this.box(m,u0,u1,v+h-.05,v+h+.02,o-.06,o+.06,'lr');this.box(m,u0,u1,v+.1,v+.16,o-.03,o+.03,'lr')
  const k=round(w/(low?gap*3:gap));for(let i=0;i<n;i++)for(let j=1;j<k;j++){const u=u0+i*w+j*w/k;this.box(m,u-.017,u+.017,v+.16,v+h-.05,o-.017,o+.017,'tb')}
 }
 // A fretted board under the eaves: a straight band and a row of drops.
 valance(m:T.Material,u0:number,u1:number,v:number,o:number,w=.42,h=.34,low=false){
  const n=round((u1-u0)/w),d=(u1-u0)/n,e=low?3:6,l=this.way(1,0)
  this.b.leaf(m,this.at(u0,v-.16,o),this.at(u1,v-.16,o),this.at(u1,v,o),this.at(u0,v,o),l)
  for(let i=0;i<n;i++)for(let j=0;j<e;j++){const a=u0+(i+j/e)*d,c=u0+(i+(j+1)/e)*d,q=(t:number)=>v-.16-(h-.16)*sin(PI*t)**.7;this.b.leaf(m,this.at(a,q(j/e),o),this.at(c,q((j+1)/e),o),this.at(c,v-.16,o),this.at(a,v-.16,o),l)}
 }
}
// A pitched roof in courses that overlap. Corners: eave left and right as seen
// from outside, then ridge right and left.
export function courses(b:Body,paints:T.Material|readonly T.Material[],a:P3,c:P3,d:P3,e:P3,step=.34,under?:T.Material,thick=.045,
 /* what rain and moss have made of the colour at a place of the roof */stain?:(p:P3)=>P3){
 const n=max(1,round(hypot(e[0]-a[0],e[1]-a[1],e[2]-a[2])/step)),u:P3=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],v:P3=[e[0]-a[0],e[1]-a[1],e[2]-a[2]]
 let N:P3=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const q=hypot(...N)||1;N=[N[0]/q,N[1]/q,N[2]/q]
 const up=(p:P3,k:number):P3=>[p[0]+N[0]*k,p[1]+N[1]*k,p[2]+N[2]*k],w=hypot(...u)||1,lay:P3=[u[0]/w,u[1]/w,u[2]/w]
 // Fired by hand, no two baths of tiles came out alike: a course changes colour as it runs.
 const all=Array.isArray(paints)?paints as readonly T.Material[]:[paints as T.Material],old=habit.low?0:habit.age
 for(let i=0;i<n;i++){const s=i/n,t=(i+1)/n,l=along(a,e,s),r=along(c,d,s),R=along(c,d,t),L=along(a,e,t),k=stain?max(1,round(w/1.5)):all.length>1?max(1,round(w/3.2)):habit.sag&&w>9?round(w/6):1
  for(let j=0;j<k;j++){const m=all[Math.floor(Math.abs(sin(i*12.9+j*78.2+w)*437.5)%1*all.length)],A=settled(along(l,r,j/k)),B=settled(along(l,r,(j+1)/k)),C=settled(along(L,R,(j+1)/k)),D=settled(along(L,R,j/k));
   if(old){const t=1+old*(.24*lot(A,1)-.14);b.hue=[t,t,t]}if(stain)b.hue=stain(A)
   b.quad(m,up(A,.01),up(B,.01),up(B,thick+.01),up(A,thick+.01),lay);b.quad(m,up(A,thick+.01),up(B,thick+.01),up(C,.012),up(D,.012),lay)
   // A few tiles that slipped in some storm and were replaced from another bath.
   if(old&&w>2.5&&lot(A,2)<(stain?.05:.17)*old){const e=lot(A,3),x=.06+.6*e,y=min(.97,x+(.4+1.1*lot(A,5))*k/w);b.hue=e<.55?[1.22,1.12,1.03]:[.68,.69,.72];if(stain){const q=stain(A);b.hue=[b.hue[0]*q[0],b.hue[1]*q[1],b.hue[2]*q[2]]}b.quad(m,up(along(A,B,x),thick+.017),up(along(A,B,y),thick+.017),up(along(D,C,y),.02),up(along(D,C,x),.02),lay)}}}
 b.hue=undefined
 if(under)b.quad(under,up(e,-.03),up(d,-.03),up(c,-.03),up(a,-.03),lay)
}
const one=(m:T.Material|readonly T.Material[])=>Array.isArray(m)?m[0] as T.Material:m as T.Material
// Two slopes and what closes them: gable walls, barge boards, a ridge.
export type Gable={u0:number,u1:number,v:number,rise:number,deep:number,over?:number,tiles:T.Material|readonly T.Material[],trim:T.Material,wall?:T.Material,under?:T.Material,step?:number,ridge?:T.Material}
// The ridge runs away from the face, the gable looks out of it.
export function gable(f:Face,g:Gable){
 const {b}=f,o=g.over??.5,mid=(g.u0+g.u1)/2,half=(g.u1-g.u0)/2,k=g.rise/half,top=g.v+g.rise,e=g.v-o*k,F=o,B=-g.deep
 courses(b,g.tiles,f.at(g.u0-o,e,B),f.at(g.u0-o,e,F),f.at(mid,top,F),f.at(mid,top,B),g.step,g.under);courses(b,g.tiles,f.at(g.u1+o,e,F),f.at(g.u1+o,e,B),f.at(mid,top,B),f.at(mid,top,F),g.step,g.under)
 if(g.wall)f.boards(g.wall,g.u0,g.u1,g.v,top,0,.19,u=>g.v+g.rise-Math.abs(u-mid)*k)
 for(const s of [-1,1]){b.bar(g.trim,f.at(mid+s*(half+o),e-.1,F+.02),f.at(mid,top-.1,F+.02),.07,.34);b.bar(g.trim,f.at(mid+s*(half+o),e-.05,F),f.at(mid+s*(half+o),e-.05,B),.09,.16)}
 crest(b,g.ridge??one(g.tiles),f.at(mid,top+.06,F+.04),f.at(mid,top+.06,B),.24,.12)
}
// Four slopes over a rectangle, the ridge along its longer side.
export function hip(f:Face,o:{u0:number,u1:number,o0:number,o1:number,v:number,rise:number,tiles:T.Material|readonly T.Material[],trim:T.Material,under?:T.Material,step?:number,flat?:number,/* how proud each course lies: thin for slates */thick?:number,stain?:(p:P3)=>P3}){
 const {b}=f,w=o.u1-o.u0,d=o.o1-o.o0,q=min(w,d)/2*(1-(o.flat??0)),v=o.v,t=v+o.rise,A=(u:number,z:number,h:number)=>f.at(u,h,z),{u0,u1,o0,o1}=o
 const i0=u0+q,i1=u1-q,j0=o0+q,j1=o1-q
 courses(b,o.tiles,A(u0,o1,v),A(u1,o1,v),A(i1,j1,t),A(i0,j1,t),o.step,o.under,o.thick,o.stain);courses(b,o.tiles,A(u1,o0,v),A(u0,o0,v),A(i0,j0,t),A(i1,j0,t),o.step,o.under,o.thick,o.stain)
 courses(b,o.tiles,A(u1,o1,v),A(u1,o0,v),A(i1,j0,t),A(i1,j1,t),o.step,o.under,o.thick,o.stain);courses(b,o.tiles,A(u0,o0,v),A(u0,o1,v),A(i0,j1,t),A(i0,j0,t),o.step,o.under,o.thick,o.stain)
 if(j1-j0>.05&&i1-i0>.05)b.quad(one(o.tiles),A(i0,j1,t),A(i1,j1,t),A(i1,j0,t),A(i0,j0,t))
 else crest(b,one(o.tiles),A(i0,(j0+j1)/2,t+.05),A(max(i1,i0+.3),(j0+j1)/2,t+.05),.24,.12)
 for(const [p,r] of [[[u0,o1],[i0,j1]],[[u1,o1],[i1,j1]],[[u0,o0],[i0,j0]],[[u1,o0],[i1,j0]]])crest(b,one(o.tiles),A(p[0],p[1],v+.05),A(r[0],r[1],t+.05),.2,.09)
 // Boards from the gutter to the wall, or one sees the sky between the wall and the roof.
 {const s=Math.min(.95,q*.5),m=o.under??o.trim,B=(a:number,z:number)=>A(a,z,v-.03);b.quad(m,B(u1,o1),B(u0,o1),B(u0+s,o1-s),B(u1-s,o1-s));b.quad(m,B(u1,o0),B(u1,o1),B(u1-s,o1-s),B(u1-s,o0+s));b.quad(m,B(u0,o0),B(u1,o0),B(u1-s,o0+s),B(u0+s,o0+s));b.quad(m,B(u0,o1),B(u0,o0),B(u0+s,o0+s),B(u0+s,o1-s))}
 for(const [p,r] of [[[u0,o1],[u1,o1]],[[u1,o1],[u1,o0]],[[u1,o0],[u0,o0]],[[u0,o0],[u0,o1]]])b.bar(o.trim,A(p[0],p[1],v-.09),A(r[0],r[1],v-.09),.1,.2)
}
// An iron or timber bracket that fills the corner between a post and a beam.
export function bracket(b:Body,m:T.Material,post:P3,beam:P3,t:number,n=6){
 // A quarter circle from the post up to the beam, and a small ring inside it.
 b.pipe(m,Array.from({length:n+1},(_,i)=>{const a=PI/2*i/n,q=1-cos(a);return [post[0]+(beam[0]-post[0])*q,post[1]+(beam[1]-post[1])*sin(a),post[2]+(beam[2]-post[2])*q] as P3}),t,n>5?6:4)
 const r=.3*hypot(beam[0]-post[0],beam[2]-post[2]),c:P3=[post[0]+(beam[0]-post[0])*.33,beam[1]-r*1.05,post[2]+(beam[2]-post[2])*.33],l=hypot(beam[0]-post[0],beam[2]-post[2])||1,d=[(beam[0]-post[0])/l,(beam[2]-post[2])/l],k=n>5?10:6
 b.pipe(m,Array.from({length:k+1},(_,i)=>{const a=2*PI*i/k;return [c[0]+d[0]*r*.85*cos(a),c[1]+r*.85*sin(a),c[2]+d[1]*r*.85*cos(a)] as P3}),t*.7,n>5?5:3)
}
// A clock with painted strokes. It stands at a quarter to three.
export function dial(k:Work,f:Face,u:number,v:number,r:number,low:boolean,rim:T.Material,ink='#17304f',paper='#f5f2e8',at?:readonly [number,number]){
 const n=low?20:36,ring=(R:number,o:number)=>Array.from({length:n+1},(_,i)=>f.at(u+R*cos(2*PI*i/n),v+R*sin(2*PI*i/n),o)),pic=k.print.face('clock'+ink+(at??''),256,256,(c,w)=>{c.fillStyle=paper;c.fillRect(0,0,w,w);c.translate(w/2,w/2);c.fillStyle=ink;for(let i=0;i<60;i++){c.save();c.rotate(i*PI/30);c.fillRect(i%5?-1:-4.5,-116,i%5?2:9,i%5?9:27);c.restore()}for(const [a,l,b] of [[at?at[0]*2*PI:-PI/2,86,9],[at?at[1]*2*PI:PI/2*.92,58,13]]){c.save();c.rotate(a);c.beginPath();c.moveTo(-b/2,14);c.lineTo(b/2,14);c.lineTo(1.5,-l);c.lineTo(-1.5,-l);c.fill();c.restore()}c.beginPath();c.arc(0,0,9,0,7);c.fill()})
 k.print.quad(f.at(u-r*.7,v-r*.7,.1),f.at(u+r*.7,v-r*.7,.1),f.at(u+r*.7,v+r*.7,.1),f.at(u-r*.7,v+r*.7,.1),[pic[0]+(pic[2]-pic[0])*.15,pic[1]+(pic[3]-pic[1])*.15,pic[2]-(pic[2]-pic[0])*.15,pic[3]-(pic[3]-pic[1])*.15])
 // The dial is round: the rest of the circle in eight slices.
 for(let i=0;i<n;i++){const a=2*PI*i/n,c=2*PI*(i+1)/n,s=(R:number,t:number):[P3,number,number]=>[f.at(u+R*cos(t),v+R*sin(t),.105),pic[0]+(pic[2]-pic[0])*(.5+.5*R/r*cos(t)),pic[1]+(pic[3]-pic[1])*(.5+.5*R/r*sin(t))],[p,pu,pv]=s(r*.62,a),[q,qu,qv]=s(r,a),[t,tu,tv]=s(r,c),[e,eu,ev]=s(r*.62,c);k.print.poly([p,q,t,e],[[pu,pv],[qu,qv],[tu,tv],[eu,ev]])}
 const w=.085*min(1,r/.85);f.b.pipe(rim,ring(r+.7*w,.1),w,low?4:7) // a small clock has a thin rim
}
export const yawTo=(x:number,z:number,u:number,v:number)=>atan2(u-x,v-z)
// A curved sheet: P gives a point for u and v from 0 to 1. The side where u
// runs right and v runs up is the one that is seen; both draws the other too.
export function membrane(b:Body,m:T.Material|((u:number,v:number)=>T.Material),P:(u:number,v:number)=>P3,nu:number,nv:number,both=false,lay:'u'|'v'='u'){
 const e=.002,N=(u:number,v:number):P3=>{const a=P(max(0,u-e),v),c=P(min(1,u+e),v),d=P(u,max(0,v-e)),q=P(u,min(1,v+e)),x=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],y=[q[0]-d[0],q[1]-d[1],q[2]-d[2]],n=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]],l=hypot(...n)||1;return [n[0]/l,n[1]/l,n[2]/l]}
 const p:P3[]=[],n:P3[]=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){p.push(P(i/nu,j/nv));n.push(N(i/nu,max(.015,min(.985,j/nv))))}
 const back=(q:P3):P3=>[-q[0],-q[1],-q[2]]
 // Which way its threads run. Where each patch had its own, the picture of the weave jumped by a hand from one to the next, for it is laid
 // on from the middle of the ring: cloth that only creases has one way for the whole piece, a vault one for each strip.
 const way=(from:number,to:number):P3=>{const w=[p[to][0]-p[from][0],p[to][1]-p[from][1],p[to][2]-p[from][2]],l=hypot(...w)||1;return [w[0]/l,w[1]/l,w[2]/l]},at=(i:number,j:number)=>j*(nu+1)+i
 const strip:P3[]=lay==='u'?Array.from({length:nu},(_,i)=>way(at(i,nv>>1),at(i+1,nv>>1))):Array.from({length:nv},(_,j)=>way(at(nu>>1,j),at(nu>>1,j+1)))
 const over=lay==='u'?way(at(0,nv>>1),at(nu,nv>>1)):way(at(nu>>1,0),at(nu>>1,nv)),whole=strip.every(q=>q[0]*over[0]+q[1]*over[1]+q[2]*over[2]>.90)?over:undefined
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,c=a+1,d=a+nu+2,q=a+nu+1,k=typeof m==='function'?m((i+.5)/nu,(j+.5)/nv):m,l=whole??strip[lay==='u'?i:j]
  b.tri(k,p[a],p[c],p[d],l,n[a],n[c],n[d]);b.tri(k,p[a],p[d],p[q],l,n[a],n[d],n[q])
  if(both){b.tri(k,p[a],p[d],p[c],l,back(n[a]),back(n[d]),back(n[c]));b.tri(k,p[a],p[q],p[d],l,back(n[a]),back(n[q]),back(n[d]))}}
}
// A cast limb that changes its thickness as it bends: points with width and
// depth, the width along side.
export function limb(b:Body,m:T.Material,pts:P3[],sizes:[number,number][],side:P3){
 const S=pts.map((p,i)=>{const a=pts[max(0,i-1)],c=pts[min(pts.length-1,i+1)],d=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],l=hypot(...d)||1,t=[d[0]/l,d[1]/l,d[2]/l],k=side[0]*t[0]+side[1]*t[1]+side[2]*t[2],s0=[side[0]-k*t[0],side[1]-k*t[1],side[2]-k*t[2]],q=hypot(...s0)||1,s=[s0[0]/q,s0[1]/q,s0[2]/q],u=[s[1]*t[2]-s[2]*t[1],s[2]*t[0]-s[0]*t[2],s[0]*t[1]-s[1]*t[0]],[w,h]=sizes[i];return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>[p[0]+s[0]*x*w/2+u[0]*y*h/2,p[1]+s[1]*x*w/2+u[1]*y*h/2,p[2]+s[2]*x*w/2+u[2]*y*h/2] as P3)})
 for(let i=1;i<S.length;i++)for(let j=0;j<4;j++){const k=(j+1)%4;b.quad(m,S[i-1][k],S[i-1][j],S[i][j],S[i][k])}
 b.quad(m,S[0][0],S[0][1],S[0][2],S[0][3]);const e=S[S.length-1];b.quad(m,e[3],e[2],e[1],e[0])
}

// Towers seen from the ring. A tower is a pile of tiers: a plan, a foot and a
// head, and the plan it ends in. way: 0 curtain of glass, 1 bands of wall and
// ribbons of glass, 2 upright fins, 3 wall with single windows, 4 plain wall.
export type Tier={p:number[],q?:number[],b:number,h:number,glass:number,wall:number,way:0|1|2|3|4,storey?:number,bay?:number,round?:boolean,open?:boolean}
export const plan=(x:number,z:number,rx:number,rz:number,n:number,turn=0)=>Array.from({length:n},(_,i)=>{const a=turn+2*PI*(i+.5)/n,k=n===4?1.4142:1;return [x+k*rx*sin(a),z+k*rz*cos(a)]}).flat()
export function towers(root:T.Object3D,list:Tier[],o:{murk:number,k:number,name:string,lit?:number,cast?:boolean}){
 const p:number[]=[],n:number[]=[],uv:number[]=[],g0:number[]=[],w0:number[]=[],how:number[]=[],c=new T.Color(),d=new T.Color();let seed=3
 for(const t of list){
  const N=t.p.length/2,q=t.q??t.p,X=(i:number)=>t.p[2*(i%N)],Z=(i:number)=>t.p[2*(i%N)+1],X1=(i:number)=>q[2*(i%N)],Z1=(i:number)=>q[2*(i%N)+1];c.set(t.glass);d.set(t.wall);seed=(seed*1.73+t.p[0]*.37)%97;let run=0,area=0,cx=0,cz=0
  for(let i=0;i<N;i++){area+=X(i)*Z(i+1)-X(i+1)*Z(i);cx+=X(i)/N;cz+=Z(i)/N}
  const put=(x:number,y:number,z:number,N3:number[],u:number,v:number,way:number)=>{p.push(x,y,z);n.push(...N3);uv.push(u,v);g0.push(c.r,c.g,c.b);w0.push(d.r,d.g,d.b);how.push(way,seed,t.storey??3.9,t.bay??1.5)}
  for(let i=0;i<N;i++){const l=hypot(X(i+1)-X(i),Z(i+1)-Z(i)),fl=[-(Z(i+1)-Z(i))/l,0,(X(i+1)-X(i))/l],face=(fl[0]*((X(i)+X(i+1))/2-cx)+fl[2]*((Z(i)+Z(i+1))/2-cz))<0?-1:1,flat=[fl[0]*face,0,fl[2]*face],out=(j:number)=>{if(!t.round)return flat;const a=X(j)-cx,b=Z(j)-cz,m=hypot(a,b)||1;return [a/m,0,b/m]}
   const A=[X(i),t.b,Z(i)],B=[X(i+1),t.b,Z(i+1)],C=[X1(i+1),t.h,Z1(i+1)],D=[X1(i),t.h,Z1(i)],q4:[number[],number,number,number[]][]=[[A,run,t.b,out(i)],[B,run+l,t.b,out(i+1)],[C,run+l,t.h,out(i+1)],[D,run,t.h,out(i)]]
   // Whichever way the plan runs, the outside is what is seen.
   const nx=(B[1]-A[1])*(D[2]-A[2])-(B[2]-A[2])*(D[1]-A[1]),nz=(B[0]-A[0])*(D[1]-A[1])-(B[1]-A[1])*(D[0]-A[0]),ok=nx*flat[0]+nz*flat[2]>0
   for(const j of ok?[0,1,2,0,2,3]:[0,2,1,0,3,2]){const [P,u,v,m]=q4[j];put(P[0],P[1],P[2],m,u,v,t.way)}
   if(i>1&&!t.open)for(const j of area<0?[0,i-1,i]:[0,i,i-1])put(X1(j),t.h,Z1(j),[0,1,0],X1(j),Z1(j),4);run+=l}
 }
 const g=new T.BufferGeometry();for(const [k,a,s] of [['position',p,3],['normal',n,3],['uv',uv,2],['glass_',g0,3],['wall_',w0,3],['how_',how,4]] as [string,number[],number][])g.setAttribute(k,new T.Float32BufferAttribute(a,s))
 const m=new T.MeshStandardMaterial({roughness:.5,metalness:0,side:T.DoubleSide});m.onBeforeCompile=s=>{
  s.vertexShader='attribute vec3 glass_,wall_;attribute vec4 how_;varying vec3 glass3,wall3;flat varying vec4 how4;varying vec2 on_;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nglass3=glass_;wall3=wall_;how4=how_;on_=uv;')
  s.fragmentShader=`varying vec3 glass3,wall3;flat varying vec4 how4;varying vec2 on_;float th(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float pane_,lamp_;vec2 tip_;
   float strip(float x,float a,float b,float w){return smoothstep(a-w,a+w,x)*(1.-smoothstep(b-w,b+w,x));}\n`+s.fragmentShader.replace('#include <map_fragment>',`{
    vec2 k=on_/how4.wz,i=floor(k),f=fract(k),w=fwidth(k)*.6+.004;float way=how4.x,fade=1.-smoothstep(.35,1.1,max(w.x,w.y)*1.6);float glass=0.;
    if(way<.5)glass=mix(.86,strip(f.x,.05,.95,w.x)*strip(f.y,.05,.97,w.y),fade)*mix(1.,.72+.28*step(.26,f.y),fade);
    else if(way<1.5)glass=mix(.55,strip(f.y,.36,.94,w.y)*mix(1.,strip(f.x,.03,.97,w.x),.7),1.-smoothstep(.4,1.2,w.y*1.6));
    else if(way<2.5)glass=mix(.6,strip(f.x,.30,.98,w.x)*mix(.55,1.,strip(f.y,.2,.98,w.y)),fade);
    else if(way<3.5)glass=mix(.34,strip(f.x,.24,.76,w.x)*strip(f.y,.3,.82,w.y),fade);
    float r=th(i+how4.y),r2=th(i.yx*1.7+how4.y),plant=step(.93,th(vec2(floor(on_.y/how4.z/11.),how4.y)))*step(way,3.5)*step(6.,mod(i.y,11.))*step(mod(i.y,11.),7.);
    pane_=glass*(1.-plant);tip_=(vec2(r,r2)-.5)*.035*fade;lamp_=pane_*step(1.-${(o.lit??0).toFixed(2)},r)*mix(.35,1.,r2);
    vec3 g=glass3*(.62+.5*r*fade+.25*(1.-fade))*mix(1.,1.5,step(.86,r2)*fade),wl=wall3*(.86+.2*th(vec2(floor(on_.y/how4.z),how4.y)))*(way>3.5?1.:.92);diffuseColor.rgb=mix(wl,g,pane_);}`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.72,.09,pane_);').replace('#include <metalnessmap_fragment>','float metalnessFactor=.74*pane_;')
   .replace('#include <normal_fragment_maps>','normal=normalize(normal+pane_*vec3(tip_,0.));')
   .replace('#include <emissivemap_fragment>',`totalEmissiveRadiance+=vec3(1.,.74,.42)*lamp_*${o.lit?'.9':'0.'};`)}
 m.customProgramCacheKey=()=>'towers'+(o.lit??0);const e=new T.Mesh(g,distant(m,o.murk,o.k));e.name=o.name;e.userData.noShadow=!o.cast;e.castShadow=!!o.cast;root.add(e);return e
}

// Tubes of coloured light, one call for all. power is how far above white they burn.
export type Tube={pts:P3[],r:number,c:number}
export function neon(root:T.Object3D,list:Tube[],power:number,name='Neon'){
 const any=new T.MeshBasicMaterial(),all:T.BufferGeometry[]=[],c=new T.Color();for(const t of list){const b=new Body(),g=new T.Group();b.pipe(any,t.pts,t.r,5,t.r,true);b.into(g);const o=(g.children[0] as T.Mesh).geometry,n=o.attributes.position.count,a=new Float32Array(3*n);c.set(t.c);for(let i=0;i<n;i++)a.set([c.r,c.g,c.b],3*i);o.deleteAttribute('lay');o.setAttribute('color',new T.BufferAttribute(a,3));all.push(o)}
 const m=new T.Mesh(mergeGeometries(all),new T.MeshBasicMaterial({vertexColors:true,color:new T.Color(power,power,power)}));m.name=name;m.userData.noShadow=true;m.castShadow=false;root.add(m);return m
}

// A wheel or a set of sails that turns by itself, axis along its own z. s is
// how many radians it makes in a second.
export function turning(root:T.Object3D,b:Body,at:P3,yaw:number,s:number,name:string,settle:(g:T.Object3D)=>void){
 const g=new T.Group();b.into(g);settle(g);g.position.set(...at);g.rotation.y=yaw;g.name=name;root.add(g);const spin=new T.Matrix4(),own=new T.Matrix4()
 // The wheel is turned when it is drawn, so nobody has to remember it.
 for(const o of g.children){o.matrixAutoUpdate=false;o.onBeforeRender=()=>{own.makeRotationZ(performance.now()/1000*s%(2*PI));spin.multiplyMatrices(g.matrixWorld,own);o.matrixWorld.copy(spin)}}
 return g
}


