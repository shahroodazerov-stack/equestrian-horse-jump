import {Run} from '../web/run'
import {empty,type Controls} from '../web/sim'
import {stands,forgets,clearance,type Solid} from '../web/ride/solid'
import {trails} from '../content/country'
import {packAssists} from '../content/ride-events'
import {coreFile} from '../web/riding-core'
import {readFileSync} from 'node:fs'
const wasm=new WebAssembly.Module(readFileSync('public/'+coreFile(33))),c0=trails[+(process.env.T??0)],c={...c0,g:c0.g.map(g=>g)},help=packAssists({eye:0,takeOff:true,balance:true,seat:true})
const make=()=>{const r=new Run(wasm,c,0,help,0,0,undefined,{version:33});r.follow=false;return r}
const hand=(s:Float32Array,goal:number,steer=0):Controls=>{const k=empty();k[6]=help;k[0]=steer;if(s[5]<goal&&s[0]%40===0)k[5]|=1;if(s[5]>goal&&s[0]%40===0)k[5]|=2;if(goal===4)k[1]=.6;return k}
const rnd=(n:number)=>{const x=Math.sin(n*127.1)*43758.5;return x-Math.floor(x)}
const verbose=process.argv.includes('-v')
for(const goal of [1,2,3,4]){
 forgets(c);const free=make(),path:number[][]=[];while(free.s[0]<120*26&&!free.finished){free.step(hand(free.s,goal));path.push([free.s[1],free.s[2],free.s[3]])}
 const top=free.s[4],on=(m:number)=>{let d=0,i=1;for(;i<path.length&&d<m;i++)d+=Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]);return path[Math.min(i,path.length-1)]}
 const M=goal===1?25:goal===2?45:80
 const P=(f:number,l:number):[number,number]=>{const p=on(f);return [p[0]+Math.cos(p[2])*l,p[1]-Math.sin(p[2])*l]},row=(a:[number,number],b:[number,number],r:number):Solid=>[...a,...b,r]
 const scenes:Record<string,Solid[]>={tree:[[...P(M,0),.25]],beside:[[...P(M,.6),.3]],gate:[[...P(M,1.6),.25],[...P(M,-1.6),.25]],wall:[row(P(M,-25),P(M,25),.3)],pocket:[row(P(M,-12),P(M,12),.3),row(P(M,12),P(M-30,12),.3),row(P(M,-12),P(M-30,-12),.3)],
  slant:[row(P(M,-3),P(M+20,14),.3)]
,wood:Array.from({length:150},(_,i):Solid=>[...P(M*.6,0).map((x,j)=>x+(-10+70*rnd(i+j*500))*(1)) as [number,number],.25]).filter(q=>Math.hypot(q[0]-path[0][0],q[1]-path[0][1])>8)}
 for(const [n,l] of Object.entries(scenes))for(const steer of [0,.5]){
  forgets(c);stands(c,l);const run=make(),s=run.s;let least=9,does=0,flips=0,last=0,at=0,jumpy=0,was=0,still=0
  while(s[0]<120*26&&!run.finished){run.step(hand(s,goal,s[0]>300&&s[0]<900?steer:0));const q=clearance(c,s);if(q<least){least=q;at=s[4]}if(process.argv[2]===`${goal}${n}`&&!steer&&s[0]%60===0&&s[0]>+(process.argv[3]??0)*120&&s[0]<(+(process.argv[3]??0)+30)*120)console.log((s[0]/120).toFixed(2),'q',q.toFixed(2),'v',s[4].toFixed(2),'target',s[5],'gait',s[6],'does',run.wary.does,'cmd',(run.rec.steps.at(-1)?.input??[]).map(x=>+x.toFixed(2)).join(' '),'turn',s[32].toFixed(2));does=Math.max(does,run.wary.does);if(run.wary.does!==last){flips++;last=run.wary.does}const st=run.active?.[0]??0;jumpy+=+(Math.abs(st-was)>.3);was=st;still=s[4]<.2?still+1:0}
  if(verbose||least<0)console.log(goal,n.padEnd(7),steer,'nearest',least.toFixed(2),'at m/s',at.toFixed(1),'does',does,'changes',flips,'top',top.toFixed(1),'end v',s[4].toFixed(1),'ends',s[29])
 }
}
