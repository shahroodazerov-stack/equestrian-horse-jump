import {Run} from '../web/run'
import {empty} from '../web/sim'
import {trails} from '../content/country'
import {packAssists} from '../content/ride-events'
import {coreFile} from '../web/riding-core'
import {readFileSync} from 'node:fs'
const wasm=new WebAssembly.Module(readFileSync('public/'+coreFile(33))),c=trails[0]
for(const base of [{balance:true,seat:true,takeOff:true},{balance:false,seat:false,takeOff:false}])for(const goal of [1,2,3,4])for(const what of ['turn','turnT','half','stop','stopT','stop1']){
 if(process.argv[2]&&what!==process.argv[2])continue
 const help=packAssists({eye:0,...base}),run=new Run(wasm,c,0,help,0,0,undefined,{version:33}),s=run.s;run.follow=false
 let y=0,x0=0,v0=0,w0=0,out='',d=0,from=0
 for(let i=0;i<120*22;i++){const k=empty();k[6]=help
  if(i<1560){if(s[5]<goal&&i%40===0)k[5]|=1;if(s[5]>goal&&i%40===0)k[5]|=2;if(!base.balance&&i%80<30)k[8]=k[9]=.5;if(goal===4)k[1]=.6}
  else{const T=what.endsWith('T')?packAssists({eye:0,...base,turn:true},33):help;k[6]=T;if(!from){from=1;v0=s[4];y=s[3]}
   if(what.startsWith('turn')||what==='half'){k[0]=what==='half'?.5:1;if(!base.balance&&i%80<30)k[8]=k[9]=.5;if((i-1560)%60===0&&i<1981)out+=` ${((s[3]-y)*57.3).toFixed(0)}`}
   else{if(what==='stop1'){k[3]=1;k[1]=-1;if(i===1560)k[5]|=4}else{k[3]=1;k[1]=-1;k[5]|=4;k[6]=packAssists({eye:0,balance:true,seat:true,takeOff:true,turn:true},33)};d+=s[4]/120;if((i-1560)%60===0&&i<1981)out+=` ${s[4].toFixed(1)}/${d.toFixed(1)}`}}
  run.step(k)}
 console.log(base.balance?'help':'own ',goal,what.padEnd(6),'v',v0.toFixed(1),out)
}
