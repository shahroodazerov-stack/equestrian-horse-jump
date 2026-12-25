// The leg and the stride: the page calls a press good, too soon, too late or held too long,
// and the horse agrees. Whoever meets more strides is faster and brings home more rails.
import assert from 'node:assert/strict'
import {neutral} from '../../content/horse'
import {traitsOf} from '../../content/horses'
import {St,packAssists} from '../../content/ride-events'
import {account} from '../../web/interface/account'
import {firstNight,nightAids} from '../../web/interface/first-class'
import {Word,beside,given,middle,missOf,mostly,presses,type Miss} from '../../web/interface/legs'
import {speak} from '../../web/interface/trainer'
import {Run} from '../../web/run'
import {coreFile,newest} from '../../web/riding-core'
import {readFileSync} from 'node:fs'
import {groundOf} from '../../web/ride/ground'
import {empty} from '../../web/sim'
import type {Ride} from '../../web/vault'
const wasm=new WebAssembly.Module(readFileSync('public/'+coreFile(newest(0))))
const c=firstNight(),version=newest(c.mode),{line,marks,...aids}=nightAids,help=packAssists(aids,version)
// A leg for `held` seconds that begins at `at` of every stride, in `share` of them. What the
// page would have said to him meanwhile is counted.
function ride(at:number,held:number,share=1){
 const run=new Run(wasm,c,0,help,0,0,undefined,{version,mount:{...neutral,...traitsOf(0)},ground:groundOf(c)}),s=run.s,word=new Word(),told:Record<Miss,number>={soon:0,late:0,held:0}
 run.follow=run.rec.follow=true;let on=0,was=0,n=0,agree=0,all=0,from=0,phase=0,rate=1
 while(!run.finished&&s[0]<120*260){
  const p=s[7]%1
  if(s[5]<3){if(s[0]%60===0)on=14}
  else if(s[19]<0&&was!==p&&(was<at&&p>=at||p<was&&at<=p)&&(n+=share)>=1){n-=1;on=Math.round(held*120);from=s[0];phase=p;rate=s[10]}
  was=p
  const cmd=empty();cmd[6]=help;cmd.push(on>0?1:0,on>0?1:0);if(on>0)on--
  run.step(cmd)
  if(!on&&from&&s[19]<0&&s[5]===3){from=0;all++;if((missOf(s[St.Beat],beside(phase,rate,held),held)===undefined)===(s[St.Beat]>=.55))agree++}
  if(s[0]%2===0){const w=word.look(s,run.rec.steps);if(w)told[w]++}
 }
 const rec=run.finished?run.finish():undefined;assert.ok(all<20||agree>.9*all)
 return {rec,told,a:rec&&account(rec,[],wasm)}
}
assert.deepEqual(presses([{tick:5,input:[0,0,0,0,0,0,1,0,1,1]},{tick:9,input:[0,0,0,0,0,0,1,0]},{tick:20,input:[0,0,0,0,0,0,1,0,0,.5]}] as never as Ride['steps'],33),[[5,9],[20,33]])
// The beat he hears is right from riding 30 on, and was a little late before.
assert.ok(Math.abs(beside(.46,2,.1,middle(30)))<1e-9&&beside(.46,2,.1,middle(29))>.05)
// Over the finish with a leg still on: the way out has a list of its own, and it is empty.
{const w=new Word(),s=new Float32Array(64);s[0]=120;s[6]=4;s[19]=-1
 w.look(s,[{tick:118,input:[0,0,0,0,0,0,1,0,1,1]}] as never as Ride['steps']);s[0]=122
 assert.equal(w.look(s,[]),undefined,'A leg over the finish is nobody\'s mistake')}
const good=ride(.45,.08),soon=ride(.2,.08),late=ride(.80,.08),held=ride(.55,.4),stays=ride(.5,.7),half=ride(.45,.08,.5),say=(q:ReturnType<typeof ride>)=>{const l=q.a?.legs;return l?`${l.met}/${given(l)} in ${l.strides} strides, ${mostly(l)} ${q.rec!.result.status===1?q.rec!.result.score+' in '+q.rec!.result.time.toFixed(0):'out'}`:'not home'}
console.log('Legs: good',say(good),'| too soon',say(soon),'| too late',say(late),'| held',say(held),'| never lets go',say(stays),'| every second stride',say(half))
assert.ok(good.a!.legs!.met>.85*good.a!.legs!.strides);assert.ok(!good.told.soon&&!good.told.late&&!good.told.held,'Nobody corrects a good leg')
// Ten times a second for nearly the whole round, which takes 58 s on its new lines.
assert.ok(soon.told.soon>60&&!soon.told.late&&!soon.told.held);assert.ok(late.told.late>60&&!late.told.soon);assert.ok(held.told.held>60&&!held.told.soon&&!held.told.late);assert.ok(stays.told.held>550&&!stays.told.soon&&!stays.told.late)
for(const [q,kind] of [[soon,'soon'],[late,'late'],[held,'held'],[stays,'held']] as const)if(q.a?.legs)assert.equal(mostly(q.a.legs),kind)
for(const q of [soon,late,held,stays,half])if(q.rec?.result.status===1)assert.ok(q.rec.result.time>good.rec!.result.time,'Fewer good legs, more time')
// What she says about it: the number, and what to do. Not after a round in the beat.
const said=(q:ReturnType<typeof ride>)=>q.a?.done?speak(q.a,{course:c,horse:'Thalia',status:q.rec!.result.status,time:q.rec!.result.time,limit:c.limit,lesson:-1,alone:true})?.text??'':''
for(const q of [good,soon,late,held,stays,half])if(said(q))console.log('  '+said(q))
assert.doesNotMatch(said(good)+said(half),/leg aids met/,'Legs in the beat are no reason, and neither is a stride without one');
// She names the leg where something fell, and on the first evening the four of them have a rail or not by luck.
const heard=([[soon,'too soon'],[late,'too late'],[held,'held too long'],[stays,'held too long']] as const).filter(([q])=>/leg aids met/.test(said(q)))
assert.ok(heard.length>1);for(const [q,word] of heard)assert.match(said(q),new RegExp('\\d+ of \\d+ leg aids met the stride\\. Mostly '+word))
