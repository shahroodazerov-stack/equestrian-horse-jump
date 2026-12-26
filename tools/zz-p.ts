import {readFileSync} from 'node:fs'
import {trails} from '../content/country'
import {Run} from '../web/run'
import {coreFile} from '../web/riding-core'
import {packAssists} from '../content/ride-events'
import {empty} from '../web/sim'
const wasm=new WebAssembly.Module(readFileSync('public/'+coreFile(33))),c=trails.find(t=>t.land==='autumn')!
const amp=(x:number[],f:number)=>{let a=0,b=0,m=x.reduce((p,q)=>p+q,0)/x.length;x.forEach((v,i)=>{const w=.5-.5*Math.cos(2*Math.PI*i/x.length),p=2*Math.PI*f*i/120;a+=(v-m)*w*Math.cos(p);b+=(v-m)*w*Math.sin(p)});return 4*Math.hypot(a,b)/x.length}
for(const mode of ['line','free']){
 const help=packAssists({eye:mode==='line'?2:0,takeOff:true,balance:true,seat:true}),run=new Run(wasm,c,0,help,0,0,undefined,{version:33}),s=run.s;run.follow=mode==='line'
 const K:Record<string,number[]>={yaw:[],turn:[],lean:[],roll:[],height:[],pitch:[],speed:[]},rows:string[]=[]
 while(s[0]<120*45){const k=empty();k[6]=help;if(s[5]<4&&s[0]%60===0)k[5]|=1;run.step(k)
  if(s[0]>120*8){K.yaw.push(s[3]*57.3);K.turn.push(s[32]*57.3);K.lean.push(run.leanAt()*57.3);K.roll.push(s[34]*57.3);K.height.push(s[16]*100);K.pitch.push(s[18]*57.3);K.speed.push(s[4])}
  if(s[0]>120*12&&s[0]<=120*17&&s[0]%12===0)rows.push([s[0]/120,s[4],s[3]*57.3,s[32]*57.3,run.leanAt()*57.3,s[34]*57.3,s[16]*100,s[18]*57.3,s[19]>=0?1:0].map(x=>x.toFixed(1)).join('\t'))}
 console.log(mode,'\nt\tv\tyaw\tturn\tlean\troll\theight\tpitch\tair\n'+rows.join('\n'))
 for(const f of [.25,.5,.75,1,1.5,2,2.1,2.2,2.3,2.4,2.6,3,4,5,6,8])console.log(f+' Hz',Object.entries(K).map(([n,x])=>n+' '+amp(x,f).toFixed(2)).join('  '))
}
