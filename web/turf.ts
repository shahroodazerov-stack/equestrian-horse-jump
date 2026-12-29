import * as T from 'three'
import {canvasTexture,clip,rand,V} from './mesh'
import type {Impression} from './footing'

const {sin,cos,abs,exp}=Math
export function pressAt(m:Impression,tick:number){
 if(tick<m.tick)return 0
 // Keep the fibres pressed until the limb really leaves support.
 const age=Math.max(0,tick-(m.off??Infinity))/120
 const pressure=(m.landing?1:.52+.38*clip(m.speed/7))
 // Initial contact, then a fast elastic return as the shoe lifts.
 // The last few blades spring back over several seconds.
 return pressure*(.14+.63*exp(-age/5.1)+.23*exp(-age/.14))
}
// The shoe can bear weight before the whole crown has folded over.
// Limit compression to the actual support interval on brief contacts.
export function bendAt(m:Impression,tick:number){
 const t=clip((Math.min(tick,m.off??tick)-m.tick+.8)/(m.landing?4.8:6.8))
 return pressAt(m,tick)*(.12+.88*t*t*(3-2*t))
}
export function shearAt(m:Impression,tick:number){
 if(m.off===undefined||m.off>tick||m.limb%2||m.speed<4)return 0
 // Late stance of the pushing pair only. The snapshot at release
 // supplies a direction relative to the one at initial contact.
 return clip((m.speed-4)/3.8)*(.61+.39*sin(m.tick*1.68))*clip((tick-m.off)/5)
}
function trace(torn:boolean){
 const map=canvasTexture(128,128,ctx=>{
  const rgba=ctx.createImageData(128,128),r=rand(torn?280:411)
  for(let j=0;j<128;j++)for(let i=0;i<128;i++){
   const x=(i-64)/64,v=(64-j)/64
   const wear=torn?1.6*x*x+v*v:1.27*x*x+1.17*v*v
   const fibres=.14*sin(67*x+6*v)+.11*cos(41*x-8*v)+.11*sin(32*v+15*x)
   const cover=clip((.83-wear+fibres)*1.97)
   const light=.70+.52*r()
   // The iron presses a dark horseshoe, open at the heel. Inside it the leaves only lie flat.
   const e=Math.sqrt(1.75*x*x+1.55*v*v)+.35*fibres,iron=exp(-(((e-.78)/.17)**2))*clip(1.4+2*v)
   const colour=torn?[60,44,27]:[46+16*(1-iron),54+20*(1-iron),24+8*(1-iron)]
   rgba.data.set([...colour.map(f=>f*light),torn?cover*205*(.55+.45*r()):255*clip(.72*iron+.20*cover)*(.6+.4*r())],4*(j*128+i))
  }
  ctx.putImageData(rgba,0,0)
 })
 const m=new T.MeshStandardMaterial({map,transparent:true,depthWrite:false,roughness:1,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
 // One picture for all of them, so each is broken up by the tufts that stand where it lies: the iron goes in between them and
 // shows for a hand's breadth, then the leaves have closed over it again. Drawn whole, it was a ring from a pen.
 m.onBeforeCompile=s=>{
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 lies_;').replace('#include <project_vertex>',`#include <project_vertex>
   {vec4 p_=vec4(transformed,1.);
   #ifdef USE_INSTANCING
    p_=instanceMatrix*p_;
   #endif
   lies_=(modelMatrix*p_).xz;}`)
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
   varying vec2 lies_;float lot_t(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
   float tuft_(vec2 p){vec2 i=floor(p),o=p-i;o=o*o*(3.-2.*o);return mix(mix(lot_t(i),lot_t(i+vec2(1.,0.)),o.x),mix(lot_t(i+vec2(0.,1.)),lot_t(i+1.),o.x),o.y);}`)
   .replace('#include <map_fragment>',`#include <map_fragment>
   {float n_=.5*tuft_(lies_*19.)+.3*tuft_(lies_*61.+7.)+.2*tuft_(lies_*vec2(190.,140.)+3.);diffuseColor.a*=${torn?'smoothstep(.10,.62,diffuseColor.a*1.1+1.5*(n_-.5))*mix(.55,1.,smoothstep(.34,.52,n_))':'.12+.88*smoothstep(.42,.62,n_)'};}`)
 }
 m.customProgramCacheKey=()=>'hoof2'+torn
 return m
}
// Everything a shoe leaves behind on grass. The standing blades live in
// lawn.ts and read the same list of contacts.
// `bare`: where no turf grows, water and all that lies outside the ring.
export function turf(sc:T.Scene,bare:(x:number,v:number)=>boolean){
 const records:Impression[]=[]
 const flat=new T.InstancedMesh(new T.PlaneGeometry(.216,.264).rotateX(-Math.PI/2),trace(false),2048)
 const soil=new T.InstancedMesh(new T.PlaneGeometry(.119,.228).rotateX(-Math.PI/2),trace(true),2048)
 flat.name='Laid turf';soil.name='Divots'
 for(const o of [flat,soil]){
  o.instanceMatrix.setUsage(T.DynamicDrawUsage)
  o.count=0;o.frustumCulled=false;o.receiveShadow=true;sc.add(o)
 }
 const mat=new T.Matrix4(),scale=V()
 let last=-1,dirty=true
 function clear(){records.length=0;flat.count=soil.count=0;dirty=true}
 function stepAt(m:Impression){
  if(bare(m.x,m.v))return
  records.push(m);dirty=true
 }
 function update(s:Float32Array){
  const tick=s[0]
  if(!dirty&&tick===last)return
  dirty=false;last=tick
  flat.count=soil.count=0
  for(const m of records){
   if(m.tick>tick)break
   const f=bendAt(m,tick)
   if(flat.count<2048){
    const q=.32+.77*f
    mat.makeRotationY(-m.dir).scale(scale.set(q,1,q*(m.landing?1.28:1))).setPosition(m.x,.0023,-m.v)
    flat.setMatrixAt(flat.count++,mat)
   }
   const cut=shearAt(m,tick)
   if(cut>0&&soil.count<2048){
    const a=m.releaseDir??m.dir
    mat.makeRotationY(-a).scale(scale.set(.36+.68*cut,1,cut)).setPosition(m.x-.043*sin(a),.003,-m.v+.043*cos(a))
    soil.setMatrixAt(soil.count++,mat)
   }
  }
  for(const o of [flat,soil])if(o.count)o.instanceMatrix.needsUpdate=true
 }
 return {stepAt,clear,update,records,flat,soil}
}
