import {readFileSync} from 'node:fs'
import {coursesAt} from '../../content/circuit'
import {empty} from '../../web/sim'
import {Run} from '../../web/run'
import {floors} from '../../content/small'
const wasm=new WebAssembly.Module(readFileSync(new URL('../../public/ride.wasm',import.meta.url)))
for(const site of [4,6])for(const c of coursesAt(site))for(const horse of [0]){const run=new Run(wasm,c,horse,0);let why='';for(let i=0;i<c.limit*170&&!run.finished;i++){const cmd=empty();cmd[6]=0;if(i<3)cmd[5]=1;run.step(cmd)}
 const r=run.finish().result as any;console.log(c.id,horse,JSON.stringify(r).slice(0,260),run.s[0].toFixed(1),run.s[1].toFixed(1),run.s[2].toFixed(1))}
