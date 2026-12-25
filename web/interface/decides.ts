// Before a round that decides something: the one fact that makes the heart beat,
// large, and one line under it. In a jump-off that is what wins it, in the Grand
// Prix of the week how many are clear. It asks weekend(), which knows only what
// the riders at the gate know. Nothing is said about a round that decides nothing.
import {counted,say,tr} from '../../content/text'
import {watch} from './ahead'
import type {Weekend} from './weekend'
export type Moment={fact:string,also:string}
export function moment(w:Weekend):Moment|undefined{
 const part=w.parts[w.now];if(!part||!w.drawn||w.at<0)return
 const final=part.stage>0&&w.parts[w.now+1]?.at!==part.at,toCome=w.parts[w.now+1]?.at===part.at&&w.parts[w.now+1].round==='Jump-off'
 if(!final&&!part.big)return
 const of=w.order.length,left=of-w.at-1,last=!left&&of>1,waits=new Set(w.order.slice(w.at).map(q=>q.id))
 // Who has ridden this round, and how many of them left everything standing.
 const gone=(w.table?.part===w.now?w.table.rows:[]).filter(q=>!waits.has(q.id)&&q.rounds.length>part.stage),clear=gone.filter(q=>{const r=q.rounds[part.stage];return !r.out&&!r.faults}).length
 const areClear=tr`${clear} clear.`,first=tr`First of ${of} to go.`,after=tr`${left} still to go.`
 const need=w.needs.find(n=>n.what==='lead')
 if(need?.what==='lead'){
  const {faults,time,by}=need,t=time===undefined?'':watch(time)
  const fact=last?!faults?t?tr`Clear under ${t} wins.`:tr`Clear wins.`:t?tr`Clear wins, or ${counted(faults,'fault')} under ${t}.`:tr`${counted(faults,'fault')} still wins.`
   :!faults?t?tr`Clear under ${t} leads.`:tr`Clear leads.`:t?tr`Clear leads, or ${counted(faults,'fault')} under ${t}.`:tr`${counted(faults,'fault')} still leads.`
  const lead=by?tr`${by.name} leads.`:''
  return {fact,also:last?(clear?areClear+' ':lead?lead+' ':'')+tr`Last to go.`:[lead,after].filter(Boolean).join(' ')}
 }
 if(final)return w.at||of<2?undefined:{fact:first,also:''}
 if(!toCome)return
 const goal=tr`No rail down, and you ride for the win in the jump-off.`
 if(last)return {fact:clear?areClear+' '+tr`Last to go.`:tr`Nobody clear. Last to go.`,also:goal}
 if(!w.at)return {fact:first,also:goal}
 return clear?{fact:tr`${clear} clear so far.`,also:goal}:w.at>3?{fact:tr`Nobody clear yet.`,also:goal}:undefined
}
