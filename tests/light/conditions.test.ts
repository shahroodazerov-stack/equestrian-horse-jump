// The weather record: the same on every machine, dry where there is none, and
// at every moment a function of the record and the time alone.
import assert from 'node:assert/strict'
import {stops,visit,coursesAt,groundsAt} from '../../content/circuit'
import {lands,trails} from '../../content/country'
import {placeAt} from '../../content/season-plan'
import {climates,climateOf,placeOf} from '../../content/climate'
import {intro} from '../../content/courses'
import {hash} from '../../web/sim'
import {checkedConditions,conditionsOf,drying,dry,everWet,footingOf,forecast,kept,soaking,weather,weatherAt,wetAt,type Conditions} from '../../web/light/conditions'

// The rain comes and goes with the length of a class, so the table below belongs to the courses it was written with.
const at=(site:number,evening=false)=>visit((groundsAt(site)[1]??coursesAt(site))[0],site,0,stops[site].sand,false,evening)
// Paris has two rings, the one of today and the one before.
const places=[...new Set([...stops.map((_,i)=>placeAt(i).id),...lands.map(l=>l.id)])]
assert.deepEqual([...places].sort(),Object.keys(climates).sort(),'one row for every place and no other')
assert.equal(places.length,40)
stops.forEach((_,i)=>assert.equal(placeOf(at(i)),placeAt(i).id))
for(const [id,k] of Object.entries(climates)){
 for(const n of [k.cloud,k.rain,k.mist,k.turn])assert(Number.isInteger(n)&&n>=0&&n<=100,id)
 assert(k.month>=1&&k.month<=12&&k.hours.every(h=>h>=5&&h<=22),id)
 if(k.hall)assert(!k.rain&&!k.mist&&!k.wind[0],id)
}

// No record is dry, still and clear.
assert.equal(conditionsOf(intro),dry);assert.equal(forecast(intro,5),dry)
assert(Object.isFrozen(dry)&&Object.isFrozen(dry.wind)&&!everWet(dry))
assert.deepEqual(weatherAt(dry,300),{...weather()})
for(const sand of [true,false])assert.deepEqual(footingOf(dry,300,sand),{deep:0,slick:0,splash:0})

// A few forecasts by heart. If these change, every stored seed means other weather. The wind blows from where it does in the
// town: Dublin's ring is ridden from the Anglesea side now, so the same wind meets the rider from the other side,
// and Rotterdam's ring lies as it does in the wood of Kralingen.
const known:[string,number,Conditions][]=[
 ['dublin',2,{seed:2,hour:16,cloud:0.74,rain:0,wet:0,mist:0,wind:[4.4,1.61]}],
 ['dublin',7,{seed:7,hour:16,cloud:0.74,rain:0,wet:0.56,mist:0,wind:[3.8,1.41],change:{from:42,to:84,rain:0,cloud:0.39}}],
 ['rotterdam',12,{seed:12,hour:9,cloud:0.61,rain:0,wet:0,mist:0,wind:[4.1,-2.84],change:{from:9,to:39,rain:0.49,cloud:0.85}}],
 ['hamburg',2004,{seed:2004,hour:9,cloud:0.75,rain:0.57,wet:0.75,mist:0,wind:[4.2,1.22]}],
 ['athens',1,{seed:1,hour:15.5,cloud:0.09,rain:0,wet:0,mist:0,wind:[5.4,0.02]}],
 ['geneva',1,{seed:1,hour:15,cloud:0.58,rain:0,wet:0,mist:0,wind:[0,0]}],
 ['autumn',4,{seed:4,hour:15.5,cloud:0.75,rain:0.24,wet:0.49,mist:0.75,wind:[2.2,0.19]}],
 ['shore',4294967295,{seed:4294967295,hour:18,cloud:0.49,rain:0,wet:0,mist:0,wind:[5.2,1.4],change:{from:114,to:172,rain:0,cloud:0.84}}]
]
for(const [id,seed,w] of known){const c=trails.find(t=>t.land===id)??at(stops.findIndex((_,i)=>placeAt(i).id===id));assert.deepEqual(forecast(c,seed),w,id+seed)}

