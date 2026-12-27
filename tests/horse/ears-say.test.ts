// What the ears of a ridden horse say (web/horse/ears-say.ts), in a whole round and out of the controls that the ride keeps: a leg
// brings one back within .15 s and lets it go again, both lock on to the fence five strides before it and stay, who doubts keeps
// one with his rider, and in between they are never both still for more than a second and seldom alike.
import assert from 'node:assert/strict'
import {asks,idles,locks,says,since} from '../../web/horse/ears-say'
import {follow} from '../../web/horse/life'
import {blank,type Mood,type Way} from '../../web/horse/reactions'
import {styles} from '../../web/horse/style-table'
import {St} from '../../content/ride-events'
import {empty} from '../../web/sim'
import {ridden} from '../../tools/shoot/scripted'

const names=['Thalia','Orion','Sienna','Selene','Mistral','Vesper']
let locked=0,strides=0,fences=0
for(const rider of ['good','beginner']){
 const run=ridden({rider,seed:1}),way={mood:blank(),manner:styles[0],seed:0,ease:0,back:{}} as unknown as Way,ride={events:run.rec.events,c:run.course,version:run.rec.version,steps:run.rec.steps},seen:{e:number[],s:Float32Array}[]=[]
 assert(run.rec.version>=since)
 for(let t=1;t<run.rec.ticks;t++){run.step(empty());follow(way,ride as never,run.s,t/120,run.leanAt());seen[t]={e:[...way.mood.ears],s:run.s.slice()}}
 // The same again out of the middle, backwards.
 for(const t of [3000,2000,900]){run.seek(t);follow(way,ride as never,run.s,t/120,run.leanAt());assert.deepEqual([...way.mood.ears],seen[t].e,'a replay shows other ears')}
 for(const e of run.rec.events)if(e.type===3){
  // From how far on both are up, without a break. How many strides that is the core says by the length of the last ones.
  let i=e.tick-2;while(i>0&&seen[i].s[19]<0&&Math.min(...seen[i].e)>.6)i--
  const far=seen[i+1].s,g=run.course.g[e.index!],before=run.rec.events.filter(q=>q.type===12&&q.tick<e.tick).at(-1)?.tick??0;fences++
  if((e.tick-before)/120<3.4)continue
  const m=Math.hypot(g.p[0]-far[1],g.p[1]-far[2]);strides+=(m-2)/3.5;locked++
 }
}
strides/=locked;console.log(`both ears on the fence from ${strides.toFixed(1)} strides on (${locked} of ${fences} fences)`)
assert(locked>=4&&strides>3.6&&strides<6.2,`they lock on ${strides.toFixed(1)} strides before the fence`)

// The leg of today and the leg of old, somewhere on the way where no fence has him, on each of the six.
{const run=ridden({rider:'good',seed:1,most:400});run.seek(300);let wait=0
 for(const h of [0,1,2,3,4,5])for(const input of [[0,0,0,.4,0,0,0,0,1,1],[0,0,0,.4,0,8,0,0]])for(const at of [900,1337,2210]){
  const none=[0,0,0,.4,0,0,0,0,0,0],steps=[{tick:0,input:none},{tick:at,input},{tick:at+12,input:none}]
  const ears=(t:number)=>{const s=run.s.slice();s[0]=t;s[2]-=80;s[19]=-1;s[St.ReinL]=s[St.ReinR]=.4;const m=blank();says(m,s,{c:run.course,version:33,steps,events:[],clock:t/120,seed:h,manner:styles[h],free:1,felt:[0,0],cross:0,land:9});return m.ears}
  let i=0;while(i<30&&ears(at+i)[1]>-.6)i++;wait=Math.max(wait,i);assert(i<18,`${names[h]} takes ${(i/120).toFixed(2)} s to hear the leg`)
  for(let t=at+18;t<at+66;t++)assert(ears(t)[1]<-.6&&ears(t)[0]>.2,`${names[h]} does not listen for half a second`)
  const idle=idles((at+110)/120,h,styles[h]);assert(Math.abs(ears(at+110)[1]-idle[1])<1e-6,'and never goes back to what he did')
 }
 console.log(`an ear is with the leg after ${(wait/120).toFixed(2)} s at the latest`)}

// He doubts, five metres from it, both ears would be on it: one goes back and stays there.
{const run=ridden({rider:'good',seed:1});run.seek(1000);const at=(doubt:number)=>{const s=run.s.slice();s[St.Wavers]=doubt;const m=blank();says(m,s,{c:run.course,version:33,steps:undefined,events:[],clock:8,seed:0,manner:styles[0],free:1,felt:[0,0],cross:0,land:9});return m.ears}
 assert(Math.min(...at(0))>.8);assert(at(.3)[1]<-.6&&at(.3)[0]>.8,'one does not see that he doubts');assert(at(.12)[1]<.55)
 // A hard hand hurts, a held one does not. And who is cross has said it already.
 const hand=(r:number,cross=0)=>{const s=run.s.slice();s[St.ReinL]=s[St.ReinR]=r;s[2]-=60;const m:Mood=blank();m.ears=[-.2,-.9];says(m,s,{c:run.course,version:33,steps:undefined,events:[],clock:8,seed:0,manner:styles[0],free:1,felt:[0,0],cross,land:9});return m.ears}
 assert(Math.max(...hand(.98))<-.7&&Math.max(...hand(.75))>.2);assert.deepEqual(hand(.6,.8),[-.2,-.9])}

// One in two of the legs of a rider who has it on in every stride. The old controls count as well.
{const steps=[{tick:0,input:[0,0,0,0,0,0,0,0,0,0]}];for(let t=200;t<2000;t+=70)steps.push({tick:t,input:[0,0,0,0,0,0,0,0,1,1]},{tick:t+20,input:steps[0].input});let heard=0,all=0;for(let t=300;t<2000;t+=70){all++;if(asks(steps,t+5,3).some(x=>Math.abs(x-(t+5-(200+70*Math.floor((t+5-200)/70)))/120)<1e-6))heard++}
 assert(heard>.25*all&&heard<.75*all);assert.equal(asks([{tick:0,input:[0,0,0,0,0,0]},{tick:50,input:[0,0,0,0,0,1]}],60,1).length,1)}

// In between: six horses, two minutes each.
const front=styles.map((of,h)=>{
 let still=0,most=0,alike=0,ahead=0,rider=0,was=idles(0,h,of),k=0
 for(let t=0;t<120;t+=1/60){const e=idles(t,h,of);k++;if(Math.abs(e[0]-was[0])+Math.abs(e[1]-was[1])>.35){still=0;was=e}else still+=1/60;most=Math.max(most,still);if(Math.abs(e[0]-e[1])<.2)alike++;if(e[0]>.3)ahead++;if(Math.min(...e)<-.6)rider++;assert(Math.max(...e)>-.45,`${names[h]} lays both back for nothing`)}
 console.log(names[h].padEnd(8),`never still for longer than ${most.toFixed(2)} s, alike ${(100*alike/k).toFixed(0)} %, ahead ${(100*ahead/k).toFixed(0)} %, one with the rider ${(100*rider/k).toFixed(0)} %`)
 assert(most<1.1,`${names[h]} holds both still for ${most.toFixed(2)} s`);assert(alike/k<.5);return ahead/k
})
assert(front[2]>front[4]+.12,'a pony and a cob have the same ears')
