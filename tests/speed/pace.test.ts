// A fast display does not make the card work for more pictures than anybody sees, and they come evenly.
import {strict as assert} from 'node:assert'
import {atBeat,between,calm,forget,gaps,tick} from '../../web/app/pace'
// Beats of a display with a little unrest, and which of them the loop draws.
function run(rate:number,busy=0){
 forget();let at=100,prev=-1e9,seed=7;const drawn:number[]=[]
 for(let i=0;i<4000;i++){
  at+=1000/rate;seed=seed*16807%2147483647;const now=at+(seed/2147483647-.5)*.6
  // Now and then a picture takes longer than a beat, and the next beat is lost.
  if(busy&&i%busy===0)at+=1000/rate
  tick(now);if(now-prev>=gaps[0]-1.5){prev=now;if(i>2000)drawn.push(now)}
 }
 const d=drawn.slice(1).map((t,i)=>t-drawn[i]).sort((a,b)=>a-b);return {rate:1000/d[d.length>>1],even:d[Math.floor(d.length*.95)]-d[Math.floor(d.length*.05)]}
}
for(const [display,wanted] of [[50,50],[60,60],[75,75],[90,90],[100,100],[120,60],[144,72],[165,55],[180,60],[240,60],[360,60]]){
 const q=run(display);assert.ok(Math.abs(q.rate-wanted)<1.5,`${display}: ${q.rate.toFixed(1)}`);assert.ok(q.even<1.3,`${display} is uneven by ${q.even.toFixed(1)} ms`)
}
// Beats that get lost do not fool it.
for(const display of [60,144])assert.ok(Math.abs(run(display,9).rate-(display===60?60:72))<2)
// A machine that never keeps up with a display of 60 is not held back.
forget();for(let t=100;t<9000;t+=33.3)tick(t);assert.equal(gaps[0],0)
// The display changes, from the fast one of a laptop to one of 60 on the desk.
forget();let t=0;for(let i=0;i<500;i++)tick(t+=1000/144);for(let i=0;i<500;i++)tick(t+=1000/60);assert.equal(gaps[0],0)
assert.equal(calm(0),1000/30);assert.equal(gaps[4],0)
// The ride moves evenly from picture to picture, however late the page gets round to each, with the clock of the ride going on in between.
for(const display of [60,75,144]){
 forget();const beat=1000/display;let clock=0,seed=11,ahead=0;const shown:number[]=[],before:number[]=[],go=(t:number)=>{clock=Math.max(clock,t)},chance=()=>(seed=seed*16807%2147483647)/2147483647
 for(let i=1;i<900;i++){
  // Now and then a picture takes two beats and a half: then two are left out.
  if(i%97===0)i+=2
  const at=i*beat,heard=at+.4+chance()*Math.min(6,beat*.6);tick(at);go(atBeat(at));if(i>100){shown.push(clock);before.push(heard);ahead=Math.max(ahead,clock-heard)}
  for(let t=heard+1000/120*chance();t<at+beat+.4;t+=1000/120)go(between(t))
 }
 const worst=(l:number[])=>Math.max(...l.slice(1).map((t,i)=>{const d=t-l[i];return Math.abs(d-Math.round(d/beat)*beat)}))
 assert.ok(worst(shown)<.05,`${display}: ${worst(shown).toFixed(2)} ms`);assert.ok(worst(before)>2);assert.ok(ahead<=2)
}
// When no picture comes for long, the ride goes on all the same.
forget();for(let i=0;i<100;i++)tick(i*16.7);assert.ok(between(99*16.7+15)===99*16.7+15);assert.ok(between(99*16.7+40)<99*16.7+20);assert.equal(between(99*16.7+61),99*16.7+61)
console.log('pace: about sixty on every display, evenly')
