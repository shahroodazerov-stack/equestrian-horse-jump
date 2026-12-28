// The class of the day: every calendar day one class, the same for everybody.
// The date decides all of it, the arena, the course, its height, the horse and
// the light, on every computer alike and without asking anybody. This file
// knows nothing of the player and draws nothing.
import {cut,shortened} from './jumpoff'
import {coursesAt,hours,stops,visit} from './circuit'
import {floorAt} from './small'
import {raised} from './classes'
import {label,type Course} from './courses'
import {forecast,type Conditions} from '../web/light/conditions'
import {rand} from '../web/mesh'
// What is asked of the rider that day, above everything else.
export type Ask='clock'|'lines'|'rain'|'horse'|'oxers'|'light'
export type Day={n:number,site:number,mount:number,ask:Ask,tall:number,course:Course,off?:Course}
// A day has a number: days since 1 January 1970 by the player's own calendar.
export const dayOf=(d=new Date())=>Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)
export const keyOf=(n:number)=>new Date(n*864e5).toISOString().slice(0,10)
export const numberOf=(key:string)=>/^\d{4}-\d\d-\d\d$/.test(key)?Math.floor(Date.parse(key+'T00:00:00Z')/864e5):NaN
// The week builds up: a small class on Monday, the big one on Sunday.
const heights=[135,110,120,115,125,120,130]
export const weekday=(n:number)=>(n+4)%7 // 0 is Sunday
function seed(n:number,what:number){
 let z=Math.imul(n+7919*what,2654435761);z=Math.imul(z^z>>>16,2246822507);z=Math.imul(z^z>>>13,3266489909)
 return rand((z^z>>>16)>>>0)
}
function shuffled<T>(list:readonly T[],r:()=>number){const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
// All arenas in turn. One half of them comes, then the other, each time in
// another order, so that no arena comes twice within two weeks.
const half=Math.ceil(stops.length/2)
function siteOf(n:number){
 const turn=Math.floor(n/stops.length),at=n-turn*stops.length,first=at<half,part=stops.map((_,i)=>i).filter(i=>i%2===Number(!first))
 return shuffled(part,seed(turn,first?1:2))[first?at:at-half]
}
// Even days ask one kind of question and odd days another, so two in a row are
// never the same. Within six days each of the six comes once, unless the arena
// cannot give it: under a roof it never rains.
const even:Ask[]=['clock','lines','rain'],odd:Ask[]=['horse','oxers','light']
// In the desert it can go a whole year without.
const rains=(n:number,site:number)=>!roofed(site)&&!!sky(visit(coursesAt(site)[0],site,0,stops[site].sand),n,true)
const roofed=(site:number)=>!stops[site].place||!!stops[site].hall
export const oxers=(c:Course)=>c.g.filter(g=>g.k===1&&g.l>0&&!g.alt)
// Of the two long courses of an arena the one with more oxers.
const widest=(site:number)=>{const all=coursesAt(site);return oxers(all[0]).length>=oxers(all[2]).length?0:2}
// Where the widest of them stands, as it is written on the fence.
export const widestAt=(c:Course)=>label(oxers(c).reduce((a,b)=>b.l>=a.l?b:a))
function askOf(n:number,site:number):Ask{
 const list=shuffled(n%2?odd:even,seed(Math.floor(n/6),n%2?3:5)),at=Math.floor(n%6/2)
 for(let i=0;i<3;i++){
  const a=list[(at+i)%3]
  if(a==='rain'&&!rains(n,site)||a==='light'&&!hours(site).some(h=>h!=='day')||a==='oxers'&&oxers(coursesAt(site)[widest(site)]).length<3)continue
  return a
 }
 return n%2?'horse':'lines'
}
// A sky of the season that is wet when it has to be, and otherwise dry.
function sky(c:Course,n:number,wet:boolean):Conditions|undefined{
 if(roofed(c.circuit!.site))return
 for(let k=0;k<400;k++){
  const w=forecast(c,Math.imul(n*400+k,2246822519)>>>0)
  if(wet?w.rain>=.15&&w.rain<=.7&&!w.change&&w.mist<.3:!w.rain&&!w.wet&&!w.change?.rain&&w.mist<.2)return w
 }
}
// In a hall that is under forty metres wide only the ones that turn on a coin get to the end.
const handy=[0,1,3],narrow=(site:number)=>!!floorAt(site).close&&floorAt(site).half<20
const built=new Map<number,Day>()
export function today(n:number):Day{
 const had=built.get(n);if(had)return had
 const site=siteOf(n),ask=askOf(n,site),r=seed(n,4),all=coursesAt(site),big=!weekday(n)||ask==='light'||ask==='lines'&&r()<.5
 const tall=heights[weekday(n)],turned=r()<.5,plan=ask==='clock'?1:ask==='oxers'?widest(site):big?0:2,drawn=Math.floor(r()*6),mount=narrow(site)?handy[drawn%3]:drawn,sand=stops[site].sand,when=hours(site)
 const dark=ask==='light'&&when.includes('night')&&site===0,late=ask==='light'&&!dark&&when.includes('evening')
 const make=(i:number,wet?:Conditions)=>visit(raised(all[i],tall,turned),site,mount,sand,dark,late,wet)
 const w=sky(make(plan),n,ask==='rain'),course=make(plan,w)
 // A clear round of a Grand Prix goes to the jump-off, over fences 5 cm higher.
 const day:Day={n,site,mount,ask,tall,course,...(plan?{}:{off:visit(raised(shortened(all[0])?cut(all[0]):all[1],Math.min(140,tall+5),turned),site,mount,sand,dark,late,w)})}
 if(built.size>60)built.clear()
 built.set(n,day);return day
}
// What was ridden, by day. Only the one round that counts is kept.
export type Ridden={place:number,of:number,faults:number,time:number} // place 0 did not finish
export type Days=Record<string,Ridden>
const whole=(x:unknown,a:number,b:number)=>typeof x==='number'&&Number.isInteger(x)&&x>=a&&x<=b,number=(x:unknown,b:number)=>typeof x==='number'&&x>=0&&x<=b
// A day that is damaged is left out. It never costs the save.
export function checkedDays(x:unknown):Days|undefined{
 if(!x||typeof x!=='object'||Array.isArray(x))return
 const out:Days={};let any=false
 for(const [k,v] of Object.entries(x as Days).sort(([a],[b])=>a<b?-1:1).slice(-1100)){
  if(Number.isNaN(numberOf(k))||keyOf(numberOf(k))!==k||!v||!whole(v.of,1,99)||!whole(v.place,0,v.of)||!number(v.faults,999)||!number(v.time,9999))continue
  out[k]={place:v.place,of:v.of,faults:v.faults,time:v.time};any=true
 }
 return any?out:undefined
}
