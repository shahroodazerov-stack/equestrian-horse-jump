// The great houses of the circuit share a mason: columns, arcades, statues,
// steep slate roofs, clipped trellis, still water, and the frame of a covered
// stand that each place then dresses in its own manner.
import * as T from 'three'
import type {Making} from '../tribunes'
import {Body,type P3} from './body'
import {Face,courses,hip} from './joinery'
import {downpipe,extinguisher,ladder,lived,lot} from './lived'
import {P,begin,flank,type Work} from './parts'
import {habit,paint,shelter} from './surfaces'

const {sin,cos,PI,min,max,round,hypot}=Math
type M=T.Material
export const gold=()=>paint('zinc',0xd6a743)

// ---------------------------------------------------------------- stone
export function column(b:Body,m:M,x:number,y:number,z:number,h:number,r:number,low:boolean){
 b.slab(m,x,y+r*.2,z,2.7*r,.4*r,2.7*r,'b');b.turn(m,x,z,[[1.3*r,y+.4*r],[1.3*r,y+.65*r],[1.05*r,y+.85*r],[r,y+r],[.98*r,y+h*.35],[.83*r,y+h-1.2*r],[.98*r,y+h-1.1*r],[.85*r,y+h-.95*r],[.88*r,y+h-.75*r],[1.25*r,y+h-.4*r]],low?8:16);b.slab(m,x,y+h-.2*r,z,2.7*r,.4*r,2.7*r)
}
export function ball(b:Body,m:M,x:number,y:number,z:number,r:number,n=8){const k=max(3,n>>1);b.turn(m,x,z,Array.from({length:k+1},(_,i)=>[r*sin(PI*i/k),y-r*cos(PI*i/k)]),n)}
// A wall of round arches with real depth. glass closes them at the back.
export function arches(f:Face,m:M,o:{u0:number,u1:number,n:number,v0:number,v1:number,w:number,spring:number,rise?:number,deep?:number,trim?:M,glass?:M,bars?:M,low:boolean,skip?:(i:number)=>boolean,tone?:(u:number,v:number)=>P3}){
 const {b}=f,W=(o.u1-o.u0)/o.n,r=o.w/2,R=(o.rise??1)*r,N=o.low?5:9,d=o.deep??.6,l=f.way(1,0),rim=b.rim
 b.rim=false
 // With a tone the wall is no single colour: every corner asks how it has aged.
 const tone=o.tone,z=f.way(0,0,1),four=(...p:[number,number][])=>{const [A,B,C,D]=p.map(([u,v])=>f.at(u,v)),[x,y,t,q]=p.map(([u,v])=>tone!(u,v));b.tri(m,A,B,C,l,z,z,z,[x,y,t]);b.tri(m,A,C,D,l,z,z,z,[x,t,q])}
 const pier=(u0:number,u1:number)=>{if(!tone){f.sheet(m,u0,o.v0,u1,o.v1);return}const V=(o.low?[o.v0,o.v0+1,o.v1]:[o.v0,o.v0+.45,o.v0+1.3,o.spring,(o.spring+R+o.v1)/2,o.v1-.35,o.v1]).filter((v,i,a)=>!i||v>a[i-1]+.05&&v<=o.v1);for(let j=1;j<V.length;j++)four([u0,V[j-1]],[u1,V[j-1]],[u1,V[j]],[u0,V[j]])}
 for(let i=0;i<o.n;i++){
  const c=o.u0+(i+.5)*W,Q=(t:number,q=1,z=0)=>f.at(c-r*q*cos(PI*t),o.spring+R*q*sin(PI*t),z)
  if(o.skip?.(i)){pier(c-W/2,c+W/2);continue}
  pier(c-W/2,c-r);pier(c+r,c+W/2)
  for(const [s,z0,z1] of [[-1,0,-d],[1,-d,0]])b.quad(m,f.at(c+s*r,o.v0,z0),f.at(c+s*r,o.v0,z1),f.at(c+s*r,o.spring,z1),f.at(c+s*r,o.spring,z0),[0,1,0])
  for(let j=0;j<N;j++){const a=j/N,e=(j+1)/N,x=c-r*cos(PI*a),X=c-r*cos(PI*e);if(tone)four([x,o.spring+R*sin(PI*a)],[X,o.spring+R*sin(PI*e)],[X,o.v1],[x,o.v1]);else b.quad(m,Q(a),Q(e),f.at(X,o.v1),f.at(x,o.v1),l);b.quad(m,Q(a),Q(a,1,-d),Q(e,1,-d),Q(e));if(o.glass)b.tri(o.glass,f.at(c,o.spring,-d),Q(e,1,-d),Q(a,1,-d),l)
   if(o.trim){const k=1+.34/r;b.quad(o.trim,Q(a,1,.09),Q(e,1,.09),Q(e,k,.09),Q(a,k,.09),l);b.quad(o.trim,Q(a,k,.09),Q(e,k,.09),Q(e,k,0),Q(a,k,0),l)}}
  if(o.trim)f.box(o.trim,c-.24,c+.24,o.spring+R-.06,o.spring+R+.62,0,.2,'k')
  if(o.glass){f.sheet(o.glass,c-r,o.v0,c+r,o.spring,-d);if(o.bars){for(const u of o.low?[0]:[-r/3,r/3])f.box(o.bars,c+u-.05,c+u+.05,o.v0,o.spring+R*.9,-d,-d+.08,'ktb');for(let v=o.v0+(o.spring-o.v0)/(o.low?2:4);v<=o.spring+.01;v+=(o.spring-o.v0)/(o.low?2:4))f.box(o.bars,c-r,c+r,v-.05,v+.05,-d,-d+.09,'klr')}}
 }
 if(rim&&o.v1-o.spring-R>.6){b.rim='head';b.wall(m,f.yaw,f.at(o.u0,o.v0),f.at(o.u1,o.v0),f.y+o.spring+R-1,f.y+o.v1,l)}b.rim=rim
}
// A window in a stone surround, for walls that are never touched.
export function sash(f:Face,u:number,v:number,w:number,h:number,o:number,trim:M,glass:M,low:boolean,nx=2,ny=3,edge=.2){
 f.box(trim,u-w/2-edge,u+w/2+edge,v-edge,v+h+edge*1.3,o,o+.1,'k');// No two panes show the same room or the same piece of sky.
 if(!low){const t=.55+1.15*lot(f.at(u,v,o),2)**1.5;f.b.hue=[t,t*1.02,t*1.05]}f.box(glass,u-w/2,u+w/2,v,v+h,o+.1,o+(low?.42:.12),'k');f.b.hue=undefined;if(low)return
 lived(f,u,v,w,h,o+.12)
 for(let i=1;i<nx;i++)f.box(trim,u-w/2+i*w/nx-.04,u-w/2+i*w/nx+.04,v,v+h,o+.12,o+.16,'ktb');for(let i=1;i<ny;i++)f.box(trim,u-w/2,u+w/2,v+i*h/ny-.04,v+i*h/ny+.04,o+.12,o+.16,'klr')
}
export function pediment(f:Face,m:M,u0:number,u1:number,v:number,rise:number,o:number,deep:number,roof?:M){
 const mid=(u0+u1)/2,P=(u:number,h:number,z:number)=>f.at(u,v+h,z),t=.09*(u1-u0)/4+.25
 f.b.tri(m,P(u0,0,o-t),P(u1,0,o-t),P(mid,rise,o-t));f.box(m,u0-t,u1+t,v-t,v,o-deep,o+t,'');for(const s of [-1,1]){const e=s<0?u0-t:u1+t;f.b.bar(m,P(e,.05,o),P(mid,rise+t*.6,o),t*1.6,t);if(roof)f.b.quad(roof,...(s<0?[P(e,t*.4,o-deep),P(e,t*.4,o+t*.8),P(mid,rise+t,o+t*.8),P(mid,rise+t,o-deep)]:[P(e,t*.4,o+t*.8),P(e,t*.4,o-deep),P(mid,rise+t,o-deep),P(mid,rise+t,o+t*.8)]) as [P3,P3,P3,P3])}
}
// Turned balusters under a hand rail of stone, with a pier now and then.
export function parapet(f:Face,m:M,u0:number,u1:number,v:number,o:number,h:number,low:boolean,every=4,gap=.42){
 const n=max(1,round((u1-u0)/every)),w=(u1-u0)/n;f.box(m,u0,u1,v,v+h*.16,o-.2,o+.2,'b');f.box(m,u0,u1,v+h*.84,v+h,o-.24,o+.24)
 for(let i=0;i<=n;i++)f.box(m,u0+i*w-.3,u0+i*w+.3,v,v+h*1.04,o-.27,o+.27,'b')
 const k=low?0:round((w-.6)/gap);for(let i=0;i<n;i++)for(let j=0;j<k;j++){const [x,y,z]=f.at(u0+i*w+.3+(j+.5)*(w-.6)/k,v,o);b4(f.b,m,x,y+h*.16,z,h*.68,.11)}
}
const b4=(b:Body,m:M,x:number,y:number,z:number,h:number,r:number)=>b.turn(m,x,z,[[r*.6,y],[r,y+h*.3],[r*.45,y+h*.8],[r*.7,y+h]],5)
export function urn(b:Body,m:M,x:number,y:number,z:number,s:number,low:boolean,flame?:M){
 b.turn(m,x,z,[[.3,0],[.3,.12],[.1,.22],[.12,.32],[.36,.55],[.42,.8],[.34,.95],[.46,1.02],[.42,1.08],[.14,1.2],[.0,1.35]].map(([r,h])=>[r*s,y+h*s]),low?6:12);if(flame)b.turn(flame,x,z,[[.14*s,y+1.15*s],[.2*s,y+1.4*s],[0,y+1.95*s]],low?5:8)
}
// A draped figure of marble, h metres tall with its plinth line at y.
export function statue(b:Body,m:M,x:number,y:number,z:number,h:number,low:boolean,turn=0,arm=1){
 const n=low?6:11,s=h/1.8,at=(u:number,v:number,o:number):P3=>[x+s*(u*cos(turn)+o*sin(turn)),y+s*v,z+s*(-u*sin(turn)+o*cos(turn))]
 b.turn(m,x,z,[[.3,0],[.27,.12],[.22,.5],[.25,.85],[.19,1.08],[.26,1.38],[.2,1.5],[.07,1.56],[.07,1.6]].map(([r,v])=>[r*s,y+v*s]),n);const c=at(0,1.7,.02);ball(b,m,...c,.125*s,low?6:10)
 b.pipe(m,[at(-.22,1.42,0),at(-.36,1.18,.1),at(-.2,1.0,.24)],.06*s,low?4:6);b.pipe(m,arm>0?[at(.22,1.42,0),at(.42,1.6,.08),at(.5,1.95,.12)]:[at(.22,1.42,0),at(.36,1.15,.06),at(.3,.86,.16)],.06*s,low?4:6,.045*s,true)
 b.pipe(m,[at(-.24,1.3,.1),at(.02,.9,.27),at(.26,.55,.12),at(.24,.05,.2)],.075*s,low?4:6,.11*s)
}
// A horse of stone or gilded lead. It rears, or (deep) rises out of water to its girth.
export function steed(b:Body,m:M,x:number,y:number,z:number,yaw:number,s:number,low:boolean,o:{deep?:boolean,turn?:number,calm?:boolean}={}){
 const n=low?5:9,C=cos(yaw),S=sin(yaw),t=o.turn??0,at=(f:number,u:number,q=0):P3=>{const g=f>.35?q+t*(f-.35)*1.3:q;return [x+s*(g*C+f*S),y+s*u,z+s*(-g*S+f*C)]},limb=(p:P3[],r:number,e:number)=>b.pipe(m,p,r*s,n,e*s,true)
 const lift=o.calm?0:1,L=(f:number,u:number,q=0)=>at(f,u-(o.deep?1.05:0),q)
 limb([L(-.74,.92+.0*lift),L(-.6,1.08),L(-.2,1.28+.02*lift),L(.2,1.34+.22*lift),L(.44,1.4+.32*lift)],.3,.33);ball(b,m,...L(-.62,1.04),.34*s,n);ball(b,m,...L(.42,1.34+.32*lift),.35*s,n)
 limb([L(.38,1.5+.3*lift),L(.58,1.82+.3*lift),L(.68,2.12+.3*lift)],.27,.14);limb([L(.6,2.14+.3*lift),L(.8,2.1+.27*lift),L(1.08,1.88+.2*lift)],.15,.075);for(const q of [-.06,.06])limb([L(.6,2.2+.3*lift,q),L(.6,2.42+.3*lift,q*1.3)],.045,.01)
 // A mane in locks, blown back.
 for(let i=0;i<(low?3:7);i++){const k=i/(low?3:7),f=.62-.32*k,u=2.28+.3*lift-.62*k;limb([L(f,u),L(f-.2,u-.02+.06*sin(i*2)),L(f-.36,u-.18)],.07,.02)}
 for(const q of [-.17,.17]){const h=q>0?1:.82;if(o.calm)limb([L(.36,1.3,q),L(.36,.7,q),L(.36,.06,q)],.13,.055);else limb([L(.42,1.55,q),L(.8,1.62*h+.18,q),L(1.0,1.3*h+.12,q),L(.92,1.12*h+.12,q)],.13,.05)
  if(!o.deep)limb([L(-.56,1.0,q*1.1),L(-.42,.66,q*1.1),L(-.66,.4,q*1.1),L(-.58,.02,q*1.1)],.2,.055)}
 if(!o.deep)limb([L(-.86,1.12),L(-1.1,1.0),L(-1.18,.6),L(-1.06,.2)],.1,.05)
}
// Slate that rises steeply, breaks, and closes with a flat hip.
export function mansard(f:Face,o:{u0:number,u1:number,o0:number,o1:number,v:number,up:number,set:number,rise:number,tiles:M|readonly M[],trim:M,step?:number}){
 const {b}=f,A=(u:number,v:number,z:number)=>f.at(u,v,z),{u0,u1,o0,o1,v}=o,t=v+o.up,s=o.set,i0=u0+s,i1=u1-s,j0=o0+s,j1=o1-s
 courses(b,o.tiles,A(u0,v,o1),A(u1,v,o1),A(i1,t,j1),A(i0,t,j1),o.step);courses(b,o.tiles,A(u1,v,o0),A(u0,v,o0),A(i0,t,j0),A(i1,t,j0),o.step);courses(b,o.tiles,A(u1,v,o1),A(u1,v,o0),A(i1,t,j0),A(i1,t,j1),o.step);courses(b,o.tiles,A(u0,v,o0),A(u0,v,o1),A(i0,t,j1),A(i0,t,j0),o.step)
 for(const [p,q] of [[[u0,o1],[i0,j1]],[[u1,o1],[i1,j1]],[[u0,o0],[i0,j0]],[[u1,o0],[i1,j0]]])b.bar(o.trim,A(p[0],v,p[1]),A(q[0],t,q[1]),.28,.2);hip(f,{u0:i0,u1:i1,o0:j0,o1:j1,v:t+.05,rise:o.rise,tiles:o.tiles,trim:o.trim,step:o.step})
}
// Square bell roof: rings of [half width, height], flat faces and ribs on the corners.
export function bell(b:Body,m:M,x:number,z:number,rows:number[][],rib?:M,t=.16){
 for(let i=1;i<rows.length;i++){const [a,y]=rows[i-1],[c,h]=rows[i];for(let k=0;k<4;k++){const g=k*PI/2,C=cos(g),S=sin(g),q=(u:number,o:number,v:number):P3=>[x+u*C+o*S,v,z-u*S+o*C];b.quad(m,q(-a,a,y),q(a,a,y),q(c,c,h),q(-c,c,h),[C,0,-S]);if(rib)b.bar(rib,q(a,a,y),q(c,c,h),t,t,false)}}
}
// Laths nailed across each other, clipped to a rectangle of the wall. inside cuts them to a shape.
export function trellis(f:Face,m:M,u0:number,u1:number,v0:number,v1:number,o:number,gap:number,t:number,inside?:(u:number,v:number)=>boolean){
 const h=v1-v0,w=u1-u0,l=f.way(0,1),put=(a:number[],c:number[])=>{const d=hypot(c[0]-a[0],c[1]-a[1]);if(d<.05)return;const x=-(c[1]-a[1])/d*t/2,y=(c[0]-a[0])/d*t/2;f.b.leaf(m,f.at(a[0]-x,a[1]-y,o),f.at(c[0]-x,c[1]-y,o),f.at(c[0]+x,c[1]+y,o),f.at(a[0]+x,a[1]+y,o),l)}
 for(const s of [1,-1])for(let k=-h+gap/2;k<w;k+=gap){let p=max(0,k),q=min(w,k+h);if(q-p<.02)continue;const at=(e:number)=>[s>0?u0+e:u1-e,v0+e-k]
  if(!inside)put(at(p),at(q));else{const n=10;let a:number|undefined;for(let i=0;i<=n+1;i++){const e=p+(q-p)*i/n,ok=i<=n&&inside(...at(e) as [number,number]);if(ok&&a===undefined)a=e;if(!ok&&a!==undefined){put(at(a),at(p+(q-p)*(i-1)/n));a=undefined}}}}
}
// A swag of cloth between two points, with a fringe on its hem.
export function swag(b:Body,m:M,fringe:M,a:P3,c:P3,drop:number,h:number,low:boolean){
 const n=low?5:10,at=(t:number,v:number):P3=>[a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t-drop*4*t*(1-t)*v-h*(v-.0)*(.35+.65*4*t*(1-t)),a[2]+(c[2]-a[2])*t+.12*sin(PI*t)*v]
 for(let i=0;i<n;i++){const s=i/n,e=(i+1)/n;b.leaf(m,at(s,1),at(e,1),at(e,0),at(s,0),[0,1,0]);const q=(t:number):P3=>{const p=at(t,1);return [p[0],p[1]-.13,p[2]]};b.leaf(fringe,q(s),q(e),at(e,1),at(s,1),[0,1,0])}
}

