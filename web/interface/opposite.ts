// Who stands opposite on the page before a ride: whoever has to be beaten, and as long as nobody
// has a time that counts, the best of those who are clear or of those who start here. With what is
// known about them, how many have ridden, and the figure one rides against.
import {tr} from '../../content/text'
import type {Course} from '../../content/courses'
import {theirs} from '../career/start'
import * as K from '../career'
import {mountOf,clocked,dueling} from '../app/format'
import {rivals} from '../app/pages/results'
import {app} from '../app/state'
import {ranked,toBeat,twoRounds} from '../show'
import type {Placed} from '../show/honour/when'
import {lookOf} from '../wardrobe'
import {bestOf,board,nextTo,total} from './clock'
import {saddle} from './duel'
export type Opposite={who:Placed,tag:string,world?:number,best?:{faults:number,time:number}}
export type Field={him?:Opposite,ridden?:[number,number],clear?:number}
// What the two may not both wear: coat, jacket and saddle cloth.
export const worn=(mount=mountOf(app.course,app.horse))=>{const l=lookOf(mount);return [l.horse.coat,l.rider.jacket,l.horse.pad]}
function inCareer():Field{
 const life=app.disk.career,y=life?.state,t=life&&K.ticket(life),l=y?.visit?.live;if(!y||!t||!l)return {}
 const all=K.order(y,t.cls,l,t.stage),at=all.findIndex(q=>!q.id),ran=all.slice(0,Math.max(0,at)),world=new Map(K.official(life).map(q=>[q.id,q.place]))
 const as=(id:number,tag:string,best?:Opposite['best']):Opposite=>({who:{place:1,name:K.nameOf(y,id),team:K.teamOf(y,id),horse:all.find(q=>q.id===id)?.h??''},tag,...(world.has(id)?{world:world.get(id)}:{}),...(best?{best}:{})})
 const out:Field={ridden:[ran.length,all.length]},q=K.chase(y,t.cls,l,t.stage);if(q)return {...out,him:as(q.id,tr`Leads`,{faults:0,time:q.time})}
 const strongest=(ids:number[])=>[...ids].sort((a,b)=>(world.get(a)??9999)-(world.get(b)??9999))[0]
 // Before the first round of a career it is the one who was next to you in Paris.
 const known=theirs(life),old=known&&ran.find(r=>K.nameOf(y,r.id)===known.name);if(known&&old)return {...out,him:as(old.id,tr`From Paris`,known)}
 const clear=ran.filter(r=>r.r[t.stage]&&!r.r[t.stage]![2]&&!r.r[t.stage]![0]).map(r=>r.id);if(clear.length)return {...out,clear:clear.length,him:as(strongest(clear),tr`Clear`)}
 const first=strongest(all.filter(r=>r.id).map(r=>r.id));return first===undefined?out:{...out,him:as(first,tr`Favourite`)}
}
export function fieldOf(c:Course):Field{
 if(c.home||app.lessonAt>=0)return {}
 if(c.entry)return inCareer()
 if(clocked()){const b=bestOf(app.disk,c.id),q=nextTo(board(c),b&&total(b));return q?{him:{who:{place:1,name:q.name,team:q.team,horse:q.horse},tag:tr`Next on the board`,best:{faults:0,time:q.time}}}:{}}
 if(dueling()){
  // Two on one computer: the other one is there from the start, with a time as soon as he has one.
  const d=app.duel!,q=d.setup.sides[saddle(d)?0:1],look=lookOf(q.horse),line=rivals()[0]
  return {him:{who:{place:1,name:q.name,team:look.rider.team,horse:look.horse.name,...(q.horse===app.horse?{}:{pair:q.horse})},tag:line?tr`Leads`:tr`Rides against you`,...(line&&!line.out?{best:line}:{})}}
 }
 if(!c.circuit||app.rehearsal)return {}
 const rows=rivals(),all=ranked(rows);if(!all.length)return {}
 const who=({name,team,horse}:typeof all[number]):Placed=>({place:1,name,team,horse}),ridden:[number,number]=[rows.length,rows.length+1]
 if(twoRounds(c)&&!app.grandPrix){const clear=rows.filter(q=>q.off).length;return {ridden,...(clear?{clear}:{}),him:{who:who(all[0]),tag:clear?tr`Clear`:tr`Favourite`}}}
 const best=toBeat(rows);return best?{ridden,him:{who:who(all.find(q=>!q.you)??all[0]),tag:tr`Leads`,best}}:{ridden}
}
