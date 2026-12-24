// Says what stands in the caption, if it was recorded. It looks at the list of what
// was said and at the clock of the ride, as the captions do, so a live ride and a
// replay sound the same. A sentence whose moment has passed is not begun any more.
import {awake,release} from '../../sound/sounding'
import type {Said} from '../commentary'
import type {Shelf} from './shelf'
const rate=120
// A word at a rail may come this late, in seconds. After that it is only read.
const late=.4
type Desk={a?:AudioContext,voice?:GainNode,under(seconds:number,db:number):void,over():void}
type Speaking={said:Said,nodes:AudioBufferSourceNode[],gain:GainNode,ends:number}
// What one sentence is made of, with the second at which each part begins.
type Take={at:number,buffer:AudioBuffer}[]
export class Speaker{
 private ready=new Map<Said,Promise<Take|undefined>|Take|undefined>()
 private done=new WeakSet<Said>()
 private on?:Speaking
 private was=NaN
 constructor(private shelf:Pick<Shelf,'find'|'read'>,private desk:Desk){}
 get speaking(){return !!this.on&&!!this.desk.a&&this.desk.a.currentTime<this.on.ends}
 // Once a frame, with the tick that the captions get.
 step(list:readonly Said[],tick:number){
  const back=tick<this.was,far=Math.abs(tick-this.was)>rate;this.was=tick
  const {a,voice}=this.desk;if(!a||!voice||!awake(a))return
  // Somebody has jumped in a replay. What was being said belongs to another moment.
  if(back||far){this.stop();if(back)this.done=new WeakSet()}
  // A sentence was cut because something happened. She stops as a person does.
  const o=this.on;if(o&&o.said.cut&&tick>=o.said.until&&a.currentTime<o.ends)this.stop(.09)
  if(o&&this.on&&!list.includes(o.said))this.stop(.09)
  for(let i=list.length-1;i>=0;i--){
   const s=list[i];if(s.until<tick-rate)break
   if(this.done.has(s)||s.at>tick+2*rate)continue
   const clips=this.shelf.find(s.voice,s.pieces??[s.text]);if(!clips){this.done.add(s);continue}
   if(!this.ready.has(s)){const p=Promise.all(clips.map(async c=>({at:c.at,buffer:await this.shelf.read(c.clip)}))).then(all=>all.every(x=>x.buffer)?all as Take:undefined);this.ready.set(s,p);void p.then(b=>{if(this.ready.has(s))this.ready.set(s,b)})}
   if(s.at>tick)continue
   const b=this.ready.get(s);if(b instanceof Promise){if(tick-s.at>late*rate){this.done.add(s);this.ready.delete(s)}continue}
   this.done.add(s);this.ready.delete(s)
   if(b&&tick-s.at<=late*rate)this.begin(s,b,a,voice)
  }
  for(const s of this.ready.keys())if(!list.includes(s))this.ready.delete(s)
 }
 private begin(said:Said,take:Take,a:AudioContext,out:GainNode){
  // The last one still has a syllable to go. It is let go under the first of the next.
  this.stop(.06)
  const gain=a.createGain(),now=a.currentTime,last=take.at(-1)!,long=last.at+last.buffer.duration;gain.connect(out)
  const nodes=take.map(x=>{const node=a.createBufferSource();node.buffer=x.buffer;node.connect(gain);node.start(now+x.at);node.onended=()=>node.disconnect();return node})
  this.on={said,nodes,gain,ends:now+long}
  nodes.at(-1)!.onended=()=>{for(const n of nodes)n.disconnect();gain.disconnect();if(this.on?.nodes===nodes)this.on=undefined}
  this.desk.under(long,said.group==='rail'||said.group==='recap'||said.group==='stop'||said.group==='end'?6:5)
 }
 stop(seconds=.05){
  const o=this.on,a=this.desk.a;this.on=undefined;if(!o||!a)return
  if(a.currentTime<o.ends){o.gain.gain.setTargetAtTime(0,a.currentTime,seconds/3);this.desk.over()}
  release(a,o.nodes.map((n,i)=>[n,i?[]:[o.gain]]),seconds)
 }
 clear(){this.stop();this.ready.clear();this.was=NaN}
}
