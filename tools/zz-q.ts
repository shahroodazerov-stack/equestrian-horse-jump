import {readFileSync} from 'node:fs'
import {trails} from '../content/country'
import {coursesAt} from '../content/circuit'
import {Run} from '../web/run'
import {coreFile} from '../web/riding-core'
import {packAssists} from '../content/ride-events'
import {empty} from '../web/sim'
const wasm=new WebAssembly.Module(readFileSync('public/'+coreFile(33)))
const help=packAssists({eye:2,takeOff:true,balance:true,seat:true})
for(const c of [...trails,coursesAt(5)[0]]){
 const r=c.route.length>2?c.route:[],run=new Run(wasm,c,0,help,0,0,undefined,{version:33}),s=run.s;run.follow=true
 // the way's own curvature: over 8 m, times 10 m/s gives the turn it asks for
 const path=run.path,cum=[0];for(let i=1;i<path.length;i++)cum.push(cum[i-1]+Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]))
 const at=(d:number)=>{let i=1;while(i<path.length-1&&cum[i]<d)i++;const f=(d-cum[i-1])/Math.max(1e-6,cum[i]-cum[i-1]);return [path[i-1][0]+(path[i][0]-path[i-1][0])*f,path[i-1][1]+(path[i][1]-path[i-1][1])*f]}
 const bend=(d:number)=>{const a=at(d-6),b=at(d),e=at(d+6);let q=Math.atan2(e[0]-b[0],e[1]-b[1])-Math.atan2(b[0]-a[0],b[1]-a[1]);while(q>Math.PI)q-=2*Math.PI;while(q<-Math.PI)q+=2*Math.PI;return q/6}
 let turns=0,last=0,tight=0,n=0;for(let d=6;d<cum.at(-1)!-6;d+=1){const b=bend(d);n++;if(Math.abs(b)>1/60&&Math.sign(b)!==last){if(last)turns++;last=Math.sign(b)}tight=Math.max(tight,Math.abs(b))}
 const lean:number[]=[];let swaps=0,side=0
 while(s[0]<120*150&&!run.finished){const k=empty();k[6]=help;const goal=c.mode===2?4:3;if(s[5]<goal&&s[0]%60===0)k[5]|=1;run.step(k);const l=run.leanAt()*57.3;lean.push(Math.abs(l));if(Math.abs(l)>8&&Math.sign(l)!==side){if(side)swaps++;side=Math.sign(l)}}
 lean.sort((a,b)=>a-b)
 console.log((c.land??'Paris').padEnd(9),'points',path.length,'spacing',(cum.at(-1)!/path.length).toFixed(1),'length',cum.at(-1)!.toFixed(0),'way: side changes per km',(turns/cum.at(-1)!*1000).toFixed(1),'tightest radius',(1/tight).toFixed(0),'| ridden: lean over 8 deg changes side per minute',(swaps/(s[0]/7200)).toFixed(1),'median',lean[lean.length>>1].toFixed(1),'95%',lean[lean.length*.95|0].toFixed(1),'most',lean.at(-1)!.toFixed(1))
}
const c=trails.find(t=>t.land==='autumn')!;console.log(c.g.slice(0,5).map(g=>[...g.p,...g.d].map(x=>x.toFixed(1)).join(' ')).join('\n'));console.log(c.route.slice(0,60).map(p=>p.map(x=>x.toFixed(1)).join(',')).join(' '))
