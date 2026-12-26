import {readFileSync} from 'node:fs'
import {trails} from '../content/country'
import {Run} from '../web/run'
import {coreFile} from '../web/riding-core'
import {packAssists} from '../content/ride-events'
import {empty} from '../web/sim'
import {tuned} from '../web/ride/settle'
const wasm=new WebAssembly.Module(readFileSync('public/'+coreFile(33)));(globalThis as any).Z=[0,1.12,1];tuned.gives=tuned.leads=0
const c=trails[3],help=packAssists({eye:2,takeOff:true,balance:true,seat:true,turn:true},33),run=new Run(wasm,c,0,help,0,0,undefined,{version:33}),s=run.s;run.follow=true
let lmax=[0,0];const ev:string[]=[];while(s[0]<120*17){const k=empty();k[6]=help;if(s[5]<4&&s[0]%60===0)k[5]|=1;run.step(k,e=>{if(e.type!==1)ev.push('e'+e.type)});lmax=[Math.max(lmax[0],s[169]),Math.max(lmax[1],s[170])]
 if(s[0]>120*13.9&&s[0]%8===0){console.log((s[0]/120).toFixed(2),'turn',(s[32]*57.3).toFixed(0),'cmd',run.rec.steps.at(-1)!.input[0].toFixed(2),'legL/R',lmax.map(x=>x.toFixed(2)).join('/'),'rib',s[177].toFixed(2),'bend',s[171].toFixed(2),'reins',s[190].toFixed(2),s[191].toFixed(2),'lead',s[8],'phase',s[7].toFixed(2),'pace',s[4].toFixed(1),'gait',s[6],'lat',s[39].toFixed(2),'bal',s[11].toFixed(2),'poise',s[178].toFixed(2),'wild',s[179].toFixed(2),ev.join());lmax=[0,0];ev.length=0}}
