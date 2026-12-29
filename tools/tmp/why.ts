import {readFileSync} from 'node:fs'
import {traitsOf} from '../../content/horses'
import {neutral} from '../../content/horse'
import {packAssists} from '../../content/ride-events'
import {numberOf,today} from '../../content/today'
import {Run} from '../../web/run'
import {groundOf} from '../../web/ride/ground'
import {Rider,skills} from '../../tools/riding/players'
const d=today(numberOf(process.argv[2])),c=process.argv[3]==='off'?d.off!:d.course
for(const v of [24,34]){const core=new WebAssembly.Module(readFileSync(`public/ride${v}.wasm`)),skill=skills.good
const run=new Run(core,c,d.mount%3,packAssists(skill.help),0,0,undefined,{version:v,mount:{...neutral,...traitsOf(d.mount)},ground:groundOf(c,v)}),r=new Rider(c,skill,1)
let n=0;while(!run.finished&&run.s[0]<c.limit*300){run.step(r.ride(run.s));if(n++%120===0&&process.argv[4])console.log(run.s[0].toFixed(1),run.j,run.s[1].toFixed(1),run.s[2].toFixed(1),'v',run.s[4].toFixed(1),'next',run.s[6])}
const q=run.finish() as any;console.log(v,q.result);console.log(JSON.stringify(q.events??q.result.events??Object.keys(q)).slice(-900))}
console.log(c.g.map((g,i)=>i+':'+(g.num??'')+' '+g.p.map(v=>v.toFixed(0))).join(' | '))
