// What he blows out in the picture one hears as well: before the bell, at what he looks at, in a canter that swings and on the
// long rein behind the finish. Never twice for one breath, and no horse is a steam engine.
import assert from 'node:assert/strict'
import {coursesAt} from '../../content/circuit'
import {Happens as H,St,stateSize} from '../../content/ride-events'
import {ridden} from '../../tools/shoot/scripted'
import {good} from '../../web/horse/jump-form'
import {follow} from '../../web/horse/life'
import {blank,type Way} from '../../web/horse/reactions'
import {styles} from '../../web/horse/style-table'
import {Impacts} from '../../web/impacts'
import {empty} from '../../web/sim'

const wayOf=(h:number)=>({mood:blank(),form:good,manner:styles[h],seed:h,ease:0,back:{}}) as unknown as Way
type Heard={tick:number,how:string,level:number}
const hear=(fx:Impacts,s:Float32Array,way:Way,list:Heard[])=>{const n=fx.hits.length;fx.blows(s,way.mood.puff);for(const h of fx.hits.slice(n))list.push({tick:s[0],how:h.how!,level:h.level})}

// A round, with everything else that comes out of his nose.
const run=ridden({rider:'good',site:5,seed:3}),s=run.s,c=run.course,fx=new Impacts(),way=wayOf(2),heard:Heard[]=[],told:number[]=[]
run.seek(0)
for(let t=1;t<run.rec.ticks;t++){
 run.step(empty());let n=fx.hits.length;for(const e of run.rec.events)if(e.tick===t)fx.event(e as never,c,s)
 fx.step(c,s);if(fx.hits.slice(n).some(h=>h.how==='blow'||h.how==='snort'))told.push(t)
 if(t%2)continue
 follow(way,{events:run.rec.events,c,version:run.rec.version,steps:run.rec.steps},s,t/120,run.leanAt());hear(fx,s,way,heard)
}
const a_minute=heard.length/run.rec.ticks*7200
assert(a_minute>3&&a_minute<18,`he blows ${a_minute.toFixed(0)} times a minute`)
for(const h of heard)assert(!told.some(t=>t<=h.tick&&h.tick-t<150),`the same breath twice, tick ${h.tick}`)
heard.forEach((h,i)=>assert(!i||h.tick-heard[i-1].tick>=150,'two in one breath'));assert(heard.every(h=>h.level<.06),'louder than a fence')

// Standing before the bell, and after the finish: he comes to a walk, and then it all comes out of him, once.
const still=()=>{const s=new Float32Array(stateSize);s[8]=1;s[11]=1;s[15]=15;s[19]=-1;s[24]=1;s[St.Tank]=1;return s}
const paris=coursesAt(5)[0],over=[0,2,5].map(h=>{
 const s=still(),way=wayOf(h),fx=new Impacts(),list:Heard[]=[];s[6]=1;s[4]=1.5;s[24]=paris.g.length-1
 for(let t=1;t<1500;t++){s[0]=t;follow(way,{events:[{type:H.Finish,tick:1}],c:paris,version:26} as never,s,t/120,0);hear(fx,s,way,list)}
 return list.filter(h=>h.tick>600&&h.tick<840).length
})
assert.deepEqual(over,[1,1,1],'behind the finish: '+over)
// A page that has been cleared, a rider on the ground: nothing.
{const s=still(),fx=new Impacts();s[0]=50;fx.blows(s,1);assert.equal(fx.hits.length,1);fx.clear();s[0]=60;fx.blows(s,1);assert.equal(fx.hits.length,1);fx.clear();s[St.Down]=1;fx.blows(s,1);assert.equal(fx.hits.length,0)}
console.log(`${heard.length} breaths that one hears in ${(run.rec.ticks/120).toFixed(0)} s, ${heard.filter(h=>h.how==='snort').length} of them snorts, and one behind the finish`)