// ---------------------------------------------------------------- water
// A basin that lies still. Waves come from noise, the sky from the surroundings.
// From the saddle a flat lake is a thread of light. `lift` [from,to,height] raises the far
// water a little with the distance from the gate, so that it is seen as water; whatever
// floats on it stands on `swell(lift)`. `gleam` [bearing,width,strength] is where the sun gets through.
export type Lift=[number,number,number]
export const swell=(l:Lift)=>(x:number,z:number)=>l[2]*max(0,(hypot(x+30,z-66)-l[0])/(l[1]-l[0]))**1.15
export function pool(root:T.Object3D,o:{x0:number,x1:number,z0:number,z1:number,y:number,colour?:number,name?:string,lift?:Lift,gleam?:[number,number,number],dull?:readonly [number,number]}){
 const m=new T.MeshStandardMaterial({color:o.colour??0x20332f,roughness:o.dull?.[0]??.07,metalness:.0});if(o.dull)m.envMapIntensity=o.dull[1];if(o.lift)m.envMapIntensity=.62;m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 at3;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nat3=(modelMatrix*vec4(transformed,1.)).xyz;')
  s.fragmentShader=`varying vec3 at3;float wh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float wn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(wh(i),wh(i+vec2(1.,0.)),f.x),mix(wh(i+vec2(0.,1.)),wh(i+1.),f.x),f.y);}\n`+s.fragmentShader.replace('#include <normal_fragment_maps>',`{float k=1.-smoothstep(30.,160.,length(vViewPosition));vec2 q=at3.xz;vec2 e=vec2(wn(q*1.3)-.5+.5*(wn(q*3.7+9.)-.5),wn(q*1.3+31.)-.5+.5*(wn(q*3.7+57.)-.5));normal=normalize(normal+mat3(viewMatrix)*vec3(e.x,0.,e.y)*mix(.02,.09,k));}`)}
 const sun=o.gleam,near=m.onBeforeCompile;if(sun)m.onBeforeCompile=(s,r)=>{near.call(m,s,r);s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',`{vec2 q=at3.xz-vec2(-30.,66.);float d=length(q),a=degrees(atan(q.x,-q.y)),px=fwidth(log(d)*22.),e=(a-${sun[0].toFixed(1)})/${sun[1].toFixed(1)},w=exp(-e*e);
   float wave=wn(vec2(a*1.7+3.*wn(vec2(a*.4,log(d)*9.)),log(d)*46.))*.6+wn(vec2(a*5.3,log(d)*120.))*.4;wave=mix(smoothstep(.62-.34*w,.74-.2*w,wave),.26*w,smoothstep(.5,1.6,px));
   totalEmissiveRadiance+=vec3(1.,.955,.86)*w*wave*${sun[2].toFixed(2)};}`)}
 // Water that is seen as far as the sky: gusts lie on it as long streaks, here and there a crest breaks,
 // it is green over the sand of the shore and takes the colour of the air before the horizon.
 const still=m.onBeforeCompile;if(o.lift)m.onBeforeCompile=(s,r)=>{still.call(m,s,r);s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  {vec2 q=at3.xz-vec2(-30.,66.);float d=length(q),a=degrees(atan(q.x,-q.y)),l=log(d),far_=smoothstep(.5,1.7,fwidth(l)*60.);
   float gust=wn(vec2(a*.55+2.6*wn(vec2(a*.21,l*5.)),l*17.)),run=wn(vec2(a*2.3+wn(vec2(a,l*30.)),l*60.)),small=wn(vec2(a*7.1,l*170.));
   diffuseColor.rgb*=.56+.60*gust+mix(.34*run+.18*small,.26,far_);
   diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.25,1.32,1.02)+vec3(.012,.03,.02),smoothstep(230.,90.,d));
   diffuseColor.rgb+=.42*smoothstep(.80,.90,run*.62+small*.38+.10*(gust-.5))*(1.-far_)*smoothstep(110.,190.,d);}`).replace('#include <fog_fragment>',`#include <fog_fragment>
  #ifdef USE_FOG
  {float d=length(at3.xz-vec2(-30.,66.));gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,.62*smoothstep(330.,1250.,d));}
  #endif`)}
 m.customProgramCacheKey=()=>'pool'+(sun??'')+(o.lift?'sea':'');const many=o.lift?40:1,g=new T.PlaneGeometry(o.x1-o.x0,o.z1-o.z0,many,many);g.rotateX(-PI/2);g.translate((o.x0+o.x1)/2,o.y,(o.z0+o.z1)/2);if(o.lift){const p=g.getAttribute('position') as T.BufferAttribute,h=swell(o.lift);for(let i=0;i<p.count;i++)p.setY(i,o.y+h(p.getX(i),p.getZ(i)))}
 const e=new T.Mesh(g,m);e.name=o.name??'Basin';e.receiveShadow=true;e.userData.noShadow=true;root.add(e);return e
}
export function kerb(b:Body,m:M,x0:number,x1:number,z0:number,z1:number,y:number,w=.7){for(const s of [z0,z1])b.slab(m,(x0+x1)/2,y/2,s,x1-x0+w,y,w,'b');for(const s of [x0,x1])b.slab(m,s,y/2,(z0+z1)/2,w,y,z1-z0-w,'b')}

