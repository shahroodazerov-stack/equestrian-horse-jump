// Plays the open air of web/sound/air.ts with the recordings of public/sound/nature.mp3.
// Until they have arrived it is quiet out there.
import type {Course} from '../../content/courses'
import {conditionsOf,weather,weatherAt} from '../light/conditions'
import {atHome} from '../../content/home'
import {bedsOf,callOf,covered,voicesOf,type Bed} from './air'
import {free,type Close} from './rooms'
import {lasts,play,type Packs} from './pack'
import {awake,release} from './sounding'
import {beat,yardOf} from './yard'
import {band,bedOf,blowsOf,burns,onceOf,place,sights,type Sight} from './sights'
import {rising,type Flock} from './flight'
import {aroundOf,eventsOf,greeting,holds} from './world'
// A bird, or something that somebody does in the yard.
type Call={at:number,sound:string,take:number,db:number,pan:number,near:number,inside?:boolean}
type Loop={ears:AudioBufferSourceNode[],both:ChannelMergerNode,gain:GainNode,pan:StereoPannerNode,db:number}
const db=(v:number)=>10**(v/20)
export class Nature{
 private loops=new Map<Bed,Loop>()
 private calls=new Map<AudioBufferSourceNode,AudioNode[]>()
 private course?:Course
 private next=0
 private work=0
 // Up to here the events of the place have been given out.
 private given=0
 // Seconds in which the clock of the ride stood still, while somebody rides in.
 private held=0
 private tick=-1
 private moved=0
 private asked=0
 private met?:{place:string,at:number}
 private base=0
 private readonly now=weather()
 // The big moment of a course across the country, while it lasts, and since when.
 sight?:()=>Sight|undefined
 band?:()=>Sight|undefined
 // The birds that rest beside the way, and when each flock of them was last heard to leave.
 flocks?:()=>readonly Flock[]|undefined
 private gone=new WeakMap<Flock,number>()
 private began?:number
 private ran?:number
 private blew=0
 private seen=0
 // The breath of the burner that is to be heard now, and the time at which its recording ends.
 private flame?:{node:AudioBufferSourceNode,gain:GainNode,ends:number}
 private breaths=0
 // How many rides have begun.
 private turn=0
 private activeBeds=new Set<Bed>()
 constructor(private a:AudioContext,private out:AudioNode,private packs:Packs,private told?:(c:Call,at:number)=>void,private room?:AudioNode){}
 // As often as the picture is drawn, with the state of the ride.
 ride(s:Float32Array,c:Course,near:Close=free){
  if((!this.packs.count('summer')&&!this.packs.count('ferry'))||!awake(this.a))return
  const now=this.a.currentTime,tick=s[0],v=voicesOf(c),home=atHome(c)
  if(tick!==this.tick){if(tick<this.tick)this.held=0;this.tick=tick;this.moved=now}else if(now-this.moved>.1&&now-this.asked<.4)this.held+=now-this.asked
  this.asked=now;const t=tick/120+this.held
  // Another ride or a jump in time: the birds begin again where the ride is.
  if(this.course!==c||Math.abs(t-now-this.base)>.6){if(this.course!==c)this.clear();else this.hush(.1);this.course=c;this.base=t-now;this.next=v?Math.floor(t/v.every):0;this.work=Math.floor(t/beat);this.given=t;if(tick<600){this.turn++;this.greet(c,now)}}
  const w=weatherAt(conditionsOf(c),tick/120,this.now),on=this.activeBeds;on.clear()
  for(const l of bedsOf(c,s,w,near)){on.add(l.bed);this.hold(l.bed,l.db,l.pan,now)}
  for(const l of aroundOf(c,.5*covered(s,w),w.rain)){on.add(l.bed);this.hold(l.bed,l.db,l.pan,now)}
  const big=c.land&&this.sight?.();if(big)this.look(c.land!,big,s,t,now,on);else{this.began=undefined;if(this.flame)this.burn(c.land??'',{level:0,at:{x:0,y:0,z:0}},s,now)}
  if(c.land)this.flocks?.()?.forEach((f,k)=>{
   const age=(tick-f.left)/120;if(!(age>=0&&age<.3)||this.gone.get(f)===f.left)return
   this.gone.set(f,f.left);for(const b of rising(f,k,s))this.call(b,now+Math.max(0,b.at-age),false)
  })
  const run=c.land?this.band?.():undefined;if(run)this.race(run,s,t,now,on);else this.ran=undefined
  for(const [bed,l] of this.loops)if(!on.has(bed)){this.loops.delete(bed);this.end(l,1.2)}
  if(t+.4>this.given){for(const b of eventsOf(c,this.given,t+.4,this.turn))if(!holds(s,c))this.call(b,now+Math.max(0,b.at-t),false);this.given=t+.4}
  if(v)for(;;this.next++){
   const b=callOf(c,v,this.next,w.rain);if(this.next*v.every>t+.4||b&&b.at>t+.4)break
   // In a wood they sit above him.
   if(b&&b.at>=t)this.call({...b,db:b.db+5*near.wood},now+b.at-t,!!c.land||home)
  }
  if(home)for(;;this.work++){
   const b=yardOf(this.work,s,covered(s,w),w.rain);if(this.work*beat>t+.4||b&&b.at>t+.4)break
   if(b&&b.at>=t)this.call(b,now+b.at-t,b.sound==='neigh'||b.sound==='hammer')
  }
 }
 private race(m:Sight,s:Float32Array,t:number,now:number,on:Set<Bed>){
  const l=band(m,s);if(!l){this.ran=undefined;return}
  on.add(l.bed);this.hold(l.bed,l.db,l.pan,now)
  if(this.ran===undefined||t<this.ran){this.ran=t;this.blew=0}
  const to=t-this.ran+.2;for(const [at,sound,db] of blowsOf(this.blew,to))this.call({at,sound,take:Math.round(at)+1,db,pan:l.pan,near:.7},now+Math.max(0,this.ran+at-t),false)
  this.blew=to
 }
 private look(land:string,m:Sight,s:Float32Array,t:number,now:number,on:Set<Bed>){
  const l=bedOf(land,m,s);if(l){on.add(l.bed);this.hold(l.bed,l.db,l.pan,now)}
  this.burn(land,m,s,now)
  if(!(m.level>0)){this.began=undefined;return}
  if(this.began===undefined||t<this.began){this.began=t;this.seen=0}
  const to=t-this.began+.2,{pan}=place(m,s)
  for(const [at,sound,db] of onceOf(land,this.seen,to,m.pulse!==undefined))this.call({at,sound,take:Math.round(at),db,pan:Math.max(-.8,Math.min(.8,pan)),near:.7},now+Math.max(0,this.began+at-t),false)
  this.seen=to
 }
 private burn(land:string,m:Sight,s:Float32Array,now:number){
  const f=this.flame,on=burns(!!f,m.level>0?m.pulse??0:0)
  if(!on){if(f){f.gain.gain.setTargetAtTime(0,now,.07);release(this.a,[[f.node,this.calls.get(f.node)??[]]],.4);this.calls.delete(f.node);this.flame=undefined}return}
  // A long breath is longer than a recording: the next one begins before this one has faded.
  if(f&&now<f.ends-.6)return
  const v=sights[land],{far,pan}=place(m,s)
  this.flame=this.call({at:0,sound:'burner',take:this.breaths++,db:v.db-20*Math.log10(Math.max(1,far/v.near)),pan,near:.7},now,false)??f
 }
 // One hears where one is before one has looked round. The same place greets once a while.
 private greet(c:Course,now:number,soon=.7){
  const b=greeting(c),place=(c.land??'')+(c.circuit?.site??0);if(!b||this.met?.place===place&&now-this.met.at<240)return
  this.met={place,at:now};this.call(b,now+soon,false)
 }
 // Pictures of the place, before anybody rides.
 arrive(c:Course){if(this.packs.count('ferry')&&awake(this.a))this.greet(c,this.a.currentTime,.05)}
 private hold(bed:Bed,to:number,pan:number,now:number){
  let l=this.loops.get(bed)
  if(!l){
   const takes=[0,1].map(i=>this.packs.take(bed,i));if(!takes[0]||!takes[1])return
   const both=this.a.createChannelMerger(2),gain=this.a.createGain(),side=this.a.createStereoPanner();gain.gain.value=0;side.pan.value=pan
   // One stretch for each ear. They begin somewhere else in every ride.
   const ears=takes.map((q,i)=>{const n=this.a.createBufferSource();n.loop=true;n.connect(both,0,i);play(q!,n,now,((now+this.base)*(1+i)*7.3)%lasts(q!));return n})
   both.connect(gain).connect(side).connect(this.out);this.loops.set(bed,l={ears,both,gain,pan:side,db:-Infinity})
  }
  if(Math.abs(l.db-to)>.2){l.gain.gain.setTargetAtTime(db(to-this.packs.take(bed,0)!.loud),now,l.db===-Infinity?.9:.35);l.db=to}
  l.pan.pan.setTargetAtTime(pan,now,.25)
 }
 private call(b:Call,at:number,woods:boolean):{node:AudioBufferSourceNode,gain:GainNode,ends:number}|undefined{
  const n=this.packs.count(b.sound),q=n?this.packs.take(b.sound,b.take%n):undefined;if(!q)return
  const a=this.a,node=a.createBufferSource(),air=a.createBiquadFilter(),gain=a.createGain(),pan=a.createStereoPanner(),more:AudioNode[]=[air,gain,pan]
  air.type='lowpass';air.Q.value=.4;air.frequency.value=4200+9000*b.near;gain.gain.value=db(b.db-q.loud);pan.pan.value=b.pan
  node.connect(air).connect(gain).connect(pan).connect(this.out)
  // The woods answer a little later, the more the farther away it is.
  if(b.inside&&this.room){const wet=a.createGain();wet.gain.value=1.6;pan.connect(wet).connect(this.room);more.push(wet)}
  if(woods){const echo=a.createDelay(1),dull=a.createBiquadFilter(),wet=a.createGain();echo.delayTime.value=.14+.2*(1-b.near);dull.type='lowpass';dull.frequency.value=2600;wet.gain.value=.34-.16*b.near;pan.connect(echo).connect(dull).connect(wet).connect(this.out);more.push(echo,dull,wet)}
  this.calls.set(node,more);node.onended=()=>{this.calls.delete(node);release(a,[[node,more]],.5)}
  play(q,node,at);this.told?.(b,at)
  return {node,gain,ends:at+lasts(q)}
 }
 private end(l:Loop,seconds:number){l.gain.gain.cancelScheduledValues(this.a.currentTime);l.gain.gain.setTargetAtTime(0,this.a.currentTime,seconds/5);release(this.a,l.ears.map((n,i)=>[n,i?[]:[l.both,l.gain,l.pan]]),seconds)}
 private hush(seconds:number){this.flame=undefined;const list=[...this.calls];this.calls.clear();for(const [,[,gain]] of list)(gain as GainNode).gain.setTargetAtTime(0,this.a.currentTime,seconds/4);if(list.length)release(this.a,list,seconds)}
 // Quiet, without a click.
 clear(seconds=.6){
  for(const l of this.loops.values())this.end(l,seconds)
  this.loops.clear();this.hush(seconds);this.course=undefined
 }
}
