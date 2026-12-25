// What a dressage test was like: the best movement and the one that cost most, what went
// wrong in it and what to do, and the riders of the class. No page here, so a test reads it.
import {pct,type Mark} from '../../content/tests'
import type {Course} from '../../content/courses'
import {say,tr} from '../../content/text'
import {create,rivalResult} from '../competition'
import {hash} from '../sim'
import {ordinal,type Row} from './finish-words'
// The figure without the letters before it: "M to B · Shoulder-in".
export const figureName=(name:string)=>say(name).replace(/^.* · /,'')
// Marks are kept with the words of the judge, content/tests.ts.
const short:Record<string,string>={
 'Straighten the line':tr`Off the line`,'Restore the rhythm':tr`Rhythm lost`,'Prepare the requested aid':tr`Figure not shown`,'Rebalance earlier':tr`On the forehand`,
 'Time the transition':tr`Late change`,'Listen for the phrase':tr`Off the music`,'Omitted':tr`Left out`,'Even and accurate':tr`Even and accurate`}
const advice:Record<string,string>={
 'Straighten the line':tr`Look at the next letter before you turn.`,'Restore the rhythm':tr`One leg aid per stride, on the third beat.`,'Prepare the requested aid':tr`Begin the aids one horse’s length before the letter.`,
 'Rebalance earlier':tr`Half-halt before the letter.`,'Time the transition':tr`Ask for the change two strides before the letter.`,'Listen for the phrase':tr`Wait for the first beat of the phrase.`,'Omitted':tr`Ride it, however small. Left out it counts nothing.`}
export const noteOf=(reason:string)=>short[reason]??say(reason)
// The movement that took most from the result, and what the test comes to with a seven there.
const lost=(m:Mark)=>(10-m.mark)*m.coef
export function dearest(marks:readonly Mark[]){return [...marks].sort((a,b)=>lost(b)-lost(a))[0]}
export function testWords(marks:readonly Mark[],rows:readonly Row[]=[]):string{
 if(!marks.length)return ''
 const worst=dearest(marks),best=[...marks].sort((a,b)=>b.mark-a.mark)[0],me=rows.find(r=>r.you)
 if(worst===best||worst.mark>=7.5)return tr`Best ${figureName(best.name)}, ${best.mark.toFixed(1)}.`
 const better=pct(marks.map(m=>m===worst?{...m,mark:Math.max(7,m.mark)}:m)),place=1+rows.filter(r=>!r.you&&(r.faults??0)>better).length
 return [tr`${figureName(worst.name)}, ${worst.mark.toFixed(1)}.`,`${noteOf(worst.reason)}. ${advice[worst.reason]??''}`.trim(),me?.place&&place<me.place?tr`With a 7 there you are ${ordinal(place)}.`:tr`With a 7 there it is ${better.toFixed(1)}%.`,tr`Best ${figureName(best.name)}, ${best.mark.toFixed(1)}.`].filter(Boolean).join(' ')
}
// Eleven others who rode the same test today, from the weakest to the best of a big class.
const size=11
export function testField(c:Course,horse:number,you:{name:string,team:string,horse:string,score:number}|undefined):Row[]{
 const day=hash(c),s=create('dress',horse,day),all=s.field.filter(q=>!q.player).map(q=>({q,score:rivalResult(q,c,day).score})).sort((a,b)=>b.score-a.score)
 const shown=Array.from({length:size},(_,i)=>all[Math.round(i*(all.length-1)/(size-1))])
 const rows=[...shown.map(({q,score})=>({team:q.team,name:q.name,horse:'',faults:+score.toFixed(2),you:false})),...you?[{team:you.team,name:you.name,horse:you.horse,faults:+you.score.toFixed(2),you:true}]:[]].sort((a,b)=>b.faults-a.faults||Number(b.you)-Number(a.you))
 return rows.map((r):Row=>({...r,place:1+rows.findIndex(q=>q.faults===r.faults)}))
}
