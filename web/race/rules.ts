// Two riders at once on two lanes, see content/parallel.ts. It is a race: the signal starts both
// clocks, every rail down and every stop costs seconds, and the smaller number wins. Nothing in
// here knows the page, so a test can ride it.
import {laneOf,places,type Lane} from '../../content/parallel'
import {arc,line,type Course,type P} from '../../content/courses'
import {neutral} from '../../content/horse'
import {packAssists,unpackAssists} from '../../content/ride-events'
import type {Aids} from '../interface/aids'
import {owed} from '../interface/clock'
import {groundOf} from '../ride/ground'
import type {Things} from '../ride/core'
import {newest} from '../riding-core'
import {Run} from '../run'
import {RideOut} from '../show/way-out'
import {empty,type Controls,type RideEvent} from '../sim'
export const version=newest(3)
export const enough=3
// Three counts and off. Once the first is home the other one has so many seconds to come home too.
// Longer than that nobody waits for him.
export const counts=3,behind=8
const second=120
export type Which={site:number,tall:number}
export type Told=(side:Lane,e:RideEvent,run:Run)=>void
export class Racer{
 readonly run:Run
 readonly rec
 out?:RideOut
 // Seconds with everything that he owes, once he is home.
 home?:number
 private readonly help:number
 constructor(core:WebAssembly.Module,readonly side:Lane,horse:number,aids:Aids,course:Course,ground:Parameters<typeof groundOf>[0],things?:Things){
  this.help=packAssists(aids,version)
  // Both horses can do the same, on the same ground. Only the riders decide.
  this.run=new Run(core,course,horse,this.help,0,0,undefined,{version,mount:{...neutral},ground:groundOf(ground,version),things})
  this.rec=this.run.rec;this.run.follow=this.rec.follow=aids.line
  this.run.steadies=!!aids.turn&&!aids.line;this.run.starts=!aids.takeOff;this.run.gives=aids.takeOff
 }
 get helps(){return unpackAssists(this.help)}
 get lost(){return owed(this.rec.events)}
 get over(){return !!this.out||this.run.finished}
 step(c:Controls,told:(e:RideEvent)=>void){
  if(this.out){this.out.tick(told);return}
  if(this.run.finished){
   if(this.run.s[29]===1)this.out=new RideOut(this.run,this.run.course,wayOut(this.side,this.run.s),7)
   return
  }
  c[6]=this.help;while(c.length<10)c.push(0)
  this.run.step(c,told)
 }
}
// Past the flags straight on, and away from the other one round to the rail.
function wayOut(side:Lane,s:Float32Array):P[]{
 const way=side?1:-1,p:P[]=[[s[1],s[2]]],r=8.5,y=s[2]+9
 line(p,[s[1],y]);side?arc(p,s[1]+r,y,r,Math.PI,0):arc(p,s[1]-r,y,r,0,Math.PI)
 return line(p,[s[1]+way*2*r,y-14])
}
const cents=(t:number)=>Math.round(t*100)/100
export class Race{
 readonly riders:readonly [Racer,Racer]
 // Ticks since both stand there, and when they were sent off.
 ticks=0;private from=-1;private end?:number;private first?:number
 constructor(core:WebAssembly.Module,readonly which:Which,horses:readonly [number,number],aids:readonly [Aids,Aids],things?:Things){
  const one=(side:Lane)=>new Racer(core,side,horses[side],aids[side],laneOf(side,which.site,which.tall),laneOf(0,which.site,which.tall),things)
  this.riders=[one(0),one(1)]
 }
 count(){if(this.from<0)this.from=this.ticks+counts*second}
 get counting(){return this.from>=0&&this.ticks<this.from}
 get left(){return this.counting?Math.ceil((this.from-this.ticks)/second):0}
 get going(){return this.from>=0&&this.ticks>=this.from}
 // The clock of the race, for both the same.
 get clock(){return this.going?((this.end??this.ticks)-this.from)/second:0}
 total(side:Lane){const q=this.riders[side];return q.home??cents(this.clock+q.lost)}
 // How much of his way each has behind him, from 0 to 1.
 done(side:Lane){const {run,home}=this.riders[side];return home!==undefined?1:Math.min(.995,Math.max(run.j,0)/Math.max(1,run.path.length-1))}
 // One tick for both, so nobody has ridden longer than the other.
 step(hands:readonly [Controls,Controls],told:Told=()=>{}){
  if(this.over)for(const q of this.riders)q.step(empty(),e=>told(q.side,e,q.run))
  else{
   const sent=this.going
   for(const q of this.riders)q.step(sent?hands[q.side]:empty(),e=>told(q.side,e,q.run))
   this.ticks++
   for(const q of this.riders)if(q.home===undefined&&q.run.s[29]===1&&!q.out)q.home=cents(this.clock+q.lost)
   this.over=this.closed();if(this.over)this.end=this.ticks
   return
  }
  this.ticks++
 }
 over=false
 private closed(){
  if(!this.going)return false
  const [a,b]=this.riders;if(a.over&&b.over)return true
  if(a.home===undefined&&b.home===undefined)return false
  return this.ticks-(this.first??=this.ticks)>behind*second
 }
 // Who has won, -1 for nobody.
 get winner():Lane|-1{
  const [a,b]=this.riders.map(q=>q.home??Infinity);return a===b?-1:a<b?0:1
 }
 // By how many seconds, or nothing where only one is home.
 get by(){const [a,b]=this.riders.map(q=>q.home);return a===undefined||b===undefined?undefined:cents(Math.abs(a-b))}
}
// A match goes to the first with three races.
export const champion=(wins:readonly number[]):Lane|undefined=>wins[0]>=enough?0:wins[1]>=enough?1:undefined
// What the next race starts from: a match that somebody has won is over, and a new one begins where
// that one did, whether they go on, start again out of the pause or take up another controller.
export const opens=(wins:readonly number[],now:Which,first:Which):{wins:[number,number],which:Which,fresh:boolean}=>champion(wins)===undefined?{wins:[wins[0],wins[1]],which:now,fresh:false}:{wins:[0,0],which:first,fresh:true}
export const placeOf=(site:number):number=>(places as readonly number[]).includes(site)?site:places[0]
export const nextPlace=(site:number)=>places[((places as readonly number[]).indexOf(site)+1)%places.length]
