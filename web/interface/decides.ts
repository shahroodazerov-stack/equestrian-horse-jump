// Before a round that decides something: the one fact that makes the heart beat,
// large, and one line under it. In a jump-off that is what wins it, in the Grand
// Prix of the week how many are clear. It asks weekend(), which knows only what
// the riders at the gate know. Nothing is said about a round that decides nothing.
import {counted,say,tr} from '../../content/text'
import {watch} from './ahead'
import type {Weekend} from './weekend'
export type Moment={fact:string,also:string}
const numbers=['No one','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve']
const many=(n:number)=>n<numbers.length?say(numbers[n]):String(n)
export function moment(w:Weekend):Moment|undefined{
 const part=w.parts[w.now];if(!part||!w.drawn||w.at<0)return
 const final=part.stage>0&&w.parts[w.now+1]?.at!==part.at,toCome=w.parts[w.now+1]?.at===part.at&&w.parts[w.now+1].round==='Jump-off'
 if(!final&&!part.big)return
 const of=w.order.length,left=of-w.at-1,last=!left&&of>1,waits=new Set(w.order.slice(w.at).map(q=>q.id))
 // Who has ridden this round, and how many of them left everything standing.
 const gone=(w.table?.part===w.now?w.table.rows:[]).filter(q=>!waits.has(q.id)&&q.rounds.length>part.stage),clear=gone.filter(q=>{const r=q.rounds[part.stage];return !r.out&&!r.faults}).length
 const areClear=clear===1?tr`One is clear.`:tr`${many(clear)} are clear.`,first=tr`You go first of ${of}.`,after=left===1?tr`One rider starts after you.`:tr`${many(left)} riders start after you.`
 const need=w.needs.find(n=>n.what==='lead')
 if(need?.what==='lead'){
  const {faults,time,by}=need,t=time===undefined?'':watch(time)
  const fact=last?!faults?t?tr`Clear and under ${t} wins it.`:tr`A clear round wins it.`:t?tr`Clear wins it. With ${counted(faults,'fault')} you have to be under ${t}.`:tr`Even with ${counted(faults,'fault')} you win it.`
   :!faults?t?tr`Clear and under ${t} takes the lead.`:tr`A clear round takes the lead.`:t?tr`Clear takes the lead. With ${counted(faults,'fault')} you have to be under ${t}.`:tr`Even with ${counted(faults,'fault')} you take the lead.`
  const lead=by?tr`${by.name} leads.`:''
  return {fact,also:last?(clear?areClear+' ':lead?lead+' ':'')+tr`You are the last to go.`:[lead,after].filter(Boolean).join(' ')}
 }
 if(final)return w.at||of<2?undefined:{fact:first,also:tr`A clear round makes the others hurry.`}
 if(!toCome)return
 const goal=tr`A clear round goes to the jump-off.`
 if(last)return {fact:clear?areClear+' '+tr`You are the last to go.`:tr`Nobody is clear. You are the last to go.`,also:goal}
 if(!w.at)return {fact:first,also:goal}
 return clear?{fact:clear===1?tr`One is clear so far.`:tr`${many(clear)} are clear so far.`,also:goal}:w.at>3?{fact:tr`Nobody is clear yet.`,also:goal}:undefined
}
