// The first show of a career. Whoever has gone straight into it has not been told yet that one
// steers, and would ride along the rail until the time is up. So on its first day the horse keeps
// to the line as on the first evening in Paris, and the day after hands him the reins, with the
// words of web/interface/steer-cue.ts. The other helps of that evening stay for the whole show,
// so that only one thing changes. Whoever has ridden lesson 2 or chosen his own helps keeps them.
import {classes,visiting,type Career} from '../career'
import type {Disk} from '../vault'
import {aidsOf,presetOf,type Aids} from './aids'
import {nightAids} from './first-class'
import {learned,led} from './lesson-book'
export function firstShow(c?:Career):{day:number}|undefined{
 const y=c?.state,v=y?.visit,s=c&&visiting(c);if(!y||!v||!s||y.log.some(r=>r.s!==v.season||r.w!==s.week))return
 const list=classes(s),today=list[v.next]?.day,had=v.done.flatMap((d,i)=>d?[list[i].day]:[])
 return today===undefined?undefined:{day:new Set([...had,today]).size}
}
export function helpAtFirst(disk:Pick<Disk,'best'|'rides'|'career'>,cfg:Parameters<typeof aidsOf>[0]):Aids|undefined{
 const show=firstShow(disk.career);if(!show||learned(disk.best,1)||presetOf(aidsOf(cfg))!=='club')return
 return {...nightAids,line:show.day===1&&led(disk)}
}
