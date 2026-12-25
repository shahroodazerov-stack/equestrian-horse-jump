// What the scenes ask of a moment before they look at the facts.
import {Ends} from '../ride-events'
import type {Memory,Result,Rider,Round} from '../../web/career/facts'
import type {Moment} from '../../web/career/story'
import {clear,courseFor,done,horse,results,resultOf,rounds,seasonOf,theirs} from '../../web/career/memory'

export const stamp=(season:number,week:number)=>season*52+week
export const here=(o:Moment,who:Rider)=>!!o.here?.includes(who)
export const in_=(o:Moment,h:number)=>o.horses.find(q=>q.h===h)
export const yours=(m:Memory,h:number)=>!m.horses[h]?.owner
export const build=(m:Memory,h?:number)=>(h===undefined?0:horse(m,h)?.look??0)%3
export const ground=(o:Moment)=>o.cls&&o.show?courseFor({at:o.at,place:o.show.place,cls:o.cls.cls,tall:o.cls.tall,stage:o.cls.stage}):undefined
// The round that has just been ridden, and what came of the class.
export const todays=(m:Memory,o:Moment)=>rounds(m,{h:o.h,from:o.at,to:o.at}).filter(r=>o.day===undefined||r.day===undefined||r.day===o.day)
export const today=(m:Memory,o:Moment)=>todays(m,o).at(-1),opener=(m:Memory,o:Moment)=>todays(m,o).filter(r=>!r.stage).at(-1)
// At the show, on the list or only there to look.
export const around=(o:Moment,who:Rider)=>here(o,who)||!!o.free?.includes(who)
export const won=(m:Memory,o:Moment)=>{const r=today(m,o);return r&&resultOf(m,r)}
export const bad=(r:Round)=>!done(r)||r.faults>=12
const step=(n:number)=>n>=1e6?1e5:n>=2e5?1e4:n>=5e4?5e3:n>=1e4?1e3:500
export const good=(n:number)=>Math.round(n/step(n))*step(n)
// Nattergal is seventeen when a career begins. After two or three years he stays at home.
export const going=(m:Memory,o:Moment)=>{const l=theirs(m,'halvard').filter(f=>f.horse==='Nattergal').at(-1);return l?o.at-l.at<26:seasonOf(o.at)<3}
export const other=(m:Memory,o:Moment,h:number)=>o.horses.find(q=>q.h!==h&&m.horses[q.h])?.h
export const first=(m:Memory,o:Moment)=>o.h??o.horses[0]?.h
// George Adeyemi named his horses after the rivers of Suffolk.
export const rivers=['Waveney','Minsmere','Blythburgh']
// --- The big days ------------------------------------------------------------------
// Five stars, a final, a championship, the team, and the place somebody dreams of.
export const bigClass=(m:Memory,q:{cls:string,place?:string,level?:number})=>['final','championship','nations'].includes(q.cls)||q.cls==='grandprix'&&(q.level===5||(m.dream==='aachen'||m.dream==='win')&&q.place==='aachen'&&(q.level??0)>2)
export const big=(m:Memory,o:Moment)=>!!o.cls&&!!o.show&&bigClass(m,{cls:o.cls.cls,place:o.show.place,level:o.show.level})
// One for each show, oldest first. `to` is the last week that counts.
export function bigs(m:Memory,to:number):Result[]{const seen=new Set<number>();return results(m,{to}).filter(r=>bigClass(m,r)&&!seen.has(r.at)&&seen.add(r.at))}
export {clear,Ends}
