// Everything that can happen in a ride, by number. The simulation sends the
// numbers and a saved ride keeps them, so a number never changes its meaning.
// Riding, yard, career and sound all read this one list. 1 to 19 are as old as
// the first ride. 20 to 33 come with the riding of revision 22.
export const Happens={
 Step:1,Start:2,TakeOff:3,Cleared:4,Rattle:5,Rail:6,Refusal:7,Water:8,Finish:9,TimeFaults:10,
 Eliminated:11,Landing:12,LeadChange:13,Solid:14,WrongWay:15,EarlyFinish:16,Retired:17,Withdrawn:18,Done:19,
 Look:20,Spook:21,Chip:22,LongSpot:23,RunOut:24,Stumble:25,Slip:26,StirrupLost:27,StirrupFound:28,
 Unseated:29,RiderFall:30,Buck:31,Jumped:32,Empty:33
} as const
export type Happening=typeof Happens[keyof typeof Happens]
// A save accepts these ranges. 34 to 40 are free for later.
export const lastHappening=40
// How a ride ended. 8 is new: the rider fell.
export const Ends={Riding:0,Complete:1,Disobedience:2,WrongFence:3,TimeLimit:4,Unsafe:5,Retired:6,Withdrawn:7,Fell:8} as const
export const lastEnd=8
// What each one tells. `value` is the first number of the event unless it says
// otherwise. side is -1 left and 1 right, seen from the saddle. An event stands
// at the tick where the thing begins.
export const meaning:Record<number,string>={
 1:'A hoof lands. limb 0 left hind, 1 left fore, 2 right hind, 3 right fore, value is the speed',
 2:'The clock starts. value is the time of the crossing',3:'Take-off at fence index. From 22 on value is metres from the front rail and jump the first half of the report',
 4:'Fence index is behind the horse. value 1 took the wider way',5:'A leg touches a rail of plane 0 front or 1 back. From 22 on value is metres below the clean line',
 6:'The rail comes down. value is the faults',7:'Refusal. value is the faults. side 0 a stop, -1 or 1 past the fence, cause',
 8:'A foot in the water. value is the faults',9:'Through the finish',10:'Faults for time in value',11:'Eliminated, see status',
 12:'Landing after fence index',13:'The canter changes lead',14:'Against a fixed fence',15:'From the wrong side or in the wrong order',16:'Through the finish too early',
 17:'The rider retires',18:'Withdrawn',19:'The test or round is done',
 20:'Sees something at fence index. value is how much',21:'Jumps aside to side. value is the strength',22:'Puts in a short stride before fence index. value is metres too close',
 23:'Leaves out a stride at fence index. value is metres too far',24:'Begins to duck out to side. No faults here: a refusal follows if he gets past',
 25:'Stumbles. limb, value is how badly, cause',26:'A foot slides in a turn. limb, value, side',27:'A stirrup is lost. side',28:'The stirrup is found again. side',
 29:'The rider is thrown about but stays. value is how far, side, cause',30:'The rider falls. side, cause. The ride runs on for three seconds, then 11 with status 8',31:'Bucks. value is the strength',
 32:'One stride after fence index. value is how good from 0 to 1, jump is the full report',33:'The strength is nearly gone. value is what is left'
}
// Where he left the ground, in one word.
export const calls=['deep','right','long'] as const
export type Call=typeof calls[number]
// Why it went as it did: the largest single reason. The order is that of the
// numbers in the simulation, so only add at the end.
export const causes=['none','distance','impulsion','balance','line','fast','slow','tired','aid','ground','height','sight','trust','rider','heat','touch','leaning'] as const
export type Cause=typeof causes[number]
export const causeOf=(e:Detail):Cause=>causes[e.cause??0]??'none'
// What happened over one fence. Metres, seconds, and shares from 0 to 1.
export type Jump={
 index:number
 call:Call
 off:number        // metres from the best spot: below 0 too close, above 0 too far
 cause:Cause       // what cost most. 'none' after a good jump
 forward:number    // speed when the hind feet leave the ground
 up:number         // and upwards
 takeOff:number    // hind feet to the front rail
 landing:number    // back rail to the first forefoot
 peak:number       // how far the body rises above its height at canter
 top:number        // highest point of the arc, from the middle of the fence. Above 0 is late
 fore:number       // smallest gap between forefeet and rails. Below 0 it touched
 hind:number       // the same for the hind feet
 impulsion:number  // at take-off
 balance:number    // at take-off
 landed:number     // balance after landing
 aid:number|null   // seconds the rider asked early (above 0) or late. null: he went by himself
 strides:number    // since the last landing. 0 for the first fence
 saved:boolean     // the horse made up for a mistake of the rider
 fold?:number      // from version 25 on: the rider left behind (-1) or ahead of the horse (1), 0 went with him
 mouth?:number     // and how hard he caught him in the mouth, 0 to 1
}
// Carried by an event beside its numbers and saved with it. Rides before 22
// have none of it. A take-off has only the first half of the report.
export type Detail={cause?:number,side?:number,jump?:Partial<Jump>}
const measures=['index','off','forward','up','takeOff','landing','peak','top','fore','hind','impulsion','balance','landed','strides','fold','mouth'] as const
const within=(n:unknown,a:number,b:number)=>Number.isFinite(n)&&n as number>=a&&n as number<=b
export function validDetail({cause,side,jump}:Detail){
 if(cause!==undefined&&!(Number.isInteger(cause)&&within(cause,0,255))||side!==undefined&&![-1,0,1].includes(side))return false
 if(jump===undefined)return true
 return !!jump&&typeof jump==='object'&&measures.every(k=>jump[k]===undefined||within(jump[k],-1e4,1e4))&&
  (jump.aid==null||within(jump.aid,-1e4,1e4))&&(jump.call===undefined||calls.includes(jump.call))&&(jump.cause===undefined||causes.includes(jump.cause))&&
  (jump.saved===undefined||typeof jump.saved==='boolean')
}

