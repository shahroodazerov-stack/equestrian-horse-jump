// Everybody who wants to know what happens in a ride. A feature.ts says so with
// onRide and gets every event by its number in content/ride-events.ts.
import type {Course} from '../../../content/courses'
import type {Run} from '../../run'
import type {RideEvent} from '../../sim'
import type {Ride} from '../../vault'
export type Listener={
 begin?:(run:Run,course:Course)=>void          // the live ride stands at the start
 event?:(e:RideEvent,run:Run,live:boolean)=>void // live, or shown again in a replay
 step?:(run:Run,live:boolean)=>void           // after every tick, 120 a second. Keep it short
 end?:(ride:Ride,run:Run)=>void                // scored and about to be saved. It may still be completed here
 leave?:()=>void                               // the ride or replay left the screen
}
const all:Listener[]=[]
export const onRide=(l:Listener)=>{all.push(l)}
export const tell={
 begin:(run:Run,course:Course)=>all.forEach(l=>l.begin?.(run,course)),
 event:(e:RideEvent,run:Run)=>all.forEach(l=>l.event?.(e,run,!run.replaying)),
 step:(run:Run)=>all.forEach(l=>l.step?.(run,!run.replaying)),
 end:(ride:Ride,run:Run)=>all.forEach(l=>l.end?.(ride,run)),
 leave:()=>all.forEach(l=>l.leave?.())
}
