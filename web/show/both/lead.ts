// The round that has to be beaten in a jump-off, ridden by somebody in the simulation: the sheet
// has the time, and a ride with the same time is looked for on another thread while the pair
// comes in (career/watch/find.ts). In a career that ride is there already, from the page before
// the start. The gap at each fence is taken to it, and after the finish the two are seen beside
// each other. Nothing about the sheet changes by it.
import type {Course} from '../../../content/courses'
import type {Mount} from '../../../content/horse'
import {onRide} from '../../app/ride/listen'
import {app} from '../../app/state'
import {hunt} from '../../career/watch/hunt'
import {budget,type Found} from '../../career/watch/find'
import {leading} from '../../career/watch/watch'
import {splitsTo,type Post} from '../../interface/splits'
import {coreVersion} from '../../ride/core'
import {groundOf} from '../../ride/ground'
import {coreOf} from '../../riding-core'
import {Run} from '../../run'
import {empty} from '../../sim'
import {leader,type Leader} from '../opening/leader'
import {Stock} from '../replay/stock'
export type Rival={who:Leader,run:Run,film:Stock,stretch:number}
type Work={key:string,who:Leader,course:Course,found?:Found,run?:Run,film?:Stock,stop?:()=>void}
let work:Work|undefined
// Who led when the ride began, for whatever is told after it.
let first:{id:string,who:Leader}|undefined
export const chased=(c:Course)=>first?.id===c.id?first.who:undefined
// The horses of the other riders in a single class have a name and no numbers. This is one of
// those that get into a jump-off of the first height.
const able:Mount={power:86,scope:88,care:84,courage:80,temper:50,stamina:84,stride:50,strength:84,suppleness:84,rideability:80,technique:84,trust:86}
const keyOf=(c:Course,q:Leader)=>[c.id,q.name,q.horse,q.time].join('/')
// Where the page and the search would share one thread the ride would feel it.
const threads=()=>typeof Worker==='undefined'?1:navigator.hardwareConcurrency||2
const wanted=(run:Run,c:Course)=>!run.replaying&&!run.from&&!run.judge&&run.version>=coreVersion&&(c.mode===0||c.mode===3)&&!c.land&&app.lessonAt<0&&!app.rehearsal&&!app.ghost&&!app.view.software&&threads()>=4

onRide({
 begin(run,course){
  const led=run.replaying?undefined:leader();if(!run.replaying)first=led&&{id:course.id,who:led}
  const who=wanted(run,course)?led:undefined,key=who&&!who.faults?keyOf(course,who):''
  if(work&&work.key!==key){work.stop?.();work=undefined}
  if(!who||!key||work)return
  const w:Work=work={key,who,course}
  if(course.entry)return
  w.stop=hunt([{course,want:{faults:0,time:who.time,status:0},mount:able,look:undefined,seed:key,tries:budget,version:run.version,ground:groundOf(course,run.version)}],(_,found)=>{w.stop=undefined;if(found)takes(w,found)})
 },
 // Four ticks of his round with every tick of yours. A film of eighty seconds in one go would be a
 // jolt, and like this it is ready before you are at the third fence.
 step(run,live){
  const w=work;if(!live||!w||w.key!==keyOf(run.course,w.who))return
  if(!w.found&&run.course.entry&&run.s[0]%60===0){const found=leading(run.course,w.who);if(found)takes(w,found)}
  grow(w,4)
 }
})
function takes(w:Work,found:Found){
 const r=found.ride;w.found=found;w.run=new Run(coreOf(r.version),r.c,r.horse,r.help,r.fatigue,r.start,r);w.film=new Stock(w.run as never,r.c,true)
}
const over=(w:Work)=>!w.run||w.run.finished||w.run.s[0]>=w.found!.ride.ticks
function grow(w:Work,ticks:number){for(;ticks>0&&!over(w);ticks--){w.run!.step(empty(),e=>w.film!.event(e,w.run as never));w.film!.step(w.run!.s)}}
// The whole of it, for the picture after the finish.
export function rival(c:Course):Rival|undefined{
 const w=work;if(!w||w.key!==keyOf(c,w.who)||!w.found)return
 grow(w,Infinity);return {who:w.who,run:w.run!,film:w.film!,stretch:w.found.stretch}
}
// The stretch that was seen after a round, for the line on the page behind it: the picture and the
// words tell of the same two fences, also where a long gallop cost a little more.
export type Told={to:number,seconds:number}
const told=new WeakMap<object,Told>()
export const tells=(ride:object,q:Told)=>{told.set(ride,q)}
export const toldOf=(ride:object)=>told.get(ride)
// And the seconds at which he was at every fence.
export function posts(c:Course,to:{name:string,time:number}):Post[]|undefined{
 const w=work;return !w?.found||w.who.name!==to.name||w.who.time!==to.time||w.key!==keyOf(c,w.who)?undefined:splitsTo(w.found.ride,w.found.stretch,to.time)
}
