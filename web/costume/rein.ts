// One rein from the bit to the hand: a flat strap that hangs in its own weight, runs a wave when the
// horse gives, and lies on the outside of the neck.
import * as T from 'three'
import {reinEnd} from '../keeper'
import {V,mesh} from '../mesh'
import {spans,reinWave} from '../rein'
import {ramp} from '../grip'
import {engineRein} from '../engine/neck'
import {strap,measured,type Grip} from '../horse/rein-strap'
import type {Beside} from './beside'
const pi=Math.PI,{sin,cos}=Math,mix=(a:number,b:number,t:number)=>a+(b-a)*t
const AIR=.0125 // metres between the middle of the strap and the coat
// In the picture from the saddle the rider sees both reins down to `far` of the way, counted from the bit, and there
// each stands `clear` metres beside the outline of the neck. Between that place and the fist it is straight, as
// leather is that somebody holds. `most` is how far it may stand off the coat for it. From outside it lies on the neck.
// The mouth lies straight behind the fist for this lens, so that the true line was a short handle that bent in behind the neck.
// The strap runs as to a horse who carries his nose before him: straight up beside the neck to where the cheek begins, `aims`
// of the height between fist and poll as he sees it, `up` metres above the true line at the most. It is highest at `top`,
// where the neck has hidden it already, and goes down to the ring behind it. Where he sees the ring, in a turn, it is the true line.
const SEEN={far:.28,clear:.010,most:.12,top:.15,aims:.60,up:.40}
export function rein(parent:T.Object3D,low:boolean,side:number,leather:string,grip:Grip,neck?:Beside){
 const keeper=reinEnd(parent,side,low,leather),next=V(),n=spans
 const {geometry,lay,done,material}=strap(n,leather,grip)
 const band=measured(mesh(parent,geometry,material))
 band.name='Rein';band.frustumCulled=false
 const first=V(),last=V(),tangent=V(),out=V(),point=V(),hang={sag:0,bow:0,time:Infinity,speed:0},hum={much:0,beat:0}
 const off=new Float64Array(n+1),soft=new Float64Array(n+1),top=new Int32Array(n+1);let high=0
 const engine=engineRein(neck?.engine,side,geometry)
 // Straight from the fist to `top`, round over the top, and down to the ring.
 const rise=(u:number)=>{const a=(1-u)/(1-SEEN.top),b=u/SEEN.top;return .5*(a+b-Math.sqrt((a-b)*(a-b)+.012))}
 const free=(u:number,out:T.Vector3)=>{
  const {sag,bow,time,speed}=hang,arc=sin(u*pi);out.lerpVectors(first,last,u)
  out.y+=(neck?.eyes?high*rise(u):-arc*sag)-reinWave(u,time,sag,speed);out.z+=arc*bow;return out
 }
 // Every stride the mouth takes the rein at its furthest, and the straight strap answers like a string: four swings that die away
 // before the next one, and half of that when the leading foot comes down. It is still where the neck holds it and in the fist.
 const string=(u:number)=>{
  if(!hum.much||u<=.2||u>=1)return 0
  const v=(u-.2)/.8,ring=(from:number)=>{const x=((hum.beat-from)/(2*pi)%1+1)%1;return Math.exp(-4.5*x)*sin(8*pi*x)}
  return hum.much*((ring(3.0)+.5*ring(.3))*sin(pi*v)+.35*ring(3.0)*sin(2*pi*v))
 }
 // Nobody has it (horse/loose-reins.ts), and it lies where the engine has laid it.
 let loose=false;const cores=geometry.attributes.core as T.BufferAttribute,ring=cores.count/(n+1)
 const freed=()=>{loose=true;keeper(first.fromBufferAttribute(cores,0),next.fromBufferAttribute(cores,ring))}
 // A point on the rein as it lies now, counted from the bit.
 const along=(u:number,out:T.Vector3)=>{if(loose){const k=Math.min(n-1,Math.max(0,Math.floor(u*n)));return out.fromBufferAttribute(cores,k*ring).lerp(point.fromBufferAttribute(cores,(k+1)*ring),u*n-k)}const k=Math.min(n-1,Math.max(0,Math.floor(u*n))),f=u*n-k;free(u,out);const s=string(u);out.y+=s;out.z+=side*(off[k]*(1-f)+off[k+1]*f+.5*Math.max(0,s));return out}
 // Where the way would lead through the neck the strap is pushed out, and being tight it
 // leaves the neck in a straight line on both sides: the upper hull of what is needed.
 function round(){
  let size=0;high=0
  if(neck?.eyes){
   const {lens,poll}=neck,x=mix(first.x,last.x,SEEN.top),line=mix(first.y,last.y,SEEN.top),fist=(last.y-lens[1])/(last.x-lens[0]),head=(poll.y-lens[1])/(poll.x-lens[0])
   const y=line+SEEN.up*Math.tanh(Math.max(0,lens[1]+(x-lens[0])*mix(fist,head,SEEN.aims)-line)/SEEN.up),eye=side*lens[2]
   // How far beside the middle he sees the outline of the neck there, and how far the ring.
   const edge=(neck.seen(x,y,side,side*mix(first.z,last.z,SEEN.top))-eye)/(x-lens[0]),ring=(side*first.z-eye)/(first.x-lens[0])
   high=(y-line)*ramp(edge-ring,-.03,0)
  }
  for(let i=0;i<=n;i++){
   let need=0
   if(neck&&i&&i<n){
    // Riders carry their hands so that they see both reins down to where the cheek hides them.
    const {x,y,z}=free(i/n,point),own=side*z,lies=neck.out(x,y,side,own-AIR)+AIR-own,u=i/n,far=neck.eyes?ramp(u,SEEN.far-.08,SEEN.far)*ramp(lies,-.035,-.005):0,air=SEEN.clear*Math.min(1,(1-u)/(1-SEEN.far));need=neck.eyes?mix(-.02,lies,ramp(u,.02,.26)):lies
    if(neck.much&&neck.coat){const [coat,skin]=neck.coat.wide(x,y,side);need+=Math.min(1,3*neck.much)*skin*Math.max(0,coat+AIR+.004-own-need)}
    if(far)need+=far*Math.min(SEEN.most,Math.max(0,neck.seen(x,y,side,own-air)+air-own-lies))
   }
   off[i]=!neck||!i||i===n?0:.5*(need+Math.sqrt(need*need+.00002))
   while(size>1){const a=top[size-2],b=top[size-1];if((off[b]-off[a])*(i-b)>(off[i]-off[b])*(b-a))break;size--}
   top[size++]=i
  }
  for(let k=1;k<size;k++){const a=top[k-1],b=top[k];for(let i=a+1;i<b;i++)off[i]=off[a]+(off[b]-off[a])*(i-a)/(b-a)}
  for(let r=0;r<2;r++){soft.set(off);for(let i=1;i<n;i++)off[i]=.25*soft[i-1]+.5*soft[i]+.25*soft[i+1]}
 }
 function set(start:T.Vector3,grip:T.Vector3,sag:number,bow:number,time=Infinity,speed=0,much=0,beat=0){
  loose=false;hum.much=much;hum.beat=beat;first.copy(start);last.copy(grip);Object.assign(hang,{sag,bow,time,speed})
  // One hand over the crest has both reins: then the rider's coat pushes them out as well, and only script knows that.
  if(engine&&neck&&!(neck.much&&neck.coat)){
   neck.engine!.eyes(neck.lens);engine.lay(first,last,hang,much,beat,neck.eyes,neck.poll,off);high=engine.high;keeper(start,along(1/n,next));return
  }
  round()
  for(let i=0;i<=n;i++){
   const t=i/n,rate=pi*cos(t*pi),wave=reinWave(t,time,sag,speed)
   const slope=wave?(reinWave(t+.001,time,sag,speed)-reinWave(t-.001,time,sag,speed))*500:0
   tangent.subVectors(grip,start);tangent.y+=(neck?.eyes?high*(rise(t+.001)-rise(t-.001))*500:-sag*rate)-slope;tangent.z+=bow*rate+side*(off[Math.min(n,i+1)]-off[Math.max(0,i-1)])*n/(Math.min(n,i+1)-Math.max(0,i-1));tangent.normalize()
   along(t,point)
   if(i===1)keeper(start,next.copy(point))
   // Upright at the ring. The fist takes it between two fingers that lie one
   // on the other, so it turns flat on its way there and faces the rider.
   const lean=.26*ramp(t,.04,.34)-1.32*(neck?.eyes?ramp(t,.10,.50):ramp(t,.36,.97)),hold=ramp(t,.40,.43)
   lay(i,point,tangent,out.set(0,sin(lean),side*cos(lean)),{width:.0084+.0011*hold,thick:.0019+.0008*hold,sewn:Number(t<.12),grip:hold})
  }
  done()
 }
 return {first,last,set,along,leather:band,engine,freed}
}
