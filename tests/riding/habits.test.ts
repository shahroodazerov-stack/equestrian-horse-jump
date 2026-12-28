// What a horse takes on from his riders, from riding 34 on. A horse without a habit rides as if there were none, each habit
// makes the round worse,
// and the one right answer to it wins back a good part.
// More rounds, and what the answers cost an untaught horse, which is nothing: /docs/assists-off.md
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Core} from '../../web/ride/core'
import {Run} from '../../web/run'
import {coreFile,newest} from '../../web/riding-core'
import {packAssists,presets,St} from '../../content/ride-events'
import {neutral} from '../../content/horse'
import {clear,entitled,round,rounds} from '../../tools/riding/round'
import {Rider,skills} from '../../tools/riding/players'
const wasm=new WebAssembly.Module(readFileSync('public/'+coreFile(newest(0)))),many=96
type Act=(s:Float32Array,m:number[])=>void
// The answers. Each is what a rider on that horse is told to do, laid over what a good one does anyway.
const answers:Record<string,()=>Act>={
 // One short leg that means it, in his beat, three and a half to ten strides out, and otherwise none.
 dead:()=>{let since=9,done=-1,rest=0;return (s,m)=>{
  const left=s[St.Left]!,phase=(s[7]!%1+1)%1
  if(left>=3.5&&left<10&&s[19]!<0&&done!==s[24]){m[8]=m[9]=0;if(phase>.39&&since>1||since<.12){if(since>1)since=0;m[8]=m[9]=1;since+=1/120;if(since>=.12){done=s[24]!;since=9;rest=.1}}}else since=9
  if(rest>0){rest-=1/120;m[8]=m[9]=0}}},
 sharp:()=>(_s,m)=>{for(const i of [8,9])m[i]=Math.min(m[i]??0,.6)},
 // Taken back early, a third of a second and three to seven strides out, and let go again.
 rushes:()=>{let since=9,done=-1;return (s,m)=>{const left=s[St.Left]!;if(left>=3&&left<7&&s[19]!<0&&done!==s[24]){done=s[24]!;since=0}since+=1/120;if(since<.25){m[3]=.6;m[2]=0}else if(since<.42)m[3]=m[2]=0}},
 // Both reins go for a fifth of a second, every two seconds.
 leans:()=>{let held=0;return (s,m)=>{if(s[19]!>=0)return;held+=1/120;if(held>2&&!(s[St.Left]!>=0&&s[St.Left]!<3.5)){m[3]=0;if(held>2.2)held=0}}}
}
const habits:Record<string,number[]>={dead:[0,-1,0,0],sharp:[0,0,0,0,1],rushes:[1,0,0,0],leans:[0,0,-1,0]}
// At 1.40 m and over 96 courses: since every arena has courses of its own those at 1.30 m are kinder, and there a dead leg cost six in a
// hundred, which 64 rounds cannot tell from chance.
function count(taught:number[],answer?:()=>Act,many_=many){
 let good=0
 for(const [k,e] of rounds(140,many_).entries())good+=+clear(round(e.course,skills.good,{seed:3000+k,traits:entitled(140),help:presets.expert,taught,act:answer?.()}))
 return 100*good/many_
}
const plain=count([0,0,0,0])
// Taking back a horse that rushes costs a rail here and saves one there. Over 96 rounds that was 2 in a hundred one day and 14 the
// next, over 288 it is 14. With one that leans on the hand 96 rounds said 2 and 208 say 15.
const long:Record<string,number>={rushes:208,leans:208}
for(const [name,taught] of Object.entries(habits)){
 if(process.argv[2]&&process.argv[2]!==name)continue
 const n=long[name]??many,as=count(taught,undefined,n),told=count(taught,answers[name],n)
 console.log(`${name}: ${as.toFixed(0)} clear in 100, with the answer ${told.toFixed(0)}, untaught ${plain.toFixed(0)}`)
 assert.ok(as<plain-8,name+' is a habit that one feels');assert.ok(told>as+3,name+' has an answer that helps')
}
// Whoever rides well makes a better horse: in tune with the leg, light in the hand, upright in the turns.
if(!process.argv[2]||process.argv[2]==='well'){const well=count([0,1,1,1]);console.log(`well ridden: ${well.toFixed(0)} clear in 100`);assert.ok(well>=plain,'Good riding makes no worse horse')}
// The ride keeps what he had learned: played again it is the same, and without a habit nothing of it is written down.
const course=rounds(120,1)[0]!.course
for(const taught of [undefined,[0,0,0,0],[.6,-.5,-1,.3]]){
 const run=new Run(wasm,course,0,packAssists(presets.expert),0,3,undefined,{version:newest(0),mount:neutral,taught}),man=new Rider(course,skills.good,'3')
 while(!run.finished&&run.s[0]!<120*90)run.step(man.ride(run.s))
 const ride=run.finish(run.finished?0:6),again=new Core(wasm,course,{traits:{...neutral},ground:ride.ground,seed:ride.ground?.seed,start:3,built:ride.built,floor:ride.floor,nature:1,taught})
 assert.deepEqual(ride.taught,taught?.some(v=>v)?taught:undefined);assert.ok(again.version===34)
}
console.log('What his riders taught him: ok')
