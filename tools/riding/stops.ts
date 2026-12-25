// How early he says that he is about to stop. For every fence at which he stopped or ran out, and for
// all at which he went, it notes from what distance and how long before he wavered (Wavers), so that a
// hand can be told in time.   N=40 npx tsx tools/riding/stops.ts
import {readFileSync} from 'node:fs'
import {Core} from '../../web/ride/core'
import {presets,St} from '../../content/ride-events'
import {coreFile,newest} from '../../web/riding-core'
import {neutral} from '../../content/horse'
import {entitled,rounds} from './round'
import {Rider,skills} from './players'
const core=new WebAssembly.Module(readFileSync(process.env.RIDE22??`public/${coreFile(newest(0))}`)),n=Number(process.env.N??40),height=Number(process.env.H??120)
for(const [who,help] of [['good','expert'],['beginner','expert'],['beginner','club'],['beginner','guided']] as const){
 const said:number[]=[],strong:number[]=[],peak:number[]=[];let stops=0,went=0,warned=0,wrong=0,quiet=0
 for(const e of rounds(height,n)){
  const run=new Core(core,e.course,{traits:{...neutral,...entitled(Math.min(height,Number(process.env.AT??height)))},fatigue:0,start:3,ground:{grip:1,deep:0},seed:e.seed,nature:1})
  const man=new Rider(e.course,{...skills[who],help:presets[help]},e.seed);let first=-1,firm=-1,most=0,last=-1,t=0
  for(;!run.state[29]&&t<120*150;t++){
   const v=run.state[St.Wavers]!;if(v>.08){if(first<0)first=t;last=t}else if(first>=0&&t-last>60){first=firm=-1;most=0}
   if(v>.35&&firm<0)firm=t;most=Math.max(most,v)
   run.step(man.ride(run.state),q=>{
    if(q.type===7){stops++;if(v<.35)quiet++;said.push(first<0?0:(t-first)/120);strong.push(firm<0?0:(t-firm)/120);peak.push(most);first=firm=-1;most=0}
    else if(q.type===3){went++;if(most>.08)warned++;if(most>.35)wrong++;first=firm=-1;most=0}
   })
  }
 }
 const m=(a:number[],p:number)=>[...a].sort((x,y)=>x-y)[Math.floor(a.length*p)]?.toFixed(2)
 console.log(`${who}/${help}: ${stops} stops. He wavers a little (.08) ${m(said,.1)} / ${m(said,.5)} / ${m(said,.9)} s before, clearly (.35) ${m(strong,.1)} / ${m(strong,.5)} / ${m(strong,.9)}, at most ${m(peak,.1)} / ${m(peak,.5)} / ${m(peak,.9)}. Not said at all ${said.filter(x=>!x).length}. He went ${went} times, ${warned} of them after he had wavered a little, ${wrong} clearly. In ${quiet} stops the sign was gone or weak at the end`)
}
