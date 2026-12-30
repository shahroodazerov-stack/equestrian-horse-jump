// Plays the yard of barn.ts, for as long as somebody is in it. Whatever has not arrived
// yet is left out.
import {bedsOf,soundsOf,type Bed,type Day,type Where} from './barn'
import {release} from './sounding'
import {lasts,play,type PackName,type Take} from './pack'
// The yard goes on without whoever goes out for a moment and comes back.
const since=new WeakMap<AudioContext,Map<string,number>>()
const amp=(v:number)=>10**(v/20)
type Loop={node:AudioBufferSourceNode,gain:GainNode,more:AudioNode[],air:BiquadFilterNode,db:number}
export type Own={hay():{buffer:AudioBuffer,from:number,long:number}|undefined,stamp(level:number,pan:number):void,told?(sound:string):void}
export class Yard{
 private began=0
 private given=0
 private key=''
 private loops=new Map<Bed['bed'],Loop>()
 private calls=new Map<AudioBufferSourceNode,[GainNode,...AudioNode[]]>()
 private stamps:[number,number,number][]=[]
 private activeBeds=new Set<Bed['bed']>()
 private queued=false
 constructor(private a:AudioContext,private out:AudioNode,private packs:{take(g:string,n:number):Take|undefined,count(g:string):number,queue?(names:readonly PackName[],base?:string,priority?:'now'|'idle'):void},private own:Own){}
 // As often as the picture is drawn.
 be(where:Where,day:Day){
  if(!this.queued){this.queued=true;this.packs.queue?.(['horse','moments','nature','stand'],undefined,'idle')}
  const now=this.a.currentTime,key=[where,day.week,Math.floor(day.at),day.wet>.3].join()
  // Out of one door and in at another: what one hears changes, and the visit begins again.
  if(this.key!==key){this.key=key;this.hush(.4);let all=since.get(this.a);if(!all)since.set(this.a,all=new Map());this.began=all.get(key)??now;all.set(key,this.began);this.given=now-this.began}
  const t=now-this.began,to=t+.5
  // Whoever looks away for a while does not hear all of it at once when he comes back.
  if(this.given<to){for(const q of soundsOf(where,day,Math.max(this.given,t-.05),to)){const at=now+Math.max(0,q.at-t);if(q.sound==='stamp')this.stamps.push([at,amp(q.db+20),q.pan]);else this.call(q.sound,q.take,q.db,q.pan,q.cut,q.rate,at)}this.given=to}
  while(this.stamps[0]&&this.stamps[0][0]<=now+.02){const [,level,pan]=this.stamps.shift()!;this.own.stamp(level,pan);this.own.told?.('stamp')}
  const on=this.activeBeds;on.clear();for(const b of bedsOf(where,day))if(this.hold(b,now))on.add(b.bed)
  for(const [k,l] of this.loops)if(!on.has(k)){this.loops.delete(k);this.end(l,.8)}
 }
 private call(sound:string,take:number,db:number,pan:number,cut:number,rate:number,at:number){
  const n=this.packs.count(sound),q=n?this.packs.take(sound,take%n):undefined;if(!q)return
  const a=this.a,node=a.createBufferSource(),air=a.createBiquadFilter(),gain=a.createGain(),side=a.createStereoPanner()
  node.playbackRate.value=rate;air.type='lowpass';air.Q.value=.4;air.frequency.value=Math.min(cut,20000);gain.gain.value=amp(db-q.loud);side.pan.value=pan
  node.connect(air).connect(gain).connect(side).connect(this.out);this.calls.set(node,[gain,air,side]);node.onended=()=>{this.calls.delete(node);release(a,[[node,[gain,air,side]]],.3)}
  play(q,node,at);this.own.told?.(sound)
 }
 private hold(b:Bed,now:number){
  let l=this.loops.get(b.bed)
  if(!l){
   const hay=b.bed==='hay'?this.own.hay():undefined,q=b.bed==='hay'?undefined:this.packs.take(b.bed,0);if(!hay&&!q)return false
   const a=this.a,node=a.createBufferSource(),air=a.createBiquadFilter(),gain=a.createGain(),side=a.createStereoPanner();node.loop=true
   if(hay){node.loopStart=hay.from;node.loopEnd=hay.from+hay.long;node.playbackRate.value=.9}
   air.type='lowpass';air.Q.value=.4;air.frequency.value=Math.min(b.cut,20000);gain.gain.value=0;side.pan.value=b.pan;node.connect(air).connect(gain).connect(side).connect(this.out)
   if(hay){node.buffer=hay.buffer;node.start(now,hay.from+hay.long*.45)}else play(q!,node,now,now*7.3%lasts(q!));this.loops.set(b.bed,l={node,gain,air,more:[air,gain,side],db:-Infinity})
  }
  if(Math.abs(l.db-b.db)>.2){l.gain.gain.setTargetAtTime(amp(b.db-(b.bed==='hay'?-26:this.packs.take(b.bed,0)!.loud)),now,l.db===-Infinity?.9:.4);l.air.frequency.setTargetAtTime(Math.min(b.cut,20000),now,.3);l.db=b.db}
  return true
 }
 private end(l:Loop,seconds:number){l.gain.gain.setTargetAtTime(0,this.a.currentTime,seconds/4);release(this.a,[[l.node,l.more]],seconds)}
 private hush(seconds:number){
  this.stamps=[];const list=[...this.calls];this.calls.clear();for(const [node,[gain]] of list){node.onended=null;gain.gain.setTargetAtTime(0,this.a.currentTime,seconds/4)}
  if(list.length)release(this.a,list,seconds)
 }
 clear(seconds=.6){this.hush(seconds);for(const l of this.loops.values())this.end(l,seconds);this.loops.clear();this.key=''}
}
