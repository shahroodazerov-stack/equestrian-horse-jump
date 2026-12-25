// The pair beside the ride: he comes in through the gate, trots up to the jury and halts, canters round after the
// prize-giving, stands in the row and is led in at another town. Each of these is a ride of its own that nobody scores, and for
// a long time the horse did not know which. He came in with stiff ears, his croup fell by 1.6 cm in one
// tick when he went from trot to walk before the jury, and in slow motion every jump was the same good one.
// So the picture is drawn here as the game draws it, through web/horse/feature.ts and from the state alone.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Vector3} from 'three'
import {mare} from '../rig-canvas'
import {coursesAt,stops,visit} from '../../content/circuit'
import {neutral} from '../../content/horse'
import {traitsOf} from '../../content/horses'
import {pointAt} from '../../web/horse/rig-points'
import type {Way} from '../../web/horse/reactions'
import {calm} from '../../web/horse/reactions'
import {rideBehind} from '../../web/nature/run-of'
import {coreFile,newest} from '../../web/riding-core'
import type {Run} from '../../web/run'
import {Arrive} from '../../web/show/opening/arrive'
import {mark} from '../../web/show/opening/mark'
import {bare,Marcher,standing} from '../../web/show/honour/march'
import {lane} from '../../web/show/honour/place'
import {RideIn} from '../../web/show/ride-in'
import {Walk} from '../../web/career/arrival/walk'
// It asks the page for the game, and here there is none.
;(document as unknown as {getElementById:unknown}).getElementById??=()=>null
await import('../../web/horse/feature')
const {pair}=await import('../../web/pair')

const version=newest(0),core=new WebAssembly.Module(readFileSync(new URL('../../public/'+coreFile(version),import.meta.url))),body=await mare(true)
const paris=(h:number)=>visit(coursesAt(5)[0],5,h,stops[5].sand),most={croup:1.0,withers:1.0,poll:1.6,nose:1.0},said:string[]=[]
function watch(name:string,h:number,seconds:number,tick:()=>void,sample:()=>Float32Array,run:Run){
 const actor=pair(body,h,0,true,{...paris(h),entry:undefined}),way=actor.way as Way,was:Record<string,number[]>={},worst:Record<string,number>={};let ears=0,moods=0,n=0,lastEar=0
 for(let t=0;t<120*seconds;t++){
  tick();const s=sample();assert.equal(rideBehind(s),run,`${name}: this state has no ride`)
  actor.pose(s,s[0]/120,0,Infinity,false,1,run.leanAt(s),{head:0,eye:0},version,run.shoesAt(s));actor.root.position.set(0,0,0);actor.root.rotation.set(0,0,0);actor.root.updateMatrixWorld(true)
  n++;moods+=Number(way.mood!==calm);ears+=Math.abs(way.mood.ears[0]-lastEar);lastEar=way.mood.ears[0]
  for(const k of ['croup','withers','poll','nose'] as const){
   const p=pointAt(actor.horse.skeleton,k,new Vector3()),x=100*(k==='nose'?p.x:p.y),l=was[k]??=[];l.push(x);if(l.length<3)continue
   const by=Math.abs(l.at(-1)!-2*l.at(-2)!+l.at(-3)!);worst[k]=Math.max(worst[k]??0,by);assert(by<most[k],`${name}: ${k} makes a step of ${by.toFixed(2)} cm at tick ${t}, gait ${s[6]}`)
  }
 }
 assert(moods===n,`${name}: nothing goes on in him`);assert(ears>.8,`${name}: his ears do not move (${ears.toFixed(2)})`);assert.equal(way.manner,actor.way.manner)
 said.push(`${name} ${worst.croup.toFixed(2)}`);return way
}
const mount=(h:number)=>({...neutral,...traitsOf(h)})
{const c=paris(0),r=new RideIn(core,c,0,version,mount(0));watch('riding in',0,8,()=>r.tick(()=>{}),()=>r.sample(1),r.run)}
{const c=paris(5),a=new Arrive(c,0,version,mark(c)!,mount(5),core);watch('before the jury',5,9,()=>a.tick(()=>{}),()=>a.sample(1),a.run);assert(a.stands,'he never halts')}
{const c=paris(1),l=[lane(c,1),lane(c,-1)].sort((a,b)=>b.room-a.room)[0],m=new Marcher(core,bare(c),1,version,1,l,16,0);watch('the lap of honour',1,6,()=>m.tick(undefined,()=>{}),()=>m.pose.sample(m.run.s,1),m.run)}
{const c=paris(2),w=new Walk(core,c,2,version,mount(2),{from:[0,-70],yaw:0,halt:6});watch('on foot into the place',2,8,()=>w.tick(()=>{}),()=>w.sample(1),w.run)}

// In the row nobody rides, and there a hot one treads from foot to foot while a cob sleeps.
const treads=[4,5].map(h=>{
 const c=paris(h),s=standing(core,bare(c),0,version,{at:[0,0],yaw:0} as never),actor=pair(body,h,0,true,{...c,entry:undefined});let n=0,up=false
 for(let t=0;t<120*30;t+=2){s[0]=t;actor.pose(s,t/120,0,Infinity,false,1,0,{head:0,eye:0},version);const on=Math.max(...(actor.way as Way).mood.picks)>.2;if(on&&!up)n++;up=on}
 return n})
assert(treads[0]===0&&treads[1]>8,'who stands still in the row: '+treads)
console.log('Beside the ride he is the same horse. The most that the croup jumps in a tick, in cm: '+said.join(', '))
