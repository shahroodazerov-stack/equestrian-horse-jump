import {homeCourse} from '../content/exercises'
import {challenge} from '../content/pace'
import {courseAt,hourOf,visit} from '../content/circuit'
import {courseBefore} from '../content/before'
import {lands,trails} from '../content/country'
import {trailsBefore} from '../content/country-before'
import {Course,intro,sector,xc} from '../content/courses'
import {linked,sectors,singles} from '../content/field'
import {parts,stretches} from '../content/stretch'
import {checkedMount,type Mount} from '../content/horse'
import {checkedDays,type Days} from '../content/today'
import {formerly,lessons,walkBefore} from '../content/lessons'
import {nations} from '../content/people'
import {lastEnd,lastHappening,mostHelp,validDetail} from '../content/ride-events'
import {Mark,scoreMark,test} from '../content/tests'
import {checkedOwned,checkedYard,highest,plainName,type Yard} from '../content/wardrobe'
import {asRidden} from './arena/fence-floor'
import {checkedState,type Career} from './career'
import {opens} from './career/laid'
import {newestJudging} from './dressage'
import {Result,Session,create,disciplines,programs} from './competition'
import {nations as flags} from './flags'
import {checkedTrails,type Kept} from './interface/trail-book'
import {eventKey,reduceSheet} from './judging'
import {checkedConditions,conditionsOf,everWet} from './light/conditions'
import {RideEvent,Step,hash} from './sim'
import {court} from './ride/court'
import {supported} from './riding-core'
import {checkedRounds,type Past} from './ride/better'
import {potMost,potWords} from './arena/fence-pots'
import {engineFences,solidGround,type Tack,type Things} from './ride/core'
import {checkedEvening,type Evening} from './evening'
export type Ride={id:string,c:Course,horse:number,help:number,fatigue:number,start:number,version:number,hash:number,steps:Step[],events:RideEvent[],marks:Mark[],time:number,result:Result,ticks:number,follow:boolean,wide?:boolean,choreography?:number,mount?:Mount,ground?:Ground,things?:Things,tack?:Tack,built?:number[][],floor?:number[][],nature?:0|1,taught?:number[],known?:number[],pots?:number[][],hangs?:number[][]}
// The day of the ride, for revisions that ask: how the ground is, by number of
// the riding, and the seed of its chances.
export type Ground={grip:number,deep:number,seed:number}
// `parked` holds the careers that are not being played.
export type Disk={version:number,career?:Career,parked?:Career[],yard?:Yard,session?:Session,rides:Ride[],pacers?:Ride[],best:Record<string,number>,days?:Days,rounds?:Past[],tack?:Record<string,Tack>,night?:Evening,trails?:Record<string,Kept>,
 // He has steered himself while the line was lent to him, web/interface/lent-line.ts.
 reins?:1}
