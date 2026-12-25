// On the first evening the page keeps the line and the leg is his own. Somebody new does not know yet
// how often a horse wants to be asked: he presses once and waits. He canters all the same before the
// first fence of his life, on any horse, and from then on nobody presses for him.
//   npx tsx tests/riding/starts.test.ts
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Run} from '../../web/run'
import {coreFile,newest} from '../../web/riding-core'
import {packAssists,presets} from '../../content/ride-events'
import {neutral} from '../../content/horse'
import {traitsOf} from '../../content/horses'
import {firstNight,nightAids} from '../../web/interface/first-class'
const c=firstNight(),version=newest(0),wasm=new WebAssembly.Module(readFileSync(new URL('../../public/'+coreFile(version),import.meta.url))),help=packAssists({...presets.guided,...nightAids},version)
// `every`: seconds between two presses of a tenth of a second, until he canters.
function start(horse:number,every:number,starts:boolean){
 const run=new Run(wasm,c,0,help,0,0,undefined,{version,mount:{...neutral,...traitsOf(horse)}});run.follow=true;run.starts=starts
 let from=-99,canter=0,after=0
 while(run.s[0]<120*9&&run.s[19]<0){
  const t=run.s[0]/120;if(run.s[6]>=3&&!canter)canter=t
  if(!canter&&t-from>every)from=t
  const leg=t-from<.1?1:0;run.step([0,0,0,0,0,0,help,0,leg,leg])
  // After the last press the legs of the help may not go on in the canter.
  if(canter&&run.s[6]>=3&&!leg&&run.rec.steps.at(-1)!.input[8])after++
 }
 return {canter,after}
}
const own:number[]=[],helped:number[]=[]
for(let horse=0;horse<6;horse++)for(const every of [1.1,1.5,30]){
 own.push(start(horse,every,false).canter);const r=start(horse,every,true);helped.push(r.canter)
 assert(r.canter>0&&r.canter<4,`horse ${horse} with a press every ${every} s canters after ${r.canter||'never'}`);assert.equal(r.after,0,'the canter is his own')
}
console.log(`Canter before the first fence: ${own.filter(Boolean).length} of ${own.length} by himself, ${helped.filter(Boolean).length} when one press is enough, after ${Math.max(...helped).toFixed(1)} s at the latest`)
console.log('OK')
