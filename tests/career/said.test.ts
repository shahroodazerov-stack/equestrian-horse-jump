// What the pages of the career say about days, places and fences has to be so.
import {strict as ok} from 'node:assert'
import {reason} from '../../web/career/level'
import {reason as why,session} from '../../web/career/training'
import {Ends} from '../../content/ride-events'
import {found} from '../../web/career'
import {stamp} from '../../web/rivals'
import {tip} from '../../content/strength'
import type {Memory,Round} from '../../web/career/facts'
import type {Entry} from '../../web/career/home/weeks'
;(globalThis as {document?:unknown}).document??={documentElement:{},getElementById:()=>({addEventListener(){}}),addEventListener(){},querySelector:()=>null}
const {on}=await import('../../web/career/pages/home')

// The day has the date it has in the calendar: week 6 is the show from Friday 6 to Sunday
// 8 February, and the Tuesday after it is the 10th.
const day=(week:number,d:number)=>on({week,day:d} as Entry)
ok.equal(day(7,2),'Tuesday 10 Feb');ok.equal(day(6,5),'Friday 6 Feb');ok.equal(day(11,1),'Monday 9 March');ok.equal(day(5,6),'Saturday 31 Jan')

// Nobody has a best place who did not get home once.
const none=tip(Array(6).fill({n:0,of:16}),50)!,once=tip([...Array(5).fill({n:0,of:16}),{n:12,of:16}],50)!
ok.equal(none.best,0);ok.equal(reason(none,'en'),'You finished none of the last six classes.');ok.equal(reason(none,'de'),'Von den letzten sechs Prüfungen hast du keine beendet.')
ok.equal(once.best,12);ok.equal(reason(once,'en'),'Your best place in the last six classes was 12th.')

// Out for a wrong fence or the time is not out at fence 1, nor at the last rail.
const c=found({name:'Ada',team:'SWE',rider:0,look:0,horse:'Fjord',hard:1,seed:7}),y=c.state!
const after=(more:object)=>session(c,{v:1,facts:[{k:'round',at:stamp(1,y.week)-1,place:'athens',level:0,cls:'speed',tall:110,day:2,stage:0,h:1,fresh:96,faults:4,time:50,limit:60,...more}]} as unknown as Memory,1)?.why
const spot=(n:number)=>[{n,kind:'upright'}]
ok.equal(after({end:3}),'Out in Athens');ok.equal(after({end:3,rails:spot(4)}),'Out in Athens');ok.equal(after({end:4,stops:spot(5)}),'Out in Athens')
ok.equal(after({end:2,stops:spot(5)}),'Out in Athens at fence 5');ok.equal(after({end:8,fell:spot(7)[0]}),'Out in Athens at fence 7')
// Out twice on one weekend: the day at home speaks of the last one with a known fence.
const out=(o:Partial<Round>)=>({k:'round',end:Ends.Refusals,...o}) as Round,named=(...q:Round[])=>why(q,[])?.o.n
ok.equal(named(out({stops:[{n:3} as never]}),out({stops:[{n:8} as never]})),8)
ok.equal(named(out({fell:{n:6} as never}),out({end:Ends.WrongFence})),6)
ok.equal(named(out({end:Ends.WrongFence}),out({stops:[{n:4} as never]})),4)
ok.equal(named(out({end:Ends.WrongFence})),0)
console.log('Days, places and fences are what the calendar and the round say')
