// A fast display does not make the card work for more pictures than anybody sees, and they come evenly.
import {strict as assert} from 'node:assert'
import {calm,forget,gaps,tick} from '../../web/app/pace'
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
console.log('pace: about sixty on every display, evenly')
