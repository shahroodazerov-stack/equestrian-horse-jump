// What a lesson asks for has to be needed, and what it does by itself has to work. Who
// leaves everything to the horse is clear in all of them. Who only steers does not even
// keep him in a canter where the legs are the rider's own, and is sent back where the
// seat is.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {neutral} from '../../content/horse'
import {schoolmaster} from '../../content/horses'
import {lessons} from '../../content/lessons'
import {St,unpackAssists} from '../../content/ride-events'
import {helpOf,Lesson} from '../../web/interface/lesson'
import {Run} from '../../web/run'
import {coreFile,schoolVersion} from '../../web/riding-core'
import {empty} from '../../web/sim'
const wasm=new WebAssembly.Module(readFileSync('public/'+coreFile(schoolVersion)))
// He starts in canter, keeps to the line, and `leg` says how his legs go on: on the third beat, in the middle of
// the first one, or not at all.
function go(n:number,all:boolean,leg:'none'|'beat'|'anyhow'){
 const c=lessons[n],run=new Run(wasm,c,0,helpOf(n,all),0,3,undefined,{version:schoolVersion,mount:{...neutral,...schoolmaster}}),s=run.s;let now=run.rec.help,most=0,on=0,done=false,cantered=0,ticks=0
 const l=new Lesson(run,c,n,'Orion',()=>'',(a,b)=>{now=helpOf(n,a,b)},all?'all':'none');run.follow=true
 while(!run.finished&&ticks<(leg==='none'&&!all?6000:14000)&&l.back<3){
  const m=empty(),phase=s[7]%1,from=leg==='beat'?.5:.02;m[6]=now
  if(s[0]===4)m[5]|=1
  if(leg!=='none'&&s[19]<0){
   if(s[6]<3)on=s[0]%60<18?1:0
   else{if(phase<from)done=false;if(on)on=on>18?0:on+1;if(!on&&!done&&phase>=from&&phase<from+.2){done=true;on=1}}
   m[8]=m[9]=on?1:0
  }
  run.step(m,e=>l.event(e));l.frame();run.follow=true;most=Math.max(most,s[St.Impulsion]);ticks++;if(s[6]>=3)cantered++
 }
 return {run,l,most,canters:cantered/ticks}
}
for(const n of lessons.keys()){const {run,l}=go(n,true,'none');assert.deepEqual([run.s[29],run.s[27],l.back],[1,0,0],`Lesson ${n+1} with a horse that does it all`)}
const own=(n:number)=>!unpackAssists(helpOf(n,false)).takeOff,alone=[...lessons.keys()].map(n=>go(n,false,'none'))
alone.forEach(({canters},n)=>assert.ok(own(n)?canters<.25:canters>.9,`Lesson ${n+1}: ${own(n)?'without a leg he falls into a trot':'the horse goes on by himself'}, ${canters.toFixed(2)}`))
assert.deepEqual([1,6].map(n=>alone[n].l.back>0),[false,true],'Steering is enough to steer, and not enough to go with him')
// The leg lesson is about the beat: a leg in every stride at the wrong moment is none.
const beat=go(2,false,'beat'),beside=go(2,false,'anyhow')
console.log(`Power with the leg on the third beat ${beat.most.toFixed(2)}, beside it ${beside.most.toFixed(2)}. Sent back ${beat.l.back} and ${beside.l.back} times, in canter ${beat.canters.toFixed(2)} and ${beside.canters.toFixed(2)} of the time`)
assert.equal(beat.l.back,0);assert.ok(beside.l.back>0||beside.canters<.5,'Beside the beat is not enough')
