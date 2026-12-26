import {readFileSync} from 'node:fs'
import {trails} from '../content/country'
import {Run} from '../web/run'
import {coreFile} from '../web/riding-core'
import {packAssists} from '../content/ride-events'
import {empty} from '../web/sim'
import {tuned} from '../web/ride/settle'
const wasm=new WebAssembly.Module(readFileSync('public/'+coreFile(33)))
for(const [z,gives,leads] of JSON.parse(process.argv[2]) as [number[],number,number][]){(globalThis as any).Z=z;tuned.answers=gives;tuned.lasts=leads
 for(const how of ['line','steadied','own'])for(const own of [false]){if(own&&how==='line')continue;const out:string[]=[]
 for(const c of [trails[0],trails[3],trails[5]]){
  const help=packAssists({eye:how==='line'?2:0,takeOff:!own,balance:true,seat:true,turn:how==='steadied'},33)
  const run=new Run(wasm,c,0,help,0,0,undefined,{version:33}),s=run.s;run.follow=how==='line';run.steadies=how==='steadied';const path=run.path;let swaps=0,side=0,off=0,n=0,most=0;const lean:number[]=[]
  while(s[0]<120*75&&!run.finished){const k=empty();k[6]=help;if(!own){if(s[5]<4&&s[0]%60===0)k[5]|=1}else k[8]=k[9]=s[0]%60<20?.8:0
   // someone who steers himself: looks at the way four times a second, in steps of a keyboard
   if(how!=='line'){const p=path[Math.min(path.length-1,run.j+24)],a=Math.atan2(p[0]-s[1],p[1]-s[2])-s[3],y=Math.atan2(Math.sin(a),Math.cos(a));if(s[0]%30===0)(run as any).zz=Math.abs(y)<.06?0:Math.sign(y)*.5;k[0]=(run as any).zz??0}
   run.step(k);const l=run.leanAt()*57.3;lean.push(Math.abs(l));if(Math.abs(l)>8&&Math.sign(l)!==side){if(side)swaps++;side=Math.sign(l)}
   if(s[0]>480){const p=path[run.j],q=path[Math.min(run.j+1,path.length-1)],g=Math.hypot(q[0]-p[0],q[1]-p[1])||1,e=Math.abs((s[1]-p[0])*(q[1]-p[1])-(s[2]-p[1])*(q[0]-p[0]))/g;if(e<8){off+=e*e;n++;most=Math.max(most,e)}}}
  lean.sort((a,b)=>a-b);out.push(`${c.land} ${(swaps/(s[0]/7200)).toFixed(0)}/min 95% ${lean[lean.length*.95|0].toFixed(0)} off ${Math.sqrt(off/n).toFixed(2)}/${most.toFixed(1)} fence ${s[24]} v ${(run.travelAt()/(s[0]/120)).toFixed(1)} pen ${s[27]} ref ${s[28]} end ${s[29]} ${(s[0]/120).toFixed(0)}s`)}
 console.log(z.join(),gives,leads,how,own?'own legs':'',':',out.join(' | '))}}
