// Achievements. The game names what the rider has done; whoever hosts it
// decides where that is kept. The desktop build passes it on to its own store
// and to Steam when the library is there. In a browser it stays in this list.
import {tr} from '../content/text'
import {announce} from './ui'
export const awards={
 first:[tr`First clear`,tr`Finish any round without a fault`],
 lesson:[tr`Ready to compete`,tr`Ride all four parts of the lesson clear`],
 gold:[tr`Gold time`,tr`Beat the gold time in a Challenge`],
 grandprix:[tr`Grand Prix`,tr`Win a Grand Prix`],
 jumpoff:[tr`Double clear`,tr`Clear both rounds of a Grand Prix`],
 tour10:[tr`On the road`,tr`Finish a class at ten venues`],
 perfect:[tr`Every distance`,tr`Clear a round of ten jumps or more with no early aid`],
 expert:[tr`No marks`,tr`Clear a Grand Prix with Expert aids`],
 night:[tr`Under lights`,tr`Clear a round at night`],
 field:[tr`Inside the time`,tr`Finish a cross-country course clear and inside the time`],
 dressage:[tr`Seventy`,tr`Score 70% in a dressage test`],
 podium:[tr`Championship`,tr`Finish a championship in the first three`]
} satisfies Record<string,[string,string]>
export type Award=keyof typeof awards
export type Desktop={platform:string,version:string,unlock:(id:string)=>void,quit:()=>void,fullscreen:(on?:boolean)=>void,savePicture:(name:string,data:ArrayBuffer)=>Promise<string>,store:(key:string,text:string)=>Promise<void>,load:(key:string)=>Promise<string|null>}
declare global{interface Window{desktop?:Desktop}}
const place='last-stride-awards'
export function unlocked():Award[]{
 try{return (JSON.parse(localStorage.getItem(place)||'[]') as Award[]).filter(k=>k in awards)}catch{return []}
}
export function award(id:Award){
 const have=unlocked()
 if(have.includes(id))return false
 try{localStorage.setItem(place,JSON.stringify([...have,id]))}catch{}
 window.desktop?.unlock(id)
 announce(tr`Achievement. ${awards[id][0]}`)
 return true
}
