// The few words of the free jumping lane. Numbers say the rest.
import {tr} from '../text'
export const lane={
 name:()=>tr`Free jumping`,
 send:()=>tr`Send on`,hold:()=>tr`Hold`,
 // The next height on the board of the yard, whose it is and how far it is.
 above:(m:string,name:string,cm:number)=>tr`${m} ${name}, ${cm} cm above you`,
 // The same for a height that it has jumped clear under its rider: in the class at this place.
 ridden:(city:string)=>tr`ridden in ${city}`,
 stop:()=>tr`Stop there`,back:()=>tr`Back`,next:(n:string)=>tr`${n} next`,
 high:()=>tr`Height`,wide:()=>tr`Spread`,far:()=>tr`Distance`,
 less:(k:string)=>tr`${k} less`,more:(k:string)=>tr`${k} more`,
 front:()=>tr`Front`,hind:()=>tr`Hind`,cm:()=>tr`cm`,speed:()=>tr`m/s`,
 best:()=>tr`Best`,before:()=>tr`Before`,free:(m:string,day:string)=>tr`${m} free, ${day}`,
 inIt:()=>tr`Potential`,goal:()=>tr`potential`,range:(a:string,b:string)=>tr`${a} to ${b}`,
 marks:[()=>tr`Canter`,()=>tr`Scope`,()=>tr`Technique`,()=>tr`Attitude`],total:()=>tr`Total`,
 board:()=>tr`Best heights`,failed:()=>tr`The lane could not be shown`,
 went:{clear:()=>tr`Clear`,touched:()=>tr`Touched`,rail:()=>tr`Rail`,through:()=>tr`Through it`,stopped:()=>tr`Stopped`},
 // The one thing that cost most, and nothing if there was nothing.
 why:{fast:()=>tr`Too fast`,slow:()=>tr`Too slow`,strong:()=>tr`Sent too long`,close:(cm:number)=>tr`${cm} cm too close`,far:(cm:number)=>tr`${cm} cm too far off`,high:()=>tr`Too high today`}
}
