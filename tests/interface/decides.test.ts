// The one fact on the name card, in whole seasons: it stands there before every
// jump-off in which something can still be won, what it says is what the rules
// say, and it is silent before a round that decides nothing.
import assert from 'node:assert/strict'
import * as K from '../../web/career'
import {watch} from '../../web/interface/ahead'
import {moment} from '../../web/interface/decides'
import {weekend} from '../../web/interface/weekend'
import {play} from '../../tools/career/play'
const seen=new Map<string,string>();let rounds=0,said=0
const look=(at:{career:K.Career})=>{
 const w=weekend(at.career)!,p=w.parts[w.now],m=moment(w);if(!w.entered||!p){assert.ok(!m);return}
 rounds++;const lead=w.needs.find(n=>n.what==='lead'),last=w.at===w.order.length-1,final=p.stage>0&&w.parts[w.now+1]?.at!==p.at
 if(!final&&!p.big){assert.ok(!m,'a round that decides nothing');return}
 if(final&&lead)assert.ok(m,'nothing said before the last round')
 if(!m)return
 said++;const all=m.fact+' '+m.also;seen.set(m.fact.replace(/[\d.:]+\d/g,'#').replace(/^\w+ (is|are)/,'N $1'),all)
 if(lead?.what==='lead'&&lead.time!==undefined)assert.ok(m.fact.includes(watch(lead.time)),all)
 assert.equal(/wins? it/.test(m.fact),!!lead&&last,all);assert.equal(/last to go/.test(all),last,all)
 if(/clear so far|^\w+ (is|are) clear\. You/.test(m.fact)){
  const wait=new Set(w.order.slice(w.at).map(q=>q.id)),n=w.table!.rows.filter(q=>!wait.has(q.id)&&!q.rounds[p.stage].out&&!q.rounds[p.stage].faults).length
  assert.ok(n>0);if(n<4)assert.ok(m.fact.startsWith(['','One','Two','Three'][n]),`${n}: ${all}`)
 }
 for(const t of [m.fact,m.also])assert.ok(!t||/[.]$/.test(t)&&!/[—!]|undefined|NaN/.test(t),t)
}
for(const [level,seed,seasons] of [['weak',3,1],['fair',4,1],['strong',8,2]] as const)play({seed,level,seasons,on:{gate:look}} as Parameters<typeof play>[0])
assert.ok(said>20,'hardly ever said');for(const t of ['Clear and under # wins it.','Clear and under # takes the lead.'])assert.ok(seen.has(t),'never said: '+t+' of '+[...seen.keys()].join(' | '))
console.log(`${rounds} rounds, ${said} of them decide something:\n`+[...seen.values()].join('\n'))
