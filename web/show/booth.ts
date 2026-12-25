// The box beside the ring. It follows a ride tick by tick, lets the two voices
// speak and keeps what they said, so that a replay has the same words.
import type {Course} from '../../content/courses'
import type {RideEvent} from '../sim'
import {across} from './from-program'
import {comment,Commentary,fresh,nextClass,type Again,type Memory,type Said,type Tongue} from './commentary'
import {en as english} from './lines/en'
import {Reader,type Moment} from './moments'
import type {Situation} from './situation'

// What was said in the rounds of this evening, by the name of the ride.
const kept=new Map<string,Said[]>(),room=12
// With voices they say what has been recorded, and a sentence is as long as it is.
let tongue:Tongue=english
export const speak=(spoken?:Tongue['spoken'])=>{tongue=spoken?{...english,spoken}:english}
let memory:Memory=fresh(),class_=''
export const seedOf=(id:string)=>[...id].reduce((h,c)=>Math.imul(h^c.charCodeAt(0),16777619),2166136261)>>>0

export class Booth{
 readonly reader:Reader
 private readonly talk:Commentary
 constructor(course:Course,sit:Situation,private readonly id:string,seed=seedOf(id),called=false){
  // The first and the last round of one class share what has been said.
  const now=[sit.show.city,sit.class.name.replace(/jump-?off/i,''),sit.start.of].join('|')
  if(now!==class_){class_=now;memory=nextClass(memory)}
  this.reader=new Reader(course)
  this.talk=new Commentary(tongue,course,sit,seed,memory)
  // Nobody walks in yet, so the introduction runs into the first canter.
  // Across the country it is one sentence, and then the man at the start box counts.
  this.talk.enter(across(course)?4.4:9,0,called)
 }
 get said():readonly Said[]{return this.talk.said}
 event(e:RideEvent,s:Float32Array){this.reader.event(e,s)}
 // `against` is what the display shows at a fence: who it is against, and the gap. Both say the same.
 // `lost`: he is riding beside his line, web/show/beside.ts.
 // `other`: how the second horse in the ring lies at that fence.
 step(s:Float32Array,against?:(gate:number)=>Moment['against'],lost=false,other?:(gate:number)=>Moment['beside']):Moment[]{
  this.reader.step(s)
  const list=this.reader.take();if(against)for(const m of list)if(m.kind==='clear'||m.kind==='land'){const two=other?.(m.gate),to=against(m.gate);if(to)m.against=to;if(two)m.beside=two}
  this.talk.stray(lost,s[0]);this.talk.hear(list,s[0]);return list
 }
 // A pole of the second horse.
 fell(now:number,count:number){this.talk.fell(now,count)}
 // The word about the result, for the seconds after the finish, and the words to the
 // deciding fence when that is shown again.
 end(seconds:number,again?:Again){
  this.talk.after(seconds,again)
  kept.delete(this.id);kept.set(this.id,this.talk.said.slice())
  if(kept.size>room)kept.delete(kept.keys().next().value!)
 }
}
// The words to a stored round. One that was ridden before the game was opened
// gets new ones, always the same for the same round.
export function wordsTo(id:string,course:Course,sit:()=>Situation|undefined,moments:()=>readonly Moment[]):readonly Said[]{
 const was=kept.get(id);if(was)return was
 const s=sit();if(!s)return []
 const said=comment(tongue,course,s,seedOf(id),moments(),fresh(),0,8).said.slice();kept.set(id,said);return said
}
