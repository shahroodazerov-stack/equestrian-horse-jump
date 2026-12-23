// What a horse feels, as far as it shows. The riding core sends the events and moves
// the body and the four hooves; everything between is made here.
import {formAt,good,type Form} from './jump-form'
import type {Style} from './style-table'
import {St,type Detail} from '../../content/ride-events'
import type {Course} from '../../content/courses'

export type Mood={feels:string}
export const calm:Readonly<Mood>=Object.freeze({feels:''})

// ---- Who fills it in -------------------------------------------------------------
// Every horse that is made carries one of these in userData.way of its root. follow is
// asked before every pose, so that the first picture after a seek is right as well.
export type Way={form:Readonly<Form>,manner:Readonly<Style>,mood:Readonly<Mood>,follow?:(s:Float32Array,revision:number,clock:number)=>void}
const waiting:((way:Way,course?:Course)=>void)[]=[]
export const onHorse=(f:(way:Way,course?:Course)=>void)=>{waiting.push(f)}
export const meet=(way:Way,course?:Course)=>{for(const f of waiting)f(way,course)}

export type Told=Detail&{type:number,tick:number,index?:number,value?:number,limb?:number}
export type Told22={events:readonly Told[],c:Course,version:number}
// All of it for one moment of a ride, from its events alone. Nothing is remembered
// between two pictures, so forwards, backwards and slowly give the same horse.
export function follow(way:Way,ride:Told22,s:Float32Array){
 const {events,c,version}=ride,tank=version>=22?s[St.Tank]:1
 way.form=version<22?good:formAt(events,s[0],i=>c.g[i]?.h??1,tank)
}
