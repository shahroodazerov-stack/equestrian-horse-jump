import {readFileSync} from 'node:fs'
import {trails} from '../content/country'
import {Run} from '../web/run'
import {coreFile} from '../web/riding-core'
import {packAssists} from '../content/ride-events'
import {empty} from '../web/sim'
import {pulls,tuned} from '../web/ride/settle'
const wasm=new WebAssembly.Module(readFileSync('public/'+coreFile(33)))
;(globalThis as any).Z=[+process.argv[3]||0,1.12,1];tuned.gives=+process.argv[4]||0;tuned.leads=+process.argv[5]||0
for(const line of [false,true]){const c=trails[+process.argv[2]],help=packAssists({eye:line?2:0,takeOff:true,balance:true,seat:true,turn:true},33),run=new Run(wasm,c,0,help,0,0,undefined,{version:33}),s=run.s;run.follow=line
 const rows:string[]=[];while(s[0]<120*17){const k=empty();k[6]=help;if(s[5]<4&&s[0]%60===0)k[5]|=1;run.step(k)
  if(s[0]>120*12&&s[0]%12===0)rows.push([(s[0]/120).toFixed(1),'v',s[4].toFixed(1),'yaw',(s[3]*57.3).toFixed(1),'turn',(s[32]*57.3).toFixed(0),'lean',(run.leanAt()*57.3).toFixed(0),'dist',s[21].toFixed(0),'off',s[22].toFixed(2),'pull',pulls(c,s,help).toFixed(2),'cmd',run.rec.steps.at(-1)!.input[0].toFixed(2),'steer',s[14].toFixed(2),'air',s[19]>=0?1:0,'fx',s[0]].join(' '))}
 console.log(line?'LINE':'FREE');console.log(rows.join('\n'))}
