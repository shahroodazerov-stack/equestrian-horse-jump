// What the rider has to see from behind, as numbers. A hand or a leg of a half already gives most of the
// sign; one hard rein brings the neck round and sends the quarters to the other side; a turn without the
// outside rein sends them into the turn; and no change of gait makes a step in the back.
import assert from 'node:assert/strict'
import {Aid,pulls,ridden,since} from '../../web/horse/aids'
import {begun,gaitsOf} from '../../web/horse/gait-trunk'
import {St} from '../../content/ride-events'
import {told,watch} from '../../web/horse/gait-change'
import {blank,type Mood} from '../../web/horse/reactions'
const state=(said:Record<number,number>={})=>{const s=new Float32Array(200);s[4]=5.8;s[5]=s[6]=3;s[7]=.4;s[10]=1.6;s[13]=.6;s[19]=-1;s[Aid.ReinL]=s[Aid.ReinR]=.5;s[Aid.Frame]=.47;for(const k in said)s[k]=said[k];return s}
const mood=(said:Record<number,number>)=>{const m=blank(),s=state(said);ridden(m,s,since,1,3,[],pulls(s));return m}
const plain=mood({}),sign=(said:Record<number,number>,k:keyof Mood)=>(mood(said)[k] as number)-(plain[k] as number)
const share:Record<string,number>={}
for(const [name,half,full,key] of [
 ['forehand',{[Aid.Forehand]:.5},{[Aid.Forehand]:.9},'neck'],['against',{[Aid.Against]:.5},{[Aid.Against]:.9},'neck'],
 ['flow',{[Aid.Flow]:.5},{[Aid.Flow]:.9},'flag'],['frame',{[Aid.Frame]:.70},{[Aid.Frame]:.85},'neck'],['strung',{[Aid.Frame]:.25},{[Aid.Frame]:.10},'neck']
] as [string,Record<number,number>,Record<number,number>,keyof Mood][]){
 const a=sign(half,key),b=sign(full,key);share[name]=a/b
 assert(Math.abs(b)>.15&&a/b>.65&&a/b<=1.001,`${name}: half an aid gives ${(100*a/b).toFixed(0)} % of ${b.toFixed(2)}`)
}
// Above nought is to the left for the neck and to the right for the quarters.
for(const [rein,to] of [[Aid.ReinL,1],[Aid.ReinR,-1]] as const){
 const m=mood({[rein]:.95});assert(m.bend*to>.45&&m.face*to>.25,'One hard rein does not bring the head round');assert(m.swing*to>.06,'The quarters do not step out to the other side')
}
// A turn at .47 g, once with the outside rein and once without.
for(const way of [1,-1]){
 const out=way>0?Aid.ReinL:Aid.ReinR,inner=way>0?Aid.ReinR:Aid.ReinL
 const good=mood({32:.8*way,13:.63,[out]:.82,[inner]:.44}),bad=mood({32:.8*way,13:0,[out]:.32,[inner]:.58})
 assert((good.bend-bad.bend)*way>.25,'Without the outside rein the neck is not bent too far');assert((bad.swing-good.swing)*way>.08,'The quarters do not come in');assert((good.aside-bad.aside)*way>.08,'The shoulder does not fall out')
}
// He falls out of the canter while his rider still asks for it, at any speed, and strikes off at any other. The core of
// 26 lets him do so between 2.3 and 5.2 m/s, so the waves of the canter no longer fade before that by the speed: they run
// out after it, by the time since then. Nothing may step: not in the tick of the change, not in those after it, not after a
// second change on top of the first, and a step back shows the same.
let step=0
for(const version of [24,since,26,told])for(const v of [2.4,3.9,4.6,5.2])for(const [from,to,then] of [[3,2,1],[2,3,2],[2,1,2],[1,2,3]]){
 const ride={},eye={},seen:number[][]=[],line=(t:number)=>{
  const gait=t<100?from:t<118?to:t<200?then:3,since_=(t-(t<100?-900:t<118?100:t<200?118:then===3?118:200))/120,s=state({0:t,4:v,5:version<26?3:gait,6:gait,7:(t*.0125+(t>=100?.5:0))%1,8:t<100?1:-1,10:1.5})
  if(version>=told){s[St.Changed]=since_;s[St.Before]=t<118?from:t<200?to:then}
  watch(eye,ride,s,version);const g=gaitsOf(s,version);return [g.walk,g.trot,g.canter,begun(s,version)]
 }
 for(let t=0;t<300;t++)seen.push(line(t))
 for(let t=1;t<300;t++)seen[t].forEach((x,k)=>step=Math.max(step,Math.abs(x-seen[t-1][k])))
 assert(from!==3||seen[99][2]>.99,'The canter is gone before it ends');assert((then===3||seen[199][2]<.01)&&seen[299][2]>.99,'One gait is still there long after the other has begun')
 for(let t=299;t>0;t-=13)line(t).forEach((x,k)=>assert(Math.abs(x-seen[t][k])<1e-9,`A step back to ${t} on ${version} shows another gait`))
}
assert(step<.06,`A change of gait makes a step of ${step.toFixed(2)}`)
console.log('Half an aid gives',Object.entries(share).map(([k,x])=>`${k} ${(100*x).toFixed(0)} %`).join(', '),`; largest step in a change of gait ${step.toFixed(3)}`)
