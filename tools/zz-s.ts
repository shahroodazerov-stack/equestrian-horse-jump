import {readFileSync} from 'node:fs'
import {trails} from '../content/country'
import {coursesAt} from '../content/circuit'
import {Run} from '../web/run'
import {coreFile} from '../web/riding-core'
import {packAssists} from '../content/ride-events'
import {empty} from '../web/sim'
const wasm=new WebAssembly.Module(readFileSync('public/'+coreFile(33)))
for(const [c,gait,from] of [[trails[3],4,8],[trails[3],3,8],[trails[2],4,6],[coursesAt(5)[0],3,4]] as const)for(const turn of [true,false])for(const hand of [.25,.5,1]){
 const run=new Run(wasm,c,0,0,0,0,undefined,{version:33}),s=run.s;run.follow=false;(run as any).steadies=false;const o:string[]=[],w:string[]=[]
 while(s[0]<120*(from+4)&&!run.finished){const k=empty();k[6]=packAssists({eye:0,takeOff:true,balance:true,seat:true,turn} as never);if(s[5]<gait&&s[0]%60===0)k[5]|=1;k[0]=s[0]>=120*from&&s[0]<120*(from+2.5)?hand:0;run.step(k);if(s[0]>120*from&&s[0]%24===0)o.push((s[32]*57.3).toFixed(0)+(s[19]>=0?'^':'')),w.push(run.rec.steps.at(-1)!.input[0].toFixed(2))}
 console.log(c.land??'Paris','v',s[4].toFixed(1),'help',turn,'hand',hand,'|',o.join(' '),'| hand', [...new Set(w)].join())}
