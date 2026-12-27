// Six horses, told apart by their canter alone, and that from behind: there the camera of the game is, and neck, nose and
// knee are hidden by the rider. Each goes a ride of his own on the riding of today. On riding 26 the trunk rocked,
// and the hips tipped and rolled, by the same amount in all six, because at the canter they hang on the feet.
import assert from 'node:assert/strict'
import {St} from '../../content/ride-events'
import {ridden} from '../../tools/shoot/scripted'
import {follow} from '../../web/horse/life'
import {calm,type Way} from '../../web/horse/reactions'
import {styles} from '../../web/horse/style-table'
import {horses} from '../../content/horses'
import {apart,behind,canter,type Sight} from '../../tools/gait/six'

const rows=await Promise.all([0,1,2,3,4,5].map(i=>canter(i))),of=(k:keyof Sight)=>rows.map(r=>r[k])
let near=Infinity,who=''
for(let i=0;i<6;i++)for(let j=0;j<i;j++){
 const d=apart(rows[i],rows[j],behind),all=Math.hypot(...d.map(x=>x[1])),clear=d.filter(x=>x[1]>=1).length,name=`${horses[j].name} and ${horses[i].name}`
 if(all<near){near=all;who=name}
 assert(clear>=2&&all>2.3,`${name} canter alike from behind (${d.map(([k,x])=>k+' '+x.toFixed(1)).join(', ')})`)
}
// Each is known for something, and stays a horse with it: no trunk rocks by more than 13 degrees and no hip tips by more than 22.
const [thalia,orion,sienna,selene,mistral,vesper]=[0,1,2,3,4,5]
const most=(k:keyof Sight,i:number)=>assert(of(k)[i]===Math.max(...of(k)),`${horses[i].name} is not the one with the most ${k}`),least=(k:keyof Sight,i:number)=>assert(of(k)[i]===Math.min(...of(k)),`${horses[i].name} is not the one with the least ${k}`)
least('rocks',orion);most('rocks',selene);most('sits',selene);most('rolls',mistral);most('tail',vesper);most('crook',vesper);least('crook',sienna)
assert(Math.max(...of('rocks'))<13&&Math.max(...of('tips'))<22&&Math.max(...of('rolls'))<16&&Math.abs(rows[thalia].crook)<2)
console.log(`Six horses, six canters, from behind as well; the nearest two are ${who}, ${near.toFixed(1)} times what a person sees`)
// Selene's own habit: her tail goes from hock to hock with every stride, and hangs still when the rider hangs on her mouth and in front of a fence.
{
 const run=ridden({rider:'good',ring:0,seed:1,horse:3}),drawn=(sways:number,lay?:(s:Float32Array)=>void)=>{
  const manner={...styles[3],sways},way:Way={form:manner,manner,mood:calm,back:{rise:0,push:0,roll:0,side:0,turn:0,across:0,tilt:0}},all:number[]=[]
  // Two strides in the middle of the way to a fence, and the last one before it.
  for(let t=2040;t<2240;t++){run.seek(t);const s=run.s.slice();lay?.(s);follow(way,{events:run.rec.events,c:run.course,version:run.rec.version,steps:run.rec.steps,start:run.rec.start} as never,s,t/120,run.leanAt());if(t>=2100)all.push(way.mood.swish)}
  return all
 },swing=(lay?:(s:Float32Array)=>void)=>{const still=drawn(0,lay),d=drawn(1,lay).map((x,i)=>x-still[i]);return Math.max(...d)-Math.min(...d)}
 const own=swing(),hard=swing(s=>{s[St.Against]=1}),near=swing(s=>{s[36]=.6})
 console.log(`her tail swings by ${own.toFixed(2)}, on a hard hand by ${hard.toFixed(2)}, before a fence by ${near.toFixed(2)}`)
 assert(styles.every((s,i)=>s.sways===(i===3?1:0))&&own>1&&hard<.1&&near<.1,'one does not know Selene by her tail')
}