// Help is a set of switches over one and the same simulation. From 22 on they
// travel as one number, 0 to 23, in the seventh control and in `help` of the
// saved ride. From 26 on the turn is one more, 24 on top. Older rides know 0
// guided, 1 club and 2 expert.
export type Assists={eye:0|1|2,takeOff:boolean,balance:boolean,seat:boolean,turn?:boolean}
export const packAssists=(a:Assists,version=25)=>a.eye+3*+a.takeOff+6*+a.balance+12*+a.seat+24*+(version>=26&&!!a.turn)
export const unpackAssists=(n:number):Assists=>({eye:n%3 as 0|1|2,takeOff:Math.floor(n/3)%2===1,balance:Math.floor(n/6)%2===1,seat:Math.floor(n/12)%2===1,...(n>=24?{turn:true}:{})})
export const presets:Record<'guided'|'club'|'expert',Assists>={
 guided:{eye:2,takeOff:true,balance:true,seat:true,turn:true},
 club:{eye:1,takeOff:false,balance:false,seat:true,turn:true},
 expert:{eye:0,takeOff:false,balance:false,seat:false}
}
export const mostHelp=(version:number)=>version>=26?47:version>=22?23:2

// Whether the riding says of itself, from 30 on, what the horse goes through between and over the fences: out of which
// gait he comes, how near his canter is to dying, how well a jump came together. The dressage has numbers of its
// own in this row, and other things in those places of the state.
export const tells=(version:number)=>version>=30&&version!==31

// The state of a ride from 128 on, from 22 on. 0 to 127 stay as they were.
export const St={
 Impulsion:128,  // power stored in the quarters, 0 to 1
 Heat:129,       // how strong he has become in the hand, 0 to 1
 Trust:130,      // in this ride, 0 to 1. Falls with bad moments, grows with good ones
 Seat:131,       // balance of the rider, 0 to 1. Below .35 he hangs on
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
 // From version 25 on. All smooth, and 0 in the versions before.
 Flow:156,       // how well he has found his rhythm over the last fences, 0 to 1
 ReinL:157,      // contact of the left rein: 0 lost, .5 soft and steady, 1 hard
 ReinR:158,      // and of the right one
 Leg:159,        // 1 at a leg aid, gone within a stride
 Weight:160,     // the rider behind the movement (-1) or in front of it (1)
 Frame:161,      // the horse strung out (0) or collected (1)
 Forehand:162,   // how much of him lies on the forehand, 0 to 1
 Hang:163,       // the side he hangs to, -1 left, 1 right
 Against:164,    // how much he goes against the hand, 0 to 1
 Beat:165,       // how well the last leg aid met the stride, 0 to 1
 Aids:166,       // 1: leg, reins and weight are the rider's own, 2: and each leg for itself (26)
 // From version 26 on, where the horse is a body that the aids push on.
 Rein:167,       // how long the reins are, a notch at a time: -2 long to 2 short
 Perch:168,      // how the rider sits, 0 deep in the saddle to 3 well out of it
 LegL:169,       // his left leg, 0 to 1
 LegR:170,       // and his right one
 Bend:171,       // the neck of the horse, below 0 to the left
 Drift:172,      // metres a second that he goes sideways, below 0 to the left
 Length:173,     // metres of a stride
 Mood:174,       // what he has in mind himself: above 0 he runs on, below 0 he sucks back
 // From version 28 on, in a dressage test.
 Lofty:175,      // a trot that goes up more than ahead: passage, and on the spot piaffe, 0 to 1
 Round:176,      // how much of his canter turns about the inner hind foot, 0 to 1
 Rib:177,        // the bend of his trunk, below 0 to the left
 Poise:178,      // how settled he is, 0 to 1
 Wild:179,       // how much the legs disturb him, 0 to 1
 Work:180,       // what his hind legs do in a stride
 Spring:181,     // what he keeps of it to go upwards, 0 to 1
 // From version 27 on, across the country: a fence that he does not like the look of.
 Since:182,      // strides since he began to doubt, -1 while he does not
 From:183,       // how many metres in front of the fence that was
 Wavers:184,     // how near he is to a no, 0 to 1. The rider feels it, and there is still time
 Doubts:185,     // why (Cause)
 // From version 30 on.
 Changed:186,    // seconds since he changed the gait
 Before:187,     // and out of which one
 Fades:188,      // how near the canter is to dying under a rider who does not carry it, 0 to 1
 Together:189,   // how well this jump came together, 0 to 1: from the take-off on, ringing out in two seconds after it
 // From version 33 on, for the hand: each rein as it pulls at this moment, 0 to 1. It comes and goes with his head in every stride.
 PullL:190,
 PullR:191
} as const
export const stateSize=192
