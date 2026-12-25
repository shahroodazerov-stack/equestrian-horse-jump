// What somebody has just learned is ridden at once, where it counts. After the lessons about
// steering, the beat of the leg and the turn round the leg the page leads into the short course of
// Rome: forty seconds, a board of names, and the one from the first evening beside him or his own
// best round. From there the lessons go on. Nothing in here knows a page.
import {stops} from '../../content/circuit'
import {lessons} from '../../content/lessons'
import {tr} from '../../content/text'
import type {Disk} from '../vault'
import {bestOf,clockCourse,places,total} from './clock'
import {clear} from './lesson-book'
import {nextShow,timeThere} from './morning'
type Known=Pick<Disk,'best'|'rides'|'pacers'|'night'|'career'>
const steer=1,beat=2,turn=3
// `n` is the lesson that he has just ridden clear. Once for each: the second time he wants the lesson.
export function useIt(d:Known,n:number,horse:number):{act:string,text:string,said:string}|undefined{
 if(![steer,beat,turn].includes(n)||d.career?.state)return
 if(d.rides.filter(r=>r.c.id===lessons[n].id&&r.result.status===1&&!r.result.score).length>1)return
 const city=stops[nextShow].city,had=bestOf(d,clockCourse(horse,nextShow).id),name=d.night?.rival?.name,time=name?timeThere(name):undefined,mine=had?total(had).toFixed(2):''
 const said=n===steer?name&&time&&!had?tr`${name} is in ${city}. ${time.toFixed(2)} s is the time to beat, and you steer.`:tr`Six fences in ${city}, and you steer.`
  :n===beat?had?tr`Your best in ${city} is ${mine} s. With the leg in the beat he goes quicker.`:tr`Six fences in ${city}, and your leg makes the pace.`
  :had?tr`Your best in ${city} is ${mine} s. A turn round the leg is a shorter one.`:tr`Six fences in ${city}, and two turns that one can ride short.`
 return {act:'morning-show',text:tr`Ride in ${city}`,said}
}
// Between two lessons somebody rides a short course as well, and the next lesson still waits for
// him. Whoever has not ridden one for a while has had enough of them.
export const pausing=(d:Pick<Disk,'rides'|'career'>)=>!d.career?.state&&places.some(p=>clockCourse(0,p.site).id===d.rides[0]?.c.id)&&d.rides.some(r=>lessons.some(c=>c.id===r.c.id))
