// When a rail goes, the lens waits for it. It stops short of the fence and looks down a little,
// so that one sees the pole leave its cups and fall while he gallops on, and then it catches
// up with him: two and a half seconds after the touch it is back. A rail that is only touched
// changes nothing. All of it follows from the events, the poles and the clock of the ride, so a
// replay does the same.
import type {Course} from '../../content/courses'
import {clip} from '../mesh'
import type {Rails} from '../rail-motion'
export const linger={
 sure:12,        // ticks after the touch at which it knows whether the rail goes
 moved:.03,      // metres that the rail has moved by then, if it goes
 brake:[.08,.46],// seconds after the touch between which it comes to a stop
 stop:.9,        // share of his speed that it loses
 until:.72,      // seconds after the touch at which it goes after him again,
 start:.75,      // and in which it does so
 catch:.8,       // how much faster than he it then goes
 ease:.9,        // seconds in which it slows down again to his pace
 down:.1,        // radians that it looks down at the pole
 side:.4,up:.2,  // metres that it steps aside and rises in the same time, or he would stand before the pole
 next:[7,19],    // metres to the next fence: in a double it waits hardly at all, on a line as long as this it takes its time
 least:.35       // the share of the wait that is left in a double
}
export type Told={type:number,tick:number,index:number}
const step=(t:number)=>{t=clip(t);return t*t*t*(t*(t*6-15)+10)}
// The way of something that gathers speed from a to b seconds and then keeps it.
const gone=(t:number,a:number,b:number)=>{const x=clip((t-a)/(b-a)),w=b-a;return w*x*x*x*x*(x*x-3*x+2.5)+Math.max(0,t-b)}
// Metres for each metre a second of his that the lens hangs further back, and how much of the look down it has.
export function waiting(t:number,much=1){
 const {stop,start,ease,brake:[a,b],catch:fast}=linger,until=b+(linger.until-b)*much
 // It is back when the way it lost is the way it made good.
 const first=(a+b)/2,second=until+start/2,third=second+stop/fast*(second-first)
 return {back:stop*gone(t,a,b)-(stop+fast)*gone(t,until,until+start)+fast*gone(t,third-ease/2,third+ease/2),look:step((t-a)/(b-a+.2))-step((t-until)/start),over:t>third+ease/2}
}
// The tick from which the fence of this touch counts as down, or -1.
function went(touch:Told,events:readonly Told[],rails:Rails|undefined,tick:number){
 const sure=touch.tick+linger.sure;if(tick<sure)return -1
 const plan=rails?.history?rails.poles(touch.index):[]
 if(plan.some((q,k)=>{const p=rails!.at(touch.index,k,sure);return p&&Math.hypot(p.y-q.y,p.z-q.z)>linger.moved}))return sure
 const called=events.find(e=>e.type===6&&e.index===touch.index&&e.tick>=touch.tick&&e.tick<touch.tick+120)
 return called&&called.tick<=tick?Math.max(sure,called.tick):-1
}
export function lingers(course:Course,s:Float32Array,events:readonly Told[]|undefined,rails?:Rails){
 let back=0,look=0
 if(events)for(let i=events.length-1;i>=0;i--){
  const e=events[i],age=s[0]-e.tick;if(age>600)break
  if(age<0||e.type!==5&&e.type!==6)continue
  // The first touch of this fence decides when it begins.
  if(events.some(q=>(q.type===5||q.type===6)&&q.index===e.index&&q.tick<=e.tick&&q.tick>e.tick-120&&q!==e&&(q.tick<e.tick||events.indexOf(q)<i)))continue
  const from=went(e,events,rails,s[0]);if(from<0)continue
  const g=course.g[e.index],n=course.g[e.index+1];if(!g)continue
  const room=n?.k?Math.hypot(n.p[0]-g.p[0],n.p[1]-g.p[1])-g.l:99,[a,b]=linger.next,much=linger.least+(1-linger.least)*step((room-a)/(b-a))
  const w=waiting((s[0]-from+linger.sure)/120,much);if(w.over)continue
  back+=w.back;look+=w.look*(.4+.6*much)
 }
 return {back:back*s[4],look:look*linger.down,side:look*linger.side,up:look*linger.up}
}
