// The music of the freestyle rides with the horse. It comes in ten stretches, one for each part
// of the test, so that no more than two of them have to be unpacked at a time. Every file has a
// little of its neighbours at both ends, and where one goes over into the next both play the
// same notes, so nobody hears the seam.
import {awake,release} from '../sound/sounding'
import times from './times.json'
const {beat,starts,long,margin,level}=times.freestyle
export const begins=starts.map(bar=>bar*4*beat),ends=long
// The strings begin before the beat, as in programme.ts.
const early=.1,join=.07
// So far the music may be away from the ride before it moves over, and so much faster or slower
// it goes to come back: less than a semitone. Beyond `lost` it is another place in the test.
const near=.03,lost=.6,most=.05
export const partAt=(t:number)=>Math.max(0,begins.filter(b=>t>=b-early).length-1)
type Voice={part:number,node:AudioBufferSourceNode,gain:GainNode}
export class Freestyle{
 failed=false
 private data=new Map<number,AudioBuffer>();private coming=new Set<number>()
 private voices:Voice[]=[]
 // The place in the music that sounds now, and the clock of the desk when that was true.
 private place=0;private at=0;private rate=1
 private was=0;private saw=0;private steady=0
 constructor(private a:AudioContext,private out:AudioNode,private base='./sound/freestyle/'){}
 get playing(){return this.voices.length?this.voices.at(-1)!.part:undefined}
 load(part:number){
  if(part>=starts.length||this.data.has(part)||this.coming.has(part)||this.failed)return
  this.coming.add(part)
  void fetch(this.base+part+'.mp3').then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()}).then(raw=>this.a.decodeAudioData(raw))
   .then(b=>{this.data.set(part,b)},()=>{this.failed=true}).finally(()=>this.coming.delete(part))
 }
 // Asked at every picture of the ride with the seconds of the test. False: there is no such
 // file, and the computed notes play.
 ride(t:number):boolean{
  if(this.failed){this.stop(.2);return false}
  if(!awake(this.a))return true
  const now=this.a.currentTime,gone=now-this.saw,run=t-this.was
  this.saw=now;this.was=t
  // Somebody who winds through a replay hears nothing until the ride goes at its own pace again.
  this.steady=gone>0&&gone<.5&&run>gone*.5-.02&&run<gone*1.6+.02?this.steady+gone:gone===0&&run>=0&&run<.05?this.steady:0
  const part=partAt(t);this.load(part);if(begins[part+1]-t<12)this.load(part+1)
  for(const k of this.data.keys())if(k!==part&&k!==part+1&&!this.voices.some(v=>v.part===k))this.data.delete(k)
  if(this.voices.length){
   this.place+=(now-this.at)*this.rate;this.at=now
   const off=t-this.place
   if(Math.abs(off)>lost||t>long){this.stop(.15);return true}
   const rate=Math.abs(off)<near?1:1+Math.max(-most,Math.min(most,off*.3))
   if(rate!==this.rate){this.rate=rate;for(const v of this.voices)v.node.playbackRate.setTargetAtTime(rate,now,.05)}
   // The next stretch is laid out a moment before its first bar.
   const last=this.voices.at(-1)!,seam=begins[last.part+1]-early
   if(seam-this.place<.4&&this.data.has(last.part+1)){
    const when=Math.max(now,now+(seam-this.place)/this.rate),from=Math.max(seam,this.place)
    this.voice(last.part+1,from,when,join)
    last.gain.gain.setValueAtTime(1,when);last.gain.gain.linearRampToValueAtTime(0,when+join);last.node.stop(when+join+.01)
   }
   return true
  }
  if(this.steady>.25&&this.data.has(part)&&t<long-1){this.place=t;this.at=now;this.rate=1;this.voice(part,t,now,t<.6?.02:.3)}
  return true
 }
 private voice(part:number,from:number,when:number,rise:number){
  const a=this.a,node=a.createBufferSource(),gain=a.createGain(),v={part,node,gain}
  node.buffer=this.data.get(part)!;node.playbackRate.value=this.rate;node.connect(gain).connect(this.desk)
  gain.gain.setValueAtTime(0,when);gain.gain.linearRampToValueAtTime(1,when+rise)
  node.start(when,Math.max(0,from-begins[part]+margin));this.voices.push(v)
  node.onended=()=>{node.disconnect();gain.disconnect();this.voices=this.voices.filter(q=>q!==v)}
 }
 private bus?:GainNode
 private get desk(){if(!this.bus){this.bus=this.a.createGain();this.bus.gain.value=level;this.bus.connect(this.out)}return this.bus}
 // The test is over. If he stands for his salute, the last chord may ring.
 leave(){if(this.voices.length)this.stop(this.place>begins.at(-1)!+8?4:.8)}
 stop(seconds:number){
  const list=this.voices;this.voices=[];this.steady=0;if(!list.length)return
  const now=this.a.currentTime
  for(const v of list){v.gain.gain.cancelScheduledValues(now);v.gain.gain.setTargetAtTime(0,now,seconds/4)}
  release(this.a,list.map(v=>[v.node,[v.gain]]),seconds)
 }
 clear(){this.stop(.15)}
}
