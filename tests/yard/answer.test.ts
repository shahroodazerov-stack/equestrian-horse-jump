// What a horse answers to a hand, without a screen: it is seen at once, nothing jumps, and it
// is the same at any frame rate.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {answer,type Felt} from '../../web/yard/barn/answer'
import type {Manner} from '../../web/yard/hands'
const m:Manner={itch:'withers',tickle:'belly',door:'comes',lively:.5,greed:.5,pull:.5,ease:.5,startles:[]}
type Plan=(t:number,a:ReturnType<typeof answer>)=>Felt
const none:Felt={on:false,down:false,x:9,y:9,speed:0,lay:0}
function run(plan:Plan,seconds:number,rate=60,see?:(t:number,a:ReturnType<typeof answer>)=>void){const a=answer(m,3);for(let i=0;i<seconds*rate;i++){a.step(1/rate,plan(i/rate,a));see?.(i/rate,a)}return a}
const rub=(a:ReturnType<typeof answer>,p:readonly [number,number],region:Felt['region'],speed=.5):Felt=>({on:true,down:true,x:p[0],y:p[1],region,speed,lay:1})
const quiet=(t:number):Felt=>{const u=(t/1.75)%1,on=u<.72;return on?{on:true,down:true,x:.98-.56*u/.72,y:1.82-.44*u/.72,region:'neck',speed:.56,lay:.9}:{...none,on:true}}
test('the ear is with the hand in a quarter of a second, and the skin shivers once',()=>{
 let shivers=0;const a=run((_,a)=>rub(a,[.7,1.3],'shoulder',0),.35,60,(_,a)=>{if(a.state.shiver)shivers++});assert.ok(a.state.ear>.8,String(a.state.ear));assert.equal(shivers,1)
})
test('where it itches the lip is long within half a second, and whoever stops is looked at and pushed',()=>{
 let at=9,come=9,pushed=0;run((t,a)=>t<3?rub(a,a.itch,'withers'):{...rub(a,a.itch,'withers'),speed:0},8,60,(t,a)=>{if(a.state.bliss>.5)at=Math.min(at,t);if(a.state.come>.5&&t>3)come=Math.min(come,t);pushed=Math.max(pushed,a.state.nudge)})
 assert.ok(at<.5,'bliss '+at);assert.ok(come<4.4,'come '+come);assert.ok(pushed>.9)
})
test('the nearer to the place, the longer the lip',()=>{
 const far=run((_,a)=>rub(a,[a.itch[0]-.30,a.itch[1]],'withers'),3).state.bliss,near=run((_,a)=>rub(a,a.itch,'withers'),3).state.bliss;assert.ok(near>.95&&far>.15&&far<.5,far+' '+near)
})
test('rubbed hard where it tickles he steps out of the hand, and comes back when it waits',()=>{
 let out=9,foot=9,home=0;run((t,a)=>t<2?a.state.gone>.1?none:rub(a,a.tickle,'belly',.9):none,8,60,(t,a)=>{if(a.state.foot>0)foot=Math.min(foot,t);if(a.aside>.98)out=Math.min(out,t);if(out<9&&!home&&a.state.gone===0)home=t})
 assert.ok(foot<.5,'foot '+foot);assert.ok(out<2.6,'out '+out);assert.ok(home>out+1.5&&home<7,'home '+home)
})
test('soft hands may go over it',()=>assert.equal(run((_,a)=>rub(a,a.tickle,'belly',.25),4).state.sore,0))
test('quiet strokes bring his head down step by step, and he blows out once',()=>{
 const low:number[]=[];const a=run(quiet,12,60,(t,a)=>{if(Math.abs(t%1.75)<.009)low.push(a.state.low)});for(let k=1;k<6;k++)assert.ok(low[k]>low[k-1]+.03||low[k]>.85,low.map(v=>v.toFixed(2)).join(' '));assert.ok(a.state.low>.85,String(a.state.low));assert.ok(a.state.blows>=1)
})
test('nothing jumps, and thirty pictures a second give the same horse as a hundred and twenty',()=>{
 const plan:Plan=(t,a)=>t<3?rub(a,a.itch,'withers'):t<6?{...rub(a,a.itch,'withers'),speed:0}:t<8?a.state.gone>.1?none:rub(a,a.tickle,'belly',.9):none
 let was:number[]|undefined;const keys=['ear','eye','bliss','come','nudge','gone','low','melt'] as const,see=(_:number,a:ReturnType<typeof answer>)=>{const now=[...keys.map(k=>a.state[k]),...a.lip(),...[0,1,2,3].flatMap(k=>{const f=a.foot(k,-1);return [f.at,f.up]})];if(was)now.forEach((v,i)=>assert.ok(Math.abs(v-was![i])<.28,i+' '+v+' '+was![i]));was=now}
 run(plan,12,60,see);const a=run(plan,5,30).state,b=run(plan,5,120).state;for(const k of keys)assert.ok(Math.abs(a[k]-b[k])<.12,k+' '+a[k]+' '+b[k])
})
test('one melts where it is good and another goes to work with you, and one sees which it is',()=>{
 const lips=(ease:number,lively:number)=>{const a=answer({...m,ease,lively},3);let up=0,low=0,n=0;for(let i=0;i<360;i++){a.step(1/60,rub(a,a.itch,'withers'));if(i>120){const q=a.lip();up+=q[1];low+=q[3];n++}}return {heavy:a.heavy,up:up/n,low:low/n}}
 const melts=lips(.95,.1),works=lips(.1,.9);assert.ok(melts.heavy>.75&&works.heavy<.25,melts.heavy+' '+works.heavy);assert.ok(melts.low>.3&&works.low<-.2,melts.low+' '+works.low);assert.ok(works.up>1.6*melts.up,works.up+' '+melts.up)
})
