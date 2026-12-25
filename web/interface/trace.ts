// A finished ride once more, without a picture: the line the horse took and
// how much room its feet had. The feet are the ones that decided about the
// rail, measured at the same place as in the simulation (judgeFoot).
import type {Course} from '../../content/courses'
import {Happens,unpackAssists} from '../../content/ride-events'
import {ownBody} from '../ride/core'
import {coreOf} from '../riding-core'
import {Run} from '../run'
import {empty} from '../sim'
import type {Ride} from '../vault'
import {Count,type Legs} from './legs'
import {Feel} from '../career/hand/read'
import type {Felt} from '../career/hand/habit'
export type Point={x:number,y:number,speed:number,tick:number,metres:number}
export type Room={fore?:number,hind?:number}
// `legs` where they were the rider's own, and each counted. `felt` is what the horse has
// learned from the round, see web/career/hand.
export type Trace={line:Point[],room:Map<number,Room>,legs?:Legs,felt?:Felt}
const clean=.046 // Metres above the rail that count as clear.
// The page after the ride needs it, and all at once it would hold the press that asks for the page
// for up to a second. So it is done in small pieces while the horse still canters on, see `ahead`.
function* tracing(ride:Ride,c:Course,core:WebAssembly.Module):Generator<void,Trace,void>{
 const run=new Run(core,c,ride.horse,ride.help,ride.fatigue,ride.start,ride),s=run.s
 run.bare=true
 const line:Point[]=[],room=new Map<number,Room>(),old=new Float32Array(12)
 const legs=ride.version>=ownBody&&c.mode!==1&&!unpackAssists(ride.help).takeOff?new Count(ride.steps,ride.ticks,ride.version):undefined
 const feel=ride.version>=ownBody&&c.mode!==1?new Feel(ride.help):undefined
 let metres=0,lift=0,index=-1,last=-99
 while(s[0]<ride.ticks&&!run.finished){
  if(s[0]%24===0)yield
  const x=s[1],y=s[2],flying=s[19]>=0
  for(let i=0;i<4;i++)for(let k=0;k<3;k++)old[i*3+k]=s[48+i*4+k]
  run.step(empty(),e=>{if(e.type===Happens.TakeOff){lift=e.tick;index=e.index;room.set(lift,{})}})
  legs?.step(s);feel?.step(s,run.active)
  metres+=Math.hypot(s[1]-x,s[2]-y)
  if(s[0]-last>=6||run.finished||s[0]>=ride.ticks){line.push({x:s[1],y:s[2],speed:s[28]&&s[5]<3?0:s[4],tick:s[0],metres});last=s[0]}
  if(!flying||index<0)continue
  const g=c.g[index],dx=Math.sin(s[3]),dz=Math.cos(s[3]),[gu,gv]=g.p,[du,dv]=g.d,r=room.get(lift)!
  if(g.k===2||g.k===6)continue
  for(let i=0;i<4;i++){
   const f=48+i*4,o=i*3
   const a=(x+old[o]*dx+old[o+2]*dz-gu)*du+(y+old[o]*dz-old[o+2]*dx-gv)*dv
   const b=(s[1]+s[f]*dx+s[f+2]*dz-gu)*du+(s[2]+s[f]*dz-s[f+2]*dx-gv)*dv
   for(let j=0;j<(g.l>.01?2:1);j++){
    const plane=j?g.l:0
    if(a>=plane||b<plane||a===b)continue
    const toe=old[o+1]+(plane-a)/(b-a)*(s[f+1]-old[o+1]),rail=g.h-(!j&&g.l>.01?.11:0)
    const spare=toe-rail-clean,k=i%2?'fore':'hind'
    r[k]=Math.min(r[k]??Infinity,spare)
   }
  }
 }
 return {line,room,...(legs?.legs.strides?{legs:legs.legs}:{}),...(feel?{felt:feel.felt}:{})}
}
let begun:{ride:Ride,work:Generator<void,Trace,void>,done?:Trace}|undefined
// One piece of it, of so many milliseconds. True when there is nothing left to do.
export function ahead(ride:Ride,ms=3,core?:WebAssembly.Module){
 if(begun?.ride!==ride)begun={ride,work:tracing(ride,ride.c,core??coreOf(ride.version))}
 const until=performance.now()+ms
 while(!begun.done&&performance.now()<until){const q=begun.work.next();if(q.done)begun.done=q.value}
 return !!begun.done
}
export function trace(ride:Ride,c:Course=ride.c,core?:WebAssembly.Module):Trace{
 const mine=begun?.ride===ride&&c===ride.c&&!core?begun:undefined
 if(mine?.done)return mine.done
 const work=mine?.work??tracing(ride,c,core??coreOf(ride.version))
 for(;;){const q=work.next();if(q.done){if(mine)mine.done=q.value;return q.value}}
}
