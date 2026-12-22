import {strict as check} from 'node:assert'
import {roster} from '../web/crowd'
import {xc,sector,suggested,terrain} from '../content/courses'
import {audience,fieldAudience,ropeOffset} from '../web/banks'

const people=audience(xc)
check.equal(people.length,464)
check.equal(new Set(people.map(p=>p.kind)).size,8)
let minRope=Infinity,spacing=Infinity
const routes=[xc.route,suggested(xc,true)]
const gaps=[Infinity,Infinity]
for(const g of xc.g.filter(a=>a.k&&!a.alt)){
 const cohort=people.filter(v=>v.gate===g.num)
 check.deepEqual(cohort,audience(sector(g.num,g.num,'Bank test')))
 check.equal(cohort.length,[11,26].includes(g.num)?34:12)
 for(const p of cohort){
  const across=(p.x-g.p[0])*g.d[1]+(p.z+g.p[1])*g.d[0]
  const f=(p.x-g.p[0])*g.d[0]-(p.z+g.p[1])*g.d[1]
  minRope=Math.min(minRope,Math.abs(across)-ropeOffset(xc,g))
  check.ok(f>-19.2&&f<24)
  check.ok(Math.abs(p.y-terrain(p.x,-p.z))<1e-7)
  for(const a of people)if(a!==p)spacing=Math.min(spacing,Math.hypot(a.x-p.x,a.z-p.z))
  for(const [j,path] of routes.entries()){
   for(let k=1;k<path.length;k++){
    const [x,y]=path[k-1],dx=p.x-x,dy=-p.z-y
    if(Math.abs(dx)>20||Math.abs(dy)>20)continue
    const u=path[k][0]-x,v=path[k][1]-y
    const t=Math.max(0,Math.min(1,(dx*u+dy*v)/(u*u+v*v)))
    gaps[j]=Math.min(gaps[j],Math.hypot(dx-t*u,dy-t*v))
   }
  }
 }
}
console.log('Anchors, minimum metres behind rope, between spectators, to direct and wide routes',people.length,minRope,spacing,gaps)
check.ok(minRope>.75&&spacing>.73&&Math.min(...gaps)>6)
// They join the common roster of the venue: on their feet, to scale and
// turned towards the fence.
fieldAudience(people)
check.equal(roster.length,people.length)
for(const [i,p] of people.entries()){
 const q=roster[i]
 check.ok(q.stand&&q.x===p.x&&q.y===p.y&&q.z===p.z&&q.yaw===p.angle)
 check.ok(q.size>.8&&q.size<1.2)
}
