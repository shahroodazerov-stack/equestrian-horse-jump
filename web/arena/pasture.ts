// A hill that is worked: hay in strips, high grass with flowers beside it, the threads that cattle
// tread along a slope, the track to a farm, bare ground at a door, and the shade that trees and
// barns throw. The plan is drawn from above when the place is built, where everything stands.
import * as T from 'three'
import {scan} from '../ground-scan'
import {distant,ripple} from './sward'

const {sin,cos,PI,hypot,max,min,floor,atan2,round,abs}=Math
export type P2=[number,number]
export type Plot={x0:number,x1:number,z0:number,z1:number,h:(x:number,z:number)=>number,low:boolean,seed?:number}
const dice=(n:number)=>()=>(n=n*16807%2147483647)/2147483647
// Red: how short the grass is, white hot where hay lies. Green: trodden ground. Blue: open to the sun.
export class Plan{
 c:CanvasRenderingContext2D;k:number;r:()=>number;canvas:HTMLCanvasElement
 constructor(readonly o:Plot,wide=o.low?512:1024){
  this.canvas=document.createElement('canvas');this.k=wide/(o.x1-o.x0);this.canvas.width=wide;this.canvas.height=round((o.z1-o.z0)*this.k);this.c=this.canvas.getContext('2d')!;this.r=dice(o.seed??17)
  this.c.fillStyle='rgb(96,0,255)';this.c.fillRect(0,0,wide,this.canvas.height);this.c.lineCap=this.c.lineJoin='round'
 }
 private at=(p:P2):P2=>[(p[0]-this.o.x0)*this.k,(p[1]-this.o.z0)*this.k]
 private way(p:P2[],close=false){const {c}=this;c.beginPath();p.forEach((q,i)=>{const [x,y]=this.at(q);i?c.lineTo(x,y):c.moveTo(x,y)});if(close)c.closePath()}
 // A field inside its fences. short 0 is hay that still stands, 1 was cut today. rows are the lines the mower left, angle in degrees.
 field(p:P2[],short:number,rows?:{angle:number,gap:number,hay?:boolean}){
  const {c,r}=this,v=round(20+190*short),rim=p.flatMap((a,i)=>{const b=p[(i+1)%p.length],n=max(1,round(hypot(b[0]-a[0],b[1]-a[1])/5));return Array.from({length:n},(_,j)=>[a[0]+(b[0]-a[0])*j/n+(r()-.5)*1.6,a[1]+(b[1]-a[1])*j/n+(r()-.5)*1.6] as P2)})
  c.save();this.way(rim,true);c.fillStyle=`rgb(${v},0,255)`;c.fill();if(rows){c.clip()
   const a=rows.angle*PI/180,X=p.map(q=>q[0]),Z=p.map(q=>q[1]),mx=(min(...X)+max(...X))/2,mz=(min(...Z)+max(...Z))/2,R=hypot(max(...X)-mx,max(...Z)-mz)+4
   for(let u=-R,i=0;u<R;u+=rows.gap*(.93+.14*r()),i++){const line=Array.from({length:14},(_,j)=>{const t=-R+2*R*j/13,w=u+1.1*sin(t*.07+u*.02)+.5*sin(t*.19+i);return [mx+t*cos(a)-w*sin(a),mz+t*sin(a)+w*cos(a)] as P2});this.way(line);c.lineWidth=rows.gap*.5*this.k;c.strokeStyle=`rgb(${v+(i%2?26:-24)},0,255)`;c.stroke();if(rows.hay&&r()<.93){this.way(line);c.lineWidth=.85*this.k;c.setLineDash([(9+22*r())*this.k,(1+2*r())*this.k]);c.strokeStyle='rgb(255,0,255)';c.stroke();c.setLineDash([])}}}
  c.restore()
 }
 tread(p:P2[],wide:number,deep:number){const {c}=this;c.globalCompositeOperation='lighten';this.way(p);c.lineWidth=max(1,wide*this.k);c.strokeStyle=`rgb(0,${round(255*deep)},0)`;c.stroke();c.globalCompositeOperation='source-over'}
 // Two ruts with grass between them.
 track(p:P2[],deep=.9){for(const s of [-.78,.78])this.tread(p.map((q,i)=>{const a=p[max(0,i-1)],b=p[min(p.length-1,i+1)],l=hypot(b[0]-a[0],b[1]-a[1])||1;return [q[0]-(b[1]-a[1])/l*s,q[1]+(b[0]-a[0])/l*s]}),.62,deep);this.tread(p,2.6,deep*.28)}
 worn(x:number,z:number,r:number,deep:number){const {c}=this,[X,Y]=this.at([x,z]),R=r*this.k;for(let i=0;i<9;i++){const a=this.r()*6.3,q=R*.5*this.r(),x1=X+q*cos(a),y1=Y+q*sin(a),g=c.createRadialGradient(x1,y1,0,x1,y1,R*(.5+.5*this.r()));g.addColorStop(0,`rgba(0,${round(255*deep)},0,1)`);g.addColorStop(1,'rgba(0,0,0,1)');c.globalCompositeOperation='lighten';c.fillStyle=g;c.fillRect(X-2*R,Y-2*R,4*R,4*R)}c.globalCompositeOperation='source-over'}
 // Paths that cattle make: along the slope, a hoof's breadth climbing or falling.
 threads(n:number,inside:(x:number,z:number)=>boolean,deep=.5){
  const {o,r}=this;for(let i=0;i<n;i++){let x=o.x0+(o.x1-o.x0)*r(),z=o.z0+(o.z1-o.z0)*r();if(!inside(x,z))continue;const s=r()<.5?1:-1,drift=(r()-.5)*.16,p:P2[]=[];for(let j=0,m=12+34*r();j<m;j++){const gx=o.h(x+1,z)-o.h(x-1,z),gz=o.h(x,z+1)-o.h(x,z-1),l=hypot(gx,gz);if(l<.18||!inside(x,z))break;p.push([x,z]);const a=atan2(gx,-gz)+drift+.5*(ripple(x*.12,z*.12)-.5);x+=s*1.7*cos(a);z+=s*1.7*sin(a)}if(p.length>4)this.tread(p,.34+.4*r(),deep*(.5+.6*r()))}
 }
 // Shade on the ground of something h high and w wide, blunt for a barn and pointed for a fir.
 shade(x:number,z:number,h:number,w:number,sun:[number,number],blunt=0,dark=.72){
  const {c}=this,a=sun[0]*PI/180,l=h/Math.tan(sun[1]*PI/180),dx=-sin(a),dz=cos(a),s=[dz,-dx],tip=blunt*w/2;c.globalCompositeOperation='multiply'
  for(const [q,g] of [[1.25,.35],[1,.45],[.8,.5]]){const f=round(255*(1-dark*g));this.way([[x+s[0]*w/2*q,z+s[1]*w/2*q],[x+dx*l*q+s[0]*tip,z+dz*l*q+s[1]*tip],[x+dx*l*q-s[0]*tip,z+dz*l*q-s[1]*tip],[x-s[0]*w/2*q,z-s[1]*w/2*q],[x-dx*w*.3,z-dz*w*.3]],true);c.fillStyle=`rgb(255,255,${f})`;c.fill()}c.globalCompositeOperation='source-over'
 }
 texture(){const t=new T.CanvasTexture(this.canvas);t.flipY=false;t.colorSpace=T.NoColorSpace;t.anisotropy=this.o.low?2:8;return t}
}
type Three=readonly [number,number,number]
// Colours are what the ground gives back, red, green and blue. flowers is the share of high grass that blooms.
export type Growth={high:Three,grazed:Three,cut:Three,hay:Three,bare:Three,flowers?:number,flower?:Three}
export const alpine:Growth={high:[.052,.092,.026],grazed:[.074,.118,.034],cut:[.128,.158,.056],hay:[.270,.245,.120],bare:[.175,.135,.085],flowers:.5,flower:[.46,.38,.05]}
export function pasture(plan:Plan,g:Growth,sun:[number,number],murk:number,k:number){
 const {o}=plan,map=plan.texture(),pic=scan('turf'),m=new T.MeshStandardMaterial({roughness:.96}),v=(a:Three)=>`vec3(${a.map(q=>q.toFixed(4)).join(',')})`,f=(q:number)=>q.toFixed(4),[az,el]=sun.map(q=>q*PI/180)
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{plan_:{value:map},pic:{value:pic??null}})
  s.vertexShader='varying vec3 at3,n3;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nat3=(modelMatrix*vec4(transformed,1.)).xyz;n3=normalize(mat3(modelMatrix)*normal);')
  s.fragmentShader=`varying vec3 at3,n3;uniform sampler2D plan_,pic;
   #if NUM_DIR_LIGHTS>0
   #define sunAt_ (transpose(mat3(viewMatrix))*directionalLights[0].direction)
   #else
   #define sunAt_ vec3(0.)
   #endif
   float gh2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   float gn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(gh2(i),gh2(i+vec2(1.,0.)),f.x),mix(gh2(i+vec2(0.,1.)),gh2(i+1.),f.x),f.y);}
   vec2 tilt_;float deep_,open_;\n`+s.fragmentShader.replace('#include <map_fragment>',`{
    vec2 q=vec2(at3.x+at3.z*.21,at3.z*.98-at3.x*.21-at3.y*1.1);float px=max(length(dFdx(at3)),length(dFdy(at3))),near=1.-smoothstep(.10,.55,px),mid=1.-smoothstep(.5,2.2,px);
    float a=gn(q*.37),b=gn(q*1.13+7.),big=gn(q*.017+3.)*.55+gn(q*.052)*.45,fine=mix(.5,gn(q*3.7),near);
    // The edges of what was drawn from above are nibbled, so that no dot of the plan shows.
    vec3 p=texture2D(plan_,(at3.xz+vec2(a-.5,b-.5)*1.5-vec2(${f(o.x0)},${f(o.z0)}))/vec2(${f(o.x1-o.x0)},${f(o.z1-o.z0)})).rgb;
    float cut=smoothstep(.40,.78,p.r+.10*(b-.5)),high=smoothstep(.34,.12,p.r+.10*(a-.5)),hay=smoothstep(.90,.985,p.r)*(.7+.3*b),bare=smoothstep(.20,.86,p.g+(.34*(b-.5)+.62*(gn(q*4.3+9.)-.5)*mid)*step(.02,p.g));
    ${pic?'float grain=mix(1.,dot(texture2D(pic,q*.42).rgb,vec3(1.9,1.9,.6)),.75*mid);':'float grain=1.;'}
    vec3 c=mix(mix(${v(g.grazed)},${v(g.high)},high),${v(g.cut)},cut)*(.46+.54*grain)*(1.+.34*(gn(q*vec2(2.6,1.3)+21.)-.5)*mid)*(.80+.40*big)*mix(1.,.82+.36*b,mid);
    // Rank tufts round old dung, clover, dry crowns of the knolls.
    float tuft=smoothstep(.66,.80,gn(q*.62+31.))*(1.-cut)*(1.-high);c*=mix(vec3(1.),vec3(.66,.80,.72),tuft*mid*.8);c=mix(c,c*vec3(1.28,1.04,.92),smoothstep(.5,.8,gn(q*.075+11.)));c=mix(c,vec3(dot(c,vec3(.45,.5,.05)))*vec3(1.16,1.02,.52),.45*smoothstep(.90,.98,n3.y)*smoothstep(.45,.7,big));
    float bloom=high*smoothstep(${f(1-.62*(g.flowers??0))},1.,gn(q*.11+17.)+.35*(b-.5))*mix(.22,step(.70,gn(q*5.3)),near);c=mix(c,${v(g.flower??[.4,.4,.35])},bloom*${(g.flowers??0)>0?'.55':'0.'});
    c=mix(c,${v(g.hay)}*(.8+.4*fine),hay);c=mix(c,${v(g.bare)}*(.72+.5*b),bare*.92);
    // Colour cools with the distance before the air does its part.
    float off=smoothstep(110.,340.,length(vViewPosition));c=mix(c,vec3(dot(c,vec3(.3,.6,.1)))*vec3(.86,1.,.92),.34*off);
    diffuseColor.rgb=c;open_=mix(1.,p.b,${`smoothstep(.80,.95,${f(Math.sin(az)*cos(el))}*sunAt_.x+${f(sin(el))}*sunAt_.y+${f(-cos(az)*cos(el))}*sunAt_.z)`});deep_=(.55+.45*p.b)*mix(1.,.74+.42*a,high*mid);
    // Hummocks as wide as a cow, and the wall of high grass where the mower stopped.
    vec2 e=vec2(gn(q*.23+vec2(.35,0.))-gn(q*.23-vec2(.35,0.)),gn(q*.23+vec2(0.,.35))-gn(q*.23-vec2(0.,.35)));tilt_=e*.62*(1.-.5*cut)+(vec2(a,b)-.5)*.30*mid*(1.-.6*cut)+vec2(0.,.30*(bare-.5)*step(.05,bare)*mid);}`)
   .replace('#include <normal_fragment_maps>','normal=normalize(normal+mat3(viewMatrix)*vec3(tilt_.x,0.,tilt_.y));')
   .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularColor*=.35;material.specularF90=.1;')
   .replace('#include <aomap_fragment>','reflectedLight.directDiffuse*=open_;reflectedLight.directSpecular*=open_;reflectedLight.indirectDiffuse*=deep_;')
 }
 m.customProgramCacheKey=()=>'pasture'+JSON.stringify([g,sun,o.x0,o.x1,o.z0,o.z1,!!pic]);m.addEventListener('dispose',()=>map.dispose());return distant(m,murk,k)
}
void floor;void abs
