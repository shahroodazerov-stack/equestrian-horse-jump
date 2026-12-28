// The echo of what stands close beside the way across the country, see rooms.ts: one from each hand, and the short
// hall of a wood. The hooves of the ride run through it all the time, and it is opened where there is something.
import {hallAt,wood} from '../reflections'
import type {Close} from './rooms'

export class Walls{
 private hands:{delay:DelayNode,gain:GainNode}[]
 private hall:GainNode
 private room:ReturnType<typeof hallAt>
 private nodes:AudioNode[]=[]
 private shut=true
 constructor(private a:BaseAudioContext,private input:AudioNode,out:AudioNode){
  this.hands=[-1,1].map(side=>{
   const delay=a.createDelay(.2),tone=a.createBiquadFilter(),gain=a.createGain(),pan=a.createStereoPanner()
   delay.delayTime.value=.05;tone.type='lowpass';tone.Q.value=-3;tone.frequency.value=3400;gain.gain.value=0;pan.pan.value=side*.8
   input.connect(delay).connect(tone).connect(gain).connect(pan).connect(out);this.nodes.push(delay,tone,gain,pan);return {delay,gain}
  })
  const hall=this.hall=a.createGain();this.room=hallAt(a,wood);hall.gain.value=0
  input.connect(this.room.desk).connect(hall).connect(out);this.nodes.push(hall)
 }
 ride(q:Close){
  const now=this.a.currentTime,open=Math.max(q.left,q.right)<.04
  // The way of an echo changes only while nothing can be heard of it, or it would bend the pitch.
  if(this.shut&&!open)this.hands.forEach((h,i)=>h.delay.delayTime.setValueAtTime((2*q.off+.7*i)/343,now))
  this.shut=open
  for(const [i,v] of [q.left,q.right].entries())this.hands[i].gain.gain.setTargetAtTime((.34+.12*q.lane)*v,now,.06)
  this.hall.gain.setTargetAtTime(.14*q.wood+.10*q.lane,now,.2)
 }
 close(){this.input.disconnect(this.nodes[0]);this.input.disconnect(this.nodes[4]);this.input.disconnect(this.room.desk);this.room.leave();for(const n of this.nodes)n.disconnect()}
}
