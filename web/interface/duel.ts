// Two riders on one computer, in turns over a jump-off. Whoever won the last round goes first,
// so the other one knows what there is to beat and has the horse of the first beside him.
// The rules are here, the page is duel-page.ts.
import {plainName} from '../../content/wardrobe'
import {coursesAt,stops,visit} from '../../content/circuit'
import {raised} from '../../content/classes'
import type {Course} from '../../content/courses'
import type {Line} from '../show'
import type {Ride} from '../vault'
import type {Preset} from './aids'
export type Side={name:string,horse:number,help:Preset}
// `turns`: one after the other, and not side by side. `race`: where they rode side by side.
export type Setup={sides:[Side,Side],site:number,tall:number,turns?:boolean,race?:{site:number,tall:number}}
export type Who=0|1
export type Duel={setup:Setup,order:[Who,Who],turn:Who,done:[Ride?,Ride?],wins:[number,number],round:number,course:Course}
export const heights=[100,110,120,130,140,150]
// About fifty seconds: long enough for a mistake, short enough for the one who waits.
const courseFor=(q:Setup,who:Who)=>visit(raised(coursesAt(q.site)[1],q.tall),q.site,q.sides[who].horse,stops[q.site].sand)
export const begin=(setup:Setup,first:Who=0):Duel=>({setup,order:[first,first?0:1],turn:0,done:[],wins:[0,0],round:1,course:courseFor(setup,first)})
// A match goes to the first with three rounds: about a quarter of an hour, and the one behind can still come back.
export const enough=3
export const champion=(d:Duel):Who|undefined=>d.wins[0]>=enough?0:d.wins[1]>=enough?1:undefined
export const saddle=(d:Duel):Who=>d.order[d.turn]
const cents=(t:number)=>Math.round(t*100)
// Below 0 when `a` was better: home before not home, then the faults, then the time as it stands on the board.
export function compare(a:Ride,b:Ride){
 const out=(r:Ride)=>Number(r.result.status!==1)
 return out(a)-out(b)||(out(a)?0:a.result.score-b.result.score||cents(a.result.time)-cents(b.result.time))
}
export function put(d:Duel,ride:Ride){
 d.done[saddle(d)]=ride
 if(d.turn===1){const by=compare(d.done[0]!,d.done[1]!);if(by)d.wins[by<0?0:1]++}
}
// Who won the round that has just been ridden, -1 for nobody. Nothing while one of them is still to go.
export const winner=(d:Duel):Who|-1|undefined=>{if(!d.done[0]||!d.done[1])return;const by=compare(d.done[0],d.done[1]);return by<0?0:by>0?1:-1}
// The one who has lost a round chooses the next one: the same place ten centimetres higher, or
// another city. The cities come in steps of five through the list, so that a hall, a park and a
// harbour follow each other and none comes twice in a match. After a dead heat the same course decides.
export type Choice=Pick<Setup,'site'|'tall'>
export const choices=(d:Duel):Choice[]=>{
 const won=winner(d),{site,tall}=d.setup,more=heights.find(h=>h>tall)
 return won===undefined||won<0||champion(d)!==undefined?[]:[{site:(site+5)%stops.length,tall},...(more?[{site,tall:more}]:[])]
}
export function next(d:Duel,choice?:Choice){
 const won=winner(d)
 if(won!==undefined&&choice)d.setup={...d.setup,...choice}
 if(won===undefined)d.turn=1
 else{
  // After a dead heat the order turns, so that nobody has the last word twice.
  const first=won<0?d.order[1]:won as Who
  d.order=[first,first?0:1];d.turn=0;d.done=[];d.round++
 }
 d.course=courseFor(d.setup,saddle(d))
}
// The other one as he stands in the class, once he has ridden.
export function other(d:Duel,team:string,horse:string):Line|undefined{
 const who:Who=saddle(d)?0:1,r=d.done[who]?.result
 return r&&{name:d.setup.sides[who].name,team,horse,faults:r.score,time:r.time,...(r.status===1?{}:{out:true})}
}
const usable=(x:unknown):x is Setup=>{const q=x as Setup;return !!q&&Array.isArray(q.sides)&&q.sides.length===2&&q.sides.every(s=>typeof s?.name==='string'&&s.name.length<27&&[0,1,2].includes(s.horse)&&['guided','novice','club','expert'].includes(s.help))&&!!stops[q.site]&&heights.includes(q.tall)}
// What was chosen the last time. What cannot be read begins anew, in Paris.
export const restored=(text:string|null,names:[string,string]):Setup=>{
 try{const q=JSON.parse(text??'');if(usable(q))return {...q,sides:q.sides.map((s,i)=>({...s,name:plainName(s.name)||names[i]})) as Setup['sides']}}catch{}
 return {sides:[{name:names[0],horse:0,help:'novice'},{name:names[1],horse:1,help:'novice'}],site:32,tall:110}
}