// ---------------------------------------------------------------- a covered stand
// Section of the roof as [height, depth]: eave over the front row, ridge, back eave.
export type Shape={eave:[number,number],ridge:[number,number],tail:[number,number]}
export const crest=6.96
export const beneath=(s:Shape)=>(z:number)=>z>s.ridge[1]?s.eave[0]+(s.ridge[0]-s.eave[0])*(s.eave[1]-z)/(s.eave[1]-s.ridge[1]):s.ridge[0]+(s.tail[0]-s.ridge[0])*(s.ridge[1]-z)/(s.ridge[1]-s.tail[1])
export const shadeOf=(s:Shape)=>{const u=beneath(s);return (half:number)=>shelter([s.eave[0],s.eave[1]],[1.6,-3.3],s.tail[1],half,(_,z)=>u(z)-.05)}
export type Hall={shape:Shape,tiles:M|readonly M[],lining:M,beam:M,trim:M,wall:M,stone:M,bays:number,seed:number,step?:number,front?:number,
 post:(k:Work,x:number,top:number,z:number,i:number)=>void,back?:(k:Work,inner:Face,outer:Face,half:number,top:number)=>void,dress?:(k:Work,f:Face,half:number)=>void,cover?:(k:Work,a:P3,c:P3,d:P3,e:P3)=>void,crowd?:number}
