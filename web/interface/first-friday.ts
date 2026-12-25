// The first show of a career. Whoever has gone straight into it has not been told yet that one
// steers, and would ride along the rail until the time is up. So on its first day the horse keeps
// to the line as on the first evening in Paris, and the day after hands him the reins, with the
// words of web/interface/steer-cue.ts. And whoever has never been at the page of the assists
// begins his career as a Novice, until lesson 4 has shown him what the balance is. Of the test
// beginners who steer for the first time five in ten get home with that, and three with Club.
import {classes,visiting,type Career} from '../career'
import type {Settings} from '../controls'
import type {Disk} from '../vault'
import {aidsOf,presetAids,presetOf,setAids,type Aids} from './aids'
import {nightAids} from './first-class'
import {learned,led} from './lesson-book'
export function firstShow(c?:Career):{day:number}|undefined{
 const y=c?.state,v=y?.visit,s=c&&visiting(c);if(!y||!v||!s||y.log.some(r=>r.s!==v.season||r.w!==s.week))return
 const list=classes(s),today=list[v.next]?.day,had=v.done.flatMap((d,i)=>d?[list[i].day]:[])
 return today===undefined?undefined:{day:new Set([...had,today]).size}
}
type Known=Pick<Disk,'best'|'rides'|'career'|'reins'>
type Held=Pick<Settings,'help'|'cues'|'aids'>
// Before the first ride of a career, and before the first one on his own reins against the clock.
// True where the assists are other ones now.
export function asNovice(disk:Known,cfg:Held,here=firstShow(disk.career)?.day===1):boolean{
 if(!here||cfg.aids||cfg.help!==1||learned(disk.best,3))return false
 setAids(cfg,{...presetAids.novice,marks:cfg.cues?presetAids.novice.marks:0});return true
}
// What is lent to him for this one ride. Whoever has set something else himself keeps it.
export const lentAtFirst=(disk:Known,cfg:Held):Aids|undefined=>firstShow(disk.career)?.day===1&&led(disk)&&presetOf(aidsOf(cfg))==='novice'?nightAids:undefined
// Whether the next ride will be led, for the page before it. That page comes before the assists
// of a beginner are set.
export function leads(disk:Known,cfg:Held){const his={...cfg};asNovice(disk,his);return !!lentAtFirst(disk,his)}
// And whether he still has to be told that the reins are his.
export const mustBeTold=(disk:Known,cfg:Held)=>led(disk)&&!aidsOf(cfg).line
