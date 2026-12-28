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
export function flying(k:Work,team:string,x:number,y0:number,z:number,h:number,wind:readonly [number,number],size=1.55,lean:readonly [number,number]=[0,0]){
 const top:P3=[x+lean[0]*h,y0+h,z+lean[1]*h],thick=h>7?.05:.03;k.b.pipe(P.zinc(),[[x,y0,z],top],thick,k.low?4:6,thick*.64)
 if(!k.low)k.b.turn(P.zinc(),top[0],top[2],[[0,top[1]-.02],[thick*1.4,top[1]],[thick*1.4,top[1]+.04],[0,top[1]+.06]],7)
 k.fly?.({at:[top[0]+wind[0]*thick,top[1]-.06,top[2]+wind[1]*thick],w:size,h:size*.62,team,dir:atan2(wind[1],wind[0]),force:.66+.12*lot([x,y0,z],2)})
}
// Rooms behind glass on any face: lounge() of the kit stands along x only.
export function rooms(k:Work,f:Face,u0:number,u1:number,v:number,h:number,o:number,bay:number,frame:number,mullion=.09,pane=0x2c3a42){
 const n=max(1,round((u1-u0)/bay)),d=(u1-u0)/n,m=paint('steel',frame),g=paint('glass',pane)
 for(let i=0;i<n;i++)f.sheet(g,u0+i*d+.03,v+.03,u0+(i+1)*d-.03,v+h-.03,o)
 for(let i=0;i<=n;i++)f.box(m,u0+i*d-mullion/2,u0+i*d+mullion/2,v,v+h,o-.02,o+.08,'ktb');for(const y of [v,v+h-.07])f.box(m,u0,u1,y,y+.07,o-.02,o+.08,'k')
}
// A round table with a white cloth, a folding chair, a parasol.
export const table=(s:Stage,at:readonly At[],top=0xeceae2)=>stamp(s,'Tables',b=>{b.turn(paint('canvas',top),0,0,[[.60,.18],[.62,.72],[.62,.75],[0,.75]],s.low?8:14);b.turn(paint('steel',0x5a5f60),0,0,[[.26,0],[.26,.03],[.04,.05],[.04,.7]],s.low?6:10)},at,{cast:false})
export const chair=(s:Stage,at:readonly At[],c=0xe9e8e2)=>stamp(s,'Chairs',b=>{const m=paint('fibre',c);b.slab(m,0,.45,0,.42,.04,.42,'');b.slab(m,0,.70,-.20,.42,.40,.03,'');for(const u of [-.18,.18])for(const o of [-.18,.18])b.slab(m,u,.22,o,.03,.45,.03,'tb')},at,{cast:false})
export const parasol=(s:Stage,at:readonly At[],r=1.35,n=8)=>stamp(s,'Parasols',b=>{const c=paint('canvas',0xffffff);b.pipe(paint('timber',0xcbb58a),[[0,0,0],[0,2.62,0]],.022,6);for(let i=0;i<n;i++){const a=i*2*PI/n,e=(i+1)*2*PI/n,p=(w:number,y:number,q=r):P3=>[q*sin(w),y,q*cos(w)];b.leaf(c,p(a,2.08),p(e,2.08),[0,2.6,0],[0,2.6,0]);b.leaf(c,p(a,1.94),p(e,1.94),p(e,2.08),p(a,2.08))}},at)
// Letters in the seats: twelve rows of eight places, laid over a block of stand. u runs along it, v up, both from 0 to 1.
const glyphs:Record<string,string>={
 R:'11111100 11111110 11000111 11000011 11000111 11111110 11111100 11011100 11001110 11000111 11000011 11000011',
 D:'11111100 11111110 11000111 11000011 11000011 11000011 11000011 11000011 11000011 11000111 11111110 11111100',
 S:'00111110 01111111 11100011 11100000 11110000 01111100 00111110 00001111 00000111 11000111 11111110 01111100'
}
export const lettered=(c:string,u:number,v:number)=>{if(u<0||u>=1||v<0||v>=1)return false;return glyphs[c].split(' ')[Math.floor((1-v)*11.999)][Math.floor(u*8)]==='1'}
export type {Body}


const steel=()=>paint('zinc',0xaeb4b6),dark=()=>paint('steel',0x1b1d20)
// A front from a to c, with the ring on its side `o`: left end first, as seen from the ring's side.
export const facing=(b:Body,a:Corner,c:Corner,y=0,back=0)=>{const yaw=atan2(-(c[1]-a[1]),c[0]-a[0]);return {f:new Face(b,a[0]-back*sin(yaw),y,a[1]-back*cos(yaw),yaw),L:hypot(c[0]-a[0],c[1]-a[1]),yaw}}
// A shrub: small leaves that stand off a dome on all sides, pale at the tips and nearly black inside. `lay` 'long' for lavender and rosemary, whose shoots all point up.
export function leafy(b:Body,p:P3,w:number,h:number,seed:P3,low:boolean,lay:'round'|'long'='round'){
 const G=[0x4a6434,0x5d763f,0x384f2a,0x6d8449].map(c=>paint('canvas',c)),dark=paint('canvas',0x1f2b18),n=low?16:round(46+120*w*h),big=low?.20:.105,q=lot(seed,3)
 if(!low||h>.7)b.turn(dark,p[0],p[2],[[w*.35,p[1]],[w*.62,p[1]+h*.35],[w*.52,p[1]+h*.66],[0,p[1]+h*.80]],low?5:7)
 for(let i=0;i<n;i++){const u=(i+.5)/n,v=1-1.35*u,r=Math.sqrt(max(0,1-v*v)),a=i*2.39996+6*q,o=.80+.32*lot(seed,i+9),lump=1+.16*sin(3*a+9*q)+.10*sin(5*a+4*v+5*q),x=cos(a)*r*w*o*lump,z=sin(a)*r*w*o*lump,y=h*(.50+.50*v*o*lump),t=lay==='long'?0:6.28*lot(seed,i+31),l=big*(.7+.6*lot(seed,i+47)),k=l*(lay==='long'?.16:.42)
  const out:P3=[cos(a)*r,.35+.65*v,sin(a)*r],side:P3=[-sin(a)*cos(t)-cos(a)*sin(t)*.4,.55*sin(t),cos(a)*cos(t)-sin(a)*sin(t)*.4],at:P3=[p[0]+x,p[1]+max(.02,y),p[2]+z],tip:P3=lay==='long'?[at[0]+out[0]*l*.5,at[1]+l*2.1,at[2]+out[2]*l*.5]:[at[0]+(out[0]*.55+side[0]*.75)*l,at[1]+(out[1]*.45+side[1]*.75-.12)*l,at[2]+(out[2]*.55+side[2]*.75)*l],mid=(e:number):P3=>[(at[0]+tip[0])/2-side[2]*k*e,(at[1]+tip[1])/2+.3*k*e,(at[2]+tip[2])/2+side[0]*k*e]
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