export function covered(m:Making,o:Hall){
 const half=m.side%2?57.75:42,L=half+1.1,low=m.low,{k,end}=begin(m,shadeOf(o.shape)(half),o.seed+m.side),{b}=k,f=new Face(b,0,0,0),{eave,ridge,tail}=o.shape,u=beneath(o.shape),front=o.front??-3.05,w=2*half/o.bays,rear=tail[1]+1
 const A=(s:number,p:[number,number]):P3=>[s*L,p[0],p[1]]
 if(o.cover){o.cover(k,A(-1,eave),A(1,eave),A(1,ridge),A(-1,ridge));o.cover(k,A(1,tail),A(-1,tail),A(-1,ridge),A(1,ridge))}
 else{courses(b,o.tiles,A(-1,eave),A(1,eave),A(1,ridge),A(-1,ridge),low?(o.step??.36)*2:o.step??.36,o.lining);courses(b,o.tiles,A(1,tail),A(-1,tail),A(-1,ridge),A(1,ridge),(o.step??.36)*2,o.lining)}
 // Rafters, a beam over the posts, a truss in every bay, a second post in the aisle.
 for(let i=0,n=low?22:46;i<=n;i++){const x=-half+i*2*half/n;b.bar(o.beam,[x,eave[0]-.12,eave[1]-.15],[x,ridge[0]-.16,ridge[1]],.08,.16,false);if(!low)b.bar(o.beam,[x,ridge[0]-.16,ridge[1]],[x,tail[0]-.12,tail[1]+.2],.08,.16,false)}
 const top=u(front)-.42;b.slab(o.beam,0,top+.17,front,2*half+.3,.34,.3,'',[1,0,0]);const mz=-11.45,my=1.59+9*.386
 for(let i=0;i<=o.bays;i++){const x=-half+i*w;o.post(k,x,top,front,i);b.bar(o.beam,[x,top+.18,front],[x,top+.18,rear],.16,.3);b.bar(o.beam,[x,top+.3,ridge[1]],[x,ridge[0]-.25,ridge[1]],.16,.18);for(const s of [.45,-.45]){const z=ridge[1]+s*(s>0?eave[1]-ridge[1]:ridge[1]-tail[1]);b.bar(o.beam,[x,top+.25,ridge[1]],[x,u(z)-.2,z],.12,.15)}b.slab(o.beam,x,(my+top)/2,mz,.22,top-my,.22,'tb')
  // The electrician came later than the carpenter: a cable down a post, a grey box, now and then an extinguisher.
  if(!low&&i&&i<o.bays){const t=lot([x,o.seed,mz]);if(t<.5){const X=x+.125,y=my+1.5+.5*t;b.pipe(paint('fibre',0x202325),[[X,top+.2,mz],[X+.01,(top+y)/2+.5,mz+.02],[X,y,mz-.01]],.013,4);b.slab(paint('steel',0xa9adab),X+.03,y-.13,mz,.07,.28,.2,'l')}if(t>.62)extinguisher(b,x+.2,my+.55,mz+.02)}}
 // Gutter, downpipes, the walk behind the last row and the wall that closes it.
 b.pipe(P.zinc(),[[-L,eave[0]-.04,eave[1]+.12],[L,eave[0]-.04,eave[1]+.12]],.085,low?4:6)
 b.slab(o.stone,0,crest-.12,(rear-15.2)/2,2*half,.24,-rear-15.2,'',[1,0,0]);const inner=new Face(b,0,0,rear+.02),outer=new Face(b,0,0,rear-.5,PI);if(o.back)o.back(k,inner,outer,half,tail[0]-.1);else{inner.sheet(o.wall,-half,crest,half,tail[0]+.2);outer.sheet(o.wall,-half,0,half,tail[0]+.2)}
 if(!low){for(let i=1;i<o.bays;i+=2+(i+o.seed)%2)downpipe(outer,-half+i*w+.7,0,tail[0]-.12,.52);const u=half*(1.5*lot([o.seed,m.side,2])-.75);ladder(b,outer.at(u,.05,1.6),outer.at(u+.1,tail[0]-1.1,.62),outer.way(1,0))}
 for(let i=0,n=o.crowd??(low?14:50);i<n;i++)k.person((k.r()-.5)*2*(half-1),crest,-15.9-(-rear-16.4)*k.r(),false)
 for(const s of [-1,1]){flank(b,s*half,s,[[-3.25,2],[-3.7,2],[-15.4,crest+.6],[-15.41,crest]],rear-.4,o.wall);for(const [p,q] of [[eave,ridge],[tail,ridge]] as [number,number][][])b.bar(o.trim,[s*(L+.03),p[0]-.02,p[1]],[s*(L+.03),q[0]+.02,q[1]],.09,.42)
  // The gable over the end truss.
  const N=low?6:12,y0=top+.3,X=s*half;for(let i=0;i<N;i++){const z0=front+(rear-front)*i/N,z1=front+(rear-front)*(i+1)/N,h0=max(y0,u(z0)-.12),h1=max(y0,u(z1)-.12);if(max(h0,h1)>y0+.01)b.leaf(o.wall,[X,y0,z0],[X,y0,z1],[X,h1,z1],[X,h0,z0],[0,0,1])}
 }
 o.dress?.(k,f,half);return end()
}
export const dice=(n:number)=>()=>(n=n*16807%2147483647)/2147483647
