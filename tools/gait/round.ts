// The gait laboratory of tools/gaits.ts on a ride that is really ridden, on the riding of today: every whole
// stride between two fences is measured by itself, joint by joint, and the middle one of them all is printed
// beside the real range. tools/gaits.ts itself has a horse on a straight line with nobody's hands on him.
//   npx tsx tools/gait/round.ts                      a good rider in Paris, and the ride on the flat for walk and trot
//   npx tsx tools/gait/round.ts '{"ring":1,"seed":2,"style":3}'
import {newest} from '../../web/riding-core'
import {follow} from '../../web/horse/life'
import {styles} from '../../web/horse/style-table'
import type {Run} from '../../web/run'
import {mare} from '../../tests/rig-canvas'
import {known,measure,print,study,type Result,type Sample} from '../gaits'
import {ridden} from '../shoot/scripted'
import {ridden as onTheFlat} from './flat'
const {pair}=await import('../../web/pair')
// The middle of numbers, of lists and of tables of numbers alike. Words are those of the first.
export function middle<R>(all:R[]):R{
 const a=all[0] as any
 if(typeof a==='number'){const v=(all as number[]).slice().sort((x,y)=>x-y);return v[v.length>>1] as R}
 if(Array.isArray(a))return a.map((_,i)=>middle(all.map(q=>(q as any)[i]))) as R
 if(a&&typeof a==='object')return Object.fromEntries(Object.keys(a).map(k=>[k,middle(all.map(q=>(q as any)[k]))])) as R
 return a
}
// What he has gone on by from the beginning of a stride to its end is no movement of the stride: a horse that is just being
// taken back, or that leans into a turn, would be measured as one that pumps.
const drift=['trunk','pelvis','neck','face','withers','croup','middle','head'] as const
function level(cut:Sample[],n:number){
 const by=(f:(q:Sample)=>number)=>(f(cut[n])-f(cut[0]))/n,flat=drift.map(k=>by(q=>q[k])),rear=(['roll','yaw','bend','whole','swing','ribs','loin','croup','withers'] as const).map(k=>[k,by(q=>q.rear[k])] as const)
 return cut.map((q,i)=>({...q,...Object.fromEntries(drift.map((k,j)=>[k,q[k]-flat[j]*i])),rear:{...q.rear,...Object.fromEntries(rear.map(([k,d])=>[k,q.rear[k]-d*i]))}}))
}
export async function strides(run:Run,gait:number,{style=0,from=0,to=Infinity,slow=0,fast=99}={}){
 const actor=known(pair(await mare(true),0,run.course.mode,true,run.course)),s=run.s,found:{tick:number,r:Result}[]=[];actor.way.manner=styles[style]
 let all:Sample[]=[],far=0
 const close=()=>{
  const first=gait>=3&&all[0]?.lead<=0?2:0,down=all.flatMap((q,k)=>k&&q.mask>>first&1&&!(all[k-1].mask>>first&1)?[k]:[])
  // The feet of the last beats stand on into the next stride.
  for(let i=1;i<down.length;i++){const one=down[i]-down[i-1],end=down[i]+Math.round((gait===1?.55:.25)*one);if(all.length>end){const cut=all.slice(down[i-1]-1,end);found.push({tick:cut[0].tick,r:study(level(cut,one))})}}
  all=[]
 }
 for(let t=from;t<Math.min(to,run.rec.ticks);t++){
  run.seek(t);far+=s[4]/120
  const goes=gait>=3?s[6]>=3:s[6]===gait
  if(!goes||s[19]>=0||s[136]>=0&&s[136]<2.4||s[4]<slow||s[4]>fast||all.length&&all[0].lead*s[8]<0){close();continue}
  follow(actor.way,{events:run.rec.events,c:run.course,version:run.rec.version,steps:run.rec.steps,start:run.rec.start},s,s[0]/120,run.leanAt())
  actor.pose(s,t/120,0,run.landingAt(),false,run.prepared,run.leanAt(),run.lookAt(),run.rec.version,run.shoesAt());actor.root.updateMatrixWorld(true)
  if(run.sinceTouchdown(s)>1.2||gait<3)all.push(measure(actor,s,far));else close()
 }
 close();return found
}
if(process.argv[1]?.endsWith('round.ts')){
 const o=JSON.parse(process.argv[2]??'{}'),flat=onTheFlat({version:o.version??newest(0),plan:'slow'}),round=ridden({rider:'good',ring:5,seed:1,version:o.version??newest(0),...o})
 for(const [name,run,gait,w] of [['walk',flat,1,{slow:1.2}],['trot',flat,2,{slow:2.4}],['canter',round,3,{to:o.to??5000,slow:5.2,fast:6.6}]] as const){
  const l=await strides(run,gait,{style:o.style??0,...w});if(!l.length){console.log(name,'has no whole strides');continue}
  print(name,middle(l.map(q=>q.r)));console.log('  the middle of',l.length)
 }
}
