// The last fence of a round does not ride like the first. Every other sign of the ride is the same here, only what is left of his strength
// is not: so what differs between the two is what the round has cost him (wears in web/horse/ring-form.ts). And what he
// breathes when it is over is in all of him, for the player sees him from behind and his flanks not at all.
import assert from 'node:assert/strict'
import {seen,strides,travel,type Line} from '../../tools/gait/body'
import {ridden} from '../../tools/shoot/scripted'
import {St,stateSize} from '../../content/ride-events'
import {ridden as lives} from '../../web/horse/life'
import {blank,type Mood} from '../../web/horse/reactions'

const mean=(l:readonly number[])=>l.reduce((a,b)=>a+b,0)/l.length,run=ridden({rider:'good',site:5,seed:21,horse:1,tall:160})
run.seek(run.rec.ticks-1);const end=run.s[St.Tank];assert(end<.75,`a Grand Prix leaves him ${end.toFixed(2)} of his strength`)
// The horse that is drawn has as much left as the test says. The ride itself knows nothing of it.
let tank=1;const told=new Float32Array(run.sim.state.length);Object.defineProperty(run,'s',{get(){told.set(run.sim.state);told[St.Tank]=tank;return told}})
const at=await seen(run,{style:1}),fresh:Line[]=[],tired:Line[]=[]
for(let t=1500;t<3600;t+=3){tank=1;fresh.push(at(t));tank=.62;tired.push(at(t))}
const ground=(l:Line[])=>strides(l).filter(q=>q[0].gait===3&&q.every(p=>p.air<0&&(p.left<0||p.left>1.0))),a=ground(fresh),b=ground(tired);assert(a.length>8&&a.length===b.length,`${a.length} strides`)
const of=(l:Line[][],f:(q:Line)=>number)=>mean(l.map(q=>mean(q.map(f))))
const neck=of(a,q=>q.neck)-of(b,q=>q.neck),poll=100*(of(a,q=>q.points.poll.y)-of(b,q=>q.points.poll.y)),bounce=[a,b].map(l=>mean(l.map(q=>travel(q,p=>p.croup))))
console.log(`Worn: ${end.toFixed(2)} left at the end. Neck ${neck.toFixed(1)}° and poll ${poll.toFixed(0)} cm lower at the last fence than at the first, croup up and down by ${bounce.map(q=>q.toFixed(0)).join(' and ')} cm`)
assert(neck>3&&neck<9,`the neck of a tired horse is ${neck.toFixed(1)}° lower`);assert(poll>5&&poll<16,`his poll is ${poll.toFixed(0)} cm lower`);assert(bounce[1]>15)
// At the walk behind the finish, three seconds of it: the croup rocks and the dock lifts with his breath, 75 times a minute, and in a fresh horse they don't.
const breathes=(spent:number)=>{const s=new Float32Array(stateSize),l:Mood[]=[];s[4]=1.5;s[12]=spent;for(let t=100;t<103;t+=1/120){const m=blank();lives(m,t,1,s,1,{look:0,jig:0},{c:run.course,stood:0,rung:1e3});l.push(m)}
 return {rocks:Math.max(...l.map(m=>m.tuck))-Math.min(...l.map(m=>m.tuck)),breaths:l.filter((m,i)=>i&&m.tuck<=0!==l[i-1].tuck<=0).length/2,leap:Math.max(...l.map((m,i)=>i?Math.abs(m.tuck-l[i-1].tuck):0))}}
const blown=breathes(.38),calm=breathes(.02);console.log('Behind the finish',blown,calm)
assert(blown.rocks>.07&&calm.rocks<.02,'one does not see from behind that he is out of breath');assert(blown.breaths>=3&&blown.breaths<=4.5,`${blown.breaths} breaths in three seconds`);assert(blown.leap<.005)
