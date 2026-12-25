// Against the clock: the same rider, the same courses, every help off and with the help for turns. Who wins?
import {presets} from '../../content/ride-events'
import {skills,type Skill} from './players'
import {entitled,round,rounds} from './round'
const n=+(process.env.N??60),tall=130,part=+(process.env.P??0),kind=process.env.K!,fast=+(process.env.FAST??.8)
const sk={...skills.good,react:.2,knows:.07,half:.07,see:.03,clock:.03,wander:.09,feel:.03,forget:.01,think:.25,name:'keyboard',body:{beat:.015,fold:.025,keys:kind==='keys',stick:kind==='stick'}} as Skill
let a=0,b=0,win=0,t=0,both=0
for(const e of rounds(tall,n*2).slice(part*n,part*n+n)){const [x,y]=[false,true].map(turn=>round(e.course,sk,{seed:e.seed,traits:entitled(tall),fast,help:{...presets.expert,turn}}))
 const fx=x!.status===1?x!.faults:99,fy=y!.status===1?y!.faults:99
 a+=+(fx===0);b+=+(fy===0);win+=fx<fy||fx===fy&&x!.time<y!.time?1:0;if(fx===0&&fy===0){both++;t+=(x!.time-y!.time)}}
console.log(kind,'fast',fast,'own clear',(a/n*100).toFixed(0),'help clear',(b/n*100).toFixed(0),'own wins',(win/n*100).toFixed(0),'% both clear',both,'own time - help',(t/both).toFixed(2),'s')
