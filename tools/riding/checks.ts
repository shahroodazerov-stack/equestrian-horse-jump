// Single questions to the simulation. npx tsx tools/riding/checks.ts aid|mistakes|hold|same|walk
import type {Core} from '../../web/ride/core'
import {Happens,St,type Jump} from '../../content/ride-events'
import {empty,followLine,nearest,type Controls} from '../../web/sim'
import {horses} from '../../content/horses'
import {raised} from '../../content/classes'
import {skills} from './players'
import {clear,entitled,round,rounds,topHorse,type Round} from './round'
import {ride,type Job} from './table'
import {walk} from './walk'

const cm=(x:number)=>(x*100).toFixed(0).padStart(4),what=process.argv[2]
// Rides on from here with quiet hands and gives the aid `at` seconds before the hind feet push.
function over(sim:Core,path:[number,number][],j:number,at:number|null,held:Controls){
 const s=sim.state;let jump:Jump|undefined,rail=false,stop=false,asked=false,k=j
 for(let t=0;t<600&&!jump&&!stop&&!s[29];t++){
  const m=[...held] as Controls;m[5]=0;k=nearest(path,s[1],s[2],k)
  m[0]=followLine(s,path,k)
  const left=s[St.Left]/Math.max(1.2,s[10])
  if(at!==null&&!asked&&s[St.Left]>=0&&left<=at){m[5]=8;asked=true}
  sim.step(m,e=>{if(e.type===Happens.Jumped)jump=e.jump;if(e.type===Happens.Rail)rail=true;if(e.type===Happens.Refusal)stop=true})
 }
 return {jump,rail,stop}
}
// At fences all over the course: the same approach, the aid moved by tenths of a second.
if(what==='aid')for(const tall of [110,140,160]){
 const at=[.6,.45,.35,.3,.25,.2,.15,.1,.05,0,null],sum=at.map(()=>({n:0,fore:0,hind:0,up:0,rail:0,stop:0,long:0}))
 for(const e of rounds(tall,12)){
  const w=walk(e.course);let done=-1
  round(e.course,skills.near,{seed:e.seed,traits:entitled(tall),act:(s,m,sim)=>{
   const i=s[24];if(done===i||s[20]!==i||s[St.Left]<.9||s[St.Left]>1.6||s[19]>=0||e.course.g[i].k!==1)return // a stride before the last one
   done=i
   const back=sim.snapshot(),j=nearest(w.path,s[1],s[2],w.stops[i].j,60)
   at.forEach((a,k)=>{const r=over(sim,w.path,j,a,m as Controls),q=sum[k];q.n++;q.rail+=+r.rail;q.stop+=+r.stop;if(r.jump){q.fore+=r.jump.fore;q.hind+=r.jump.hind;q.up+=r.jump.up;q.long+=+(r.jump.call==='long')}sim.restore(back)})
  }})
 }
 console.log('\n'+(tall/100).toFixed(2)+' m   aid s   fore hind  up/s  rails stops long  (per 100, '+sum[0].n+' approaches)')
 at.forEach((a,k)=>{const q=sum[k],n=q.n-q.stop||1;console.log('         '+(a===null?'none':a.toFixed(2)).padEnd(6),cm(q.fore/n),cm(q.hind/n),(q.up/n).toFixed(2).padStart(6),(100*q.rail/q.n).toFixed(0).padStart(5),(100*q.stop/q.n).toFixed(0).padStart(5),(100*q.long/q.n).toFixed(0).padStart(4))})
}
// Three small mistakes in a row, by somebody who rides well otherwise: a third
// of a stride too far, the next one asked for late and without sitting up, the
// third a little too near and not filled. Beside it the same round without them.
if(what==='mistakes')for(const tall of [110,140,160]){
 const small=[{eye:.35},{late:-.18,skip:'sit'},{eye:-.3,skip:'fill'}],line:string[]=[]
 for(const many of [0,1,2,3]){
  const count:Record<string,number>={};let n=0
  for(const e of rounds(tall,66)){
   const from=4+e.seed%3,r=round(e.course,skills.near,{seed:e.seed,traits:entitled(tall),slip:i=>i-from<many?small[i-from]:undefined})
   const hit=r.fences.filter(f=>f.i>=from&&f.i<=from+4),k=r.status!==1?'out':hit.some(f=>f.stop)?'a stop':hit.filter(f=>f.rail||f.wet).length+' down'
   count[k]=(count[k]??0)+1;n++
  }
  line.push(many+' mistakes: '+Object.entries(count).sort().map(([k,v])=>k+' '+(100*v/n).toFixed(0)+' %').join(', '))
 }
 console.log((tall/100).toFixed(2)+' m, five fences from the first one on.  '+line.join('  |  '))
}
// Every way to hold the same leg and hand from start to finish, with all help on.
if(what==='hold'){
 const jobs:Job[]=[],n=Number(process.argv[3]??66)
 for(const tall of [110,140,160])for(const hold of [0,.3,.6,1])for(const pace of [0,.25,.5,.75,1])jobs.push({who:'pace',tall,n,pace,hold})
 const cells=await ride(jobs)
 for(const tall of [110,140,160]){
  console.log('\n'+(tall/100).toFixed(2)+' m, clear rounds in %   leg 0   .25    .5   .75     1')
  for(const hold of [0,.3,.6,1])console.log(('hand '+hold).padStart(27)+jobs.map((j,i)=>j.tall===tall&&j.hold===hold?(100*cells[i].clear/cells[i].n).toFixed(0).padStart(6):'').join(''))
 }
}
// One rider, one day, all horses: what each of them makes of it.
if(what==='same'){
 const n=Number(process.argv[3]??132),tall=Number(process.argv[4]??140),jobs=horses.map((h):Job=>({who:'good',tall,n,horse:h.name})),cells=await ride(jobs)
 console.log('horse       clear  rails stops falls  time  deep right long  (per 100 fences, '+(tall/100).toFixed(2)+' m)')
 horses.forEach((h,i)=>{const c=cells[i],p=(x:number)=>(100*x/Math.max(1,c.fences)).toFixed(1).padStart(6),all=Object.values(c.call).reduce((a,b)=>a+b,0)||1;console.log(h.name.padEnd(11),(100*c.clear/c.n).toFixed(0).padStart(4)+'%',p(c.rails),p(c.stops),p(c.falls),(c.time/Math.max(1,c.n-c.out)).toFixed(2).padStart(6),...['deep','right','long'].map(k=>(100*(c.call[k]??0)/all).toFixed(0).padStart(5)))})
}
