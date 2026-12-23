// Everything that can happen in a ride, as the simulation reports it. Types 1
// to 19 are those of the rides before revision 22 and keep their meaning. An
// event stands at the tick where the thing begins, so that a picture or a sound
// can start with it. docs/ride-events.md says what each department gets.
import type {RideEvent} from '../sim'

export const Ev={
 Footfall:1,     // limb, value = speed, u v = where the hoof stands
 Start:2,        // value = exact tick
 TakeOff:3,      // value = metres from the front rail, jump = first half of the report
 Over:4,         // the horse is across and the effort counts
 Rub:5,          // limb, plane, value = metres of hoof below the clean line
 Rail:6,         // value = faults. Stands when the pole has left the cups.
 Refusal:7,      // value = faults, side = 0 a stop, -1 or 1 past the fence, cause
 Water:8,        // foot in the water, value = faults
 Finish:9,
 TimeFaults:10,
 Out:11,
 Landing:12,     // the first forefoot takes the ground
 LeadChange:13,
 HorseFall:14,
 WrongFence:15,
 EarlyFinish:16,
 // 17, 18 and 19 are written by the judge and by the rider who gives up.
 Look:20,        // sees something at fence index, six strides out or more. value = how much
 Spook:21,       // jumps aside to side. value = strength
 Chip:22,        // puts in a short one at the base. value = metres too close
 LongSpot:23,    // leaves out a stride. value = metres too far
 RunOut:24,      // begins to duck out to side. Refusal follows if he gets past.
 Stumble:25,     // limb, value = how badly, cause
 Slip:26,        // a foot goes away in a turn. limb, value, side = towards which he slides
 StirrupLost:27, // side
 StirrupFound:28,// side
 Unseated:29,    // the rider is thrown about but stays. value = how far, side, cause
 RiderFall:30,   // side, cause. The ride runs on for three seconds, then Out with status 8.
 Buck:31,        // value = strength
 Jumped:32,      // one stride after each fence: value = how good from 0 to 1, jump = full report
 Empty:33,       // the tank is nearly dry. value = what is left
} as const
export type EvType=typeof Ev[keyof typeof Ev]
export const lastEvent=40,riderFell=8

// Where he left the ground, in one word.
export const calls=['deep','right','long'] as const
export type Call=typeof calls[number]
// Why it went as it did: the largest single reason. The order is that of the
// numbers in the simulation, so only add at the end.
export const causes=['none','distance','impulsion','balance','line','fast','slow','tired','aid','ground','height','sight','trust','rider','heat','touch'] as const
export type Cause=typeof causes[number]

// What happened over one fence. Metres, seconds, and shares from 0 to 1.
export type Jump={
 index:number
 call:Call
 off:number        // metres from the best spot: below 0 too close, above 0 too far
 cause:Cause       // what cost most. 'none' after a good jump.
 forward:number    // speed when the hind feet leave the ground
 up:number         // and upwards
 takeOff:number    // hind feet to the front rail
 landing:number    // back rail to the first forefoot
 peak:number       // how far the body rises above its height at canter
 top:number        // highest point of the arc, from the middle of the fence. Above 0 is late.
 fore:number       // smallest gap between forefeet and rails. Below 0 it touched.
 hind:number       // the same for the hind feet
 impulsion:number  // at take-off
 balance:number    // at take-off
 landed:number     // balance after landing
 aid:number|null   // seconds the rider asked early (above 0) or late. null: he went by himself
 strides:number    // since the last landing. 0 for the first fence.
 saved:boolean     // the horse made up for a mistake of the rider
}
// Old rides carry none of these three.
export type RideMoment=RideEvent&{cause?:number,side?:number,jump?:Jump}
export const causeOf=(e:RideMoment):Cause=>causes[e.cause??0]??'none'

// Added to the state from 128 on. 0 to 127 stay as they were.
export const St={
 Impulsion:128,  // power stored in the quarters, 0 to 1
 Heat:129,       // how strong he has become in the hand, 0 to 1
 Trust:130,      // in this ride, 0 to 1. Falls with bad moments, grows with good ones.
 Seat:131,       // balance of the rider, 0 to 1. Below .35 he hangs on.
 Lean:132,       // rider thrown to the left (-1) or to the right (1)
 Irons:133,      // 1 the left stirrup is lost, 2 the right, 3 both
 LookAt:134,     // number of the fence he looks at, or -1
 LookHow:135,    // and how hard, 0 to 1
 Left:136,       // strides to take-off, or -1
 Miss:137,       // metres he will be too close (below 0) or too far at this canter
 Rise:138,       // speed upwards in the air
 Grip:139,       // hold of the ground under him, 0 to 1
 Tank:140,       // what is left of today's strength, 0 to 1
 Hand:141,       // weight in the rider's hand, 0 a loose rein to 1 pulling
 Down:142,       // seconds since the rider left the saddle, 0 while he sits in it
 DownSide:143,   // to which side
} as const
export const stateSize=192

// Help is a set of switches over one and the same simulation. They travel in
// the seventh control as one number and may change during a ride.
export type Assists={eye:0|1|2,takeOff:boolean,balance:boolean,seat:boolean}
export const packAssists=(a:Assists)=>a.eye+3*+a.takeOff+6*+a.balance+12*+a.seat
export const unpackAssists=(n:number):Assists=>({eye:n%3 as 0|1|2,takeOff:Math.floor(n/3)%2===1,balance:Math.floor(n/6)%2===1,seat:n>=12})
export const presets:Record<'guided'|'club'|'expert',Assists>={
 guided:{eye:2,takeOff:true,balance:true,seat:true},
 club:{eye:1,takeOff:false,balance:false,seat:true},
 expert:{eye:0,takeOff:false,balance:false,seat:false}
}
