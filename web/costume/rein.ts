// One rein from the bit to the hand: a flat strap that hangs in its own weight, runs a wave when the
// horse gives, and lies on the outside of the neck.
import * as T from 'three'
import {reinEnd} from '../keeper'
import {V,mesh} from '../mesh'
import {spans,reinWave} from '../rein'
import {ramp} from '../grip'
import {strap,measured,type Grip} from '../horse/rein-strap'
import type {Beside} from './beside'
const pi=Math.PI,{sin,cos}=Math
const AIR=.0125 // metres between the middle of the strap and the coat
export function rein(parent:T.Object3D,low:boolean,side:number,leather:string,grip:Grip,neck?:Beside){
 const keeper=reinEnd(parent,side,low,leather),next=V(),n=spans
 const {geometry,lay,done,material}=strap(n,leather,grip)
 const band=measured(mesh(parent,geometry,material))
 band.name='Rein';band.frustumCulled=false
 const first=V(),last=V(),tangent=V(),out=V(),point=V(),hang={sag:0,bow:0,time:Infinity,speed:0}
 const off=new Float64Array(n+1),soft=new Float64Array(n+1),top=new Int32Array(n+1)
 const free=(u:number,out:T.Vector3)=>{
  const {sag,bow,time,speed}=hang,arc=sin(u*pi);out.lerpVectors(first,last,u)
  out.y-=arc*sag+reinWave(u,time,sag,speed);out.z+=arc*bow;return out
 }
 // A point on the rein as it lies now, counted from the bit.
 const along=(u:number,out:T.Vector3)=>{const k=Math.min(n-1,Math.max(0,Math.floor(u*n))),f=u*n-k;free(u,out);out.z+=side*(off[k]*(1-f)+off[k+1]*f);return out}
 // Where the way would lead through the neck the strap is pushed out, and being tight it
 // leaves the neck in a straight line on both sides: the upper hull of what is needed.
 function round(){
  let size=0
  for(let i=0;i<=n;i++){
   const need=!neck||!i||i===n?0:neck.out(free(i/n,point).x,point.y,side)+AIR-side*point.z
   off[i]=!neck||!i||i===n?0:.5*(need+Math.sqrt(need*need+.00002))
   while(size>1){const a=top[size-2],b=top[size-1];if((off[b]-off[a])*(i-b)>(off[i]-off[b])*(b-a))break;size--}
   top[size++]=i
  }
  for(let k=1;k<size;k++){const a=top[k-1],b=top[k];for(let i=a+1;i<b;i++)off[i]=off[a]+(off[b]-off[a])*(i-a)/(b-a)}
  for(let r=0;r<2;r++){soft.set(off);for(let i=1;i<n;i++)off[i]=.25*soft[i-1]+.5*soft[i]+.25*soft[i+1]}
 }
 function set(start:T.Vector3,grip:T.Vector3,sag:number,bow:number,time=Infinity,speed=0){
  first.copy(start);last.copy(grip);Object.assign(hang,{sag,bow,time,speed});round()
  for(let i=0;i<=n;i++){
   const t=i/n,rate=pi*cos(t*pi),wave=reinWave(t,time,sag,speed)
   const slope=wave?(reinWave(t+.001,time,sag,speed)-reinWave(t-.001,time,sag,speed))*500:0
   tangent.subVectors(grip,start);tangent.y-=sag*rate+slope;tangent.z+=bow*rate+side*(off[Math.min(n,i+1)]-off[Math.max(0,i-1)])*n/(Math.min(n,i+1)-Math.max(0,i-1));tangent.normalize()
   along(t,point)
   if(i===1)keeper(start,next.copy(point))
   // Upright at the ring. The fist takes it between two fingers with the
   // thumb on top, so it turns flat on its way there and faces the rider.
   const lean=.26*ramp(t,.04,.34)-.72*ramp(t,.40,.97),hold=ramp(t,.40,.43)
   lay(i,point,tangent,out.set(0,sin(lean),side*cos(lean)),{width:.0084+.0011*hold,thick:.0019+.0008*hold,sewn:Number(t<.12),grip:hold})
  }
  done()
 }
 return {first,last,set,along,leather:band}
}
