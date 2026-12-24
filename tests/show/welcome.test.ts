// The loudspeakers over the arena before a ride: every kind of class says what is asked in
// it, once, and never over anybody else.
import {strict as assert} from 'node:assert'
import {existsSync,readFileSync} from 'node:fs'
import {coursesAt,stops,visit} from '../../content/circuit'
import {lands} from '../../content/country'
import {twoRounds} from '../../web/show'
import {fromSingle} from '../../web/show/from-single'
import {fromTrail} from '../../web/show/from-trail'
import {Announcer,forms,type Told} from '../../web/show/ring/announcer'
import type {Call} from '../../web/show/ring/lines'
import {news,Welcome} from '../../web/show/ring/welcome'
import type {Course} from '../../content/courses'
import type {Situation} from '../../web/show/situation'
import {Shelf} from '../../web/show/voice/shelf'

const you={name:'Elena Vardis',team:'GRE',horse:'Thalia'},names=(s:Situation,c:Course)=>news(s,c).map(n=>n[0]).join(' ')
const text=([call,told]:[Call,Told])=>forms(call,told)[0]?.join(' ')
const all:{s:Situation,c:Course}[]=[]
for(const site of stops.keys())for(const q of coursesAt(site)){
 if(q.mode===1)continue
 const c=visit(q,site,0,stops[site].sand),two=twoRounds(c);all.push({c,s:fromSingle(c,0,you,[],two?'first':'only')!})
 if(two)all.push({c,s:fromSingle(c,0,you,[],'jumpoff',{time:60,limit:70})!})
}
for(const {c,s} of all)assert.equal(names(s,c),{first:'open ground through',only:'open single',jumpoff:'decider',second:'open'}[s.class.stage],c.id)
const some=all.find(q=>q.s.class.stage==='first')!;for(const n of news(some.s,some.c))console.log(text(n))
// A round of a class whose placing is settled later has no numbers, and neither has the country.
assert.equal(names({...some.s,class:{...some.s.class,stage:'second'}},some.c),'open')
const land=lands[0],wild={...some.c,land:land.id,mode:2} as Course,trail=fromTrail(wild,0,you,[])!
assert.equal(names(trail,wild),'open');assert.ok(text(news(trail,wild)[0])!.endsWith(land.city+'.'),'a park is no class')

// How it is said: after a moment of quiet, one after the other, once for each class.
const said:string[]=[];let busy=0,on=true
const voice={say(c:Call){said.push(c);busy=4},long:()=>4 as number|undefined,get speaking(){return busy>0}}
const w=new Welcome(voice,()=>on)
const page=(seconds:number,c=some.c,s:Situation|undefined=some.s)=>{said.length=0;busy=0;const at:number[]=[];for(let t=0;t<seconds;t+=.05){const n=said.length;busy=Math.max(0,busy-.05);w.step(t,c,()=>s);if(said.length>n)at.push(t)}return at}
const at=page(30);assert.deepEqual(said,['open','ground','through']);assert.ok(at[0]>=3&&at[1]-at[0]>5&&at[2]-at[1]>5,at.join())
page(30);assert.deepEqual(said,[],'the same class again')
page(6,some.c,{...some.s,class:{...some.s.class,name:'Friday'}});assert.deepEqual(said,['open'])
page(30,some.c,{...some.s,class:{...some.s.class,name:'Friday'}});assert.deepEqual(said,[],'and nothing that was left over')
page(30,some.c,{...some.s,class:{...some.s.class,stage:'jumpoff'}});assert.deepEqual(said,['decider'])
on=false;page(30,some.c,{...some.s,class:{...some.s.class,name:'Saturday'}});assert.deepEqual(said,[])
on=true;page(30,some.c,{...some.s,class:{...some.s.class,name:'Saturday'}});assert.equal(said.length,3,'the voices were off before')
page(30,some.c,undefined);assert.deepEqual(said,[],'a class that nobody knows')

const list='public/sound/voice/index.json'
if(existsSync(list)){
 const shelf=new Shelf();shelf.fill(JSON.parse(readFileSync(list,'utf8')));const man=new Announcer(shelf,{})
 const missing=new Set<string>();let long=0
 for(const {c,s} of all)for(const n of news(s,c)){const l=man.long(...n);if(l===undefined||!shelf.find('ring',forms(...n)[0]))missing.add(text(n)!);long=Math.max(long,l??0)}
 console.log(all.length,'classes, the longest notice takes',long.toFixed(1),'s, not recorded:',missing.size,[...missing].slice(0,6))
 assert.ok(long<9)
}
console.log('welcome ok')
