import {Run} from '../web/run'
import {empty} from '../web/sim'
import {trails} from '../content/country'
import {packAssists} from '../content/ride-events'
import {coreFile} from '../web/riding-core'
import {readFileSync} from 'node:fs'
const wasm=new WebAssembly.Module(readFileSync('public/'+coreFile(33))),c=trails[0]
for(const bal of [true,false])for(const goal of [1,3])for(const [col,pace,lat,off] of [[1,-1,0,0],[1,-1,-1,0],[1,-1,-1,1],[1,-1,-1,2],[1,0,-1,1],[.6,0,-1,1]]){
 const help=packAssists({eye:0,balance:bal,seat:true,takeOff:true}),run=new Run(wasm,c,0,help,0,0,undefined,{version:33}),s=run.s;run.follow=false;let d=0,out='',stop=0
 for(let i=0;i<120*24;i++){const k=empty();k[6]=help;if(i<1440){if(s[5]<goal&&i%40===0)k[5]|=1;if(!bal&&i%80<30)k[8]=k[9]=.4}else{if(i===1440)k[5]|=4;k[3]=col;k[1]=pace;k[4]=lat;if(off)k[6]=packAssists({eye:0,balance:false,seat:off<2,takeOff:off<2});d+=s[4]/120;if(!stop&&s[4]<.05)stop=(i-1440)/120;if((i-1440)%120===0)out+=` ${s[4].toFixed(1)}/${d.toFixed(1)}`}run.step(k)}
 console.log(bal,goal,'collect',col,'pace',pace,'seat',lat,'own',off,'stands after',stop.toFixed(1),out)
}
