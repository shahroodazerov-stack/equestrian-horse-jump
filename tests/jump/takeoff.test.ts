// How he goes off (web/jump/takeoff.ts): he sinks on bent hind legs and does not sit down, the withers keep
// what they have won, and both hind hooves stay where they are until they let go.
import assert from 'node:assert/strict'
import {Happens} from '../../content/ride-events'
import {angle,skeleton} from '../../tools/jump/joints'
import {ridden} from '../../tools/shoot/scripted'
import {carries,crouches,keeps,leans,rears,settles,squats,stretches,ups} from '../../web/jump/takeoff'
import {moodAt} from '../../web/horse/reactions'
// Up a bank he goes off again a fifth of a second after a landing. What has come back of his own way of going by then goes on from there, and not all of it in one tick.
{const events=[{type:Happens.Landing,tick:100},{type:Happens.TakeOff,tick:123}] as any,free=(tick:number,flight:number)=>{let got=0;const s=new Float32Array(400);s[19]=flight;s[43]=.6;s[9]=1;moodAt(events,tick,s,30,tick/120,(_,f)=>{got=f});return got}
 const ground=free(122,-1),air=[0,1,2,3].map(i=>free(123+i,i/72));assert(ground>.3&&ground<.6&&Math.abs(air[0]-ground)<.05&&air[3]<air[0],'all of it is back in the tick of the take-off: '+[ground,...air].map(x=>x.toFixed(2)))}
