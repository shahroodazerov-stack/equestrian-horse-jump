// Small things that stand round every ring: lamps, chairs, parasols, lettering, a front between two points, green in tubs,
// steel barriers, lorries.
import type {Body,P3} from '../body'
import type {Corner} from '../../../content/small'
import type {Stage} from './stage'
import {Face} from '../joinery'
import {P,type Work} from '../parts'
import {lamp} from '../../bulbs'
import {lot,washed} from '../lived'
import {nation} from './hung'
import {paint} from '../surfaces'
import {stamp,type At} from './works'
const {PI,atan2,cos,floor,hypot,max,round,sin}=Math
// A lamp under a roof: it burns in the evening and is a grey box by day.
export const glow=(s:Stage,k:Work,x:number,y:number,z:number,w:number,h:number,d:number)=>{s.night||s.evening?lamp(k.glass,x,y,z,w,h,d):k.b.slab(paint('fibre',0xdfe2df),x,y,z,w,h,d,'t')}
// A cloth on a pole, blown out to one side.
export function flying(k:Work,team:string,x:number,y0:number,z:number,h:number,wind:readonly [number,number],size=1.55,lean:readonly [number,number]=[0,0],force=.66+.12*lot([x,y0,z],2),art?:(c:CanvasRenderingContext2D)=>void){
 const top:P3=[x+lean[0]*h,y0+h,z+lean[1]*h],thick=h>7?.05:.03;k.b.pipe(P.zinc(),[[x,y0,z],top],thick,k.low?4:6,thick*.64)
 if(!k.low)k.b.turn(P.zinc(),top[0],top[2],[[0,top[1]-.02],[thick*1.4,top[1]],[thick*1.4,top[1]+.04],[0,top[1]+.06]],7)
 k.fly?.({at:[top[0]+wind[0]*thick,top[1]-.06,top[2]+wind[1]*thick],w:size,h:size*.62,team,dir:atan2(wind[1],wind[0]),force,art})
}
// Rooms behind glass on any face: lounge() of the kit stands along x only.
export function rooms(k:Work,f:Face,u0:number,u1:number,v:number,h:number,o:number,bay:number,frame:number,mullion=.09,pane=0x2c3a42){
 const n=max(1,round((u1-u0)/bay)),d=(u1-u0)/n,m=paint('steel',frame),g=paint('glass',pane)
 for(let i=0;i<n;i++)f.sheet(g,u0+i*d+.03,v+.03,u0+(i+1)*d-.03,v+h-.03,o)
 for(let i=0;i<=n;i++)f.box(m,u0+i*d-mullion/2,u0+i*d+mullion/2,v,v+h,o-.02,o+.08,'ktb');for(const y of [v,v+h-.07])f.box(m,u0,u1,y,y+.07,o-.02,o+.08,'k')
}
// A round table with a white cloth, a folding chair, a parasol.
// open: how much sky one sees where it stands. Under the roof of a stand a white cloth without it was the lightest thing in the ring.
export const table=(s:Stage,at:readonly At[],top=0xeceae2,open?:(x:number,y:number,z:number)=>number)=>stamp(s,'Tables',b=>{b.turn(paint('canvas',top),0,0,[[.60,.18],[.62,.72],[.62,.75],[0,.75]],s.low?8:14);b.turn(paint('steel',0x5a5f60),0,0,[[.26,0],[.26,.03],[.04,.05],[.04,.7]],s.low?6:10)},at,{cast:false,open})
export const chair=(s:Stage,at:readonly At[],c=0xe9e8e2,open?:(x:number,y:number,z:number)=>number)=>stamp(s,'Chairs',b=>{const m=paint('fibre',c);b.slab(m,0,.45,0,.42,.04,.42,'');b.slab(m,0,.70,-.20,.42,.40,.03,'');for(const u of [-.18,.18])for(const o of [-.18,.18])b.slab(m,u,.22,o,.03,.45,.03,'tb')},at,{cast:false,open})
// What people bring along to sit on a meadow: a seat of cloth that hangs in a frame of thin tubes, crossed on all four sides, with straps for the arms.
export const campChairs=(s:Stage,at:readonly At[],open?:(x:number,y:number,z:number)=>number)=>stamp(s,'Camp chairs',b=>{
 const m=paint('canvas',0xf2f2f0),t=paint('steel',0x6c6e70),w=.27,k=s.low?3:5,q=(x:number,y:number,z:number):P3=>[x,y,z]
 for(const [a,c] of [[[-w,0,.24],[w,.40,.22]],[[w,0,.24],[-w,.40,.22]],[[-w,0,-.24],[w,.42,-.22]],[[w,0,-.24],[-w,.42,-.22]],[[-w,0,.24],[-w,.42,-.22]],[[-w,0,-.24],[-w,.60,.24]],[[w,0,.24],[w,.42,-.22]],[[w,0,-.24],[w,.60,.24]]] as const)b.pipe(t,[q(a[0],a[1],a[2]),q(c[0],c[1],c[2])],.0085,k)
 for(const e of [-1,1]){b.pipe(t,[[e*w,.30,-.24],[e*w,.90,-.33]],.0095,k);b.leaf(m,[e*(w-.035),.605,.25],[e*(w+.035),.605,.25],[e*(w+.035),.63,-.28],[e*(w-.035),.63,-.28])}
 // The seat sags under whoever has sat in it all day, the back between its two poles.
 const seat=(u:number,v:number):P3=>[u*w,.405-.045*(1-u*u)*(1-v*v)+.012*v,.23*v],rest=(u:number,v:number):P3=>[u*w,.40+.49*v,-.245-.085*v-.05*(1-u*u)*(1-.5*v)],n=s.low?1:4
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){const a=-1+2*i/n,c=a+2/n,d=-1+2*j/n,e=d+2/n;b.leaf(m,seat(a,e),seat(c,e),seat(c,d),seat(a,d));b.leaf(m,rest(a,j/n),rest(c,j/n),rest(c,(j+1)/n),rest(a,(j+1)/n))}},at,{open,cast:false})
// A parasol: eight ribs that hold the cloth up and fields that sag between them, a vent at the top, a valance that hangs clear of the roof (in one
// plane with it the shade of the roof fell on it in teeth), struts from the collar on the pole.
export const parasol=(s:Stage,at:readonly At[],r=1.35,n=8)=>stamp(s,'Parasols',b=>{const c=paint('canvas',0xffffff),low=s.low;b.pipe(paint('timber',0xcbb58a),[[0,0,0],[0,2.66,0]],.022,6)
 for(let i=0;i<n;i++){const a=i*2*PI/n,e=(i+1)*2*PI/n,m=(a+e)/2,p=(w:number,y:number,q:number):P3=>[q*sin(w),y,q*cos(w)],k=cos(PI/n),A=p(a,2.08,r),E=p(e,2.08,r),M=p(m,2.045,r*k*.965),A1=p(a,2.35,r*.52),E1=p(e,2.35,r*.52),M1=p(m,2.312,r*.52*k),T:P3=[0,2.58,0]
  if(low)b.leaf(c,A,E,T,T);else{b.leaf(c,A,M,M1,A1);b.leaf(c,M,E,E1,M1);b.leaf(c,A1,M1,T,T);b.leaf(c,M1,E1,T,T);b.leaf(c,p(a,2.545,.20),p(e,2.545,.20),[0,2.68,0],[0,2.68,0]);b.pipe(paint('timber',0xb59a6c),[[0,1.86,0],p(a,2.325,r*.52)],.008,3);b.pipe(paint('timber',0xb59a6c),[p(a,2.545,.05),p(a,2.066,r*.99)],.007,3)}
  const V=(w:number,y:number,q:number)=>p(w,y,q*1.018);b.leaf(c,V(a,1.935,r),V(m,1.905,r*k*.965),V(m,2.05,r*k*.965),V(a,2.085,r));b.leaf(c,V(m,1.905,r*k*.965),V(e,1.935,r),V(e,2.085,r),V(m,2.05,r*k*.965))}},at)
