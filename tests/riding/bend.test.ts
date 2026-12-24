// The lesson for the turn, ridden on the keys by somebody who looks along the line and
// puts his legs on in the beat. Inside leg and outside rein pass it. Every other habit is
// sent back, and she says which one it was.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {neutral} from '../../content/horse'
import {schoolmaster} from '../../content/horses'
import {lessons} from '../../content/lessons'
import {St,unpackAssists} from '../../content/ride-events'
import {helpOf,Lesson} from '../../web/interface/lesson'
import {noLeg,noRein,pulled,straightOn} from '../../web/interface/lesson-words'
import {Body,noPad} from '../../web/ride/body'
import {coreFile,schoolVersion} from '../../web/riding-core'
import {Run} from '../../web/run'
import {angle} from '../../web/sim'
const wasm=new WebAssembly.Module(readFileSync('public/'+coreFile(schoolVersion))),n=lessons.findIndex(c=>c.id==='bend'),clip=(x:number)=>Math.max(-1,Math.min(1,x))
type Habit='both aids'|'leg alone'|'both legs'|'inside rein'|'looking'
function go(habit:Habit){
 const run=new Run(wasm,lessons[n],0,helpOf(n,false),0,3,undefined,{version:schoolVersion,mount:{...neutral,...schoolmaster}}),s=run.s,body=new Body(),down=new Map<string,number>();let help=run.rec.help
 const l=new Lesson(run,lessons[n],n,'Orion',()=>'',(all,turning)=>{help=helpOf(n,all,turning)},'none'),keep=(k:string,on:boolean)=>{if(!on)down.delete(k);else if(!down.has(k))down.set(k,s[0])}
 let ticks=0,off=0,most=0,balance=0,turning=0
 while(!run.finished&&ticks<10000&&l.back<2){
  let k=run.j,way=0;const p=run.path
  while(k<p.length-1&&way<3+.75*s[4]){way+=Math.hypot(p[k+1][0]-p[k][0],p[k+1][1]-p[k][1]);k++}
  const steer=clip(2.2*angle(Math.atan2(p[k][0]-s[1],p[k][1]-s[2])-s[3])),v=l.view(),round=!!v.round&&v.far<3.5&&s[25]>=0,right=v.ahead>0
  // A sixth of a second around the third beat, and in the trot as often as he can.
  const beat=s[6]<3?s[0]%60<18:Math.abs(((s[7]-.05)%1+1)%1-.5)<.085*Math.max(.6,s[10]),one=round&&(habit==='both aids'||habit==='leg alone')
  keep('jump',beat&&!one&&!(round&&habit==='looking'));keep('latL',beat&&one&&!right);keep('latR',beat&&one&&right)
  keep('short',round&&(habit==='both aids'&&right||habit==='inside rein'&&!right));keep('long',round&&(habit==='both aids'&&!right||habit==='inside rein'&&right))
  const m=body.read({help:unpackAssists(help),target:s[5],air:s[19]>=0,country:false,own:true},q=>down.has(q)?(s[0]-down.get(q)!)/.12:undefined,steer,noPad());m[6]=help;if(s[0]===4)m[5]|=1
  run.step(m,e=>l.event(e));l.frame();ticks++
  if(round){turning++;const q=p[run.j],d=Math.hypot(q[0]-s[1],q[1]-s[2]);off+=d;most=Math.max(most,d);balance+=s[11]}
 }
 return {s,l,said:l.mistakes.map(m=>m.said),off:off/turning,most,balance:balance/turning}
}
const good=go('both aids')
assert.deepEqual([good.s[29],good.s[27],good.l.back,good.l.goal().done],[1,0,0,3],'Inside leg and outside rein pass it: '+good.said)
assert.ok(good.off<2,'And he stays on the line, '+good.off.toFixed(1)+' m off it')
// The first turn goes left and asks for the leg alone. The rein comes with the second, to the right.
const say:Record<Exclude<Habit,'both aids'>,string>={'leg alone':noRein(1),'both legs':straightOn(-1),'inside rein':pulled(-1),'looking':noLeg(-1)}
const told=[`both aids ${good.off.toFixed(1)} m off the line, balance ${good.balance.toFixed(2)}`]
for(const [habit,text] of Object.entries(say)){
 const r=go(habit as Habit);assert.equal(r.l.back,2,habit+' is not enough');assert.equal(r.said[0],text,habit)
 told.push(`${habit} ${r.off.toFixed(1)} m, ${r.balance.toFixed(2)}`)
}
console.log(told.join('\n'))
