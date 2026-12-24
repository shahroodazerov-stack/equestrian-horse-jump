// The man at the loudspeakers: who comes in, what the round was, and that all of it has
// been recorded for the riders, horses and nations of the game.
import {strict as assert} from 'node:assert'
import {existsSync,readFileSync} from 'node:fs'
import {nations} from '../../content/people'
import {Announcer,entry,forms,result,type Told} from '../../web/show/ring/announcer'
import type {Call} from '../../web/show/ring/lines'
import type {Situation} from '../../web/show/situation'
import {Shelf} from '../../web/show/voice/shelf'
import {field} from '../../web/show'
import {coursesAt,stops,visit} from '../../content/circuit'

const sit=(stage:string,pos:number,of:number)=>({class:{stage},start:{pos,of},rider:{name:'Clara Heller',nation:'GER'},horse:{name:'Thalia'}} as unknown as Situation)
assert.equal(entry(sit('first',3,20))[0],'ride');assert.equal(entry(sit('first',20,20))[0],'last');assert.equal(entry(sit('jumpoff',4,4))[0],'again');assert.equal(entry(sit('only',1,1))[0],'ride')
const said=(status:number,score:number,time:number,stage='only',leads=false)=>{const q=result({status,score,time},70,stage,leads);return q&&q[0]}
assert.deepEqual([said(1,0,66),said(1,0,66,'only',true),said(1,0,66,'first',true),said(1,4,66),said(1,1,70.4),said(1,3,72.1),said(1,7,72.1),said(2,0,30),said(6,0,30),said(8,0,30)],['clear','lead','off','faults','one','over','faults','out','gone',undefined])

const list='public/sound/voice/index.json'
if(existsSync(list)){
 const shelf=new Shelf();shelf.fill(JSON.parse(readFileSync(list,'utf8')));const man=new Announcer(shelf,{})
 const full=(call:Call,told:Told,where:string)=>{const p=shelf.find('ring',forms(call,told)[0]);assert.ok(p,`${where} is not recorded: ${call}`);const l=man.long(call,told)!;assert.ok(l>.6&&l<8,`${where}: ${l}`);return l}
 let long=0,n=0
 for(const site of stops.keys()){
  const c=visit(coursesAt(site)[0],site,0,stops[site].sand)
  for(const q of field(c,0,1,undefined))for(const call of ['ride','last','again','third'] as Call[]){const told={country:nations[q.team].country,rider:q.name,horse:q.horse};long=Math.max(long,call==='third'?0:full(call,told,`${q.name}, ${q.horse}`));full(call,told,q.name);n++}
 }
 for(let t=3200;t<14000;t+=37)full('clear',{time:(t/100).toFixed(2)},`${t/100} seconds`)
 for(const f of [1,2,3,4,5,8,9,12,13,16,20,24,28])full('faults',{faults:f,time:'75.20'},`${f} faults`)
 for(const c of ['out','gone','off','one'] as Call[])full(c,{time:'70.00'},c)
 // A name that nobody has recorded: he does without it.
 assert.ok(man.long('ride',{country:'Canada',rider:'Qwert Zuiop',horse:'Thalia'}));assert.equal(man.long('ride',{country:'Atlantis',rider:'Qwert Zuiop'}),undefined)
 console.log(n,'calls, the longest way in takes',long.toFixed(1),'s');assert.ok(long<7.6)
}
console.log('announcer ok')
