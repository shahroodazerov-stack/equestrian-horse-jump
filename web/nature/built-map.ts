// The height of banks, drops and platforms for the grass that stands on them.
// The map of a landscape has a point every two and a half metres, and beside
// water it holds the bed below the wall. So each place that was built has a map
// of its own, with a point every quarter of a metre. The blades read the one
// nearest to the horse.
import * as T from 'three'
import type {Step} from '../../content/courses'
import type {Relief} from '../wild-relief'

export const cell=.25,rim=2.5
// Steps of one question share a map: x and z of its corner, how many points it has each way.
export type Built={x:number,z:number,nx:number,nz:number}
export function sites(r:Relief):Built[]{
 const groups:Step[][]=[];for(const q of r.c.steps??[]){const own=groups.find(s=>s.some(o=>Math.hypot(o.p[0]-q.p[0],o.p[1]-q.p[1])<60));if(own)own.push(q);else groups.push([q])}
 return groups.map(site=>{
  let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9
  for(const q of site)for(const a of [0,q.l+q.flat+q.back])for(const e of [-1,1]){const b=e*(q.w/2+1.5*Math.abs(q.h)+.3),x=q.p[0]+a*q.d[0]+b*q.d[1],z=-(q.p[1]+a*q.d[1]-b*q.d[0]);x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}
  return {x:x0-rim,z:z0-rim,nx:Math.ceil((x1-x0+2*rim)/cell),nz:Math.ceil((z1-z0+2*rim)/cell)}
 })
}
export function builtMaps(r:Relief,_low:boolean){
 const none=new T.DataTexture(new Float32Array(1),1,1,T.RedFormat,T.FloatType);none.needsUpdate=true
 const list=sites(r),maps=new Map<Built,T.DataTexture>(),built_={value:none},builtBox={value:new T.Vector4()};let now:Built|undefined
 const map=(s:Built)=>{
  let t=maps.get(s);if(t)return t
  const a=new Uint16Array(s.nx*s.nz);for(let j=0;j<s.nz;j++)for(let i=0;i<s.nx;i++)a[j*s.nx+i]=T.DataUtils.toHalfFloat(r.height(s.x+(i+.5)*cell,-(s.z+(j+.5)*cell)))
  t=new T.DataTexture(a,s.nx,s.nz,T.RedFormat,T.HalfFloatType);t.minFilter=t.magFilter=T.LinearFilter;t.unpackAlignment=1;t.needsUpdate=true;maps.set(s,t);return t
 }
 // Made while the landscape loads, so that no picture waits for one.
 for(const s of list)map(s)
 return {uniforms:{built_,builtBox},at(x:number,z:number){
  let best:Built|undefined,far=230;for(const s of list){const d=Math.hypot(Math.max(s.x-x,0,x-s.x-s.nx*cell),Math.max(s.z-z,0,z-s.z-s.nz*cell));if(d<far){far=d;best=s}}
  if(best===now)return
  now=best;if(best){built_.value=map(best);builtBox.value.set(best.x,best.z,1/(best.nx*cell),1/(best.nz*cell))}else builtBox.value.set(0,0,0,0)
 }}
}
