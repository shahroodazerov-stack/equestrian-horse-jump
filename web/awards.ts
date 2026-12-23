// Achievements. The game names what the rider has done; whoever hosts it
// decides where that is kept. The desktop build passes it on to its own store
// and to Steam when the library is there. In a browser it stays in this list.
import {announce} from './ui'
export const awards={
 first:['First clear','Finish any round without a fault'],
 lesson:['Ready to compete','Ride all four parts of the lesson clear'],
 gold:['Gold time','Beat the gold time in a Challenge'],
 grandprix:['Grand Prix','Win a Grand Prix'],
 jumpoff:['Double clear','Clear both rounds of a Grand Prix'],
 tour10:['On the road','Finish a class at ten venues'],
 perfect:['Every distance','Clear a round of ten jumps or more with no early aid'],
 expert:['No marks','Clear a Grand Prix with Expert aids'],
 night:['Under lights','Clear a round at night'],
 field:['Inside the time','Finish a cross-country course clear and inside the time'],
 dressage:['Seventy','Score 70% in a dressage test'],
 podium:['Championship','Finish a championship in the first three']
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
 announce('Achievement. '+awards[id][0])
 return true
}
