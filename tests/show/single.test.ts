// The classes that are settled in one round: everybody gets an introduction and
// a last word, and both agree with the list of results.
import {strict as assert} from 'node:assert'
import {empty} from '../../web/sim'
import {field} from '../../web/show'
import {comment} from '../../web/show/commentary'
import {fromSingle} from '../../web/show/from-single'
import {en} from '../../web/show/lines/en'
import {read} from '../../web/show/moments'
import {stops} from '../../content/circuit'
import {again,klass} from './rides'
const counts=/[Cc]lear rounds|\b(?!is\b)\w+ clear( so far|, (and|so))|clears(?! the water)/

let rounds=0,led=0,counted=0
for(const site of stops.keys())for(const r of klass(site,site%2+1,2,site+5)){
 const s=fromSingle(r.c,r.horse,{name:'Shahrad Test',team:'CAN',horse:'Thalia'},field(r.c,r.horse,1),'only')!
 const reader=read(again(r),empty),end=reader.moments.find(m=>m.kind==='finish'||m.kind==='out')!,said=comment(en,r.c,s,site*7+rounds,reader.moments,undefined,9,8).said,where=`${r.c.name}, ${rounds}`
 assert.equal(s.start.pos,s.start.of,`${where}: you go last`);assert.equal(said[0]?.group,'who',`${where}: no introduction`)
 assert.ok(/Shahrad Test/.test(said[0].text)&&/Thalia/.test(said[0].text)||/Thalia|Shahrad/.test(said[0].text),said[0].text)
 assert.equal(new Set(said.map(q=>q.id)).size,said.length,`${where}: a line twice`)
 for(const q of said)assert.ok(!/[{}]|undefined|NaN/.test(q.text),q.text)
 if(end.kind==='finish'){
  const f=end.faults!,t=end.clock,word=said.find(q=>q.group==='end'),place=1+s.went.filter(q=>!q.out&&(q.faults<f||q.faults===f&&q.time<t)).length
  assert.ok(word,`${where}: ends in silence`);if(place===1)led++
  if(/into the lead|wins it|quicker than/i.test(word.text))assert.equal(place,1,`${where}: ${word.text}`)
  if(/clear|nothing down(?!, but)/i.test(word.text))assert.equal(f,0,`${where}: ${word.text}`)
  for(const q of said.filter(q=>q.group==='board')){
   if(/wins it|turned quicker than/.test(q.text))assert.equal(place,1,q.text)
   if(/holds on to win|had to sit there/.test(q.text))assert.ok(place>1,q.text)
  }
 }
 // On a board of names and times everybody is clear, and nobody counts them.
 for(const q of comment(en,r.c,{...s,timed:true},site*7+rounds,reader.moments,undefined,9,8).said)assert.ok(!counts.test(q.text),q.text)
 if(said.some(q=>counts.test(q.text)))counted++
 rounds++
}
assert.ok(rounds>=20&&led>0&&counted>0);console.log('single classes ok,',rounds,'rounds,',led,'won')
