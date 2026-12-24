// Achievements, for the shop that sells the game. The game itself does not show
// them: a rider has results. Whoever hosts it decides where they are kept. The desktop build passes it on to its own store
// and to Steam when the library is there. In a browser it stays in this list.
import {tr} from '../content/text'
export const awards={
 first:[tr`Clear round`,tr`Finish a round without a fault`],
 lesson:[tr`Eight lessons`,tr`Ride all eight lessons clear`],
 gold:[tr`Speed Derby`,tr`Win a Speed Derby`],
 grandprix:[tr`Grand Prix`,tr`Win a Grand Prix`],
 jumpoff:[tr`Double clear`,tr`Clear both rounds of a Grand Prix`],
 tour10:[tr`Ten shows`,tr`Finish a class at ten shows`],
 perfect:[tr`Ten fences on time`,tr`Clear ten fences or more, each asked for on the last stride`],
 expert:[tr`Expert`,tr`Clear round at a show with the Expert assists`],
 night:[tr`Floodlights`,tr`Clear round under floodlights`],
 field:[tr`Inside the time`,tr`Finish a cross-country course clear and inside the time`],
 dressage:[tr`70%`,tr`Score 70% in a dressage test`],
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
 return true
}
