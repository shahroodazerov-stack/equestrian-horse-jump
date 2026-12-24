// Says what stands in the caption, if it was recorded. It looks at the list of what
// was said and at the clock of the ride, as the captions do, so a live ride and a
// replay sound the same. A sentence whose moment has passed is not begun any more.
import {awake,release} from '../../sound/sounding'
import type {Said} from '../commentary'
import type {Clip,Shelf} from './shelf'
const rate=120
// A word at a rail may come this late, in seconds. After that it is only read.
const late=.4
type Desk={a?:AudioContext,voice?:GainNode,under(seconds:number,db:number):void,over():void}
type Speaking={said:Said,node:AudioBufferSourceNode,gain:GainNode,ends:number}
export class Speaker{
 private ready=new Map<Said,Promise<AudioBuffer|undefined>|AudioBuffer|undefined>()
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
   const clip=this.shelf.find(s.voice,s.text);if(!clip){this.done.add(s);continue}
   if(!this.ready.has(s)){const p=this.shelf.read(clip);this.ready.set(s,p);void p.then(b=>{if(this.ready.has(s))this.ready.set(s,b)})}
   if(s.at>tick)continue
   const b=this.ready.get(s);if(b instanceof Promise){if(tick-s.at>late*rate){this.done.add(s);this.ready.delete(s)}continue}
   this.done.add(s);this.ready.delete(s)
   if(b&&tick-s.at<=late*rate)this.begin(s,b,a,voice)
  }
  for(const s of this.ready.keys())if(!list.includes(s))this.ready.delete(s)
 }
 private begin(said:Said,buffer:AudioBuffer,a:AudioContext,out:GainNode){
  // The last one still has a syllable to go. It is let go under the first of the next.
  this.stop(.06)
  const node=a.createBufferSource(),gain=a.createGain();node.buffer=buffer;node.connect(gain).connect(out)
  node.start();this.on={said,node,gain,ends:a.currentTime+buffer.duration}
  node.onended=()=>{node.disconnect();gain.disconnect();if(this.on?.node===node)this.on=undefined}
  this.desk.under(buffer.duration,said.group==='rail'||said.group==='recap'||said.group==='stop'||said.group==='end'?6:5)
 }
 stop(seconds=.05){
  const o=this.on,a=this.desk.a;this.on=undefined;if(!o||!a)return
  if(a.currentTime<o.ends){o.gain.gain.setTargetAtTime(0,a.currentTime,seconds/3);this.desk.over()}
  release(a,[[o.node,[o.gain]]],seconds)
 }
 clear(){this.stop();this.ready.clear();this.was=NaN}
}
export type {Clip}
