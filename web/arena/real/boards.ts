// What stands along the rail of a ring in its real shape: printed boards on feet, bands of diodes, post and
// board fences. All of them walk the outline of content/small.ts, in metres from its first corner.
import * as T from 'three'
import {round as rail,type Floor} from '../../../content/small'
import {canvasTexture,group} from '../../mesh'
import type {P3} from '../body'
import {paint} from '../surfaces'
import type {Works} from './works'

const {max,round,atan2,hypot}=Math
export type Run={from:number,to:number}
// How far along the rail the point lies that is nearest to x, z.
export function where(f:Floor,x:number,z:number){const r=rail(f);let best=0,near=1e9;for(let s=0;s<r.length;s+=.25){const p=r.at(s),d=hypot(p.x-x,p.z-z);if(d<near){near=d;best=s}}return best}
// The corners of the outline between two places, so that boards do not cut them.
function pieces(f:Floor,{from,to}:Run){
 const r=rail(f),o=f.outline??[],cuts=[from];let s=0;for(let i=0;i<o.length;i++){if(s>from+.05&&s<to-.05)cuts.push(s);const a=o[i],b=o[(i+1)%o.length];s+=hypot(b[0]-a[0],b[1]-a[1])}
 cuts.push(to);return cuts.slice(1).map((c,i)=>({a:r.at(cuts[i]+.001),b:r.at(c-.001),long:c-cuts[i]}))
}
export type Boards=Run&{wide?:number,h:number,y?:number,out?:number,thick?:number,lean?:number,back?:number,face:(i:number)=>number[]|undefined,paper?:number}
export function boards(k:Works,f:Floor,p:Boards){
 const {b,low}=k,back=paint('fibre',p.back??0xd8d6cd),edge=paint('zinc',0xaeb3b5),y=p.y??.06,out=p.out??.12,th=p.thick??.04;let i=0
 for(const {a,b:c,long} of pieces(f,p)){
  const n=max(1,round(long/(p.wide??3))),nx=a.out[0],nz=a.out[1],at=(t:number,v:number,o:number):P3=>[a.x+(c.x-a.x)*t+nx*(o+(p.lean??0)*v),y+v,a.z+(c.z-a.z)*t+nz*(o+(p.lean??0)*v)]
  for(let j=0;j<n;j++,i++){
   const g=.012/long,t0=j/n+g,t1=(j+1)/n-g,q=(v:number,o:number)=>[at(t0,v,o),at(t1,v,o)] as const,[A,B]=q(0,out),[D,C]=q(p.h,out),[E,F]=q(0,out+th),[H,G]=q(p.h,out+th),pic=p.face(i)
   if(pic)k.print.quad(A,B,C,D,pic);else b.quad(paint('fibre',p.paper??0xf2f1ec),A,B,C,D)
   b.quad(back,F,E,H,G);b.quad(edge,D,C,G,H);b.quad(edge,E,A,D,H);b.quad(edge,B,F,G,C)
   if(!low)for(const t of [t0+(t1-t0)*.12,t1-(t1-t0)*.12]){b.bar(edge,at(t,p.h*.8,out+th),[at(t,0,out+th+.42)[0],y-.02,at(t,0,out+th+.42)[2]],.03,.03);b.bar(edge,[at(t,0,out-.1)[0],y-.03,at(t,0,out-.1)[2]],[at(t,0,out+th+.45)[0],y-.03,at(t,0,out+th+.45)[2]],.05,.025)}
  }
 }
}
// A band of diodes along the rail: cabinets of a metre, one picture that repeats every `span` metres.
// `behind` is what is printed for the people who walk along outside, on panels that hang on the fence there.
export function band(k:Works,f:Floor,p:Run&{h:number,y?:number,out?:number,span:number,gain?:number,behind?:(i:number)=>number[],draw:(c:CanvasRenderingContext2D,w:number,h:number)=>void}){
 const {b,low,stage:{root}}=k,y=p.y??.05,out=p.out??.12,P:number[]=[],N:number[]=[],U:number[]=[],dark=paint('fibre',0x17191b);let run=0
 for(const {a,b:c,long} of pieces(f,p)){
  const nx=a.out[0],nz=a.out[1],at=(t:number,v:number,o:number):P3=>[a.x+(c.x-a.x)*t+nx*o,y+v,a.z+(c.z-a.z)*t+nz*o],n=low?1:max(1,round(long))
  const A=at(0,0,out),B=at(1,0,out),C=at(1,p.h,out),D=at(0,p.h,out),u0=run/p.span,u1=(run+long)/p.span;for(const [q,u,v] of [[A,u0,0],[B,u1,0],[C,u1,1],[A,u0,0],[C,u1,1],[D,u0,1]] as const){P.push(...q);N.push(-nx,0,-nz);U.push(u,v)}run+=long
  b.quad(dark,at(1,0,out+.12),at(0,0,out+.12),at(0,p.h+.02,out+.12),at(1,p.h+.02,out+.12));b.quad(dark,at(0,p.h+.02,out-.015),at(1,p.h+.02,out-.015),at(1,p.h+.02,out+.12),at(0,p.h+.02,out+.12));b.quad(dark,at(0,-.05,out-.012),at(1,-.05,out-.012),at(1,.012,out-.012),at(0,.012,out-.012))
  if(p.behind){const m=max(1,round(long/3.05)),o=out+.58;for(let i=0;i<m;i++){const e=.02/long;k.print.quad(at((i+1)/m-e,.03,o),at(i/m+e,.03,o),at(i/m+e,p.h,o),at((i+1)/m-e,p.h,o),p.behind(i));b.quad(dark,at(i/m+e,.03,o-.01),at((i+1)/m-e,.03,o-.01),at((i+1)/m-e,p.h,o-.01),at(i/m+e,p.h,o-.01))}}
  else if(!low)for(let i=0;i<n;i++){const t=(i+.5)/n;b.bar(paint('zinc',0x9aa0a3),at(t,p.h*.75,out+.12),at(t,-.03,out+.6),.035,.035);b.bar(dark,at(i/n,0,out+.121),at(i/n,p.h,out+.121),.02,.01,false)}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
 const H=low?64:128,W=max(256,round(p.span/p.h*H/64)*64),map=canvasTexture(W,H,c=>p.draw(c,W,H));map.wrapS=T.RepeatWrapping;map.anisotropy=8
 const m=new T.MeshBasicMaterial({map,toneMapped:true});m.color.setScalar(p.gain??1)
 // Diodes every eight millimetres. From afar they are a clean picture.
 m.onBeforeCompile=s=>{s.uniforms.dots_={value:new T.Vector2(p.span/.008,p.h/.008)};s.fragmentShader='uniform vec2 dots_;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
  {vec2 q=vMapUv*dots_,f=abs(fract(q)-.5);float px=length(fwidth(q)),dot_=smoothstep(.5,.24,length(f));diffuseColor.rgb*=mix(.25+1.35*dot_,1.,smoothstep(.2,.7,px));
   vec2 e=abs(fract(vMapUv*vec2(dots_.x*.008,1.))-.5);diffuseColor.rgb*=1.-.25*smoothstep(.494,.499,e.x);}`)};m.customProgramCacheKey=()=>'band of diodes'
 const o=new T.Mesh(g,m);o.name='Band of diodes';o.userData.noShadow=true;group(root).add(o)
}
// Posts and boards, as round every schooling ring in America.
export function paddock(k:Works,a:readonly [number,number],c:readonly [number,number],o:{h?:number,rails?:number,colour?:number,every?:number,ground?:number,wide?:number}={}){
 const {b,low}=k,h=o.h??1.32,m=paint('timber',o.colour??0x24211e),long=hypot(c[0]-a[0],c[1]-a[1]),n=max(1,round(long/(o.every??2.44))),yaw=atan2(-(c[1]-a[1]),c[0]-a[0]),y=o.ground??0,s=Math.sin(yaw),q=Math.cos(yaw),at=(t:number,v:number,d:number):P3=>[a[0]+(c[0]-a[0])*t+s*d,y+v,a[1]+(c[1]-a[1])*t+q*d],w=o.wide??.14
 for(let i=0;i<=n;i++){const t=i/n;b.bar(m,at(t,-.05,0),at(t,h+.04,0),.115,.115);}
 const rows=o.rails??3;for(let j=0;j<rows;j++){const v=h-.1-j*(h-.32)/max(1,rows-1);for(let i=0;i<n;i+=low?n:1)b.bar(m,at(i/n,v,.075),at(low?1:(i+1)/n,v,.075),.035,w,false)}
}
// Printed cloth on a fence of mesh, as it closes off a show: panels of three and a half metres that hang between
// their posts, never quite tight, each with a foot of concrete behind it.
export function hoarding(k:Works,line:readonly (readonly [number,number])[],o:{h?:number,wide?:number,pic:(i:number)=>number[]|undefined,cloth:(i:number)=>number,out?:1|-1}){
 const {b,low}=k,h=o.h??1.9,post=paint('zinc',0xa9afb2),side=o.out??1;let i=0
 for(let s=1;s<line.length;s++){
  const a=line[s-1],c=line[s],long=hypot(c[0]-a[0],c[1]-a[1]),n=max(1,round(long/(o.wide??3.5))),nx=-(c[1]-a[1])/long*side,nz=(c[0]-a[0])/long*side
  for(let j=0;j<n;j++,i++){
   const P=(t:number,v:number,d:number):P3=>[a[0]+(c[0]-a[0])*(j+t)/n+nx*d,v,a[1]+(c[1]-a[1])*(j+t)/n+nz*d],pic=o.pic(i),C=paint('canvas',o.cloth(i)),m=low?1:3,belly=(t:number,v:number)=>.05*Math.sin(Math.PI*t)*Math.sin(Math.PI*v)*(1+.6*Math.sin(i*2.3))
   for(let q=0;q<m;q++){const t0=.012+q/m*.976,t1=.012+(q+1)/m*.976,A=P(t0,.12,.03+belly(q/m,0)),B=P(t1,.12,.03+belly((q+1)/m,0)),D=P(t1,h,.03),E=P(t0,h,.03)
    if(side<0){if(pic&&m===1)k.print.quad(B,A,E,D,pic);else b.quad(C,B,A,E,D);b.quad(C,A,B,D,E)}else{if(pic&&m===1)k.print.quad(A,B,D,E,pic);else b.quad(C,A,B,D,E);b.quad(C,B,A,E,D)}}
   if(pic&&m>1){const A=P(.012,.5,.095),B=P(.988,.5,.095),D=P(.988,h-.12,.05),E=P(.012,h-.12,.05);if(side<0)k.print.quad(B,A,E,D,pic);else k.print.quad(A,B,D,E,pic)}
   b.pipe(post,[P(0,-.02,0),P(0,h+.06,0)],.024,low?3:5);if(!low){b.pipe(post,[P(0,h-.02,0),P(1,h-.02,0)],.016,4);const F=P(0,0,-.1);b.slab(paint('concrete',0x9d9a92),F[0],.06,F[2],.62,.12,.24,'b')}
  }
 }
}
// White pickets, or panels of plastic with a rail on top. Both stand by themselves and are put down by the length.
export function pickets(k:Works,a:readonly [number,number],c:readonly [number,number],o:{h?:number,colour?:number,gap?:number,ground?:number}={}){
 const {b,low}=k,h=o.h??1.0,m=paint('fibre',o.colour??0xf4f4f0),long=hypot(c[0]-a[0],c[1]-a[1]),y=o.ground??0,s=(c[1]-a[1])/long,q=(c[0]-a[0])/long,at=(d:number,v:number,e:number):P3=>[a[0]+q*d-s*e,y+v,a[1]+s*d+q*e],bays=max(1,round(long/2.35)),gap=(o.gap??.155)*(low?2:1)
 for(let i=0;i<=bays;i++){const d=long*i/bays;b.bar(m,at(d,0,0),at(d,h+.06,0),.11,.11);b.turn(m,at(d,0,0)[0],at(d,0,0)[2],[[.085,y+h+.06],[.085,y+h+.09],[0,y+h+.16]],4)}
 for(const v of [.2,h-.22])b.bar(m,at(0,v,0),at(long,v,0),.035,.07,false)
 for(let d=gap;d<long-.06;d+=gap){const A=at(d-.034,.06,.032),B=at(d+.034,.06,.032),C=at(d+.034,h-.05,.032),D=at(d-.034,h-.05,.032),E=at(d,h,.032);b.leaf(m,A,B,C,D);if(!low)b.leaf(m,D,C,E,E)}
}
export function panels(k:Works,f:Floor,p:Run&{h?:number,out?:number,colour:number,cap?:number,wide?:number}){
 const {b,low}=k,h=p.h??1.22,C=paint('fibre',p.colour),cap=paint('fibre',p.cap??0x1a1c1d),hinge=paint('steel',0xc9c7bd),o=p.out??.1
 for(const {a,b:c,long} of pieces(f,p)){
  const n=max(1,round(long/(p.wide??2.1))),nx=a.out[0],nz=a.out[1],at=(t:number,v:number,d:number):P3=>[a.x+(c.x-a.x)*t+nx*(o+d),v,a.z+(c.z-a.z)*t+nz*(o+d)]
  b.pipe(cap,[at(0,h,.03),at(1,h,.03)],.062,low?5:8)
  for(let i=0;i<n;i++){const t0=(i+.02)/n,t1=(i+.98)/n;b.quad(C,at(t0,.05,0),at(t1,.05,0),at(t1,h-.04,0),at(t0,h-.04,0));b.quad(C,at(t1,.05,.06),at(t0,.05,.06),at(t0,h-.04,.06),at(t1,h-.04,.06))
   b.bar(C,at((i+.5)/n,.05,-.012),at((i+.5)/n,h-.05,-.012),.05,.03);b.bar(hinge,at(i/n,.0,.08),at(i/n,h*.86,.08),.17,.12);if(!low){b.bar(hinge,at(i/n,.02,.1),at(i/n,.02,.62),.09,.04,false);b.bar(C,at((i+.5)/n,.3,.075),at((i+.5)/n,h-.2,.075),.5,.02,false)}}
 }
}
export function along(f:Floor,{from,to}:Run,o:number,each:(a:readonly [number,number],b:readonly [number,number])=>void){for(const {a,b} of pieces(f,{from,to}))each([a.x+a.out[0]*o,a.z+a.out[1]*o],[b.x+b.out[0]*o,b.z+b.out[1]*o])}
