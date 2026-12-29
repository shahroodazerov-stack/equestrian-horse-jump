// The moments of a round that are meant for whoever sits on him.
//  thanks  one of the big fences stayed up and he was let do it: a stride or two behind it he shakes his head, blows out through the
//          nose and takes the rein a hand forward. Only where the next fence is far enough for that.
//  asks    one of them looks round at her rider behind every fence: nose to the boot, an ear back, and on. It is the same one who looks
//          at the leg that wronged her (pins in style-table.ts), so Selene and her like in the stables of a career.
//  hung    he is held for three strides without a word. Before he does anything about it he says it: the mouth opens and
//          works, the nose goes against the hand and comes back, and the ears go, first one and then the other.
//  patted  the hand on his neck after the last fence (web/people/ride-pat.ts): the ear on that side comes to it, the neck goes down under it.
// All of it follows from the events, the clock and the controls: a replay and a seek show the same.
import {clip} from '../mesh'
import {Happens as H,St} from '../../content/ride-events'
import type {Course} from '../../content/courses'
import {hard} from './ears-say'
import {bell,type Mood,type Rode} from './reactions'
import {blunder} from './temper'
import type {Style} from './style-table'

export const since=26
const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}
type Steps=Rode['steps']
const last=(events:Rode['events'],tick:number,type:number)=>{for(let i=events.length-1;i>=0;i--)if(events[i].type===type&&events[i].tick<=tick)return events[i]}
// Seconds for which both hands have been closed without a break. In a half halt that is less than one.
export const TIGHT=.72
export function heldFor(steps:Steps,s:Float32Array){return Math.min(s[St.ReinL],s[St.ReinR])<.5?0:holdOf(steps,s,0).lasts}
// The same, and what is left of it, 0 to 1, in the ticks after the hands have opened. He does not shut his mouth and prick his ears in the tick in which the rider lets go: before
// a fence that is the tick of the take-off, and his head went over by three degrees in it. It goes with the rein, and in a fifth of a second.
const LETS=24
function holdOf(steps:Steps,s:Float32Array,lets=LETS){
 if(!steps?.length)return {lasts:0,left:0}
 const shut=(i:number)=>steps[i].input[3]-Math.abs(steps[i].input[2])/2>=TIGHT
 let i=steps.length-1,end=s[0];while(i>=0&&steps[i].tick>s[0])i--
 while(lets&&i>=0&&!shut(i)&&s[0]-steps[i].tick<lets)end=steps[i--].tick
 let from=end;while(i>=0&&shut(i)&&end-from<600)from=steps[i--].tick
 return from===end?{lasts:0,left:0}:{lasts:(s[0]-from)/120,left:(1-smooth((s[0]-end)/LETS))*smooth(Math.min(s[St.ReinL],s[St.ReinR])/.7)}
}
// How much room there is before the next fence: 0 nearer than six strides, 1 from eight on.
export function room(s:Float32Array,c:Course){const g=c.g[s[24]];return g?smooth((Math.hypot(g.p[0]-s[1],g.p[1]-s[2])-20)/7):1}
export type Told={thanks:number,asks:number,hung:number,patted:number}
export function thanks(m:Mood,s:Float32Array,o:{c:Course,version:number,steps:Steps,events:Rode['events'],manner:Readonly<Style>,free:number,clock:number}):Told{
 const {c,version,steps,events,manner,free,clock}=o,out:Told={thanks:0,asks:0,hung:0,patted:0}
 if(version<since||c.mode===1||s[St.Down]>0||!free)return out
 const ears=(l:number,r:number,w:number)=>{m.ears[0]+=w*(l-m.ears[0]);m.ears[1]+=w*(r-m.ears[1])}
 const landed=last(events,s[0],H.Landing),t=landed?(s[0]-landed.tick)/120:99,go=free*smooth((s[4]-2)/1.5),open=t<4?room(s,c):0
 if(t<4&&open){
  const big=hard(events,s[0],c),how=events.find(e=>e.type===H.Jumped&&landed&&e.tick>landed.tick&&e.index===landed.index&&e.tick<=s[0])
  if(big&&t>.7){
   // How it went for him he knows as soon as it is told, a stride after the landing, and what he does begins after that.
   const w=go*open*big.left*(1-clip(1.6*blunder(how?.jump??{}))),shake=w*bell(t-.80,.18,.62,.42),wag=Math.sin(2*Math.PI*3.1*(t-.80)),late=Math.sin(2*Math.PI*3.1*(t-.80)-1),blow=w*bell(t-1.55,.10,.34,.40),long=w*bell(t-1.35,.45,.75,.75)
   m.tilt+=.30*shake*wag;m.face+=.15*shake*late;m.bend+=.085*shake*wag;m.neck+=-.05*shake-.155*long;m.head+=.105*long;m.mane+=1.2*shake;m.lid+=.4*shake
   m.puff+=.95*blow;m.nostril+=.7*blow+.3*long;m.jaw+=.10*long
   ears(-.25+.5*late,-.25-.5*late,shake);out.thanks=Math.max(shake,blow,long)
  }
  if(manner.pins>.9){
   // To the right: there both lenses see her face, the one on his head and the one behind him.
   const look=go*open*bell(t-(big?2.35:.95),.34,.42,.42)
   m.bend-=.40*look;m.face-=.44*look;m.tilt+=.07*look;m.neck+=.05*look;m.head-=.04*look;ears(.55,-.9,look);out.asks=look
  }
 }
 const {lasts:held,left}=holdOf(steps,s)
 if(held>1){
  const w=go*left*smooth((held-1)/.9),pull=w*(.5-.5*Math.cos(2*Math.PI*1.05*(held-1))),chew=.5+.5*Math.sin(2*Math.PI*2.3*clock)
  m.jaw+=w*(.26+.24*chew);m.head+=.135*pull;m.neck+=.05*w-.07*pull;m.tilt+=.07*w*Math.sin(2*Math.PI*.55*(held-1));m.nostril+=.3*w;m.swish+=.5*smooth((held-1.9)/.4)*w*Math.sin(2*Math.PI*.8*(held-1.9))
  ears(-.30-.45*smooth((held-1.9)/.5),-.90,w*.95);out.hung=w
 }
 const end=last(events,s[0],H.Finish)
 if(end&&landed&&landed.tick<=end.tick){
  const u=Math.min(t-1.0,(s[0]-end.tick)/120),w=(s[27]>0?.7:1)*free*bell(u,.18,1.15,.5)
  if(w){m.neck-=.10*w;m.head+=.05*w;m.tilt+=.08*w;m.bend-=.07*w;ears(.55,-.92,w);out.patted=w}
 }
 return out
}