export const fresh=():Disk=>({version:2,rides:[],best:{}})
let knownFallback:Course[]|undefined
function findKnown(id:string):Course|undefined{
 if(id==='xc')return xc
 if(id==='walk')return walkBefore
 if(id.startsWith('brave-')){const i=lands.findIndex(l=>l.id===id.slice(6));if(i>=0)return trails[i]}
 if(id.startsWith('stretch-')){const i=stretches.findIndex(q=>`stretch-${q.land}-${q.from}-${q.to}`===id);if(i>=0)return parts[i]}
 if(id.startsWith('field')){const n=Number(id.slice(5));if(Number.isInteger(n)&&n>=1&&n<=singles.length)return singles[n-1]}
 if(id.startsWith('sector')){const a=Number(id.slice(6));const i=sectors.findIndex(s=>s.a===a);if(i>=0)return linked[i]}
 for(const c of formerly)if(c.id===id)return c
 for(const c of lessons)if(c.id===id)return c
 for(const d of disciplines)for(const c of d.courses)if(c.id===id)return c
 for(const p of programs)for(const c of p.stages)if(c.id===id)return c
 knownFallback??=[sector(10,12,'Water complex'),sector(22,24,'Narrow or wide')]
 return knownFallback.find(q=>q.id===id)
}
const finite=(n:number,a=-1e7,b=1e7)=>Number.isFinite(n)&&n>=a&&n<=b
const int=(n:number,a=0,b=1e7)=>Number.isInteger(n)&&finite(n,a,b)
const text=(s:string,max=180)=>typeof s==='string'&&s.length<=max&&!/[<>&\0]/.test(s)
const validResult=(r:Result)=>r&&int(r.status,1,lastEnd)&&finite(r.score,0)&&finite(r.time,0)
function assert(valid:unknown,why:string):asserts valid {if(!valid)throw Error(why)}
function validSession(q:Session){
 const p=programs.find(row=>row.id===q.id)
 assert(p&&int(q.stage,0,p.stages.length)&&int(q.horse,0,2)&&int(q.seed,0,0xffffffff)&&
    typeof q.ended==='boolean'&&(q.ended||q.stage<p.stages.length)&&text(q.reason)&&finite(q.fatigue,0,1)&&(q.v===undefined||supported(q.v))&&(q.flat===undefined||supported(q.flat)&&q.flat>=court)&&(q.open===undefined||q.id==='event'&&supported(q.open)),'Incompatible championship')
 const e=q.entrant
 assert(e===undefined||e&&plainName(e.name)===e.name&&e.name&&flags.includes(e.team)&&int(e.bib,1,highest),'Incompatible entrant')
 const draw=create(q.id,q.horse,q.seed,e)
 assert(Array.isArray(q.field)&&q.field.length===draw.field.length&&Array.isArray(q.teams)&&q.teams.length<=18,'Missing start list')
 for(const [j,r] of q.field.entries()){
  const ref=draw.field[j]
  assert(r&&r.player===ref.player&&r.name===ref.name&&r.team===ref.team&&r.bib===ref.bib&&r.risk===ref.risk&&
   Array.isArray(r.results)&&r.results.length<=q.stage&&r.results.every(validResult)&&typeof r.out==='boolean'&&finite(r.total,0),'Incompatible entry')
  assert(r.out||r.results.length===q.stage,'Missing previous result')
 }
 for(const t of q.teams){
  const members=q.field.filter(r=>r.team===t.team).map(r=>r.name)
  assert(members.length&&finite(t.total,0)&&Array.isArray(t.names)&&Array.isArray(t.drop)&&
   t.names.length+t.drop.length===members.length&&[...t.names,...t.drop].every(name=>members.includes(name)),'Incompatible team')
 }
}
// JS engines can round trigonometry differently in the last digits.
// Check the original save against its own digest, then compare every
// competition gate at the precision consumed by the simulation. Require
// exact gameplay settings and restore local metadata and the local hash.
function sameGates(c:Course,saved:Course){
 const number=(a:number,b:number)=>Number.isFinite(b)&&Math.abs(a-b)<1e-9&&Math.fround(a)===Math.fround(b)
 return c.id===saved.id&&c.mode===saved.mode&&c.limit===saved.limit&&
  Array.isArray(saved.g)&&saved.g.length===c.g.length&&c.g.every((g,i)=>{
   const v=saved.g[i]
   return v&&v.k===g.k&&v.style===g.style&&v.num===g.num&&v.part===g.part&&v.alt===g.alt&&(v.corner??0)===(g.corner??0)&&
    g.h===v.h&&g.w===v.w&&g.l===v.l&&
    [0,1].every(j=>number(g.p[j],v.p[j])&&number(g.d[j],v.d[j]))
  })
}
const validTack=(t:Tack)=>!!t&&finite(t.bit,-1,1)&&finite(t.leathers,-1,1)&&int(t.spurs,0,2)&&int(t.studs,0,2)
// What each horse goes in, by his number, and a horse of a career by the career and his number
// there. What cannot be read is left out, and he has the standard.
const checkedTack=(x:unknown)=>x&&typeof x==='object'?Object.entries(x as Record<string,Tack>).filter(([k,t])=>/^(\d{1,10}-)?\d{1,3}$/.test(k)&&validTack(t)).map(([k,{bit,leathers,spurs,studs}])=>[k,{bit,leathers,spurs,studs}] as const):[]
function validateRide(r:Ride){
 const found=r.c.circuit?courseAt(r.c.circuit.site,r.c.id):findKnown(r.c.id)??homeCourse(r.c.id)??trailsBefore().find(q=>q.id===r.c.id)
 // A ride from before the fences stood to the stride has them where they were.
 const old=found&&r.c.circuit&&!sameGates(found,r.c)?courseBefore(r.c.circuit.site,r.c.id):undefined
 assert(found&&(r.version===4||supported(r.version))&&r.hash===hash(r.c)&&sameGates(old??found,r.c),'Ride version or course mismatch')
 let c:Course=found
 if(r.c.circuit){
  const {site,mount,sand}=r.c.circuit
  assert(mount%3===r.horse,"Grand Prix horse mismatch")
  c=visit(c,site,mount,sand,hourOf(r.c.circuit))
  if(old)c={...c,g:old.g,route:old.route,len:old.len,limit:old.limit}
 }
 if(r.c.entry){
  const {mount,rider,name,team,horse}=r.c.entry
  assert(int(mount,0,5)&&mount%3===r.horse&&(!r.c.circuit||r.c.circuit.mount===mount)&&int(rider,0,2)&&text(name,40)&&text(horse,40)&&!!nations[team],'Incompatible career entry')
  c={...c,entry:{mount,rider,name,team,horse}}
 }
 const weather=checkedConditions(r.c.conditions)
 if(weather)c={...c,conditions:weather}
 // Restore authoritative dimensions, title, spawn and centreline from local content.
 assert(text(r.id,50)&&int(r.horse,0,2)&&int(r.help,0,mostHelp(r.version))&&int(r.start,0,4)&&finite(r.fatigue,0,1)&&
  int(r.ticks,1,500000)&&typeof r.follow==='boolean'&&(r.wide===undefined||typeof r.wide==='boolean')&&validResult(r.result),'Invalid ride')
 assert(Array.isArray(r.steps)&&r.steps.length>0&&r.steps.length<=r.ticks&&r.steps[0].tick===1,'Missing inputs')
 let prev=0
 for(const step of r.steps){
  const v=step.input
  assert(int(step.tick,prev+1,r.ticks)&&Array.isArray(v)&&v.length===(r.version>=26?10:8)&&v.every((x,i)=>finite(x,-5,i===5?4095:255))&&
   int(v[5],0,r.version>=26?4095:255)&&v.slice(8).every(x=>finite(x,0,1))&&int(v[6],0,mostHelp(r.version))&&int(v[7],-5,8)&&v.slice(0,5).every(x=>finite(x,-2,2)),'Broken input stream')
  prev=step.tick
 }
 assert(Array.isArray(r.events)&&r.events.length<=r.ticks*24&&Array.isArray(r.marks),'Missing decisions')
 for(const e of r.events){
  assert(int(e.tick,1,r.ticks)&&int(e.index,-1,c.g.length)&&int(e.type,2,lastHappening)&&finite(e.value)&&int(e.limb,-1,3)&&int(e.plane,-1,1)&&
   (!e.id||e.id===eventKey(e))&&(e.status===undefined||int(e.status,1,lastEnd))&&(e.elapsed===undefined||finite(e.elapsed,0)),'Inconsistent decision')
  assert(e.workload===undefined||finite(e.workload,0,1),'Invalid workload')
  assert(validDetail(e),'Invalid detail')
  if(e.approach)assert(Array.isArray(e.approach)&&e.approach.length===7&&e.approach.every(x=>finite(x)),'Invalid approach')
 }
 assert(r.mount===undefined||checkedMount(r.mount),'Invalid horse')
 assert(r.ground===undefined||finite(r.ground.grip,0,1)&&finite(r.ground.deep,0,1)&&int(r.ground.seed,0,0xffffffff),'Invalid ground')
 const most=c.mode===2?4096:100 // metres
 assert(r.things===undefined||Array.isArray(r.things)&&r.things.length<=(c.mode===2?8000:640)&&r.things.every(t=>Array.isArray(t)&&(c.mode===2?t.length>=3&&t.length<2000&&t.slice(3).every(n=>int(n,0,0x20000000)):t.length===3)&&finite(t[0],-most,most)&&finite(t[1],-most,most)&&t[2]>0&&finite(t[2],0,8)),'Invalid ring')
 assert(r.tack===undefined||validTack(r.tack),'Invalid tack')
 assert(r.nature===undefined||r.nature===1&&r.version>=solidGround&&c.mode!==1,'Invalid nature')
 assert(r.taught===undefined||r.version>=34&&c.mode!==1&&Array.isArray(r.taught)&&r.taught.length>=4&&r.taught.length<=5&&r.taught.every(v=>finite(v,-1,1)),'Invalid habits')
 assert(r.known===undefined||r.version>=34&&c.mode!==1&&Array.isArray(r.known)&&r.known.length===c.g.length&&r.known.every(v=>finite(v,-1,1)),'Invalid memory of fences')
 assert(r.version<26||Array.isArray(r.built)&&r.built.length===c.g.length&&c.g.every((g,i)=>{
  const b=r.built![i];return Array.isArray(b)&&(g.k===1?b.length>=3&&b.length<=15&&b.length%4===3&&int(b[0],1,4)&&int(b[1],0,4)&&b.slice(2).every(x=>finite(x,0,60)):!b.length)
 }),'Invalid poles')
 assert(r.version<solidGround||Array.isArray(r.floor)&&r.floor.length===c.g.length&&c.g.every((g,i)=>{
  const b=r.floor![i];return Array.isArray(b)&&(g.k===1?b.length>=3&&b.length<=21&&b.length%6===3&&b.every(x=>finite(x,-60,60))&&b[1]>=0&&b[2]>=0&&
   Array.from({length:(b.length-3)/6},(_,j)=>b[3+6*j]-b[6+6*j]).every(l=>Math.abs(l)>.5):!b.length)
 }),'Invalid ground lines')
 assert(r.version<engineFences||c.mode===1?r.pots===undefined:Array.isArray(r.pots)&&r.pots.length===c.g.length&&r.pots.every(b=>Array.isArray(b)&&b.length<=potMost*potWords&&b.length%potWords===0&&
  b.every((v,k)=>k%potWords<2?int(v,-1500,1500):k%potWords<5?int(v,2,200):int(v,-315,315))),'Invalid pots')
 assert(r.version<engineFences||c.mode!==2?r.hangs===undefined:Array.isArray(r.hangs)&&r.hangs.length===c.g.length&&r.hangs.every(b=>Array.isArray(b)&&(!b.length||b.length===4&&b.every((v,k)=>int(v,k?0:10,k===1?1500:250)))),'Invalid hanging logs')
 assert(r.choreography===undefined||int(r.choreography,1,newestJudging),'Unsupported movement sheet')
 const movements=c.mode===1?test(c.id,r.choreography??1):[]
 assert(r.marks.length<=movements.length,'Invalid marks')
 for(let i=0;i<r.marks.length;i++){
  const mark=r.marks[i]
  assert(int(mark.tick,1,r.ticks)&&Array.isArray(mark.metrics)&&mark.metrics.length===((r.choreography??1)>=5?7:6)&&mark.metrics.every(x=>finite(x,-1,2)),'Invalid mark')
  const expected=scoreMark(movements[i],mark.metrics,mark.tick,mark.reason==='Omitted',c.id==='music')
  assert(expected.name===mark.name&&expected.reason===mark.reason&&expected.coef===mark.coef&&Math.abs(expected.mark-mark.mark)<.0001,'Inconsistent sheet')
 }
 const summary=reduceSheet(r.events,r.marks,c.mode===1)
 if(r.events.at(-1)?.elapsed!==undefined){
  assert(summary.result.status===r.result.status&&Math.abs(summary.result.time-r.result.time)<.001&&
    Math.abs(summary.result.score-r.result.score)<.0001,'Inconsistent total')
 }
 // Its fences are drawn as they stood then. Rides from before 26 did not say.
 c=asRidden(c,r.built,r.floor)
 return {...r,c,hash:hash(c),events:summary.events}
}
function validCareer(c:Career):Career{
 assert(c&&int(c.season,1,9999)&&int(c.cash,-1e6,1e12)&&c.places&&typeof c.places==='object'&&!Array.isArray(c.places),'Broken season')
 // The best places of the single classes stand here too. A class at another height has it behind
 // its name (night105h120), and a place that cannot be read costs that place and no career.
 const owned=checkedOwned(c.owned),places=Object.fromEntries(Object.entries(c.places).filter(([k,v])=>/^[a-z]+\d{1,3}[ms]?(?:j?h\d{3}x?)?$/.test(k)&&int(v,1,99)))
 return {season:c.season,cash:c.cash,places,...(owned?{owned}:{}),...(c.state?{state:opens({...c,state:checkedState(c.state)})}:{})}
}
// Where the best result of a ride is kept. Help of the new riding is another
// number, so it gets a letter and never meets an old best. So does a ride with
// rain or wet ground, which must not beat a dry one or be beaten by it.
export const bestKey=(r:Ride)=>r.c.id+(r.c.circuit&&challenge(r.c)?'m'+r.c.circuit.mount:'')+(everWet(conditionsOf(r.c))?'w':'')+'-'+(r.version<22?'':'a')+r.help+'-'+Number(r.follow)
export function checked(x:Disk){
 assert(x&&[1,2].includes(x.version)&&Array.isArray(x.rides),'Unrecognized save')
 if(x.version===1)x={...fresh(),...x,version:2}
 assert(x.rides.length<=16&&x.best&&typeof x.best==='object'&&!Array.isArray(x.best)&&
  Object.entries(x.best).every(([key,value])=>/^[a-z0-9]+(?:-[a-z0-9]+)*-(?:[0-2]|a\d{1,2})-[01]$/.test(key)&&finite(value,-101,1e9)),'Broken archive')
 if(x.session)validSession(x.session)
 const pacers=x.pacers??[]
 assert(Array.isArray(pacers)&&pacers.length<=singles.length+linked.length+parts.length+trails.length+8&&new Set(pacers.map(r=>r.c.id)).size===pacers.length,'Invalid ghost archive')
 const yard=checkedYard(x.yard,flags),days=checkedDays(x.days),rounds=checkedRounds(x.rounds),tack=checkedTack(x.tack),night=checkedEvening(x.night,flags),paths=checkedTrails(x.trails)
 return {version:2,rides:x.rides.map(validateRide),pacers:pacers.map(validateRide),best:x.best,session:x.session,...(yard?{yard}:{}),...(days?{days}:{}),...(rounds?{rounds}:{}),...(night?{night}:{}),...(x.reins===1?{reins:1 as const}:{}),...(tack.length?{tack:Object.fromEntries(tack)}:{}),...(paths?{trails:paths}:{}),...(x.career?{career:validCareer(x.career)}:{}),...(x.parked?.length?{parked:x.parked.slice(0,3).map(validCareer)}:{})}
}
// A career that fails only for a horse on the market goes on without that horse: others come
// in four weeks. Undefined if something else is wrong with it.
function forSale(c:Career,passes:(c:Career)=>boolean):Career|undefined{
 const market=c?.state?.market;if(!Array.isArray(market))return
 const only=(list:typeof market):Career=>({...c,state:{...c.state!,market:list}})
 if(passes(only([])))return only(market.filter(h=>passes(only([h]))))
}
// What can still be read of a save that does not pass as a whole. Each part stands for
// itself, and in the lists each ride and each career: a round over a course that is no
// longer built costs that round, and never the career beside it. `lost` says whether
// anything was left out. A save of a later version is not taken apart.
export function rescued(x:Disk):{disk:Disk,lost:boolean}{
 try{return {disk:checked(x),lost:false}}catch(error){if(!x||typeof x!=='object'||![1,2].includes(x.version))throw error}
 const kept:Record<string,unknown>={...fresh()},alone=(key:string,v:unknown)=>{try{checked({...fresh(),[key]:v});return true}catch{return false}}
 for(const [key,v] of Object.entries(x)){
  if(key==='version'||v===undefined||v===null)continue
  if(Array.isArray(v)){
   const good=(v as unknown[]).filter(q=>alone(key,[q]))
   if(key==='rides')good.length=Math.min(8,good.length)
   // One pacer for each course.
   kept[key]=key==='pacers'?(good as Ride[]).filter((r,i,all)=>all.findIndex(q=>q.c.id===r.c.id)===i):good
  }else if(key==='best')kept.best=typeof v==='object'?Object.fromEntries(Object.entries(v).filter(([k,n])=>alone('best',{[k]:n}))):{}
  else if(alone(key,v))kept[key]=v
  else if(key==='career'){const c=forSale(v as Career,q=>alone(key,q));if(c)kept[key]=c}
 }
 return {disk:checked(kept as Disk),lost:true}
}
// Of two saves the newer one, with what only the older one can still give: a career above all.
export function mended(now?:Disk,last?:Disk):{disk:Disk,lost:boolean}{
 const read=(x?:Disk)=>{try{return x&&rescued(x)}catch{}},a=read(now),b=read(last)
 if(!a&&!b)throw Error('Unrecognized save')
 if(!a||!b||!a.lost)return {disk:(a??b)!.disk,lost:!a||a.lost}
 const disk={...a.disk}
 for(const key of Object.keys(b.disk) as (keyof Disk)[])if(disk[key]===undefined&&now![key])Object.assign(disk,{[key]:b.disk[key]})
 return {disk,lost:true}
}
let db:IDBDatabase|undefined
// Whether something in the save could not be read this time. What was there is then kept
// beside it under `damaged`, so that a later version of the game can still have it.
export let damaged=false
export async function openVault(){
 db=await new Promise<IDBDatabase>((resolve,reject)=>{
  let q=indexedDB.open('stride_athens',2)
  q.onupgradeneeded=()=>{if(!q.result.objectStoreNames.contains('progress'))q.result.createObjectStore('progress')}
  q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)
 })
 let tx=db.transaction('progress'),store=tx.objectStore('progress')
 const read=(name:string)=>new Promise<Disk>((resolve,reject)=>{let q=store.get(name);q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)})
 let [a,b]=await Promise.all([read('now'),read('last')])
 if(!a&&!b)return fresh()
 let found:ReturnType<typeof mended>|undefined
 try{found=mended(a,b)}catch{}
 damaged=!found||found.lost
 if(damaged)await keep({now:a,last:b})
 return found?.disk??fresh()
}
const keep=(x:unknown)=>new Promise<void>((resolve,reject)=>{const tx=db!.transaction('progress','readwrite');tx.objectStore('progress').put(x,'damaged');tx.oncomplete=()=>resolve();tx.onerror=tx.onabort=()=>reject(tx.error)})
// The save of the desktop build comes as a file. It wins, and what cannot be read of it
// is taken from the store of the browser.
export async function fromFile(text:string,beside:Disk){
 let x:Disk|undefined
 try{x=JSON.parse(text)}catch{}
 const found=mended(x,beside)
 damaged=found.lost
 if(damaged&&db)await keep({now:x??text,last:beside})
 return found.disk
}
export function save(x:Disk){
 return new Promise<void>((resolve,reject)=>{
  if(!db){reject();return}
  const tx=db.transaction('progress','readwrite'),store=tx.objectStore('progress'),r=store.get('now')
  r.onsuccess=()=>{if(r.result){try{checked(r.result);store.put(r.result,'last')}catch{}}store.put(x,'now')}
  tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error)
 })
}
