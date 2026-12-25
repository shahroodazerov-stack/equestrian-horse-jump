// A whole round over the Grand Prix of Paris at 1.60 m, and every moment on the flat in which the core changes something from
// one tick to the next: he falls out of the canter, strikes off, is asked for another gait, a rail falls and takes his rhythm. Nothing in
// the picture may make a step there. On riding 26 the head jumped by 11 cm when he fell back into the trot in the stride
// in which he had struck off, and mane, tail and step stopped dead whenever a rail came down. Out of a tight turn the next fence
// comes into sight two strides away, and his neck went down for it by five degrees in that one tick.
import assert from 'node:assert/strict'
import {ridden} from '../../tools/shoot/scripted'
import {seen,type Line} from '../../tools/gait/body'
import {Happens} from '../../content/ride-events'
import {empty} from '../../web/sim'

// The good rider of today never loses the canter by himself, so he is made to.
const run=ridden({rider:'good',seed:2,site:5,tall:160,drops:7}),s=run.s,times:{tick:number,what:string}[]=[]
let gait=0,wish=0,flow=0,faults=0,fence=0,found=0
run.seek(0)
for(let t=1;t<run.rec.ticks;t++){
 run.step(empty())
 const what=s[6]!==gait?`gait ${gait} to ${s[6]}`:s[27]!==faults?'a rail falls':Math.abs(s[156]-flow)>.15?'rhythm':s[5]!==wish?'wish for a gait':s[19]<0&&s[20]!==fence&&s[20]>=0&&fence>=0?'he sees another fence':''
 if(what&&t>20)times.push({tick:t,what});gait=s[6];wish=s[5];fence=s[20];found+=Number(what==='he sees another fence');flow=s[156];faults=s[27]
}
// How much faster something goes from one tick to the next than from the one before to this one.
const most={croup:1.0,withers:1.0,poll:1.6,neck:.8,nose:1.0,trunk:.6,tips:.8} as const,look=await seen(run,{style:0}),worst:Record<string,{by:number,at:string}>={}
let watched=0
for(const {tick,what} of times){
 // A second before it, so that he comes into it out of the stride before and not out of nothing.
 const l:Line[]=[];for(let t=Math.max(1,tick-130);t<Math.min(run.rec.ticks,tick+30);t++){const q=look(t);if(t>=tick-10)l.push(q)}
 for(let i=2;i<l.length;i++){
  // The touch of a landing is a blow and belongs to tests/jump.
  if(l.slice(Math.max(0,i-5),i+1).some(q=>q.air>=0))continue
  // So does the first third of a second after it, in which the croup comes down with the whole weight, when it is there that a rail falls.
  if(what==='a rail falls'&&run.rec.events.some(e=>e.type===Happens.Landing&&l[i].tick>=e.tick&&l[i].tick<e.tick+40))continue
  watched++;for(const k of Object.keys(most) as (keyof typeof most)[]){const by=Math.abs(l[i][k]-2*l[i-1][k]+l[i-2][k]);if(!(worst[k]?.by>by))worst[k]={by,at:`${what}, tick ${l[i-1].tick}`}}
 }
}
assert(times.length>12&&times.some(q=>q.what==='a rail falls')&&found>1&&times.some(q=>q.what==='gait 3 to 2'),'this ride has too little in it: '+times.map(q=>q.what).join(', '))
for(const [k,{by,at}] of Object.entries(worst))assert(by<most[k as keyof typeof most],`${k} makes a step of ${by.toFixed(2)} in one tick (${at})`)
console.log(`${times.length} sudden moments of a Paris round, ${watched} ticks: the most is ${worst.poll.by.toFixed(1)} cm at the poll (${worst.poll.at}) and ${worst.neck.by.toFixed(2)} degrees at the neck`)
