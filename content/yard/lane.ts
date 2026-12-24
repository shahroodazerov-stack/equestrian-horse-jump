// The few words of the free jumping lane. Numbers say the rest.
import {tr} from '../text'
export const lane={
 name:()=>tr`Free jumping`,
 send:()=>tr`Send on`,stop:()=>tr`Stop there`,back:()=>tr`Back`,next:(n:string)=>tr`${n} next`,
 high:()=>tr`Height`,wide:()=>tr`Spread`,far:()=>tr`Distance`,pace:()=>tr`Pace`,
 less:(k:string)=>tr`${k} less`,more:(k:string)=>tr`${k} more`,
 front:()=>tr`Front`,hind:()=>tr`Hind`,cm:()=>tr`cm`,speed:()=>tr`m/s`,
 best:()=>tr`Best`,before:()=>tr`Before`,free:(m:string,day:string)=>tr`${m} free, ${day}`,
 inIt:()=>tr`Has in it`,range:(a:string,b:string)=>tr`${a} to ${b}`,
 marks:[()=>tr`Canter`,()=>tr`Scope`,()=>tr`Technique`,()=>tr`Attitude`],total:()=>tr`Total`,
 board:()=>tr`Best heights`,done:()=>tr`Jumped this week`,failed:()=>tr`The lane could not be shown`,
 went:{clear:()=>tr`Clear`,touched:()=>tr`Touched`,rail:()=>tr`Rail`,through:()=>tr`Through it`,stopped:()=>tr`Stopped`},
 // The one thing that cost most, and nothing if there was nothing.
 why:{fast:()=>tr`Too fast`,slow:()=>tr`Too slow`,strong:()=>tr`Sent too long`,close:(cm:number)=>tr`${cm} cm too close`,far:(cm:number)=>tr`${cm} cm too far off`,high:()=>tr`Too high today`}
}
