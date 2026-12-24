// What a lesson asks for has to be needed, and what it does by itself has to work. Who
// only steers comes home clear in the lessons on steering and in no other one without
// being sent back, and who leaves everything to the horse is clear in all of them.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {neutral} from '../../content/horse'
import {schoolmaster} from '../../content/horses'
import {lessons} from '../../content/lessons'
import {St} from '../../content/ride-events'
import {helpOf,Lesson} from '../../web/interface/lesson'
import {Run} from '../../web/run'
import {empty} from '../../web/sim'
const wasm=new WebAssembly.Module(readFileSync('public/ride25.wasm'))
// He sets off in canter and keeps to the line, and `leg` says how his leg goes on.
function go(n:number,all:boolean,leg:'none'|'beat'|'anyhow'){
 const c=lessons[n],run=new Run(wasm,c,0,helpOf(n,all),0,3,undefined,{version:25,mount:{...neutral,...schoolmaster}}),s=run.s,help=helpOf(n,all);let now=help,on=false,most=0
 const l=new Lesson(run,c,n,'Orion',()=>'',a=>{now=helpOf(n,a)},all?'all':'none');run.follow=true
 while(!run.finished&&s[0]<14000&&l.back<3){
  const m=empty(),to=(1-s[7]%1)/Math.max(.6,s[10]),aim=leg==='beat'?.17:.42;m[6]=now
  if(s[0]===4)m[5]|=1
  if(leg!=='none'&&s[5]>2&&s[19]<0){if(to>aim+.04)on=false;if(!on&&to<=aim){on=true;m[5]|=8}}
  run.step(m,e=>l.event(e));l.frame();run.follow=true;most=Math.max(most,s[St.Impulsion])
 }
 return {run,l,most}
}
for(const n of lessons.keys()){const {run}=go(n,true,'none');assert.deepEqual([run.s[29],run.s[27]],[1,0],`Lesson ${n+1} with a horse that does it all`)}
const back=[...lessons.keys()].map(n=>go(n,false,'none').l.back)
assert.deepEqual(back.map(b=>b>0),[false,false,true,true,true,true,true,false],'Who only steers is sent back where an aid is taught: '+back)
// The leg lesson is about the beat: a leg in every stride at the wrong moment is none.
const beat=go(2,false,'beat'),beside=go(2,false,'anyhow')
assert.equal(beat.l.back,0);assert.ok(beside.l.back>0,'Between two strides is not enough')
assert.ok(beat.most>beside.most+.2,`In the beat ${beat.most.toFixed(2)}, beside it ${beside.most.toFixed(2)}`)
console.log(`Sent back by lesson, only steering: ${back.join(', ')}. Power with the leg in the beat ${beat.most.toFixed(2)}, beside it ${beside.most.toFixed(2)}`)
