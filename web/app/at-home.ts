// What the ring at home has to know of the career: the hour and the week of the
// yard, and which horse stands behind which door.
import {yard} from '../home/light'
import {clip} from '../mesh'
import {hourOf,sets} from '../yard/barn/hour'
import {bodyIn,dressed,spent,stalls} from '../yard/pages/stalls'
import {app} from './state'
// Without a career it is an evening in May: the last sun over the ring, the lamps lit and time for a lesson.
const evening=20.3
yard.read=()=>{
 const c=app.disk.career,y=c?.state
 if(!c||!y?.horses.length)return {at:evening,wet:0,week:19,seed:4,horses:[],out:app.horse}
 const all=stalls(c),{at,wet}=hourOf(y.week,spent(all),y.seed),ridden=app.course.entry?.horse
 // Nobody jumps in the dark, however much was done today.
 return {at:clip(at,7.4,sets(((y.week%52)+52)%52)-1),wet,week:y.week,seed:y.seed,
  horses:all.list.map(s=>({look:dressed(s.horse,all.at),body:bodyIn(s,all.saved),name:s.horse.name,away:!!s.away})),out:all.list.findIndex(s=>s.horse.name===ridden)}
}
