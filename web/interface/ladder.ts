// From the helps to none, one at a time, in the order in which a rider learns them: the
// line, the leg, half of the eye, the hands, the turn, the rest of the eye, the seat, and
// last what is drawn in the ring. Nothing here knows the page.
import type {Aids} from './aids'
export type Step={k:keyof Aids,to:0|1}
export const way:Step[]=[{k:'line',to:0},{k:'takeOff',to:0},{k:'eye',to:1},{k:'balance',to:0},{k:'turn',to:0},{k:'eye',to:0},{k:'seat',to:0},{k:'marks',to:0}]
// Still helped with this one, or with more of it than it leaves.
export const helped=(a:Aids,q:Step)=>Number(a[q.k]??0)>q.to
export const without=(a:Aids,q:Step):Aids=>({...a,[q.k]:q.k==='eye'||q.k==='marks'?q.to:false})
export const nextStep=(a:Aids)=>way.find(q=>helped(a,q))
// Home with one rail at most, and with no more help than this step leaves.
export const passes=(r:{status:number,score:number})=>r.status===1&&r.score<=4
// Whoever has ridden clear twice with the helps he has now may be asked for the next step.
export const settled=(rides:readonly {help:number,result:{status:number,score:number},c:{mode:number}}[],help:number,now=true)=>
 now&&rides.filter(r=>r.c.mode===0&&r.help===help&&r.result.status===1&&!r.result.score).length>=2
// Against the clock the help for the turns takes the rein more firmly the faster the horse goes, also
// when his rider sends him on. It costs somebody practised up to two seconds a round on riding 32,
// half a second to a second on 33, and spares somebody after an hour about as much. So it is up
// for whoever has the turn as his next step, came home with every rail up among the first nine, and
// is no longer getting much quicker.
export const holdsBack=(a:Aids,r:{owed:number,place:number,by?:number})=>
 nextStep(a)?.k==='turn'&&!r.owed&&r.place<=9&&r.by!==undefined&&r.by<.5