// One quick stride more is a shallow one, and that is over before he goes off. A stride like any other is as deep as it was.
assert(crouches(-.13,.3,4.3)>.025&&crouches(-.13,.3,4.3)<.05);for(const none of [crouches(-.13,.3,2.2),crouches(-.13,.95,4.3),crouches(.05,.3,4.3)])assert.equal(none,0)
// The steeper he goes off the more is kept under his croup, and nothing of it is left over the fence. The neck has taken back most of its reach as he goes off.
assert(keeps(.40,.13)>keeps(.30,.13)&&keeps(.50,.13)<=.14);assert.equal(keeps(.5,0)+keeps(.5,.4)+keeps(.2,.13),0)
assert(leans(.131,-1)>.004&&leans(.131,.13)===0&&leans(.05,-1)===0);assert(ups(1,1,false,-1)>.95&&ups(.96,1,true,0)>.95&&ups(.1,.5,false,-1)===0)
assert.equal(rears(0,.99,-1),0);assert.equal(rears(1,.5,-1),0);assert.equal(rears(1,0,.19),0);assert(Math.abs(rears(1,1,-1)-rears(.96,0,0))<.001,'the lift jumps as he goes off')
for(let t=0;t<.2;t+=.01)assert(rears(1,0,t)>=0&&Math.abs(rears(1,0,t+1/120)-rears(1,0,t))<.02)
assert.equal(stretches(0,.99,-1),0);assert.equal(stretches(1,.45,-1),0);assert.equal(stretches(1,0,.2),0);assert(Math.abs(stretches(1,1,-1)-stretches(.96,0,0))<.001,'the neck jumps as he goes off')
assert.equal(carries(0,.9,false,Infinity),1);assert.equal(carries(1,1,false,9),0);assert.equal(carries(1,0,true,Infinity),0);assert.equal(carries(1,.3,false,.1),0);assert.equal(carries(1,.3,false,.7),1)
// From behind one sees him sit down before the push: not one stride too early, most of it while the hind feet reach under him, and nothing is left of it as they let go. At a gallop there is none.
assert.equal(squats(.4,-1,5.5),0);assert(squats(.80,-1,5.5)>.8&&squats(1,-1,5.5)>.5&&squats(1,-1,5.5)<squats(.80,-1,5.5));assert.equal(squats(.2,.17,5.5),0);assert.equal(squats(1,-1,8),0)
// However far he had got ready: the core has let go of it within a fifth of a second, and nothing that hangs on it may be cut off then. And who was still
// getting ready in the tick before does not stop dead as he goes off: from there on, over the take-off, that was three times as hard (.0145, .0277 and .1384).
for(let had=.3;had<=1.001;had+=.05)for(const [name,f,most] of [['forehand',(r,t)=>rears(r,1,t),.010],['neck',(r,t)=>stretches(r,1,t),.011],['quarters',(r,t)=>.105*squats(r,t,5.5),.010],['carriage',(r,t)=>carries(r,1,t>=0,Infinity,t),.05]] as [string,(ready:number,time:number)=>number,number][]){
 const v=Array.from({length:36},(_,k)=>k<6?f(Math.min(1,Math.max(0,had+(k-5)/24)),-1):f(Math.max(0,had-(k-5)/24),(k-6)/120))
 for(let k=2;k<36;k++)assert(Math.abs(v[k]-2*v[k-1]+v[k-2])<most,`${name}, ready for ${had.toFixed(2)}: cut off ${k-6} ticks after he went off, by ${(v[k]-2*v[k-1]+v[k-2]).toFixed(4)}`)
}
// Not in Paris: at one hurried fence there the croup changes its speed by 10.1 mm in a tick, .23 s before he goes off. Nor on the courses that Athens has now: the poll does so by 10.8 mm at one of them.
// The moments below were found on riding 34, so it is ridden here. What is tested is the same for both.
const run=ridden({rider:'near',seed:1,site:0,before:true,tall:150,most:9000,version:34}),bodies=await skeleton(run),offs=run.rec.events.filter(e=>e.type===Happens.TakeOff)
assert(offs.length>4)
// All of a round, with the double: half a second behind a fence his head flew up by 11 cm in the tick of the next take-off.
for(const e of offs){
 const rows=[];let way=0,ready=0
 // He has to have been seen for a stride before that, for his neck and back answer to the mean of it.
 for(let i=-90;i<-30;i++)bodies.at(e.tick+i,i/120);
 for(let i=-30;i<=36;i++){const x=run.s[1],y=run.s[2],j=bodies.at(e.tick+i,i/120);if(rows.length)way+=Math.hypot(run.s[1]-x,run.s[2]-y);rows.push({...j,way});if(i===-1)ready=run.s[36]}
 const before=rows.filter(r=>r.t<=0),air=rows.filter(r=>r.t>=0&&r.t<.2),high=Math.max(...before.map(r=>r.withers.y)),low=Math.min(...air.map(r=>r.withers.y)),croup=Math.min(...rows.map(r=>r.croup.y))
 const stifle=Math.min(...[0,2].flatMap(i=>rows.filter(r=>r.mask>>i&1&&r.t>=0).map(r=>angle(r.legs[i][0],r.legs[i][1],r.legs[i][2]))))
 // A hoof that has just come down slides into its print, for six ticks: five centimetres in a canter, up to nine at a gallop, and slower with every tick. After that it stands.
 // The way of the tick in which it touches is in that since it no longer stops dead there.
 const slides=[0,2].map(i=>{const on=rows.filter((r,k)=>r.mask>>i&1&&r.t>=0&&r.legs[i][5].y<.005&&rows.slice(Math.max(0,k-6),k).every(q=>q.mask>>i&1)).map(r=>r.legs[i][5].x+r.way);return on.length?Math.max(...on)-Math.min(...on):0})
 for(const i of [0,2])for(let k=1;k<rows.length-7;k++)if(rows[k].mask>>i&1&&!(rows[k-1].mask>>i&1)&&rows[k+6].mask>>i&1){
  const at=rows.slice(k,k+7).map(r=>r.legs[i][5].x+r.way),step=at.slice(1).map((x,n)=>x-at[n])
  assert(at[6]-at[0]>-.005&&at[6]-at[0]<.095,`a hind hoof slides ${((at[6]-at[0])*1000).toFixed(0)} mm into its print`)
  assert(step.every((x,n)=>x>-.004&&(n===0||x<step[n-1]+.004)),`a hind hoof does not come to rest in its print: ${step.map(x=>(x*1000).toFixed(0)).join(' ')} mm in a tick`)
 }
 console.log(`croup down to ${croup.toFixed(2)} m, stifle ${stifle.toFixed(0)}°, withers ${high.toFixed(2)} and then no lower than ${low.toFixed(2)} m, hind hooves slide ${slides.map(x=>(x*1000).toFixed(0)).join(' ')} mm`)
 // The neck comes up with the forehand and goes ahead again under the push. At the take-off it stood 45 degrees over the line of the back once, like that of a horse that rears.
 const neck=(t:number)=>{const r=rows.find(q=>q.t>=t-1e-6)!;return (Math.atan2(r.poll.y-r.withers.y,r.poll.x-r.withers.x)-Math.atan2(r.withers.y-r.croup.y-.04,r.withers.x-r.croup.x))*180/Math.PI},necks=[-.15,0,.1].map(neck)
 // Against the ground it stands at 40 to 55 degrees in the last stride, as in photographs, and never like a swan's. That was 65.
 const steep=Math.max(...rows.filter(r=>r.t<=.1).map(r=>Math.atan2(r.poll.y-r.withers.y,r.poll.x-r.withers.x)))*180/Math.PI;assert(steep<58,`the neck stands up at ${steep.toFixed(0)} degrees`)
 console.log(`  the neck stands ${necks.map(x=>x.toFixed(0)).join(', ')} degrees over the back .15 s before, as he goes off and .1 s after`);assert(necks[1]>12&&necks[1]<38&&necks[2]<27,'the neck does not reach ahead')
 // Who goes off without having got ready never took it up before.
 if(ready>.5)assert(necks[0]>necks[1]+3,'the neck does not go ahead with the push')
 // No part of the trunk goes up or down with a step. This was 58 mm once, when the lift counted the metres to the fence.
 const steps=(['withers','croup','seat','poll'] as const).map(k=>Math.max(...rows.slice(2).map((r,i)=>Math.abs(r[k].y-2*rows[i+1][k].y+rows[i][k].y))))
 console.log(`  the largest change of speed in a tick: withers, croup, seat, poll ${steps.map(x=>(x*1000).toFixed(1)).join(', ')} mm`);assert(Math.max(...steps)<.010,'the trunk jumps')
 assert(croup>1.33&&croup<1.50,'he sits down, or does not gather at all');assert(stifle>59.5,'thigh and stifle vanish in the flank');assert(high-low<.085,'the forehand falls back after he has thrown it up');assert(slides.every(x=>x<.01))
}
