// The one thing the trainer says in the lane before a great class: it has to be true, and it
// has to be recorded. SAY=1 prints a word for every place.
import {strict as assert} from 'node:assert'
import {coursesAt,stops,visit} from '../../content/circuit'
import {Ends} from '../../content/ride-events'
import type {Round,Spot} from '../../web/career/facts'
import type {Situation} from '../../web/show/situation'
import {choose,wordInLane,type Past} from '../../web/show/trainer/lane'
import {hers,script} from '../../web/show/trainer/words'
const known=new Set(script().map(q=>q.text)),said=new Set<string>()
const sit=(stage:Situation['class']['stage'],pos:number,of:number,went:[number,boolean?][]=[])=>({show:{city:'Paris'},class:{stage},start:{pos,of},went:went.map(([faults,out])=>({name:'x',horse:'y',faults,time:40,...(out?{out}:{})}))}) as unknown as Situation
const round=(q:Partial<Round>={}):Round=>({at:60,k:'round',place:'x',level:1,cls:'grandprix',tall:140,stage:0,h:1,fresh:90,end:Ends.Complete,faults:0,time:70,limit:80,...q})
const spot=(kind:Spot['kind'],q:Partial<Spot>={}):Spot=>({n:5,kind,...q})
const past=(...rounds:Round[]):Past=>({rounds,results:[]})
const c=visit(coursesAt(5)[0],5,0,stops[5].sand),first=sit('first',3,20,[[0],[4]]),is=(p:Past|undefined,k:string,s=first)=>assert.equal(choose(s,c,p)[0],k)
// The jump-off, by who is clear and who is still to come.
is(undefined,'lead',sit('jumpoff',1,6));is(undefined,'open',sit('jumpoff',3,6,[[4],[0,true]]));is(undefined,'chase',sit('jumpoff',3,6,[[4],[0]]))
is(undefined,'only',sit('jumpoff',6,6,[[4]]));is(undefined,'final',sit('jumpoff',6,6,[[0]]))
// What this horse has done before. A fall comes before a stop, a habit before a single rail.
is(past(round({fell:spot('oxer'),stops:[spot('oxer')]})),'fell');is(past(round({stops:[spot('oxer')],end:Ends.Complete,faults:4})),'stopped')
is(past(round({faults:4,rails:[spot('oxer')]}),round(),round({faults:4,rails:[spot('oxer',{last:1})]})),'oxer')
is(past(round({faults:4,rails:[spot('upright',{last:1})]})),'last');is(past(round({faults:2,late:2})),'late');is(past(round()),'clear')
is({rounds:[round()],results:[{pos:1} as Past['results'][number]]},'won');is({...past(round()),fresh:30},'tired');is({...past(round()),seen:8},'seen')
// She does not speak of water where there is none.
const wet=past(round({faults:4,rails:[spot('water')]}),round({faults:4,rails:[spot('water')]}))
for(const site of stops.keys())for(const [k,plain] of coursesAt(site).entries()){
 const q=visit(plain,site,0,stops[site].sand);if(q.mode!==0&&q.mode!==3||q.land)continue
 assert.equal(choose(first,q,wet)[0]==='water',q.g.some(g=>g.k===2||g.k===6),q.name)
 for(const [p,s] of [[undefined,first],[wet,first],[undefined,sit('jumpoff',2,5,[[0]])]] as const){
  const [word,n]=choose(s,q,p),text=wordInLane(s,q,p);said.add(text)
  assert.ok(known.has(text)&&known.has(hers(text)),`not on the list: ${text}`);assert.ok(!text.includes('#'),text)
  if(n)assert.ok(q.g.some(g=>g.num===n),`${q.name}: there is no number ${n}`)
  if(process.env.SAY&&!k)console.log(stops[site].city,word,text)
 }
}
assert.ok(said.size>12,`${said.size} different words`);console.log(`lane ok, ${said.size} different words`)
