import type {Course} from '../../content/courses'
import type {Packs} from './pack'
import {mix} from './takes'
import {placeOf,talk,type Place} from './place'
import {Sounding,awake} from './sounding'
// The murmur of a stand. Real crowds, cut into overlapping pieces: every layer has
// pieces of its own length, begins each one somewhere else in its recordings and
// never lines up with the others again. Which piece plays hangs on the time of the
// ride alone, so a seek finds the bed as it was.
export type Layer={group:string,takes:number,pan:number,db:number,rate:number,
 // Seconds from one piece to the next, and how slowly this side of the ring follows
 // a change of mood. A hush runs through a stand, it is not a switch.
 every:number,lag:number,
 // Not people: a loudness of its own that no hush touches.
 still?:number}
export type Grain={at:number,long:number,take:number,from:number,rate:number}
// Two pieces overlap for this long, equal in power.
export const join=1.5
// How long the recordings are, in seconds, see tools/sound/stand.py.
const lengths:Record<string,number>={open:13,hall:13.4,few:8.9,kids:6.9,far:9.9,flag:7.7}
const db=(v:number)=>10**(v/20),power=(v:number)=>10*Math.log10(Math.max(1e-9,v))
export function layersOf(p:Place):Layer[]{
 const list:Layer[]=[],add=(group:string,takes:number,pan:number,share:number,rate:number,every:number,lag:number)=>{if(share>.004)list.push({group,takes,pan,db:power(share),rate,every,lag})}
 if(p.hall){
  // A roof: everybody is in the same room, closer together and darker.
  add('hall',3,-.6,.36,1,6.1,.45);add('hall',3,.62,.34,.95,5.3,.75);add('hall',3,.04,.2,.88,7.3,1.05);add('far',2,-.1,.1,.9,5.9,.9)
 }else{
  const m=.06+.94*p.mass,n=p.near
  add('open',4,-.68,.33*m,1,6.7,.4);add('open',4,.66,.31*m,.96,5.9,.7);add('open',4,.05,.18*m,.87,7.9,1.05);add('far',2,.1,.2*p.mass*p.mass,1,5.7,.95)
  add('few',3,-.5,.42*n,1,4.9,.35);add('few',3,.55,.34*n,1.07,4.3,.6);add('kids',2,.3,.13*n,1,3.7,.8)
 }
 // The shares are power. Together they make one.
 const sum=power(list.reduce((s,l)=>s+10**(l.db/10),0))
 for(const l of list)l.db-=sum
 // Flags over the stand, slow and heavy round a stadium, small and quick on a
 // field. One hears them when the people are quiet.
 if(!p.hall)list.push({group:'flag',takes:4,pan:.42,db:0,rate:p.mass>.5?.84:1.05,every:4.7,lag:.5,still:-53+3*p.near})
 return list
}
// Piece number k of a layer. Neighbours come from different recordings.
export function grain(l:Layer,which:number,k:number):Grain{
 const h=mix(k*977+which*7919+31),long=l.every+join,rate=l.rate*(.97+.06*((h>>>20)%64)/63)
 const side=k&1,half=side?l.takes>>1:l.takes+1>>1,take=side+2*(h%half)
 return {at:(k+which*.37)*l.every,long,take,from:Math.max(0,lengths[l.group]-long*rate-.05)*((h>>>6)%4096)/4096,rate}
}
// A dog, once in a while, where there is room between the people to hear it.
export function bark(p:Place,k:number){
 const h=mix(k*6151+77)
 return p.near>.4&&h%5<2?{at:(k+.15+.6*((h>>>8)%256)/256)*17,take:(h>>>16)%5,pan:((h>>>12)%2?1:-1)*(.35+.4*((h>>>4)%16)/16),db:-39-5*((h>>>19)%8)/8}:undefined
}
// A horse outside the ring calls. In a hall one hears it through the doors.
export function neigh(p:Place,k:number){
 const h=mix(k*7349+409)
 return h%7<(p.hall?2:3)?{at:(k+.1+.8*((h>>>8)%256)/256)*31,take:(h>>>16)%3,pan:-.62+.2*((h>>>12)%8)/7,db:-46+5*p.near-(p.hall?3:0)-4*((h>>>19)%8)/8}:undefined
}
// How loud the bed is, K-weighted and before the bus: at a break between rounds,
// and how far a hush takes it down. A hoof has −28. Under a roof everybody is heard, and a full hall
// that lies 13 dB below the horse sounds empty.
export const level=(p:Place,mood:number)=>-39.5+6*Math.log10(p.size)+(p.hall?3.5:0)-22*(1-mood)**1.35
const shape=(u:number)=>Math.sin(Math.PI/2*Math.min(1,Math.max(0,u)))
type Voice={gain:GainNode,pan:StereoPannerNode,next:number,db:number}
// No two beds begin within so many seconds. A ride at six times its speed would
// lay a new one with every picture.
const rest=1
export class Bed{
 private voices:Voice[]=[]
 private leaving:Voice[]=[]
 private nodes:Sounding
 private begun=-Infinity
 private course?:Course
 private layers:Layer[]=[]
 private dog=0
 private horse=0
 private t=0
 private base=0
 // Seconds in which the clock of the ride stood still and people went on talking.
 private held=0
 private tick=-1
 private moved=0
 private asked=0
 constructor(private a:AudioContext,private out:AudioNode,private packs:Packs){this.nodes=new Sounding(a)}
 // Call as often as the picture is drawn, with the state of the ride.
 ride(s:Float32Array,c:Course,share=1,mood=talk(s,c)){
  if(!this.packs.count('open'))return
  const now=this.a.currentTime,tick=s[0]
  // While somebody rides in, his clock has not begun yet. Three pictures at the same tick
  // are only a fast screen.
  if(tick!==this.tick){if(tick<this.tick)this.held=0;this.tick=tick;this.moved=now}else if(now-this.moved>.1&&now-this.asked<.4)this.held+=now-this.asked
  this.asked=now;const t=tick/120+this.held
  // Another ride, a jump in time, or a machine that cannot keep up: begin again
  // where the ride is.
  if(this.course&&(this.course!==c||Math.abs(t-now-this.base)>.6))this.clear(.1)
  if(!awake(this.a)||!this.course&&now<this.begun+rest)return
  this.t=t
  if(!this.course){this.begun=now;this.course=c;this.base=t-now;this.layers=layersOf(placeOf(c));this.dog=Math.floor(t/17);this.horse=Math.floor(t/31)}
  const far=20*Math.log10(Math.max(.001,share))
  this.set(level(placeOf(c),mood)+far,far,now,0)
  this.fill(t,now,.4)
 }
 private set(people:number,far:number,now:number,slow:number){
  this.layers.forEach((l,i)=>{
   let v=this.voices[i]
   const to=l.still===undefined?people:l.still+far
   if(!v){
    const gain=this.a.createGain(),pan=this.a.createStereoPanner();pan.pan.value=l.pan;gain.gain.value=0
    gain.connect(pan).connect(this.out);v=this.voices[i]={gain,pan,next:NaN,db:-Infinity}
    gain.gain.setTargetAtTime(db(to+l.db),now,.06);v.db=to
   }else if(Math.abs(v.db-to)>.25){v.gain.gain.setTargetAtTime(db(to+l.db),now,slow||(to>v.db?1.6*l.lag:l.lag));v.db=to}
  })
 }
 private fill(t:number,now:number,ahead:number){
  this.layers.forEach((l,i)=>{
   const v=this.voices[i]
   // The piece that is sounding, then every one that begins soon.
   if(Number.isNaN(v.next))v.next=Math.floor((t-join)/l.every-i*.37)
   for(;;v.next++){
    const g=grain(l,i,v.next)
    if(g.at>t+ahead)break
    if(g.at+g.long>t+.05)this.piece(l,g,t,now,v.gain)
   }
  })
  if(!this.course)return
  const p=placeOf(this.course)
  for(;this.dog*17<t+ahead;this.dog++)this.call('bark',bark(p,this.dog),t,now)
  for(;this.horse*31<t+ahead;this.horse++)this.call('neigh',neigh(p,this.horse),t,now)
 }
 private call(group:string,b:ReturnType<typeof bark>,t:number,now:number){
  const take=b&&this.packs.take(group,b.take)
  if(!b||!take||b.at<t)return
  const src=this.a.createBufferSource(),env=this.a.createGain(),pan=this.a.createStereoPanner()
  src.buffer=take.buffer;env.gain.value=db(b.db-take.loud);pan.pan.value=b.pan
  src.connect(env).connect(pan).connect(this.out);this.nodes.keep(src,env,pan);src.start(now+b.at-t)
 }
 private piece(l:Layer,g:Grain,t:number,now:number,to:AudioNode){
  const take=this.packs.take(l.group,g.take)
  if(!take)return
  const src=this.a.createBufferSource(),env=this.a.createGain(),late=Math.max(0,t-g.at),long=Math.min(g.long,(take.buffer.duration-g.from)/g.rate)-late
  if(long<.05)return
  const k=db(-take.loud),curve=Float32Array.from({length:64},(_,i)=>{const u=late+long*i/63;return k*shape(u/join)*shape((late+long-u)/join)})
  src.buffer=take.buffer;src.playbackRate.value=g.rate
  const at=now+Math.max(0,g.at-t)
  env.gain.setValueCurveAtTime(curve,at,long)
  src.connect(env).connect(to);this.nodes.keep(src,env)
  src.start(at,g.from+late*g.rate,long*g.rate)
 }
 // The ride is over and nobody calls any more: they turn to each other and talk,
 // through the applause and for a while after it.
 coast(seconds:number,mood=.95){
  const c=this.course
  if(!c)return
  const now=this.a.currentTime,p=placeOf(c)
  this.set(level(p,mood),0,now,1.8);this.fill(this.t,now,seconds)
  for(const v of this.voices)v.gain.gain.setTargetAtTime(0,now+seconds-6,1.8)
  this.leaving=this.voices;this.voices=[];this.course=undefined
 }
 // Quiet at once, without a click.
 clear(fade=.02){
  const now=this.a.currentTime
  const all=[...this.voices,...this.leaving];if(!all.length&&!this.nodes.size)return
  for(const v of all){v.gain.gain.cancelScheduledValues(now);v.gain.gain.setTargetAtTime(0,now,fade)}
  this.nodes.end(fade*6,()=>{for(const v of all){v.gain.disconnect();v.pan.disconnect()}})
  this.voices=[];this.leaving=[];this.course=undefined
 }
}