// Letters in the seats: twelve rows of eight places, laid over a block of stand. u runs along it, v up, both from 0 to 1.
const glyphs:Record<string,string>={
 A:'00011000 00111100 00111100 01100110 01100110 01100110 11000011 11111111 11111111 11000011 11000011 11000011',
 E:'11111111 11111111 11000000 11000000 11000000 11111100 11111100 11000000 11000000 11000000 11111111 11111111',
 N:'11000011 11100011 11110011 11110011 11011011 11011011 11001111 11001111 11000111 11000111 11000011 11000011',
 R:'11111100 11111110 11000111 11000011 11000111 11111110 11111100 11011100 11001110 11000111 11000011 11000011',
 D:'11111100 11111110 11000111 11000011 11000011 11000011 11000011 11000011 11000011 11000111 11111110 11111100',
 S:'00111110 01111111 11100011 11100000 11110000 01111100 00111110 00001111 00000111 11000111 11111110 01111100'
}
export const lettered=(c:string,u:number,v:number)=>{if(u<0||u>=1||v<0||v>=1)return false;return glyphs[c].split(' ')[Math.floor((1-v)*11.999)][Math.floor(u*8)]==='1'}
export type {Body}


const steel=()=>paint('zinc',0xaeb4b6),dark=()=>paint('steel',0x1b1d20)
// A front from a to c, with the ring on its side `o`: left end first, as seen from the ring's side.
export const facing=(b:Body,a:Corner,c:Corner,y=0,back=0)=>{const yaw=atan2(-(c[1]-a[1]),c[0]-a[0]);return {f:new Face(b,a[0]-back*sin(yaw),y,a[1]-back*cos(yaw),yaw),L:hypot(c[0]-a[0],c[1]-a[1]),yaw}}
// A shrub: a lumpy ball of twigs in shade, and leaves that lie on it and lift their tips, lit as the ball is and not each as a tile of
// its own. `lay` 'long' for lavender and rosemary, whose shoots all point up.
export function leafy(b:Body,p:P3,w:number,h:number,seed:P3,low:boolean,lay:'round'|'long'='round'){
 if(lay==='long')return spiky(b,p,w,h,seed,low)
 const G=[0x4a6434,0x5d763f,0x3d552d,0x6d8449].map(c=>paint('canvas',c)),dark=paint('canvas',0x2c3d21),q=lot(seed,3),n=low?26:round(110+300*w*h),big=low?.19:.115
 const at=(a:number,v:number,o:number):{p:P3,n:P3}=>{const r=Math.sqrt(max(0,1-v*v)),e=o*(1+.13*sin(3*a+9*q)+.09*sin(5*a+4*v+5*q)+.05*sin(9*a-7*v+q)),c=[cos(a)*r,v,sin(a)*r] as const,m=hypot(c[0]/w,c[1]/(h*.55),c[2]/w)
  return {p:[p[0]+c[0]*w*e,p[1]+max(.02,h*(.44+.56*v*e)),p[2]+c[2]*w*e],n:[c[0]/w/m,c[1]/(h*.55)/m,c[2]/w/m]}}
 const nu=low?6:11,nv=low?3:6,V=(j:number)=>-.75+1.75*sin(j/nv*PI/2)
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=2*PI*i/nu,c=2*PI*(i+1)/nu,A=at(a,V(j),.80),B=at(c,V(j),.80),C=at(c,V(j+1),.80),D=at(a,V(j+1),.80),g=(k:number,l:number):P3=>{const t=(.26+.09*l)*(.78+.44*lot(seed,(k%nu)*17+l*5+60));return [t,t,t*.95]}
  b.tri(dark,A.p,D.p,C.p,undefined,A.n,D.n,C.n,[g(i,j),g(i,j+1),g(i+1,j+1)]);b.tri(dark,A.p,C.p,B.p,undefined,A.n,C.n,B.n,[g(i,j),g(i+1,j+1),g(i+1,j)])}
 for(let i=0;i<n;i++){const u=(i+.5)/n,a=i*2.39996+6*q,v=1-1.62*u,{p:o,n:N}=at(a,v,.80+.26*lot(seed,i+9)),t=6.28*lot(seed,i+31),l=big*(.65+.7*lot(seed,i+47)),k=l*.27,T:P3=[-sin(a),0,cos(a)],U:P3=[N[1]*T[2]-N[2]*T[1],N[2]*T[0]-N[0]*T[2],N[0]*T[1]-N[1]*T[0]]
  const D=(c:number,e:number,f:number):P3=>[0,1,2].map(m=>T[m]*c+U[m]*e+N[m]*f) as unknown as P3,L=D(cos(t),sin(t),-.15+1.0*lot(seed,i+63)),W=D(-sin(t),cos(t),0),to=(c:number,e:number):P3=>[o[0]+L[0]*l*c+W[0]*k*e,o[1]+L[1]*l*c+W[1]*k*e,o[2]+L[2]*l*c+W[2]*k*e],m=.55*(lot(seed,i+79)-.5),f=hypot(N[0]+W[0]*m,N[1]+W[1]*m,N[2]+W[2]*m),R:P3=[(N[0]+W[0]*m)/f,(N[1]+W[1]*m)/f,(N[2]+W[2]*m)/f],g=G[(i*7+floor(q*4)+(v>.3?1:0))%4],x=to(0,0),y=to(.45,1),z=to(1,0),w_=to(.45,-1)
  b.tri(g,x,w_,z,undefined,R,R,R);b.tri(g,x,z,y,undefined,R,R,R)}
}
function spiky(b:Body,p:P3,w:number,h:number,seed:P3,low:boolean){
 const G=[0x4a6434,0x5d763f,0x384f2a,0x6d8449].map(c=>paint('canvas',c)),dark=paint('canvas',0x1f2b18),n=low?16:round(46+120*w*h),big=low?.20:.105,q=lot(seed,3)
 if(!low||h>.7)b.turn(dark,p[0],p[2],[[w*.35,p[1]],[w*.62,p[1]+h*.35],[w*.52,p[1]+h*.66],[0,p[1]+h*.80]],low?5:7)
 for(let i=0;i<n;i++){const u=(i+.5)/n,v=1-1.35*u,r=Math.sqrt(max(0,1-v*v)),a=i*2.39996+6*q,o=.80+.32*lot(seed,i+9),lump=1+.16*sin(3*a+9*q)+.10*sin(5*a+4*v+5*q),x=cos(a)*r*w*o*lump,z=sin(a)*r*w*o*lump,y=h*(.50+.50*v*o*lump),t=0,l=big*(.7+.6*lot(seed,i+47)),k=l*.16
  const out:P3=[cos(a)*r,.35+.65*v,sin(a)*r],side:P3=[-sin(a)*cos(t)-cos(a)*sin(t)*.4,.55*sin(t),cos(a)*cos(t)-sin(a)*sin(t)*.4],at:P3=[p[0]+x,p[1]+max(.02,y),p[2]+z],tip:P3=[at[0]+out[0]*l*.5,at[1]+l*2.1,at[2]+out[2]*l*.5],mid=(e:number):P3=>[(at[0]+tip[0])/2-side[2]*k*e,(at[1]+tip[1])/2+.3*k*e,(at[2]+tip[2])/2+side[0]*k*e]
  b.leaf(G[(i*7+floor(q*4)+(v>.3?1:0))%4],at,mid(1),tip,mid(-1))}
}
// Steel barrier with uprights, in lengths that are never quite in line.
export function barrier(k:Work,pts:readonly Corner[],h=1.08){
 const {b,low}=k,m=steel();let n=0
 for(let i=1;i<pts.length;i++){const [a,c]=[pts[i-1],pts[i]],l=hypot(c[0]-a[0],c[1]-a[1]),parts=max(1,round(l/2.45))
  for(let j=0;j<parts;j++,n++){const e=(t:number,q:number):P3=>[a[0]+(c[0]-a[0])*t+q*.05*(lot([n,1,q])-.5),0,a[1]+(c[1]-a[1])*t+q*.05*(lot([n,2,q])-.5)],p=e((j+.02)/parts,1),q=e((j+.98)/parts,1),at=(t:number,y:number):P3=>[p[0]+(q[0]-p[0])*t,y,p[2]+(q[2]-p[2])*t]
   b.pipe(m,[at(0,.02),at(0,h),at(1,h),at(1,.02)],.02,low?3:5);b.pipe(m,[at(0,.16),at(1,.16)],.014,3);const v=low?4:17,w=.007;for(let x=1;x<v;x++){const g=at(x/v,.16),d=at(x/v,h),dx=(q[0]-p[0])/l*parts*w,dz=(q[2]-p[2])/l*parts*w;b.leaf(m,[g[0]-dx,g[1],g[2]-dz],[g[0]+dx,g[1],g[2]+dz],[d[0]+dx,d[1],d[2]+dz],[d[0]-dx,d[1],d[2]-dz])}}}
}
// A lorry of the television or for horses: trailer, cab with its panes, wheels, ribs.
export function lorry(k:Work,x:number,y:number,z:number,yaw:number,c:number,cab:number){
 const {b,low}=k,f=new Face(b,x,y,z,yaw),S=paint('sheet',c),C=paint('steel',cab),R=paint('fibre',0x17181a),G=paint('glass',0x1a2329)
 f.box(S,-1.25,1.25,1.15,4.0,-10.6,0,'b');f.box(dark(),-1.1,1.1,.55,1.15,-10.4,2.2,'t');f.box(C,-1.22,1.22,.6,3.2,.7,2.6,'b');b.quad(C,f.at(-1.22,3.2,2.5),f.at(1.22,3.2,2.5),f.at(1.2,3.9,.9),f.at(-1.2,3.9,.9));f.sheet(G,-1.08,1.85,1.08,2.85,2.62);for(const e of [-1,1]){const g=f.turned(e*1.23,0,1.6,e*PI/2);g.sheet(G,-.6,1.9,.6,2.8,.01);b.slab(dark(),...f.at(e*1.5,2.4,2.5),.18,.55,.12,'')}
 for(const o of [1.7,-1.2,-7.2,-8.5,-9.8])for(const e of [-1,1]){const p=f.at(e*1.02,.5,o),r=.5,n=low?7:12;for(let i=0;i<n;i++){const a=2*PI*i/n,q=2*PI*(i+1)/n,v=(t:number,u:number):P3=>f.at(u,.5+r*sin(t),o+r*cos(t));b.quad(R,v(a,e*1.24),v(q,e*1.24),v(q,e*.9),v(a,e*.9));b.tri(R,...(e>0?[[p[0],p[1],p[2]] as P3,v(q,e*1.24),v(a,e*1.24)]:[[p[0],p[1],p[2]] as P3,v(a,e*1.24),v(q,e*1.24)]) as [P3,P3,P3])}}
 if(!low)for(let i=1;i<9;i++)for(const e of [-1,1]){const g=f.turned(e*1.25,0,-5.3,e*PI/2);g.box(S,-5.3+i*1.18-.02,-5.3+i*1.18+.02,1.2,3.95,0,.02,'k')}
}
