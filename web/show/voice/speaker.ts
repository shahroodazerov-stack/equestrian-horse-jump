// Says what stands in the caption, if it was recorded. It looks at the list of what
// was said and at the clock of the ride, as the captions do, so a live ride and a
// replay sound the same. A sentence whose moment has passed is not begun any more.
import {awake,release} from '../../sound/sounding'
import type {Said} from '../commentary'
import type {Shelf} from './shelf'
const rate=120
// How late a sentence may still begin, in seconds, when a slow computer has not
// unpacked it in time. A rail is called at once or it is only read. A remark can wait,
// also for the other one to finish the last word.
const late=.5,patient=.9,urgent=new Set(['rail','recap','rub','stop','wet','runout','unseated','fall','stumble','slip','spook','buck'])
const limit=(s:Said)=>rate*(urgent.has(s.group)?late:patient)
type Desk={a?:AudioContext,voice?:GainNode,under(seconds:number,db:number):void,over():void}
type Speaking={said:Said,nodes:AudioBufferSourceNode[],gain:GainNode,ends:number}
// What one sentence is made of, with the second at which each part begins.
type Take={at:number,buffer:AudioBuffer}[]
export class Speaker{
 private ready=new Map<Said,Promise<Take|undefined>|Take|undefined>()
 private done=new WeakSet<Said>()
 private on?:Speaking
 private was=NaN
 private idle=true
 // `busy` says if the loudspeakers are talking. A remark waits for them, a rail does not.
 constructor(private shelf:Pick<Shelf,'find'|'read'>,private desk:Desk,private busy=()=>false){}
 get speaking(){return !!this.on&&!!this.desk.a&&this.desk.a.currentTime<this.on.ends}
 // Once a frame, with the tick that the captions get.
 step(list:readonly Said[],tick:number){
  const back=tick<this.was,far=Math.abs(tick-this.was)>rate;this.was=tick;this.idle=false
  const {a,voice}=this.desk;if(!a||!voice||!awake(a))return
  // Somebody has jumped in a replay. What was being said belongs to another moment.
  if(back||far){this.end(.05);if(back)this.done=new WeakSet()}
  // A sentence was cut because something happened. She stops as a person does.
  const o=this.on;if(o&&o.said.cut&&tick>=o.said.until&&a.currentTime<o.ends)this.end(.09)
  if(o&&this.on&&!list.includes(o.said))this.end(.09)
  for(let i=list.length-1;i>=0;i--){
   const s=list[i];if(s.until<tick-rate)break
   if(this.done.has(s)||s.at>tick+2*rate)continue
   const clips=this.shelf.find(s.voice,s.pieces??[s.text]);if(!clips){this.done.add(s);continue}
   if(!this.ready.has(s)){
    const p=Promise.all(clips.map(async c=>({at:c.at,buffer:await this.shelf.read(c.clip)}))).then(all=>all.every(x=>x.buffer)?all as Take:undefined)
    // It does not wait for the next picture: that can be a tenth of a second.
    this.ready.set(s,p);void p.then(b=>{if(this.ready.get(s)===p){this.ready.set(s,b);this.due(s,a,voice)}})
   }
   this.due(s,a,voice)
  }
  for(const s of this.ready.keys())if(!list.includes(s))this.ready.delete(s)
 }
 private due(s:Said,a:AudioContext,out:GainNode){
  const wait=this.was-s.at,b=this.ready.get(s);if(this.idle||!(wait>=0))return
  if(wait>limit(s)||s.cut&&this.was>=s.until||!b&&this.ready.has(s)){this.done.add(s);this.ready.delete(s);return}
  if(!b||b instanceof Promise||!urgent.has(s.group)&&this.busy())return
  const left=this.speaking?this.on!.ends-a.currentTime:0;if(left>.08&&left<.7&&this.on!.said!==s&&!urgent.has(s.group))return
  this.done.add(s);this.ready.delete(s);this.begin(s,b,a,out)
 }
 private begin(said:Said,take:Take,a:AudioContext,out:GainNode){
  // The last one still has a syllable to go. It is let go under the first of the next.
  this.end(.06)
  const gain=a.createGain(),now=a.currentTime,last=take.at(-1)!,long=last.at+last.buffer.duration;gain.connect(out)
  const nodes=take.map(x=>{const node=a.createBufferSource();node.buffer=x.buffer;node.connect(gain);node.start(now+x.at);node.onended=()=>node.disconnect();return node})
  this.on={said,nodes,gain,ends:now+long}
  nodes.at(-1)!.onended=()=>{for(const n of nodes)n.disconnect();gain.disconnect();if(this.on?.nodes===nodes)this.on=undefined}
  this.desk.under(long,said.group==='rail'||said.group==='recap'||said.group==='stop'||said.group==='end'?6:5)
 }
 // Quiet until the next step.
 stop(){this.idle=true;this.end(.05)}
 private end(seconds:number){
  const o=this.on,a=this.desk.a;this.on=undefined;if(!o||!a)return
  if(a.currentTime<o.ends){o.gain.gain.setTargetAtTime(0,a.currentTime,seconds/3);this.desk.over()}
  release(a,o.nodes.map((n,i)=>[n,i?[]:[o.gain]]),seconds)
 }
 clear(){this.stop();this.ready.clear();this.was=NaN}
}
