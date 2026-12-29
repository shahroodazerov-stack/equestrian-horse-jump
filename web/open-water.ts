import * as T from 'three'
import type {Course,Gate} from '../content/courses'
import {box,V,rod} from './mesh'
import {sow,type Kind} from './flora'
import {stops} from '../content/circuit'
import {engine} from './engine/engine'
import {rippling} from './engine/stage'

type Contact={tick:number,x:number,z:number}
const lath=0xf6f3ea
// Everything around the pool: a clipped hedge in a low white trough to jump
// from, white laths at the water's edge, flags at the four corners, and beds
// of flowers along the short sides, clear of the way through.
export function poolside(local:T.Group,p:T.Group,c:Course,g:Gate){
 const site=c.circuit?.site??0,w=g.w/2
 for(const z of [-g.l,0])box(p,lath,0,.034,z,g.w+.24,.068,.115)
 for(const s of [-1,1])box(p,lath,s*(w+.06),.034,-g.l/2,.115,.068,g.l-.11)
 box(p,lath,0,.10,.36,g.w-.10,.20,.024);box(p,lath,0,.10,.10,g.w-.10,.20,.024)
 for(const s of [-1,1])box(p,lath,s*(w-.06),.10,.23,.024,.20,.28)
 const cut=Math.round(g.w/.62)
 for(let i=0;i<cut;i++)sow(local,'brush',V((i+.5)/cut*g.w-w,.37,.23),i%2?Math.PI:0,V(g.w/cut*1.03,.80,.60),['white','white'],.80+.12*Math.sin(i*2.7+site))
 for(const s of [-1,1])for(const z of [.02,-g.l]){
  const x=s*(w+.17)
  rod(p,0x23262a,V(x,0,z),V(x,.05,z),.10,.085,12)
  rod(p,lath,V(x,.04,z),V(x,1.94,z),.019,.019,10)
 }
 const palette=[[['white','rose'],['yellow','orange']],[['red','white'],['yellow','white']],[['red','white'],['white','red']],[['violet','white'],['lilac','pink']],[['white','pink'],['apricot','red']]] as const
 const dye=palette[site%palette.length],gulf=['athens','villa','harbour','crescent'].includes(stops[site].scene)
 for(const s of [-1,1]){
  for(let j=0;j<3;j++)sow(local,'patch',V(s*(w+.79+.10*(j%2)),0,-.42-j*(g.l-.84)/2),j*2.2+s+site,V(1.02,1+.12*((j*7)%3-1),1.02),dye[(j+(s>0?1:0))%2])
  if(gulf)sow(local,'cane',V(s*(w+1.62),0,-g.l/2-.1),s*1.3+site,.92,['white','white'])
  else sow(local,`bed${(site+(s>0?1:0))%3}` as Kind,V(s*(w+1.78),0,-g.l/2),s*1.9+site,V(.62,.86,.72),dye[s>0?1:0])
 }
}
const clamp=(x:number)=>Math.max(0,Math.min(1,x))
// Width follows local X. Depth runs towards -Z, with the origin at
// the middle of the pool. Derive the wave field from race time, so
// replay can reconstruct the same normals in any frame order.
export function surface(geometry:T.PlaneGeometry,g:Gate){
 const {position:p,normal:n,color:c}=geometry.attributes
 const base=new Float32Array(p.count),taper=new Float32Array(p.count)
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i)
  base[i]=p.getY(i)
  // Leave the white boards dry and the waterline fixed.
  taper[i]=clamp((g.l*.5-Math.abs(z))/.23)*clamp((g.w*.5-Math.abs(x))/.19)
 }
 for(const a of [p,n,c])(a as T.BufferAttribute).setUsage(T.DynamicDrawUsage)
 const P=p.array as Float32Array,N=n.array as Float32Array,C=c.array as Float32Array
 const e=engine(),core=e&&rippling(e,[0,1].map(k=>Float32Array.from({length:p.count},(_,i)=>P[3*i+2*k])).concat(base,taper),p as T.BufferAttribute,n as T.BufferAttribute,c as T.BufferAttribute)
 if(core)geometry.addEventListener('dispose',()=>core.free())
 let hits:Contact[]=[],last=NaN,foamy=true
 function clear(){hits=[];last=NaN}
 function add(x:number,v:number,tick:number){
  const u=x-g.p[0],w=v-g.p[1],a=u*g.d[1]-w*g.d[0],b=u*g.d[0]+w*g.d[1]
  if(Math.abs(a)>g.w/2||b<0||b>g.l)return false
  const z=g.l/2-b
  if(hits.some(h=>Math.abs(h.tick-tick)<6&&Math.hypot(h.x-a,h.z-z)<.24))return false
  if(hits.length===16)hits.shift()
  hits.push({tick,x:a,z})
  last=NaN
  return true
 }
 function draw(tick:number){
  if(tick===last)return
  last=tick
  const time=tick/120
  if(core){const was=foamy;foamy=core.draw(time,hits,tick);p.needsUpdate=n.needsUpdate=true;if(was||foamy)c.needsUpdate=true;return}
  for(let i=0;i<p.count;i++){
   const x=P[3*i],z=P[3*i+2],s=taper[i]
   // Crosswind over longer capillary bands. Use the analytic slope
   // for lighting so the highlights move between adjacent vertices.
   const a=4.7*x+11*z-5.1*time,b=8.6*x-6*z+3.7*time,d=3.4*x-17*z-6.2*time
   let y=.005*Math.sin(a)+.003*Math.sin(b)+.002*Math.sin(d)
   let dx=.0235*Math.cos(a)+.0258*Math.cos(b)+.0068*Math.cos(d)
   let dz=.055*Math.cos(a)-.018*Math.cos(b)-.034*Math.cos(d)
   let foam=0
   for(const hit of hits){
    const t=(tick-hit.tick)/120
    if(t<0||t>=1.64)continue
    const u=x-hit.x,v=z-hit.z,r=Math.sqrt(u*u+v*v+.0004)
    // Incoming ripples break up the expanding rim.
    const offset=r-.085-1.43*t+.021*Math.sin(14*u-6*t)*Math.sin(10*v+5*t)
    if(Math.abs(offset)>.68)continue
    const wave=16*offset,envelope=(1-t/1.64)**2*Math.exp(-11*offset*offset)
    const lift=.028*envelope*Math.cos(wave)
    const slope=(-.448*envelope*Math.sin(wave)-22*offset*lift)/r
    y+=lift;dx+=u*slope;dz+=v*slope
    foam+=Math.max(0,lift*14)
   }
   P[3*i+1]=base[i]+s*Math.max(-.041,Math.min(.066,y))
   const inv=1/Math.sqrt(1+(dx*dx+dz*dz)*s*s)
   N[3*i]=-dx*s*inv;N[3*i+1]=inv;N[3*i+2]=-dz*s*inv
   C[4*i+3]=Math.min(1,foam*s*1.4)
  }
  p.needsUpdate=n.needsUpdate=c.needsUpdate=true
 }
 return {add,clear,draw}
}
