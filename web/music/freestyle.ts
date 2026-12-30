// The music of the freestyle goes with the horse, as if somebody had cut it for this very ride.
// It has twelve parts, one for each change of gait or figure. A part goes round for as long as
// he is not through with the figure. Its last bar leads into the next part, and is kept until
// he is nearly there. The beat runs on through all of it, for the judge listens to it too, so
// the music goes to another place only from one bar line to another.
import {awake,release} from '../sound/sounding'
import {canPlayOpus} from '../sound/pack'
import times from './times.json'
const {beat,starts,long,margin,level,back}=times.freestyle
export const bar=beat*4
export const bars=starts.map((b,i)=>(starts[i+1]??Math.ceil(long/bar))-b)
// What he rides, and how many seconds are left of it, or Infinity if nobody can say.
export type Figure={part:number,left:number}
// The strings begin before the beat, as in programme.ts.
const early=.1,join=.07,cut=.2
// So far the music may be away from the ride before it moves over, and so much faster or slower
// it goes to come back: less than a semitone. Beyond `lost` it is another place in the test.
const near=.03,lost=.6,most=.05
// Which bar comes after bar `n` - 1 of a part: [part, bar], or nothing when all is played.
export function then(part:number,n:number,at:Figure):[number,number]|undefined{
 const last=bars[part]-1
 // Halfway through a bar he is there: that is as near as a bar line can be.
 if(at.part===part+1||at.part===part&&at.left<bar/2)return part+1<bars.length?[part+1,0]:n<=last?[part,n]:undefined
 // One ahead of him because he was nearly there: it stays so.
 if(at.part!==part&&at.part!==part-1)return [at.part,0]
 if(back[part]<0)return n<=last?[part,n]:undefined
 if(at.part===part&&at.left<bar*1.5)return [part,last]
 return n<last?[part,n]:[part,back[part]]
}
type Voice={part:number,node:AudioBufferSourceNode,gain:GainNode}
export class Freestyle{
 failed=false
 private data=new Map<number,AudioBuffer>();private coming=new Set<number>()
 private voices:Voice[]=[]
 // The time of the test that sounds now, and the clock of the desk when that was true.
 private place=0;private at=0;private rate=1
 // The part that plays, the bar of the test at which its first bar would lie, and the bar of the
 // test for which the next place is settled.
 private part=-1;private base=0;private settled=0;private over=false
 // Where the ride was a moment ago, and whether it has gone at its own pace since.
 private was=0;private saw=0;private steady=false
 constructor(private a:AudioContext,private out:AudioNode,private folder='./sound/freestyle/',private opus?:ReadonlySet<number>){}
 get playing(){return this.voices.length?this.part:undefined}
 load(part:number){
  if(part>=starts.length||this.data.has(part)||this.coming.has(part)||this.failed)return
  this.coming.add(part)
  const decode=(ext:string)=>fetch(this.folder+part+ext).then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()}).then(raw=>this.a.decodeAudioData(raw))
  const first=this.opus?.has(part)&&canPlayOpus()?decode('.webm').catch(()=>decode('.mp3')):decode('.mp3')
  void first.then(b=>{this.data.set(part,b)},()=>{this.failed=true}).finally(()=>this.coming.delete(part))
 }
 // Asked at every picture of the ride with the seconds of the test. False: there is no such
 // file, and the computed notes play.
 ride(t:number,at:Figure):boolean{
  if(this.failed){this.stop(.2);return false}
  if(!awake(this.a))return true
  // Somebody who winds through a replay, or has not yet set off, hears nothing until the ride
  // goes at its own pace. A quarter of a second tells, one picture does not.
  const now=this.a.currentTime,gone=now-this.saw,run=t-this.was
  if(gone>.25||gone<0){this.steady=gone>0&&gone<.7&&run>gone*.6&&run<gone*1.5;this.saw=now;this.was=t}
  this.load(at.part);this.load(at.part+1)
  for(const k of this.data.keys())if(k!==at.part&&k!==at.part+1&&k!==this.part)this.data.delete(k)
  if(!this.voices.length){if(this.steady&&!this.over&&this.data.has(at.part))this.begin(t,at.part,now);return true}
  this.place+=(now-this.at)*this.rate;this.at=now
  const off=t-this.place
  if(Math.abs(off)>lost){this.stop(.15);return true}
  const rate=Math.abs(off)<near?1:1+Math.max(-most,Math.min(most,off*.3))
  if(rate!==this.rate){this.rate=rate;for(const v of this.voices)v.node.playbackRate.setTargetAtTime(rate,now,.05)}
  // The bar that comes next is laid out a moment before it begins.
  const next=Math.ceil((this.place+early)/bar-1e-6),line=next*bar-early
  if(next<=this.settled||line-this.place>.35)return true
  const n=next-this.base,to=then(this.part,n,at),when=now+Math.max(0,line-this.place)/this.rate
  this.settled=next
  if(!to){this.over=true;return true}
  // Not there yet: rather another bar of this than nothing.
  if(!this.data.has(to[0])){this.load(to[0]);if(n<bars[this.part])return true;to[0]=this.part;to[1]=Math.max(0,back[this.part])}
  if(to[0]===this.part&&to[1]===n)return true
  // The part that follows begins with the very notes on which the last one ends.
  const same=to[0]===this.part+1&&n===bars[this.part],old=this.voices.at(-1)!
  this.voice(to[0],to[1]*bar-early,when,same?join:.03);this.part=to[0];this.base=next-to[1]
  old.gain.gain.setValueAtTime(1,when);old.gain.gain.linearRampToValueAtTime(0,when+(same?join:cut));old.node.stop(when+cut+.01)
  return true
 }
 // In the middle of a bar, and in the middle of the part if it was that part before a pause.
 private begin(t:number,part:number,now:number){
  const here=Math.floor(t/bar),n=here-this.base
  if(part!==this.part||n<0||n>=bars[part]){this.part=part;this.base=here}
  this.place=t;this.at=now;this.rate=1;this.settled=here;this.voice(part,t-this.base*bar,now,t<.6?.02:.3)
 }
 private voice(part:number,from:number,when:number,rise:number){
  const a=this.a,node=a.createBufferSource(),gain=a.createGain(),v={part,node,gain}
  node.buffer=this.data.get(part)!;node.playbackRate.value=this.rate;node.connect(gain).connect(this.desk)
  gain.gain.setValueAtTime(0,when);gain.gain.linearRampToValueAtTime(1,when+rise)
  node.start(when,Math.max(0,from+margin));this.voices.push(v)
  node.onended=()=>{node.disconnect();gain.disconnect();this.voices=this.voices.filter(q=>q!==v)}
 }
 private bus?:GainNode
 private get desk(){if(!this.bus){this.bus=this.a.createGain();this.bus.gain.value=level;this.bus.connect(this.out)}return this.bus}
 // The test is over. If he stands for his salute, the last chord comes and may ring.
 leave(){if(this.voices.length&&this.part<starts.length-1)this.stop(.8);else if(this.voices.length)this.over=true}
 stop(seconds:number){
  const list=this.voices;this.voices=[];this.steady=false;if(!list.length)return
  const now=this.a.currentTime
  for(const v of list){v.gain.gain.cancelScheduledValues(now);v.gain.gain.setTargetAtTime(0,now,seconds/4)}
  release(this.a,list.map(v=>[v.node,[v.gain]]),seconds)
 }
 clear(){this.stop(.15);this.over=false}
}
