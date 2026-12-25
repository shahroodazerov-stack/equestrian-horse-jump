// How a course begins. A builder lets a pair get going: one low fence first, two more
// by themselves, and a double or a treble from the fourth on at the earliest. The
// courses of the early venues did not keep to that, New York's Grand Prix began with
// a treble. The ground plan stays, only the parts that come too early are carried out.
//
// The number in the ids is 200 more than that of the venue, so that the courses with
// all their fences keep their own, and with it every ride on them. What was worked out
// for those, which fences stay for a jump-off or on Sunday, holds for these as well.
import type {Course,Gate} from './courses'
import {off} from './distances'

export const alone=3
// The first fence is not as high as the others.
const lower=.12
export const plainId=(id:string)=>id.replace(/^([a-z]+)2(\d\d)(?!\d)/,(_,kind:string,site:string)=>kind+Number(site))
const newId=(id:string)=>id.replace(/^([a-z]+)(\d\d?)(?!\d)/,(_,kind:string,site:string)=>kind+(200+Number(site)))
// How badly the way from one fence to the next rides: not in whole strides, or so
// short that the two would be a double after all.
function gap(a:Gate,b:Gate){
 const x=b.p[0]-a.p[0],y=b.p[1]-a.p[1],d=Math.hypot(x,y)-a.l
 if(d>29.6||(x*a.d[0]+y*a.d[1])/Math.hypot(x,y)<.97||a.d[0]*b.d[0]+a.d[1]*b.d[1]<.97)return 0
 return off(d)+(d<14?1:0)
}
export function eased(g:readonly Gate[]):Gate[]{
 const first=[1,2,3].map(n=>g.filter(q=>q.num===n&&q.k)),next=g.find(q=>q.num===alone+1)
 let best:Gate[]=[],cost=Infinity
 for(const a of first[0]??[])for(const b of first[1]??[])for(const c of first[2]??[]){
  const v=gap(a,b)+gap(b,c)+(next?gap(c,next):0);if(v<cost-1e-6){cost=v;best=[a,b,c]}
 }
 if(!best.length)return [...g]
 const top=Math.max(...g.map(q=>q.h))
 return g.flatMap((q):Gate[]=>q.num<1||q.num>alone||!q.k?[q]:!best.includes(q)?[]:[{...q,part:0,h:q.num===1&&q.k===1?Math.min(q.h,Math.round((top-lower)*100)/100):q.h}])
}
// A course that begins well already stays as it is, with its name.
export const early=(g:readonly Gate[])=>g.some(q=>q.num>0&&q.num<=alone&&q.part>1)
export const opened=(c:Course):Course=>early(c.g)?{...c,id:newId(c.id),g:eased(c.g)}:c
