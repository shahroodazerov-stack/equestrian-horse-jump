// The one who still starts after you: who that is, when he is shown, and that looking at
// him changes nothing. What stands on the last picture is what the sheet says.
import assert from 'node:assert/strict'
import * as K from '../../web/career'
import {coreAt} from '../../tools/career/saddle'
import {play,type Level,type On} from '../../tools/career/play'
import {classes,standings} from '../../web/contest'
import {against,lastsOf,reach,type Last} from '../../web/career/watch/last'
import {busy,drop,prepare,ready,rest,seen,splits,waiting} from '../../web/career/watch/watch'
import {gatesOf} from '../../web/interface/splits'
import {Strides,meant} from '../../web/career/watch/stretch'

const nothing=()=>{}
// `started` is the hour on the wall at which the career was founded.
const whole=(level:Level,seed:number,seasons:number,on:On={})=>JSON.stringify(play({level,seed,seasons,on}).career,(k,v)=>k==='started'?0:v)
type Case={before:K.Career,after:K.Career,q:Last}
const found:Case[]=[];let rounds=0,passed=0,led=0,behind=0
// A career in which everybody is asked at every gate and after every round ends as the
// same career without a question.
const nosy=whole('strong',7,3,(()=>{
 let q:Last|undefined,before='',ran=false
 return {
  gate(at,t){prepare(at.career,nothing,coreAt);ready(at.career);const all_=lastsOf(at.career,t);assert.ok(all_.length<3);q=all_[0];ran=!!q;if(!q)return
   before=JSON.stringify(at.career);rounds++
   assert.ok(t.stage>0,'Only when a time has been set');assert.equal(against(at.career,q),undefined,'Nothing is known before the round')
   const y=at.career.state!,all=K.order(y,t.cls,y.visit!.live!,t.stage),me=all.findIndex(r=>!r.id)
   assert.ok(all.findIndex(r=>r.id===q!.id)>me,'He starts after you');assert.ok(!q.gone.includes(q.id)&&q.gone.length===me)},
  round(_,at){waiting(at.career);seen();if(!ran||!q)return
   const y=at.career.state!,v=y.visit!,mine=against(at.career,q),rows=v.live?K.rowsOf(y,v.live):v.done[q.i]!.rows,board=standings(classes(K.visiting(at.career)!)[q.i],rows,q.stage),place=board.find(b=>!b.row.id)!.place,his=board.find(b=>b.row.id===q!.id)!
   assert.notEqual(mine,undefined)
   if(mine){
    const got=mine.his+his.row.r[q.stage][0],wins=his.place<place
    const ahead=board.filter(b=>b.place&&b.place<place),lead=!ahead.some(b=>q!.gone.includes(b.row.id))
    // For whoever leads: if he does not pass you, nobody does. And nothing is shown to
    // anybody else that was decided long before.
    if(lead)assert.equal(place>1,wins);else{behind++;assert.ok(place<=8&&Math.abs(got-mine.faults)<=4)}
    assert.equal(his.place>0,true)
    assert.ok(wins||his.row.r[q.stage][1]-mine.time<=(lead?reach:3))
    const line=meant({faults:got,time:his.row.r[q.stage][1]},mine);assert.equal(/ahead of you/.test(line),wins,line)
    led++;if(wins)passed++;found.push({before:JSON.parse(before),after:structuredClone(at.career),q})
   }
   q=undefined}
 }})())
drop()
assert.ok(nosy===whole('strong',7,3),'Nothing about the results changes by it')
assert.ok(rounds>5&&led>3,`${led} of ${rounds}`);assert.ok(passed>0&&passed<led,`${passed} of ${led} pass you`);assert.ok(behind>0&&behind<led,`${behind} of ${led} without the lead`)

// The whole way of one of them: looked for before the start, held back after the round,
// and gone once he has been seen.
{
 // One in which somebody has set a time, too: his fences are the marks of your clock.
 const lead=(c:K.Career)=>{const t=K.ticket(c)!,y=c.state!;return K.chase(y,t.cls,y.visit!.live!,t.stage)}
 // A round like his is looked for a number of times and not always found, then nobody is held back.
 let missed=0
 for(const {before,after,q} of found.filter(f=>lead(f.before))){const was=JSON.stringify([before,after])
 prepare(before,nothing,coreAt);assert.ok(busy())
 for(const end=Date.now()+300000;busy()&&Date.now()<end;)await new Promise(go=>setTimeout(go,50)) // The search takes 48 s on an idle machine and twice that on a busy one.
 assert.ok(!busy());assert.equal(waiting(before),undefined,'Nobody is held against a round that has not been ridden')
 const first=lead(before)!,course=K.rideOf(before,K.ticket(before)!),posts=splits(course,{name:K.nameOf(before.state!,first.id),time:first.time})!,gates=gatesOf(course)
 if(!posts){assert.ok(++missed<4,'His round is found');rest(1);drop();continue}
 assert.deepEqual(posts.map(p=>p.gate),gates.map(g=>g.gate));assert.equal(posts.at(-1)!.at,first.time,'His clock ends on the sheet')
 assert.ok(posts.every((p,i)=>p.at>(posts[i-1]?.at??0)&&Math.abs(p.section-(p.at-(posts[i-1]?.at??0)))<1e-9))
 assert.equal(splits(course,{name:K.nameOf(before.state!,first.id),time:first.time+.01}),undefined,'Only for the round that was asked for')
 assert.equal(ready(before)!.time,first.time)
 const open=waiting(after);if(!open){assert.ok(++missed<3,'He is held back');rest(1);drop();continue};assert.equal(open.r.id,q.id)
 const row=before.state!.visit!.live!.rows.find(r=>r.id===q.id)!
 assert.equal(open.found.ride.result.score,row.r[q.stage][0]);assert.deepEqual(open.mine,against(after,q))
 assert.equal(waiting(after),open,'As long as nobody has seen him');seen();assert.equal(waiting(after),undefined,'Once')
 assert.equal(JSON.stringify([before,after]),was);rest(1);drop();missed=-1;break}
 assert.equal(missed,-1,'He is held back')
}
// Strides as they are counted at the gate.
{
 const g=(num:number,part=0)=>({k:1,num,part}),s=new Strides({g:[g(7),g(8,1),g(8,2),g(9)]} as never)
 const line=(from:number,to:number,n:number)=>{s.hear({type:12,index:from,limb:0} as never);for(let i=0;i<n;i++)for(let limb=0;limb<4;limb++)s.hear({type:1,index:0,limb} as never);s.hear({type:3,index:to,limb:0} as never)}
 s.hear({type:3,index:0,limb:0} as never);assert.equal(s.text,'')
 line(0,1,5);assert.equal(s.text,'5 strides from 7 to 8A');line(1,2,2);assert.equal(s.text,'5 strides from 7 to 8A');line(2,3,17);assert.equal(s.text,'5 strides from 7 to 8A')
}
console.log(`Last: ${rounds} later rounds with somebody still to go, ${led} shown, ${passed} of them pass you, ${behind} for a place and not for the lead.`)
