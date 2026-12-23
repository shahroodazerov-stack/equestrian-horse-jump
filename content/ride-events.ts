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
// How a ride ended. 8 is new.
export const Ends={Riding:0,Complete:1,Disobedience:2,WrongFence:3,TimeLimit:4,Unsafe:5,Retired:6,Withdrawn:7,Fell:8} as const
export const lastEnd=8
// What each one tells. `value` is the first number of the event unless it says otherwise.
export const meaning:Record<number,string>={
 1:'A hoof lands. limb 0 left hind, 1 left fore, 2 right hind, 3 right fore, value is the speed',
 2:'The clock starts. value is the time of the crossing',3:'Take-off at fence index',4:'Fence index is behind the horse. value 1 took the wider way',
 5:'A leg touches a rail of plane 0 front or 1 back',6:'The rail comes down. value is the faults',7:'Refusal. value is the faults',
 8:'A foot in the water. value is the faults',9:'Through the finish',10:'Faults for time in value',11:'Eliminated, see status',
 12:'Landing after fence index',13:'The canter changes lead',14:'Against a fixed fence',15:'From the wrong side or in the wrong order',16:'Through the finish too early',
 17:'The rider retires',18:'Withdrawn',19:'The test or round is done',
 20:'The horse looks at something. cause',21:'It shies from it. cause, side',22:'An extra short stride before fence index',23:'Off too far from fence index',
 24:'Past the fence instead of over it. value is the faults, side',25:'It stumbles',26:'A foot slips on the ground',27:'A stirrup is lost. side',28:'The stirrup is found again. side',
 29:'The rider is out of balance. value from 0 to 1',30:'The rider falls. The round ends with status 8',31:'It bucks',
 32:'Report on fence index after the landing. jump',33:'The horse has nothing left'
}
// What a good listener needs after each fence. Whole numbers from 0 to 100.
export type JumpReport={pace:number,line:number,balance:number,distance:number,scope:number,rub?:boolean}
// Carried by an event beside its numbers. All of it is optional and saved.
export type Detail={cause?:number,side?:-1|1,jump?:JumpReport}
