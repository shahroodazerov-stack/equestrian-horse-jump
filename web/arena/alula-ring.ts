// The sand at AlFursan village and what stands on its edge: boards on all sides, two run-offs of sand behind the ends, gates of upright
// slats before them. It is a polo ring for most of the winter, so there is no rail and no white fence anywhere.
import {pieces} from './real/pieces'
import * as T from 'three'
import {group} from '../mesh'
import {edge,end,hash,head} from './alula-plan'
import {which,type Signs} from './alula-signs'
import {Body,type P3} from './body'
import type {Stage} from './real/stage'
import {paint,settle} from './surfaces'

const {max,min,round,hypot,floor}=Math
type P2=readonly [number,number]
// Sand of the ring carried on into the run-offs. It takes the skin of the ring itself, so there is no seam to see.
export const wings=[{x0:-20.7,x1:-2.6,z0:60,z1:98.6},{x0:-20.7,x1:-2,z0:-99,z1:-60}] as const
function sand(s:Stage){
 const floor=s.sc.getObjectByName('Competition surface') as T.Mesh|undefined;if(!floor)return
 const src=floor.geometry.attributes,p=src.position,uv=src.uv;let a=0,b=0,far=0;for(let i=1;i<p.count;i++){const d=Math.abs(p.getX(i)-p.getX(0))*1e3+Math.abs(p.getZ(i)-p.getZ(0));if(d>far&&Math.abs(p.getX(i)-p.getX(0))>5&&Math.abs(p.getZ(i)-p.getZ(0))>5){far=d;b=i}}
 const ux=(uv.getX(b)-uv.getX(a))/(p.getX(b)-p.getX(a)),uz=(uv.getY(b)-uv.getY(a))/(p.getZ(b)-p.getZ(a)),U=(x:number)=>uv.getX(a)+(x-p.getX(a))*ux,W=(z:number)=>uv.getY(a)+(z-p.getZ(a))*uz
 let tone=0;const c=src.color;for(let i=0;i<c.count;i+=7)tone+=c.getX(i);tone/=Math.ceil(c.count/7)
 for(const w of wings){
  const nx=9,nz=18,P:number[]=[],N:number[]=[],C:number[]=[],V:number[]=[],I:number[]=[],z0=w.z0<0?w.z0-.6:edgeOf(p,1),z1=w.z0<0?edgeOf(p,-1):w.z1+.6
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=w.x0-.5+(w.x1-w.x0+1)*i/nx,z=z0+(z1-z0)*j/nz,k=tone*(.96+.08*hash(i*3,j*5+z0));P.push(x,.004,z);N.push(0,1,0);C.push(k,k,k);V.push(U(x),W(z))}
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const o=j*(nx+1)+i;I.push(o,o+nx+1,o+1,o+1,o+nx+1,o+nx+2)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(V,2));g.setIndex(I)
  const m=new T.Mesh(g,floor.material);m.name='Run-off';m.receiveShadow=true;s.sc.add(m)
 }
}
const edgeOf=(p:T.BufferAttribute|T.InterleavedBufferAttribute|T.GLBufferAttribute,e:number)=>{let z=0;const q=p as T.BufferAttribute;for(let i=0;i<q.count;i++)z=e>0?max(z,q.getZ(i)):min(z,q.getZ(i));return z-e*.05}
// A run of boards from a to b, seen from its left hand. Sheets on a frame of timber, no two quite in line. They meet between the names,
// never in the middle of one.
export function boards(b:Body,q:Signs,a:P2,c:P2,k:number,o:{low:boolean,part?:[number,number],cap?:number,back?:boolean,long?:boolean}){
 const l=hypot(c[0]-a[0],c[1]-a[1]),d:P2=[(c[0]-a[0])/l,(c[1]-a[1])/l],n:P2=[-d[1],d[0]],at=(s:number,y:number,out=0):P3=>[a[0]+d[0]*s+n[0]*out,y,a[1]+d[1]*s+n[1]*out],[p0,p1]=o.part??[0,1],sheets=o.long?6:5,cut=o.low?[p0,p1]:[p0,...Array.from({length:sheets-1},(_,i)=>(i+1)/sheets).filter(t=>t>p0+.02&&t<p1-.02),p1],m=cut.length-1,name=which(k,o.long)
 const out=(i:number)=>o.low?0:.022*(hash(i,k)-.5),top=(i:number)=>head+(o.low?0:.016*(hash(k,i)-.5)),cap=paint('timber',o.cap??0xe9e7e1),back=paint('timber',0xa88a5e),seam=paint('timber',0x3a3936)
 for(let i=0;i<m;i++){const s0=l*(cut[i]-p0)/(p1-p0),s1=l*(cut[i+1]-p0)/(p1-p0),e=out(i),h=top(i);q.quad(at(s0,-.04,e),at(s1,-.04,e),at(s1,h,e),at(s0,h,e),name,[cut[i],cut[i+1]])
  b.quad(cap,at(s0,h,e+.02),at(s1,h,e+.02),at(s1,h,e-.1),at(s0,h,e-.1),[d[0],0,d[1]]);if(!o.low)b.quad(cap,at(s0,h-.045,e+.02),at(s1,h-.045,e+.02),at(s1,h,e+.02),at(s0,h,e+.02),[d[0],0,d[1]])
  // Where two boards meet one looks at a dark edge, not through to the light behind.
  if(!o.low&&i<m-1){const f=out(i+1),g=min(h,top(i+1));b.quad(seam,at(s1,-.04,min(e,f)-.03),at(s1,-.04,max(e,f)+.001),at(s1,g,max(e,f)+.001),at(s1,g,min(e,f)-.03),[-d[0],0,-d[1]]);b.quad(seam,at(s1,-.04,max(e,f)+.001),at(s1,-.04,min(e,f)-.03),at(s1,g,min(e,f)-.03),at(s1,g,max(e,f)+.001),[d[0],0,d[1]])}
  if(o.back){b.quad(back,at(s1,-.04,e-.03),at(s0,-.04,e-.03),at(s0,h,e-.03),at(s1,h,e-.03),[d[0],0,d[1]]);if(!o.low){b.bar(back,at(s0+.05,0,e-.07),at(s0+.05,h-.02,e-.07),.05,.09,false);b.bar(back,at(s0+.05,1.35,e-.1),at(s0+.05,.02,e-.95),.05,.09,false);for(const y of [.3,1.45])b.bar(back,at(s0,y,e-.06),at(s1,y,e-.06),.045,.07,false)}}}
}
// Mats of reed in a frame of black steel, three to a leaf. Some stalks have turned grey, one or two are gone.
export function gate(b:Body,a:P2,c:P2,o:{low:boolean,h?:number,seed:number}){
 const l=hypot(c[0]-a[0],c[1]-a[1]),d:P2=[(c[0]-a[0])/l,(c[1]-a[1])/l],h=o.h??1.66,at=(s:number,y:number,out=0):P3=>[a[0]+d[0]*s-d[1]*out,y,a[1]+d[1]*s+d[0]*out],m=paint('timber',0xb89a63),post=paint('steel',0x1e2023),rail=paint('render',0x1d1d1e),leaves=max(1,round(l/1.35))
 for(let i=0;i<=leaves;i++)b.bar(post,at(l*i/leaves,-.05),at(l*i/leaves,h+.04),i%3?.045:.08,i%3?.045:.08)
 for(const y of [.12,h*.52,h+.01])b.bar(rail,at(0,y,.012),at(l,y,.012),.05,.05,false)
 const step=o.low?.30:.062,n=floor((l-.2)/step);for(let i=0;i<n;i++){const s=.1+step*(i+.5),r=hash(i,o.seed);if(!o.low&&r>.985)continue;const k=.72+.5*hash(i*3,o.seed),g=hash(i,o.seed+4)>.8?.12:0;b.hue=[k,k*(1+g*.4),k*(1+g*1.6)];const w=o.low?.29:.058,y=h-.03+.03*(r-.5),lean=.012*(hash(i,9)-.5);b.quad(m,at(s-w/2,.07),at(s+w/2,.07),at(s+w/2+lean,y),at(s-w/2+lean,y),[0,1,0]);b.quad(m,at(s+w/2,.07),at(s-w/2,.07),at(s-w/2+lean,y),at(s+w/2+lean,y),[0,1,0])}
 b.hue=undefined
}
export function ring(s:Stage,q:Signs){
 sand(s);const {low}=s,b=new Body(),X=edge,Z=end
 // Panels of fifteen and a half metres, black and white by turns, as they were counted on the south side.
 const cut=[Z,44.6,29.1,13.6,-1.9,-17.4,-32.9,-48.4,-Z]
 for(let i=1;i<cut.length;i++){const z0=cut[i-1],z1=cut[i],l=z0-z1,part:[number,number]=l>15?[0,1]:i<4?[1-l/15.5,1]:[0,l/15.5];boards(b,q,[-X,z0],[-X,z1],i-1,{low,part,back:true})}
 // Before the terrace they are twenty-one metres long: the corner one white, as in the photographs taken from the far rail.
 for(let i=0;i<6;i++){const z0=Z-21*i,z1=max(-Z,z0-21);boards(b,q,[X,z1],[X,z0],i+9,{low,part:[1-(z0-z1)/21,1],cap:0xdedbd3,long:true})}
 // Far end: black on the half before the terrace, slats before the run-off. Gate end the same, and a gate of slats at the corner too.
 boards(b,q,[-1.4,-Z],[6.6,-Z],20,{low,part:[.36,.88],back:true});boards(b,q,[6.6,-Z],[X,-Z],22,{low,back:true});gate(b,[-X,-Z],[-1.4,-Z],{low,seed:3})
 boards(b,q,[X,Z],[21.3,Z],5,{low,part:[.95,1]});gate(b,[21.3,Z],[17.1,Z],{low,seed:5});boards(b,q,[17.1,Z],[-2.1,Z],24,{low,part:[.05,.964],back:true,long:true})
 // Riders come in from the run-off on the gate side: one leaf stands open against the boards.
 gate(b,[-2.1,Z],[-8.9,Z],{low,seed:8});gate(b,[-15.1,Z],[-X,Z],{low,seed:9});gate(b,[-15.3,Z+.3],[-16.6,Z+6.3],{low,seed:11})
 const [e,w]=wings;for(const [a,c,k,p] of [[[e.x1,e.z0+.2],[e.x1,e.z0+15.7],30,[0,1]],[[e.x1,e.z0+15.7],[e.x1,e.z1-7.4],33,[0,1]],[[e.x1,e.z1-7.4],[e.x1,e.z1],34,[0,.48]],[[e.x1,e.z1],[e.x0,e.z1],35,[0,1]],[[e.x0,e.z1],[e.x0,e.z1-15.5],36,[0,1]],[[e.x0,e.z1-15.5],[e.x0,e.z0+7.6],37,[0,1]],
  [[w.x1,w.z0],[w.x1,w.z0+15.5],40,[0,1]],[[w.x1,w.z0+15.5],[w.x1,w.z0+31],41,[0,1]],[[w.x1,w.z0+31],[w.x1,w.z1-.2],42,[0,.5]],[[w.x0,w.z0],[w.x1,w.z0],43,[0,1]],[[w.x0,w.z1-.2],[w.x0,w.z1-15.7],44,[0,1]],[[w.x0,w.z1-15.7],[w.x0,w.z0+7.8],45,[0,1]],[[w.x0,w.z0+7.8],[w.x0,w.z0],46,[0,.5]]] as readonly (readonly [P2,P2,number,[number,number]])[])boards(b,q,a,c,k,{low,part:p,back:true})
 const g=group(s.root);g.name='Boards';b.into(g);pieces(settle(g,{cell:62}))
}
