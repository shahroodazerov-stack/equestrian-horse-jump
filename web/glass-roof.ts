import * as T from 'three'
import {box,clip,mesh} from './mesh'
import {roofShadow,sampleRoof} from './roof-shadow'
import {daylightAxis} from './mast'
import {cross,dome,height,nave,reach,ring,roofed,skin,type P3} from './arena/palais-form'
import {forge,frame,roofIron} from './arena/palais-iron'
import {shadeCloth} from './arena/palais-show'

// The same bars that the camera sees throw the shadow on the sand and the
// moving subjects. When baking the direct light, omit the luminous panes. Their
// diffuse contribution is already part of the hall environment.
export function barrelFrame(root:T.Group,panes?:T.Group){
 for(const o of roofIron()){
  const e=box(root,0x78937a,(o.a[0]+o.b[0])/2,(o.a[1]+o.b[1])/2,(o.a[2]+o.b[2])/2,o.w,o.h,Math.hypot(o.b[0]-o.a[0],o.b[1]-o.a[1],o.b[2]-o.a[2]))
  const [d,s,u]=frame(o);e.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(...s),new T.Vector3(...u),new T.Vector3(...d).multiplyScalar(-1)))
 }
 if(panes)vaultGlass(panes)
}

// ---------------------------------------------------------------- the glass
// A surface over a grid, cut where another roof begins. uv in metres along and up the pane.
type Spot={p:P3,uv:[number,number]}
function sheet(out:{p:number[],uv:number[],rgb:number[],ix:number[]},nu:number,nv:number,at:(u:number,v:number)=>Spot,tint:(i:number,j:number)=>number,keep?:(p:P3)=>number,m=6){
 const c=new T.Color(),put=(s:Spot[])=>{const k=out.p.length/3;for(const {p,uv} of s){out.p.push(...p);out.uv.push(...uv);out.rgb.push(c.r,c.g,c.b)}for(let i=2;i<s.length;i++)out.ix.push(k,k+i-1,k+i)}
 // The part of a polygon on the near side of the edge.
 const cut=(s:Spot[])=>{const f=s.map(q=>keep!(q.p)),r:Spot[]=[];s.forEach((q,i)=>{const j=(i+1)%s.length,n=s[j];if(f[i]>=0)r.push(q);if(f[i]>=0!==f[j]>=0){const t=f[i]/(f[i]-f[j]);r.push({p:[0,1,2].map(m=>q.p[m]+(n.p[m]-q.p[m])*t) as unknown as P3,uv:[q.uv[0]+(n.uv[0]-q.uv[0])*t,q.uv[1]+(n.uv[1]-q.uv[1])*t]})}});return r}
 for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){
  c.set(tint(i,j));const q=(a:number,b:number)=>at((i+a)/nu,(j+b)/nv),s=[q(0,0),q(1,0),q(1,1),q(0,1)]
  if(!keep){put(s);continue}
  const f=s.map(o=>keep(o.p));if(f.every(v=>v>4)){put(s);continue}
  if(f.every(v=>v<-4))continue
  for(let a=0;a<m;a++)for(let b=0;b<m;b++){const r=cut([q(a/m,b/m),q((a+1)/m,b/m),q((a+1)/m,(b+1)/m),q(a/m,(b+1)/m)]);if(r.length>2)put(r)}
 }
}
const tones=[0xe9efec,0xd9e6e4,0xe2e9e2,0xd2e1e2,0xeceee6,0xdde7e6]
// The bars between the panes are drawn by the material, so on Performance a field is longer and is cut coarser.
export function vaultGlass(panes:T.Group,low=false){
 const out={p:[] as number[],uv:[] as number[],rgb:[] as number[],ix:[] as number[]},{PI,cos,sin,asin}=Math,{chords}=nave
 const arc:number[]=[0];for(let i=1;i<=chords;i++){const a=skin((i-1)/chords),b=skin(i/chords);arc.push(arc[i-1]+Math.hypot(b[0]-a[0],b[1]-a[1]))}
 const pick=(i:number,j:number)=>tones[(i*19+j*13+i*j*3)%tones.length]
 // The nave, on straight chords between the purlins.
 sheet(out,chords,low?14:34,(u,v)=>{const f=u*chords,i=Math.min(chords-1,Math.floor(f+1e-9)),t=f-i,a=skin(i/chords),b=skin((i+1)/chords),z=nave.length*(v-.5);return {p:[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,z],uv:[z,arc[i]+(arc[i+1]-arc[i])*t]}},pick,p=>roofed(...p),low?5:6)
 // Side barrels, from the groin to their window, and the window itself.
 const R=cross.radius,b0=asin((nave.eave-nave.spring)/R)
 for(const s of [-1,1]){
  sheet(out,low?18:28,low?2:3,(u,v)=>{const b=b0+(PI-2*b0)*u,y=nave.spring+R*sin(b),x=reach(y)+(cross.plane-reach(y))*v;return {p:[s*x,y,R*cos(b)],uv:[x,b*R]}},pick)
  sheet(out,low?12:20,low?1:8,(u,v)=>{const z=(2*u-1)*R,y=nave.spring+Math.max(nave.eave+.1-nave.spring,Math.sqrt(Math.max(0,R*R-z*z)))*v;return {p:[s*cross.plane,y,z],uv:[z,y]}},(i,j)=>tones[(i*7+j*5)%6])
 }
 // Upstand, dome and lantern.
 const E=1.36,shell=(a:number,t:number):P3=>[dome.radius*cos(t*E)*cos(a),dome.spring+dome.height*sin(t*E),dome.radius*cos(t*E)*sin(a)]
 sheet(out,low?24:48,1,(u,v)=>{const a=2*PI*u,x=dome.radius*cos(a),y=height(x);return {p:[x,y+(dome.spring-y)*v,dome.radius*sin(a)],uv:[a*dome.radius,y+(dome.spring-y)*v]}},pick)
 sheet(out,low?24:48,low?4:9,(u,v)=>{const a=2*PI*u;return {p:shell(a,v),uv:[a*dome.radius*(1-.6*v),v*E*dome.radius]}},pick)
 const top=shell(0,1);sheet(out,12,2,(u,v)=>{const a=2*PI*u,r=v>.5?top[0]*(2-2*v):top[0],y=top[1]+(v>.5?3+2*(2*v-1):6*v);return {p:[r*cos(a),y,r*sin(a)],uv:[a,y]}},pick)
 const g=new T.BufferGeometry();for(let i=2;i<out.p.length;i+=3)out.p[i]+=nave.z;g.setAttribute('position',new T.Float32BufferAttribute(out.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(out.uv,2));g.setAttribute('color',new T.Float32BufferAttribute(out.rgb,3));g.setIndex(out.ix);g.computeVertexNormals();g.userData.preserveTint=true
 const n=g.attributes.normal;for(let i=0;i<n.count;i++)if(Math.hypot(n.getX(i),n.getY(i),n.getZ(i))<.01)n.setXYZ(i,0,1,0)
 mesh(panes,g,0xffffff).name='Roof glazing'
}
// Ribbed glass between thin bars, washed twice a year. The dirt stays along the bars.
let glass:T.MeshBasicMaterial|undefined
export function palaisGlass(){
 if(glass)return glass
 const m=glass=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide});m.name='Palace glass';m.userData.kept=true
 m.onBeforeCompile=s=>{
  s.uniforms.key={value:daylightAxis(5).normalize()}
  s.vertexShader='varying vec2 sheet_;varying vec3 there_;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n sheet_=uv;there_=(modelMatrix*vec4(position,1.)).xyz;')
  s.fragmentShader='varying vec2 sheet_;varying vec3 there_;uniform vec3 key;\n'+`
   float hg(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   float ng(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hg(i),hg(i+vec2(1.,0.)),f.x),mix(hg(i+vec2(0.,1.)),hg(i+1.),f.x),f.y);}
   float line_(float x,float w){float d=abs(fract(x)-.5),p=fwidth(x);return (1.-smoothstep(w,w+p,.5-d))*2.*w/(2.*w+p);}
  `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   {
    vec2 q=vec2(sheet_.x/2.184,sheet_.y/.70),cell=floor(q);vec3 eye=normalize(there_-cameraPosition);
    float bars=max(.9*line_(q.x,.016),.85*line_(q.y,.050)),own=hg(cell);
    // Dust settles against the lower bar and at both sides of a pane.
    vec2 f=fract(q);float side=min(f.x,1.-f.x)*2.184,foot=min(f.y,1.-f.y)*.70;
    float detail=1.-smoothstep(.12,.5,max(fwidth(q.x),fwidth(q.y)));
    float dirt=(1.-smoothstep(.0,.20,min(side,foot)))*detail*.55+.55*smoothstep(.38,.85,ng(sheet_*.31)*.6+ng(sheet_*1.7)*.4)+.10;
    float sun=max(0.,dot(eye,key));
    vec3 milk=diffuseColor.rgb*(1.20+.18*own)*mix(vec3(1.),vec3(1.06,1.03,.95),sun*sun)+vec3(.30,.27,.20)*pow(sun,10.);
    milk*=mix(vec3(1.),vec3(.76,.74,.66),dirt*.7);
    float a=.56+.10*own+.24*dirt+.25*pow(sun,6.);
    // A few panes were changed after a storm and are still clear.
    a*=mix(1.,.45,step(.965,hg(cell+17.)));
    diffuseColor.rgb=mix(milk,vec3(.13,.19,.145),bars);diffuseColor.a=mix(a,.93,bars);
   }`)
 }
 m.customProgramCacheKey=()=>'palace-glass'
 return m
}

let light:Float32Array|undefined
export function palaceLight(){
 if(!light){
  const at=new T.Group(),iron=mesh(at,forge(roofIron()),0xffffff);iron.castShadow=true
  // White cloth under the glass lets two thirds of the light through.
  light=roofShadow(at,daylightAxis(5),3,{mesh:shadeCloth(),opacity:.34})
 }
 const grid=light
 return (x:number,z:number)=>{
  // At the sides less of the diffuse sky is visible above the gallery.
  const falloff=clip((Math.abs(x)-ring.x+13)/13)
  return 1-.314*sampleRoof(grid,x,z)-.119*falloff*falloff*(3-2*falloff)
 }
}
