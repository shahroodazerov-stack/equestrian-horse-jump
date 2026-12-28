// The first night: from the first jump into the Grand Prix of Paris at 1.20 m. Beginners ride
// it with what the first lesson gave them, the leg, and with every other help. Most of them
// get round, some come back for the jump-off, and one rail still brings a rosette.
import assert from 'node:assert/strict'
import {neutral} from '../../content/horse'
import {traitsOf} from '../../content/horses'
import {packAssists} from '../../content/ride-events'
import {coursesAt,visit} from '../../content/circuit'
import {raised} from '../../content/classes'
import {twoRounds} from '../../web/show'
import {firstClass,firstNight,isFirstClass,isFirstNight,jumpOffOf,neverAtShow,nightAids,others} from '../../web/interface/first-class'
import {placed} from '../../web/interface/rosette-won'
import {readFileSync} from 'node:fs'
import {twoRounds} from '../../web/show'
import {coreFile,newest} from '../../web/riding-core'
import {Run} from '../../web/run'
import {groundOf} from '../../web/ride/ground'
import {approach} from '../../web/stride'
import {checked,fresh} from '../../web/vault'
import type {Course} from '../../content/courses'
import {Beginner} from './beginner'
const wasm=new WebAssembly.Module(readFileSync('public/'+coreFile(newest(0))))
const c=firstNight(),off=jumpOffOf(c)
assert.ok(isFirstNight(c)&&isFirstNight(off)&&!isFirstNight(visit(coursesAt(5)[0],5,0,true)));assert.ok(c.g.every(g=>g.h<=1.2)&&off.g.every(g=>g.h<=1.2))
assert.ok(twoRounds(c)&&!twoRounds(off),'After the jump-off of the first night the class is over')
// Whoever wins the jump-off has won. It was taken for a first round once, and led into the jump-off again.
for(const round of [c,firstClass(),visit(coursesAt(5)[0],5,0,true),visit(raised(coursesAt(4)[0],140),4,0,true)]){const next=jumpOffOf(round);assert.ok(isFirstClass(round)||twoRounds(round),round.id);assert.ok(!twoRounds(next),next.id+' is the last round')}
assert.ok(neverAtShow({rides:[],best:{[c.id+'-0-0']:62}}),'London still waits after the lessons')
const field=others(50);assert.equal(field.length,19);assert.equal(field.filter(q=>!q.out&&!q.faults).length,3)
// In the jump-off they are as quick as his own first round lets one expect of him, within bounds,
// and one after the other as before. The first round of the others stays what it was.
const offs=(mine?:number)=>others(50,mine).flatMap(q=>q.off?[q.off.time]:[]).sort((a,b)=>a-b),plain=offs()
for(const mine of [59,65,68,70,82,110]){const now=offs(mine),by=now[0]-plain[0];assert.ok(by>=-2.61&&by<=4.51&&now.every((t,i)=>Math.abs(t-plain[i]-by)<.011),mine+': '+now);assert.ok(mine<62?by<-2:mine<71?Math.abs(now[0]-mine*.654)<.011:by>4,mine+' s, then '+now[0]);assert.deepEqual(others(50,mine).map(q=>q.time),field.map(q=>q.time))}
// Every second one leaves the steering to the horse, as he is told. The others steer after
// the line, which lies on the sand as soon as somebody does.
function ride(c:Course,k:number,idle=false){
 const version=newest(c.mode),{line,marks,...aids}=nightAids,help=packAssists(aids,version),b=new Beginner(100+k,1,true)
 const run=new Run(wasm,c,0,help,0,0,undefined,{version,mount:{...neutral,...traitsOf(0)},ground:groundOf(c,version)}),s=run.s;run.follow=run.rec.follow=line
 b.input.ups=()=>Math.max(1,3-s[5]);b.input.halted=()=>s[4]<.3;b.input.reverses=()=>true;b.input.saddle=()=>({help:aids,target:s[5],air:s[19]>=0,country:false,own:true})
 while(!run.finished&&s[0]<120*240){
  b.look(s[0]/120,{line:'',near:approach(c,s),target:s[25]<0?0:s[24],...(k%2?{path:run.path,j:run.j}:{alone:true})},c,s)
  const cmd=b.input.read(0);cmd[6]=help;if(idle)cmd.fill(0,8);if(s[0]%120===60&&s[5]<3)cmd[5]=1;run.step(cmd)
 }
 const rec=run.finished?run.finish():undefined;if(rec&&!k)assert.equal(checked({...fresh(),rides:[JSON.parse(JSON.stringify(rec))]}).rides[0].c.id,c.id,'The save takes the ride back')
 const q=rec?.result,done=q?.status===1,better=!done?0:field.filter(o=>!o.out&&(o.faults<q!.score||o.faults===q!.score&&o.time<q!.time)).length
 return {done,score:q?.score??run.s[27],time:q?.time??run.s[26],at:run.s[24],place:done?better+1:0}
}
// Of those who are clear twice hardly anybody wins the first time, and nearly all are second or
// third by less than a second and a half.
const n=32,all=Array.from({length:n},(_,k)=>ride(c,k)),home=all.filter(q=>q.done).length,clear=all.filter(q=>q.done&&!q.score).length,rosette=all.filter(q=>placed(q.place,20)).length
if(process.env.LIST)console.log(all.map(q=>`${q.done?q.score:'E'+q.score+'@'+q.at}/${q.time.toFixed(0)}/${q.place}`).join(' '),'nobody at the leg',Array.from({length:4},(_,k)=>ride(c,k,true)).map(q=>`${q.done?q.score:'E'}/${q.time.toFixed(0)}`).join(' '))
console.log(`Paris, the first night: ${home} of ${n} get round, ${clear} clear, ${rosette} with a rosette`)
assert.ok(home>=26&&clear>=4&&rosette>=6)
const twice=all.flatMap((q,k)=>{if(!q.done||q.score)return [];const j=ride(off,k);return j.done&&!j.score?[+(j.time-offs(q.time)[0]).toFixed(2)]:[]}).sort((a,b)=>a-b)
console.log('Behind the best in the jump-off:',twice.join(' '));assert.ok(twice.length>=4&&twice.filter(t=>t<0).length<=2&&twice.filter(t=>t<1.5).length>=twice.length*.8)
// Whoever only looks on does not get round: the leg is what keeps the horse going.
assert.ok([0,1].every(k=>!ride(c,k,true).done),'Nobody at the leg')
