// What shows from in front and from the side that there is an animal under the rider, in a whole round of Paris: ears that are never
// still, not even over a fence, a back that opens in the first stride behind it, and breath once the round has cost him something.
// In pictures taken a tenth of a second apart the ears stood forward in all of them, and the back was a plank for the first second.
import assert from 'node:assert/strict'
import {mare} from '../rig-canvas'
import {follow} from '../../web/horse/life'
import {styles} from '../../web/horse/style-table'
import {empty} from '../../web/sim'
import {ridden} from '../../tools/shoot/scripted'
const {pair}=await import('../../web/pair'),deg=180/Math.PI

for(const horse of [0,3]){
 const run=ridden({rider:'good',site:5,seed:1,horse,tall:140}),actor=pair(await mare(true),horse,run.course.mode,true,run.course);actor.way.manner=styles[horse];actor.way.seed=horse
 const bone=(n:string)=>actor.horse.skeleton.getBoneByName(n)!.matrixWorld.elements,tip=(m:ArrayLike<number>)=>Math.atan2(m[1],Math.hypot(m[0],m[2]))*deg
 type Jump={push:number,sees:number,bears:number,apart:number,loin:number[],hip:number[]};const jumps:Jump[]=[];let j:Jump|undefined,was=[0,0],leap=0,heave=0
 run.seek(0)
 for(let t=1;t<run.rec.ticks;t++){
  const flew=run.s[19]>=0;run.step(empty());const s=run.s,land=run.landingAt(s),up=s[19]>=0
  follow(actor.way,{events:run.rec.events,c:run.course,version:run.rec.version,steps:run.rec.steps,start:run.rec.start},s,s[0]/120,run.leanAt(s))
  const {ears,heave:deep}=actor.way.mood;if(t>240)leap=Math.max(leap,...ears.map((e,i)=>Math.abs(e-was[i])));was=[...ears]
  if(up&&!flew)jumps.push(j={push:9,sees:-9,bears:9,apart:0,loin:[],hip:[]})
  if(j&&up){const to=(s[19]-1)*s[43];if(s[19]*s[43]<.3)j.push=Math.min(j.push,Math.max(...ears));else if(to<-.1)j.sees=Math.max(j.sees,...ears)}
  // A horse that goes off again within a second is busy with the next fence.
  if(j&&!up&&land<1){
   if(land<.2)j.bears=Math.min(j.bears,Math.max(...ears));else j.apart=Math.max(j.apart,Math.abs(ears[0]-ears[1]))
   if(land>.22&&land<.72&&t%3===0){actor.pose(s,t/120,0,land,false,run.prepared,run.leanAt(s),run.lookAt(s),run.rec.version,run.shoesAt(s));actor.root.updateMatrixWorld(true);const a=tip(bone('Spine')),b=tip(bone('Pelvis'));j.loin.push(b-a);j.hip.push(b)}
  }
  if(t>run.rec.ticks-1200&&s[4]>4.5&&!up)heave=Math.max(heave,deep)
 }
 const middle=(l:number[])=>l.sort((a,b)=>a-b)[l.length>>1],wide=(l:number[])=>Math.max(...l)-Math.min(...l)
 const push=middle(jumps.map(q=>q.push)),sees=middle(jumps.map(q=>q.sees)),bears=middle(jumps.map(q=>q.bears)),apart=middle(jumps.map(q=>q.apart)),loin=middle(jumps.map(q=>wide(q.loin))),hip=middle(jumps.map(q=>wide(q.hip)))
 console.log(`horse ${horse}, ${jumps.length} fences: ears ${push.toFixed(2)} in the push, ${sees.toFixed(2)} on the landing, ${bears.toFixed(2)} as he lands, ${apart.toFixed(2)} apart behind it, at most ${leap.toFixed(3)} in a tick; first stride: loin ${loin.toFixed(1)}°, hips ${hip.toFixed(1)}°; heaves ${heave.toFixed(2)} at the end`)
 assert(jumps.length>9);assert(push<-.35,'the ears stand forward while he pushes');assert(sees>.5,'he does not look at the landing');assert(bears<-.35,'the ears stand forward as he lands');assert(apart>.8,'both ears do the same behind the fence')
 assert(leap<.3,`an ear leaps by ${leap.toFixed(2)} in a tick`);assert(loin>6.5&&loin<15&&hip>10&&hip<21,`the first stride behind a fence: loin ${loin.toFixed(1)}°, hips ${hip.toFixed(1)}°`)
 if(run.s[12]>.3)assert(heave>.3,'a round has cost him something and he does not breathe deeper')
}
