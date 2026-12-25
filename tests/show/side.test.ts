// Two horses in the ring at once: the two at the microphone see both of them. What they say about how the horses lie is
// true at that fence, a pole of the other one is told while it is news, and nobody is silent on the way to the last fence.
import {strict as assert} from 'node:assert'
import {Happens} from '../../content/ride-events'
import {empty} from '../../web/sim'
import {Booth} from '../../web/show/booth'
import {takeOffs} from '../../web/show/duel/match'
import {fromSingle} from '../../web/show/from-single'
import {again,klass} from './rides'

let told=0,poles=0,news=0,rounds=0,quiet=0;const kinds=new Set<string>(),wrong:string[]=[]
for(const site of [5,8,1])for(const tick of [0]){
 const list=klass(site,1,7,site+2+tick).filter(r=>r.result.status===1)
 for(let i=1;i<list.length;i++){
  const mine=list[i],his=list[i-1],off=takeOffs(his),own=takeOffs(mine),rider=his.result.score
  const sit=fromSingle(mine.c,0,{name:'Rider 2',team:'GRE',horse:'Orion'},[{name:'Rider 1',team:'GRE',horse:'Thalia',faults:rider,time:his.result.time} as never],'only')!;sit.duo=2;sit.start={pos:2,of:2}
  const run=again(mine),s=run.s,booth=new Booth(mine.c,sit,`side${site}${i}`),start=mine.events.find(e=>e.type===Happens.Start)!.tick,hisStart=his.events.find(e=>e.type===Happens.Start)!.tick
  const falls=his.events.filter(e=>e.type===Happens.Rail).map(e=>e.tick-hisStart+start),at=new Map<number,{by:number,swing:number,near:boolean}>();let was:number|undefined,n=0
  while(!run.finished&&s[0]<mine.ticks){
   run.step(empty(),e=>booth.event(e,s))
   while(n<falls.length&&falls[n]<=s[0])booth.fell(s[0],++n)
   booth.step(s,()=>undefined,false,gate=>{const a=off.get(gate),b=own.get(gate);if(a===undefined||b===undefined)return;const by=b-a,q={by,swing:was===undefined?0:by-was,near:Math.abs(by)<.5};was=by;at.set(s[0],q);return q})
  }
  rounds++;poles+=+(falls.some(t=>t>start+600&&t<mine.ticks-900))
  const said=booth.said,ok=(good:boolean,what:string)=>{if(!good)wrong.push(`${mine.c.name} ${i}: ${what}`)}
  if(process.env.SAY)console.log(`\n== ${mine.c.name} ${i}, ${rider} against ${mine.result.score}\n`+said.map(q=>`${((q.at-start)/120).toFixed(1)} ${q.group} ${q.text}`).join('\n'))
  for(const q of said.filter(q=>q.group==='beside')){
   const [tick,lie]=[...at].filter(([t])=>t<=q.at).at(-1)!;told++;kinds.add(q.id)
   ok(q.at-tick<2.5*120,`${q.text} comes too late`)
   if(/Side by side|Stride for|blanket/.test(q.text))ok(lie.near,q.text);if(/^(In front|There’s daylight)|time out of/.test(q.text))ok(lie.by<0||lie.swing<0,q.text);if(/^Behind|getting away|have to go/.test(q.text))ok(lie.by>0,q.text)
  }
  const wood=said.filter(q=>q.group==='theirs');if(wood.length&&falls.length)news++
  for(const q of wood){const t=falls.filter(t=>t<=q.at).at(-1);ok(t!==undefined&&q.at-t<6.2*120,`${q.text} is no news`);if(/Another|apart/.test(q.text))ok(falls.filter(t=>t<=q.at).length>1,q.text)}
  ok(new Set(said.map(q=>q.text)).size===said.length,'something is said twice')
  let from=start;for(const q of [...said.filter(q=>q.at>start),{at:mine.ticks,until:0}]){quiet=Math.max(quiet,(q.at-from)/120);from=q.until}
 }
}
assert.deepEqual(wrong,[]);assert.ok(told>=rounds*1.2,`${told} words about the two in ${rounds} rounds`);assert.ok(kinds.size>=8,[...kinds].join());assert.ok(news>=poles*.6,`${news} of ${poles} poles`);assert.ok(quiet<16,`${quiet} s without a word`)
console.log(`side ok, ${told} words about the two in ${rounds} rounds, ${news} rounds with a pole of the other one told, ${quiet.toFixed(1)} s the longest silence`)
