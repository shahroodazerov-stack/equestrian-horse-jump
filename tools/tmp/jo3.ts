import {readFileSync} from 'node:fs'
import {coursesAt} from '../../content/circuit'
import {empty} from '../../web/sim'
import {Run} from '../../web/run'
const wasm=new WebAssembly.Module(readFileSync(new URL('../../public/ride.wasm',import.meta.url)))
const c=coursesAt(4)[+process.argv[2]];console.log(c.id,'start',c.g[0].p,c.g[0].d,'route0',c.route[0],c.route[10],'end',c.g.at(-1)!.p,'min y',Math.min(...c.route.map(p=>p[1])))
const run=new Run(wasm,c,0,0);for(let i=0;i<c.limit*170&&!run.finished;i++){const cmd=empty();cmd[6]=0;if(i<3)cmd[5]=1;run.step(cmd);if(i<1200&&i%120===0||i%600===0&&i<6000)console.log(i,run.s[1].toFixed(1),run.s[2].toFixed(1),[...run.s.slice(3,9)].map(v=>+v.toFixed(2)).join(' '))}
