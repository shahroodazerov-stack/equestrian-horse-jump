// The championships of the main menu and the single rounds beside them, as the two at the
// microphone know them. They are ridden in Athens: in the big ring, and across the country
// behind it. Those who start before you have gone, and the rest still wait.
import {mounts} from '../../content/circuit'
import {nations} from '../../content/people'
import {ring,xc,type Course} from '../../content/courses'
import {order,programs,ridingOf,rivalResult,type Session} from '../competition'
import type {Line} from '../show'
import {boardOf,mares,type You} from './from-single'
import {outThere} from './from-trail'
import type {Situation,Went} from './situation'

const rounds=new Set([...ring,xc,...programs.flatMap(p=>p.stages)].filter(c=>c.mode!==1).map(c=>c.id))
// Whether this is such a round. A school at home and a single exercise have no audience.
export const inAthens=(c:Course)=>!c.entry&&!c.circuit&&!c.land&&rounds.has(c.id)
// Across the country, in one of the lands or in Attica: a start box, and no ring to be called into.
export const across=(c:Course)=>!!c.land||c.mode===2&&inAthens(c)
// What the lines about such a round go by, see lines/en/rounds.ts and lines/en/program.ts.
const kinds:Record<string,string>={jump:'title',short:'title',team:'nations',event:'threeday'}
// Where he stands before this round. A final begins from nothing.
function sums(s:Session):Situation['sum']{
 const rows=order(s).filter(q=>!q.out),me=rows.find(q=>q.player);if(!me)return
 const other=rows.filter(q=>q!==me),best=other[0]?.total??0,mine=Math.round(me.total*100)/100,gap=Math.round((best-me.total)*100)/100
 return {carry:mine,lie:1+other.filter(q=>q.total<me.total-.001).length,...(gap>=0?{cushion:gap}:{chase:-gap})}
}
export function fromProgram(c:Course,build:number,you:You,rows:readonly Line[],s?:Session):Situation|undefined{
 // The day across the country of a three-day event is ridden in one of the lands.
 if(!inAthens(c)&&!(s&&c.land))return
 const wild=c.mode===2,k=mounts.findIndex(m=>m[0]===you.horse),mount=k<0?build:k
 const riders=s?.field.filter(q=>!q.out)??[],pos=riders.findIndex(q=>q.player)
 // The very results that the page will show behind the round.
 const went=s?riders.slice(0,Math.max(0,pos)).map((q):Went=>{const r=rivalResult(q,c,s.seed+s.stage*17,ridingOf(s,c));return {name:q.name,horse:'',nation:q.team,faults:r.score,time:r.time,...(r.status!==1?{out:true}:{})}}):boardOf(c,rows)
 // In a championship the faults of all its rounds count together, so no single round is won.
 // A final begins again from nothing, and is counted from one.
 const part=!s?undefined:s.id==='jump'&&s.stage>2?s.stage-2:s.id==='event'?s.stage-1:s.stage+1
 const kind=!s?wild?'country':'clock':wild?'country':s.id==='jump'&&s.stage<3?'qualifier':kinds[s.id]??'title'
 return {
  show:outThere(c)??{venue:'Athens',city:'Athens',country:nations.GRE?.country,nation:'GRE',indoor:false,sand:false,light:c.night?'night':'day'},
  class:{name:c.name,kind,tall:Math.round(Math.max(...c.g.map(g=>g.k===1||wild&&g.k?g.h:0))*100),...(s&&!wild?{stage:'second' as const,placed:false as const,part}:{stage:'only' as const})},
  start:{pos:went.length+1,of:s?riders.length:went.length+1},went,
  ...(s&&!wild&&part!>1||s?.id==='event'&&!wild?{sum:sums(s!)}:{}),
  rider:{name:you.name,nation:you.team,country:nations[you.team]?.country,you:true,pronoun:'they'},
  horse:{name:you.horse,...(k>=0?{sex:mares.includes(mount)?'mare' as const:'gelding' as const,colour:mounts[mount][1]}:{})}
 }
}
