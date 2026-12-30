import * as T from 'three'
import {clip,rand} from './mesh'
import type {Impression} from './footing'

const {sin,cos,exp}=Math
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
const tracePixels:[Uint8Array|undefined,Uint8Array|undefined]=[undefined,undefined]
function buildTracePixels(torn:boolean){
 const idx=torn?1:0
 let data=tracePixels[idx]
 if(data)return data
 data=new Uint8Array(128*128*4)
 const r=rand(torn?280:411)
 for(let j=0;j<128;j++){
  const v=(64-j)/64,v2=v*v
  for(let i=0;i<128;i++){
   const x=(i-64)/64,x2=x*x
   const wear=torn?1.6*x2+v2:1.27*x2+1.17*v2
   const fibres=.14*sin(67*x+6*v)+.11*cos(41*x-8*v)+.11*sin(32*v+15*x)
   const cover=clip((.83-wear+fibres)*1.97)
   const light=.70+.52*r()
   // The iron presses a dark horseshoe, open at the heel. Inside it the leaves only lie flat.
   const e=Math.sqrt(1.75*x2+1.55*v2)+.35*fibres,iron=exp(-(((e-.78)/.17)**2))*clip(1.4+2*v)
   const r0=torn?60:46+16*(1-iron),g0=torn?44:54+20*(1-iron),b0=torn?27:24+8*(1-iron)
   const a=torn?cover*205*(.55+.45*r()):255*clip(.72*iron+.20*cover)*(.6+.4*r())
   const o=4*(j*128+i)
   data[o]=Math.min(255,Math.max(0,Math.round(r0*light)))
   data[o+1]=Math.min(255,Math.max(0,Math.round(g0*light)))
   data[o+2]=Math.min(255,Math.max(0,Math.round(b0*light)))
   data[o+3]=Math.min(255,Math.max(0,Math.round(a)))
  }
 }
 tracePixels[idx]=data
 return data
}
function trace(torn:boolean){
 const pixels=buildTracePixels(torn)
 const map=new T.DataTexture(pixels,128,128,T.RGBAFormat)
 map.flipY=true;map.colorSpace=T.SRGBColorSpace;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.generateMipmaps=true;map.anisotropy=4;map.needsUpdate=true
 const m=new T.MeshStandardMaterial({map,transparent:true,depthWrite:false,roughness:1,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
 // One picture for all of them, so each is broken up by the tufts that stand where it lies: the iron goes in between them and
 // shows for a hand's breadth, then the leaves have closed over it again. Drawn whole, it was a ring from a pen.
 const uTorn={value:torn?1:0}
 m.onBeforeCompile=s=>{
  s.uniforms.uTorn=uTorn
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 lies_;').replace('#include <project_vertex>',`#include <project_vertex>
   {vec4 p_=vec4(transformed,1.);
   #ifdef USE_INSTANCING
    p_=instanceMatrix*p_;
   #endif
   lies_=(modelMatrix*p_).xz;}`)
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
   uniform float uTorn;
   varying vec2 lies_;float lot_t(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
   float tuft_(vec2 p){vec2 i=floor(p),o=p-i;o=o*o*(3.-2.*o);return mix(mix(lot_t(i),lot_t(i+vec2(1.,0.)),o.x),mix(lot_t(i+vec2(0.,1.)),lot_t(i+1.),o.x),o.y);}`)
   .replace('#include <map_fragment>',`#include <map_fragment>
   {float n_=.5*tuft_(lies_*19.)+.3*tuft_(lies_*61.+7.)+.2*tuft_(lies_*vec2(190.,140.)+3.);
   diffuseColor.a*=mix(.12+.88*smoothstep(.42,.62,n_),smoothstep(.10,.62,diffuseColor.a*1.1+1.5*(n_-.5))*mix(.55,1.,smoothstep(.34,.52,n_)),uTorn);}`)
 }
 m.customProgramCacheKey=()=>'hoofUber'
 return m
}
const MAX_PRINTS=2048
// Fast zero-alloc column-major TRS write for Y-rotation + XZ scale + translation.
function writePrintMatrix(arr:Float32Array,slot:number,yaw:number,sx:number,sz:number,px:number,py:number,pz:number){
 const o=slot*16,c=cos(yaw),s=sin(yaw)
 arr[o]=c*sx;arr[o+1]=0;arr[o+2]=-s*sx;arr[o+3]=0
 arr[o+4]=0;arr[o+5]=1;arr[o+6]=0;arr[o+7]=0
 arr[o+8]=s*sz;arr[o+9]=0;arr[o+10]=c*sz;arr[o+11]=0
 arr[o+12]=px;arr[o+13]=py;arr[o+14]=pz;arr[o+15]=1
}
// Everything a shoe leaves behind on grass. The standing blades live in
// lawn.ts and read the same list of contacts.
// `bare`: where no turf grows, water and all that lies outside the ring.
export function turf(sc:T.Scene,bare:(x:number,v:number)=>boolean){
 const records:Impression[]=[]
 const flat=new T.InstancedMesh(new T.PlaneGeometry(.216,.264).rotateX(-Math.PI/2),trace(false),MAX_PRINTS)
 const soil=new T.InstancedMesh(new T.PlaneGeometry(.119,.228).rotateX(-Math.PI/2),trace(true),MAX_PRINTS)
 flat.name='Laid turf';soil.name='Divots'
 for(const o of [flat,soil]){
  o.instanceMatrix.setUsage(T.DynamicDrawUsage)
  o.count=0;o.frustumCulled=false;o.receiveShadow=true;sc.add(o)
 }
 const flatArr=flat.instanceMatrix.array as Float32Array,soilArr=soil.instanceMatrix.array as Float32Array
 // Prefix of records whose flat+soil matrices have reached steady state (settled > 35s after lift).
 let last=-1,dirty=true,settledRec=0,settledFlat=0,settledSoil=0
 function clear(){
  records.length=0;flat.count=soil.count=0;flat.visible=soil.visible=false
  settledRec=settledFlat=settledSoil=0;last=-1;dirty=true
 }
 function stepAt(m:Impression){
  if(bare(m.x,m.v))return
  if(m.tick<last)settledRec=settledFlat=settledSoil=0
  records.push(m);dirty=true
 }
 function update(s:Float32Array){
  const tick=s[0]
  if(!dirty&&tick===last)return
  // Replay seek backwards invalidates the settled prefix.
  if(tick<last){settledRec=settledFlat=settledSoil=0}
  dirty=false;last=tick
  let fc=settledFlat,scount=settledSoil
  const flatFrom=fc,soilFrom=scount
  let advanceSettled=true
  for(let i=settledRec,n=records.length;i<n;i++){
   const m=records[i]
   if(m.tick>tick){advanceSettled=false;break}
   const f=bendAt(m,tick)
   const fSlot=fc<MAX_PRINTS?fc:fc&(MAX_PRINTS-1)
   const q=.32+.77*f
   writePrintMatrix(flatArr,fSlot,-m.dir,q,q*(m.landing?1.28:1),m.x,.0023,-m.v)
   fc++
   const cut=shearAt(m,tick)
   if(cut>0){
    const sSlot=scount<MAX_PRINTS?scount:scount&(MAX_PRINTS-1)
    const a=m.releaseDir??m.dir
    writePrintMatrix(soilArr,sSlot,-a,.36+.68*cut,cut,m.x-.043*sin(a),.003,-m.v+.043*cos(a))
    scount++
   }
   // Once lifted for > 35s (4200 ticks), both bendAt (exp(-35/5.1)<0.001) and shearAt are invariant.
   if(advanceSettled){
    if(m.off!==undefined&&tick-m.off>4200&&fc<=MAX_PRINTS&&scount<=MAX_PRINTS){
     settledRec=i+1;settledFlat=fc;settledSoil=scount
    }else advanceSettled=false
   }
  }
  const flatCount=Math.min(fc,MAX_PRINTS),soilCount=Math.min(scount,MAX_PRINTS)
  flat.count=flatCount;soil.count=soilCount
  flat.visible=flatCount>0;soil.visible=soilCount>0
  if(fc>flatFrom){
   const a=flat.instanceMatrix;a.clearUpdateRanges()
   if(fc>MAX_PRINTS)a.addUpdateRange(0,MAX_PRINTS*16)
   else a.addUpdateRange(flatFrom*16,(fc-flatFrom)*16)
   a.needsUpdate=true
  }
  if(scount>soilFrom){
   const a=soil.instanceMatrix;a.clearUpdateRanges()
   if(scount>MAX_PRINTS)a.addUpdateRange(0,MAX_PRINTS*16)
   else a.addUpdateRange(soilFrom*16,(scount-soilFrom)*16)
   a.needsUpdate=true
  }
 }
 return {stepAt,clear,update,records,flat,soil}
}

