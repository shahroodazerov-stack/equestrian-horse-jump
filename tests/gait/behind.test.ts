// What a rider sees of the pace and of a turn from behind his horse, where the camera of the game is. For a long time the croup, the
// withers and the neck stood at the same height at every speed of a round, and in a turn of eleven metres he leaned by half of what he
// needs: six moments of one round showed six times the same back (web/horse/ring-form.ts). A whole round on Selene.
import assert from 'node:assert/strict'
import {seen,strides,travel,type Line} from '../../tools/gait/body'
import {ridden} from '../../tools/shoot/scripted'
import {Happens} from '../../content/ride-events'

// The moments below were found on riding 34, so it is ridden here. How he is drawn is the same for both.
const mean=(l:readonly number[])=>l.reduce((a,b)=>a+b,0)/l.length,deg=180/Math.PI
// Of seven courses on riding 33 this, as it was before its own was drawn, is one with long and short strides, see `ridden`.
const run=ridden({rider:'good',site:12,seed:3,horse:3,tall:140,before:true,version:34}),at=await seen(run,{style:3}),all:Line[]=[]
for(let t=700;t<run.rec.ticks;t+=3)all.push(at(t))
const flat=strides(all).filter(l=>l[0].gait===3&&l.every(q=>q.air<0&&(q.left<0||q.left>1.2)))
const of=(l:Line[],f:(q:Line)=>number)=>mean(l.map(f)),v=(l:Line[])=>of(l,q=>q.v),turn=(l:Line[])=>of(l,q=>q.turn)
// Long and flat against short and round: the neck goes down at speed, and it stands up on short strides.
const straight=flat.filter(l=>Math.abs(turn(l))<.2),long=straight.filter(l=>v(l)>6.4),short=straight.filter(l=>v(l)<5.2)
assert(long.length>3&&short.length>2,`${long.length} long and ${short.length} short strides are too few`)
const down=mean(short.map(l=>of(l,q=>q.neck)))-mean(long.map(l=>of(l,q=>q.neck)))
assert(down>4,`on a long stride the neck stands only ${down.toFixed(1)}° lower than on a short one`)
// Round a corner everything goes to the inside: the croup most of the way that physics asks for, the head beyond the rider's elbow, the hip.
const said:string[]=[]
for(const [name,way] of [['left',-1],['right',1]] as const){
 const round=flat.filter(l=>way*turn(l)>.5);assert(round.length>1,`too few strides in a turn to the ${name}`)
 const inside=(f:(q:Line)=>number)=>way*mean(round.map(l=>of(l,f))),croup=100*inside(q=>q.points.croup.z),poll=100*inside(q=>q.points.poll.z),hips=inside(q=>q.hips),need=way*mean(round.map(l=>Math.atan(v(l)*turn(l)/9.81)*deg))
 said.push(`${name} ${need.toFixed(0)}° of turn: croup ${croup.toFixed(0)} and poll ${poll.toFixed(0)} cm inside, hips ${hips.toFixed(0)}° over`)
 const lean=Math.asin(croup/155)*deg;assert(lean>.68*need&&lean<1.05*need,`${name}: he leans by ${lean.toFixed(1)}° where the turn asks for ${need.toFixed(1)}`)
 assert(poll>croup+18&&poll<croup+60,`${name}: the head is ${(poll-croup).toFixed(0)} cm farther in than the croup`)
 assert(hips>8,`${name}: the inside hip is only ${hips.toFixed(1)}° lower`)
}
// On the straight his mouth stays within a hand's reach of one place, or the rein is a rubber band: it was 39 cm here. The hand rides on the
// trunk, a hand behind the withers and two over them. Nine moments out of ten, and the wave of the stride is in it.
const rein=straight.flat().map(({points:{withers:w,croup:c,bit}})=>{const l=Math.hypot(w.x-c.x,w.y-c.y),x=(w.x-c.x)/l,y=(w.y-c.y)/l;return 100*Math.hypot(bit.x-w.x+.05*x+.20*y,bit.y-w.y+.05*y-.20*x)}).sort((a,b)=>a-b),way=rein[Math.floor(rein.length*.95)]-rein[Math.floor(rein.length*.05)]
assert(way<32,`the way from the hand to the bit changes by ${way.toFixed(0)} cm between two fences`)
said.push(`the rein ${way.toFixed(0)} cm longer and shorter`)
// A short stride bounces and a long one stays flat. Every one of them had the same 20 cm at the croup, and from behind the croup is the horse.
// The strides of a round are too much alike for that, and the first one behind a fence is lower by itself (web/jump/landing.ts). So these are the
// same strides twice, clear of every fence: once as short as he goes in a ring and once as long.
const fell=run.rec.events.filter(e=>e.type===Happens.Landing).map(e=>e.tick),clear=(l:Line[])=>l.every(q=>q.air<0&&!fell.some(t=>q.tick>=t&&q.tick<t+130)&&(q.left<0||q.left>1.2))
const told=new Float32Array(run.sim.state.length);let pace=5;Object.defineProperty(run,'s',{get(){told.set(run.sim.state);told[4]=pace;return told}})
const slow:Line[]=[],fast:Line[]=[];for(const [v,to] of [[5,slow],[6.9,fast]] as const){pace=v;for(let t=1860;t<2940;t+=3)to.push(at(t))}
const [high,flatly]=[slow,fast].map(l=>{const q=strides(l).filter(q=>q[0].gait===3&&clear(q));assert(q.length>8,`${q.length} strides are too few`);return mean(q.map(q=>travel(q,p=>p.croup)))})
assert(high>flatly+3&&high<27&&flatly>14,`the croup goes up and down by ${high.toFixed(1)} cm on a short stride and by ${flatly.toFixed(1)} on a long one`)
console.log(`From behind: the neck ${down.toFixed(0)}° lower on a long stride than on a short one, the croup ${flatly.toFixed(0)} cm up and down and ${high.toFixed(0)}; ${said.join('; ')}`)
