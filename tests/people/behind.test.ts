// Does he canter when one looks from behind? Hips that roll and turn with every stride and swap
// sides with the lead, shoulders that answer the other way, a head that stays quiet and
// goes to the next fence before the horse does, and a landing that runs through all of it.
//   npx tsx tests/people/behind.test.ts
import assert from 'node:assert/strict'
import {mare} from '../rig-canvas'
import {behind,poseOf,type Behind} from './behind-kit'
import {ridden} from '../../tools/shoot/scripted'
const {pair}=await import('../../web/pair')
// One ride for good, on the riding it was measured on: what is looked at here is how they sit and not how the horse goes.
const run=ridden({rider:'good',version:32}),model=await mare(true),wrong:string[]=[]
const hold=(what:string,v:number,lo:number,hi:number)=>{if(!(v>=lo&&v<=hi))wrong.push(`${what} is ${v.toFixed(2)}, wanted ${lo} to ${hi}`)}
const span=(v:number[])=>Math.max(...v)-Math.min(...v)
type Row=Behind&{tick:number,phase:number,lead:number,speed:number,turn:number,air:boolean,since:number,look:number,chestAim:number}
const film=(who:number,from:number,to:number)=>{const actor=pair(model,who,0,true,run.course),rows:Row[]=[];for(let t=from;t<=to;t++){const s=poseOf(actor,run,t),l=run.lookAt().rider;rows.push({...behind(actor),tick:t,phase:s[7],lead:s[8],speed:s[4],turn:s[32],air:s[19]>=0,since:run.sinceTouchdown(s),look:l.head,chestAim:l.chest})}return rows}
// Two turns, five fences and both leads lie in the first 4300 ticks.
const ticks=Math.min(4300,run.rec.ticks),all=film(0,0,ticks-1)
// Where nothing went wrong: a spook throws him about for two seconds, and that is another test.
const calm=(tick:number)=>!run.rec.events.some(e=>[21,25,26,29,31].includes(e.type)&&tick>=e.tick&&tick<e.tick+260)
// ---- Every stride of the canter ----------------------------------------------------
// The mean line of the turn is taken out: only what the stride does counts.
const strides:Row[][]=[];let open:Row[]=[]
all.forEach((r,i)=>{const q=all[i-1];if(q&&r.phase<q.phase-.5){if(open.length>30&&open.length<100&&open[0].phase<.1)strides.push(open);open=[]}if(r.air||r.speed<5.6||r.since<1.4||!calm(r.tick)){open=[];return}open.push(r)})
const wave=(l:Row[],k:'hipRoll'|'hipTurn'|'chestRoll'|'chestTurn')=>{const a=l[0][k],b=l[l.length-1][k],n=l.length-1;return l.map((r,i)=>r[k]-a-(b-a)*i/n)}
// The part of a wave that repeats once a stride, with the place where it stands highest.
const first=(v:number[])=>{let c=0,s=0;v.forEach((x,i)=>{const p=2*Math.PI*i/v.length;c+=x*Math.cos(p);s+=x*Math.sin(p)});return {c:2*c/v.length,s:2*s/v.length}}
// Steady is one whose curve is the same all the way through: where he is turned in the middle of a
// stride the horse leans, and that lean is not what the stride does.
const steady=strides.filter(l=>l.every(r=>r.lead===l[0].lead)&&span(l.map(r=>r.turn))<.12&&Math.abs(l[0].turn)<.25)
assert(steady.length>=6,'The ride has only '+steady.length+' steady strides')
for(const l of steady){
 hold('hips roll at '+l[0].tick,span(wave(l,'hipRoll')),4.2,12);hold('hips turn at '+l[0].tick,span(wave(l,'hipTurn')),4.5,14)
 hold('shoulders roll at '+l[0].tick,span(wave(l,'chestRoll')),2,8.5);hold('head rolls at '+l[0].tick,span(l.map(r=>r.headRoll)),0,2.5)
 // Loin: when the hip goes down on one side the shoulders don't go with it.
 const h=wave(l,'hipRoll'),c=wave(l,'chestRoll'),sum=h.reduce((a,x,i)=>a+x*c[i],0)/Math.sqrt(h.reduce((a,x)=>a+x*x,0)*c.reduce((a,x)=>a+x*x,0)||1)
 hold('hips and shoulders together at '+l[0].tick,sum,-1,.35)
}
// The other lead is the mirror, but nobody is the exact mirror of himself.
const byLead=[-1,1].map(k=>steady.filter(l=>l[0].lead===k).map(l=>first(wave(l,'hipRoll'))))
if(byLead.every(l=>l.length)){
 const [a,b]=byLead.map(l=>({c:l.reduce((x,q)=>x+q.c,0)/l.length,s:l.reduce((x,q)=>x+q.s,0)/l.length})),same=(a.c*b.c+a.s*b.s)/Math.hypot(a.c,a.s)/Math.hypot(b.c,b.s)
 hold('one lead against the other',same,-1,-.6);assert(Math.abs(Math.hypot(a.c,a.s)-Math.hypot(b.c,b.s))>.02,'Left and right are exact mirrors')
}
// No two strides are the same.
for(let i=1;i<steady.length;i++)if(steady[i][0].lead===steady[i-1][0].lead)assert(Math.abs(span(wave(steady[i],'hipRoll'))-span(wave(steady[i-1],'hipRoll')))>1e-3,'Two strides are the same')
// ---- Before a turn -------------------------------------------------------------------
// Where the horse has turned in for good, the head was there first and then the shoulders.
let turns=0
for(let i=240;i<all.length-60;i++){
 const r=all[i],side=Math.sign(r.turn);if(Math.abs(r.turn)<.35||Math.abs(all[i-1].turn)>=.35||all.slice(i-240,i).some(q=>Math.abs(q.turn)>=.35))continue
 turns++
 const when=(f:(q:Row)=>boolean)=>{let k=i+90;while(k>i-240&&!f(all[k]))k--;while(k>i-240&&f(all[k]))k--;return (i-k)/120}
 const head=when(q=>side*q.look>.30),chest=when(q=>side*q.chestAim>.085)
 hold(`the head before the turn at ${r.tick}`,head,.25,3);hold(`the shoulders after the head at ${r.tick}`,head-chest,.08,1.6)
}
assert(turns>=2,'The ride has only '+turns+' turns')
hold('the farthest look',Math.max(...all.map(r=>Math.abs(r.headTurn))),30,62);hold('the shoulders into the turn',Math.max(...all.map(r=>Math.abs(r.chestAim)))*57.3,10,19)
// Two strides before a fence he is square.
for(const e of run.rec.events)if(e.type===3&&e.tick<ticks)hold('shoulders at the take-off '+e.tick,Math.abs(all[e.tick-20].chestAim)*57.3,0,3.5)
// ---- Nothing leaps, and a step back shows the same ---------------------------------------
for(const k of ['hipRoll','hipTurn','chestRoll','chestTurn','headRoll','headTurn'] as const)for(let i=1;i<all.length;i++)if(calm(i)&&Math.abs(all[i][k]-all[i-1][k])>1.35)wrong.push(`${k} leaps ${(all[i][k]-all[i-1][k]).toFixed(2)} degrees at ${all[i].tick}`)
const back=pair(model,0,0,true,run.course)
for(let t=ticks-7;t>0;t-=Math.floor(ticks/9)){poseOf(back,run,t);const b=behind(back),a=all[t];for(const k of ['hipRoll','chestTurn','headTurn','elbowL'] as const)assert(Math.abs(b[k]-a[k])<1e-6,`A step back to ${t} shows another ${k}`)}
// The three don't sit alike.
// Over all strides, because a rein in one of them moves the quiet elbow too, and that is an aid.
const middle=(v:number[])=>v.sort((a,b)=>a-b)[v.length>>1]
const elbows=[0,1,2].map(w=>middle(steady.map(some=>{const l=film(w,some[0].tick,some[some.length-1].tick);return span(l.map(r=>r.elbowL))+span(l.map(r=>r.elbowR))})))
assert(elbows[1]>elbows[0]*1.15,'The lively one has quiet elbows: '+elbows.map(e=>e.toFixed(0)))
console.log(`${steady.length} strides: hips roll ${steady.map(l=>span(wave(l,'hipRoll')).toFixed(1)).join(' ')}, turn ${steady.map(l=>span(wave(l,'hipTurn')).toFixed(1)).join(' ')}, shoulders roll ${steady.map(l=>span(wave(l,'chestRoll')).toFixed(1)).join(' ')} degrees. ${turns} turns. Elbows of the three move ${elbows.map(e=>e.toFixed(0)).join(', ')} mm`)
assert(!wrong.length,'\n'+wrong.slice(0,30).join('\n')+(wrong.length>30?`\n... ${wrong.length} in all`:''))
