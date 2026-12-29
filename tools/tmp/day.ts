import {readFileSync} from 'node:fs'
import {traitsOf} from '../../content/horses'
import {neutral} from '../../content/horse'
import {packAssists} from '../../content/ride-events'
import {numberOf,today,keyOf} from '../../content/today'
import {stops} from '../../content/circuit'
import {Run} from '../../web/run'
import {groundOf} from '../../web/ride/ground'
import {Rider,skills} from '../../tools/riding/players'
const from=numberOf('2026-12-23'),core=new WebAssembly.Module(readFileSync('public/ride24.wasm')),skill=skills.good,want=(process.argv[2]??'4').split(',').map(Number)
for(let i=0;i<Number(process.argv[3]??120);i++){const d=today(from+i);if(!want.includes(d.site))continue
 for(const c of [d.course,...d.off?[d.off]:[]]){const out=[]
  for(let k=0;k<4;k++){const run=new Run(core,c,d.mount%3,packAssists(skill.help),0,0,undefined,{version:24,mount:{...neutral,...traitsOf(d.mount)},ground:groundOf(c,24)}),r=new Rider(c,skill,k+1)
   while(!run.finished&&run.s[0]<c.limit*300)run.step(r.ride(run.s))
   const q=run.finish();out.push(q.result.status+':'+q.result.score+':'+q.result.time.toFixed(1)+' at '+run.j+' ('+run.s[1].toFixed(0)+','+run.s[2].toFixed(0)+')')}
  console.log(keyOf(d.n),stops[d.site].city,c.id,'limit',c.limit,out.join(' | '))}}
