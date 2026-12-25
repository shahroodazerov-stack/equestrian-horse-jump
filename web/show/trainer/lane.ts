// Which one thing Hanneke says in the lane before a great class. She looks at the last rounds
// of this horse first, then at the course. Before a jump-off she looks at the board. Whatever
// she says has happened or stands in the ring, and nothing is made up.
import type {Course} from '../../../content/courses'
import type {FenceKind,Result,Round,Spot} from '../../career/facts'
import type {Situation} from '../situation'
import {Ends} from '../../../content/ride-events'
import {biggest} from '../../sound/answers'
import {laneWord,type LaneWord} from './words'
export type Past={
 // Rounds and results of this horse, the oldest first.
 rounds:readonly Round[],results:readonly Result[],
 // The fence of this course that asks what most had down in the first class of the show.
 seen?:number,fresh?:number}
type Word=[LaneWord,number?]
const pattern:Partial<Record<FenceKind,LaneWord>>={combination:'combination',oxer:'oxer',upright:'upright',water:'water'}
export function choose(s:Situation,c:Course,past?:Past):Word{
 if(s.class.stage==='jumpoff'){
  const clear=s.went.some(w=>!w.out&&!w.faults),last=s.start.pos>=s.start.of
  return [last?clear?'final':'only':clear?'chase':s.start.pos===1?'lead':'open']
 }
 const list=past?.rounds??[],was=list.at(-1),has=(k:FenceKind)=>k==='combination'?c.g.some(g=>g.part):k==='water'?c.g.some(g=>g.k===2||g.k===6):true
 if(was){
  if(was.fell)return ['fell']
  if(was.stops?.length)return ['stopped']
  // The same kind of fence in two of the last three rounds, and there is one in this course.
  const near=list.slice(-3),often=(Object.keys(pattern) as FenceKind[]).find(k=>has(k)&&near.filter(r=>r.rails?.some(q=>q.kind===k)).length>1)
  if(often)return [pattern[often]!]
  if(was.rails?.some((q:Spot)=>q.last))return ['last']
  if(was.late&&!was.rails)return ['late']
 }
 if((past?.fresh??100)<45)return ['tired']
 if(past?.seen&&past.seen<=16)return ['seen',past.seen]
 if(was&&was.end===Ends.Complete&&!was.faults)return [past!.results.at(-1)?.pos===1?'won':'clear']
 const part=c.g.find(g=>g.part===1)?.num,big=c.g[biggest(c)]?.num,ask:Word[]=[...(part&&part>1&&part<=16?[['parts',part] as Word]:[]),...(big&&big>1&&big<=16&&big!==part?[['big',big] as Word]:[]),['calm']]
 return ask[turnOf(s,c)%ask.length]
}
// The same class gets the same word, and the next one another.
const turnOf=(s:Situation,c:Course)=>[...s.show.city+c.id].reduce((n,x)=>n*31+x.charCodeAt(0)>>>0,s.start.pos)
export function wordInLane(s:Situation,c:Course,past?:Past):string{const [k,n]=choose(s,c,past);return laneWord(k,turnOf(s,c)>>>3,n)}
