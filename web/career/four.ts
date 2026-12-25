// The four Grands Prix that count together: Paris, Aachen, Calgary and Geneva, in the order
// of the year. Whoever has won the last of them is the one everybody looks at in the next,
// has a place in it whatever the ranking says, and is paid for two, three and four in a row.
// It goes on over the winter, and on any horse. Nothing is stored: the boards know it.
import {calendar,showOf} from '../../content/season-plan'
import {four,inRow} from '../../content/season-walls'
import type {Career} from '../career'
import {winners,type Won} from './walls'
export type Great={id:string,s:number,week:number,won?:Won}
export const isFour=(id:string)=>(four as readonly string[]).includes(id)
const weeks=()=>four.map(id=>({id,week:calendar(1).find(q=>q.id===id)!.week}))
// The last ones that have been ridden, the newest first.
export function lately(c:Career,n=4):Great[]{
 const y=c.state!,out:Great[]=[]
 for(let s=c.season;out.length<n&&s>c.season-3;s--)for(const {id,week} of weeks().reverse()){
  if(out.length>=n)break
  const show=showOf(s,id);if(!show||s===c.season&&week>y.week)continue
  // In its own week it counts from the moment in which you have won it.
  const won=winners(c,showOf(c.season,id)??show,6).find(w=>w.s===s&&!w.small);if(won)out.push({id,s,week,won})
 }
 return out
}
// How many of them you have won in a row up to today. After the fourth it begins again.
export function run(c:Career):number{let n=0;const wins=c.state!.log.filter(q=>q.n===1&&q.k==='grandprix'&&isFour(q.w+q.p)).length;if(!wins)return 0;for(const q of lately(c,Math.min(12,wins+1))){if(!q.won?.you)break;n++}return n?(n-1)%4+1:0}
export const bonus=(n:number)=>inRow[Math.min(n,4)]??0
// The next one from this week on, and in how many weeks. Over the winter it is Paris.
export function next(c:Career):Great&{away:number}{
 const y=c.state!,list=weeks(),here=y.log.some(q=>q.s===c.season&&q.w===y.week&&q.n===1&&q.k==='grandprix'&&isFour(q.w+q.p)),q=list.find(q=>here?q.week>y.week:q.week>=y.week)
 return q?{...q,s:c.season,away:q.week-y.week}:{...list[0],s:c.season+1,away:list[0].week+52-y.week}
}
// A place in the next one for whoever has won the last.
export const asHolder=(c:Career,id:string)=>isFour(id)&&next(c).id===id&&run(c)>0