const wetShare:Record<string,number>={}
const rides=[...stops.map((_,i)=>at(i)),...trails]
for(const c of rides){
 const k=climateOf(c)!;let wet=0
 for(let seed=0;seed<400;seed++){
  const w=forecast(c,seed*7919)
  assert.deepEqual(w,forecast(c,seed*7919))
  // Through a save and back, without a change. The course keeps its hash.
  assert.deepEqual(checkedConditions(JSON.parse(JSON.stringify(w))),w)
  if(!seed)assert.equal(hash({...c,conditions:w} as typeof c),hash(c))
  if(w.change)assert(Number.isInteger(w.change.from)&&w.change.to>w.change.from&&w.change.from>0&&w.change.from<c.limit,c.id)
  if(k.hall)assert(!everWet(w)&&!w.mist&&!w.wind[0]&&!w.change)
  wet+=+everWet(w)
 }
 wetShare[placeOf(c)!]=wet/400
}
for(const id of ['doha','alula','paris','geneva'])assert(wetShare[id]<.05,id+wetShare[id])
for(const id of ['dublin','hickstead','rotterdam','hamburg'])assert(wetShare[id]>.25,id+wetShare[id])
assert.notDeepEqual(forecast(at(3),1),forecast(at(3),2));assert.notDeepEqual(forecast(at(3),1),forecast(at(1),1))
assert.equal(forecast(at(3,true),1).hour,climates.dublin.hours[1])

// Wetness: no jump, the direction of the rain, and the same as adding it up in small steps.
const tick=1/120
const worst={step:0,off:0}
const cases:Conditions[]=[
 {...dry,rain:1},{...dry,rain:.15},{...dry,wet:.9},{...dry,wet:.9,rain:.1},
 {...dry,change:{from:20,to:50,rain:1,cloud:1}},{...dry,wet:.8,rain:.7,change:{from:15,to:60,rain:0,cloud:.2}},
 {...dry,wet:.6,change:{from:0,to:0,rain:.5,cloud:1}},{...dry,rain:.3,wet:.2,change:{from:30,to:150,rain:.9,cloud:1}}]
for(const w of cases){
 let sum=w.wet,last=w.wet
 for(let i=1;i<=300*120;i++){
  const t=i*tick,rain=weatherAt(w,t-tick/2).rain,level=kept(rain)
  sum+=tick*(sum<level?(level-sum)*(rain/soaking+1/drying):-sum/drying)
  const now=wetAt(w,t)
  worst.step=Math.max(worst.step,Math.abs(now-last));worst.off=Math.max(worst.off,Math.abs(now-sum));last=now
  assert(now>=0&&now<=1)
 }
}
assert(worst.step<=1/soaking*tick*1.2,'jump '+worst.step)
assert(worst.off<.004,'off '+worst.off)
assert(wetAt({...dry,rain:1},60)>.7,'a cloudburst soaks sand within a minute')
assert(wetAt({...dry,wet:.8},120)>.7,'and it dries slowly')

// The same moment gives the same picture, whatever was looked at before.
const w=forecast(at(3),3),a=weather(),b=weather()
weatherAt(w,44,a);for(let t=0;t<90;t++)weatherAt(w,t,b);weatherAt(w,44,b);assert.deepEqual(a,b)
for(const c of rides)for(let seed=0;seed<40;seed++){
 const q=forecast(c,seed)
 for(const t of [-5,0,13.7,60,400]){
  const n=weatherAt(q,t);for(const v of [n.rain,n.wet,n.cloud,n.mist])assert(v>=0&&v<=1);assert(n.gust>=0&&n.gust<=n.wind*1.6+1e-9)
  for(const sand of [true,false]){const f=footingOf(q,t,sand);assert([f.deep,f.slick,f.splash].every(v=>v>=0&&v<=1))}
 }
}

// Saves: absent stays absent, a broken record is refused, stray fields go.
assert.equal(checkedConditions(undefined),undefined)
for(const x of [null,{},{...dry,rain:2},{...dry,wet:NaN},{...dry,seed:-1},{...dry,wind:[1]},{...dry,change:{from:9,to:3,rain:0,cloud:0}},{...dry,change:null}])assert.throws(()=>checkedConditions(x))
assert.deepEqual(checkedConditions({...dry,stray:1,rain:.123456}),{...dry,rain:.12})
console.log('conditions ok: 40 places, largest step a tick',worst.step.toExponential(1),'closed form off by at most',worst.off.toFixed(4))
