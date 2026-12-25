// Behind the page with the result he walks on, and one hears it: four soft feet, and a breath
// that comes fast at first and has more time after every minute.
import assert from 'node:assert/strict'
import {coursesAt,stops,visit} from '../../content/circuit'
import {winded} from '../../web/horse/afterwards'
import {Impacts,type Hit} from '../../web/impacts'
import {empty} from '../../web/sim'
import {Stroll} from '../../web/show/finish/stroll'
import {RideOut,seconds} from '../../web/show/way-out'
import {plant} from '../show/planted'
import {again,klass} from '../show/rides'
const site=5,db=(v:number)=>20*Math.log10(v),mean=(v:number[])=>v.reduce((a,b)=>a+b,0)/v.length;let seen=0
for(const rec of klass(site,0,1,8)){
 const run=again(rec),fx=new Impacts(),c=run.course,s=run.s;while(run.replaying&&!run.finished&&s[0]<run.rec.ticks){run.step(empty(),e=>fx.event(e,c,s));fx.step(c,s,run.rails)}
 if(s[29]!==1)continue
 plant(c);const canter=fx.hits.splice(0).filter(h=>h.kind==='sand'&&!h.how),out=new RideOut(run,c),hears=(e:Parameters<Impacts['event']>[0])=>{if(e.type===1)fx.event(e,c,s)};while(out.at<seconds){out.tick(hears);fx.step(c,s,run.rails)}
 fx.hits.length=0;fx.answers.list.length=0;const goes=new Stroll(run),all:{h:Hit,t:number,walk:boolean}[]=[]
 for(let k=0;k<120*120;k++){goes.tick(hears);const t=k/120+seconds;fx.blows(s,0,s[6]===1?.8*winded(t):0);fx.step(c,s,run.rails);for(const h of fx.hits.splice(0))all.push({h,t:k/120,walk:s[6]===1})}
 const feet=all.filter(q=>q.walk&&q.h.kind==='sand'&&!q.h.how),breath=(a:number,b:number)=>all.filter(q=>q.h.kind==='breath'&&q.t>=a&&q.t<b).length,kinds=[...new Set(all.map(q=>q.h.kind+(q.h.how?' '+q.h.how:'')))]
 const every=feet.slice(1).map((q,i)=>q.t-feet[i].t).filter(v=>v>.02&&v<1),stride=mean(every)*4;seen++
 console.log(`${feet.length} feet at a walk, a stride in ${stride.toFixed(2)} s, ${(db(mean(feet.map(q=>q.h.level)))-db(mean(canter.map(h=>h.level)))).toFixed(1)} dB against the canter; breaths in half minutes ${[0,30,60,90].map(t=>breath(t,t+30)).join(', ')}; ${kinds.join(', ')}`)
 assert.ok(feet.length>240&&stride>.8&&stride<1.5);assert.ok(mean(feet.map(q=>q.h.level))<.62*mean(canter.map(h=>h.level)),'softer than in the round')
 assert.ok(breath(0,30)>breath(90,120)*2&&breath(30,60)>breath(90,120)&&breath(90,120)>3,'he gets his breath back')
 assert.ok(!fx.answers.list.some(a=>a.kind==='cheer'),'the stand does not begin again');assert.ok(!all.some(q=>q.h.kind==='wood'as never))
}
assert.ok(seen)
