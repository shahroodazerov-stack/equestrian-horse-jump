// A horse has his say. A timid one that is held on both reins without a leg in front of
// a fence stops, the same one ridden forward jumps it, and a bold one forgives more.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {schooling} from '../../content/courses'
import {neutral} from '../../content/horse'
import {packAssists} from '../../content/ride-events'
import {Rider,skills} from '../../tools/riding/players'
import {coreFile,newest} from '../../web/riding-core'
import {Run} from '../../web/run'
const version=newest(0),wasm=new WebAssembly.Module(readFileSync('public/'+coreFile(version))),many=8
// How often the third fence is jumped. From 13 m on he is `held`: no leg, and both hands closed.
function jumped(courage:number,trust:number,held:boolean){
 let n=0
 for(let seed=0;seed<many;seed++){
  const run=new Run(wasm,schooling,0,packAssists(skills.near.help,version),0,3,undefined,{version,mount:{...neutral,courage,trust}}),rider=new Rider(schooling,skills.near,String(seed)),s=run.s;let out=0
  while(!run.finished&&s[0]<9000&&!out){
   const m=rider.ride(s);if(held&&s[24]===3&&s[21]<13&&s[19]<0){m[2]=m[8]=m[9]=0;m[3]=.95}
   run.step(m,e=>{if(e.index===3&&!out&&[3,7,24].includes(e.type))out=e.type})
  }
  if(out===3)n++
 }
 return n
}
const timid=jumped(5,15,true),bold=jumped(95,95,true),ridden=jumped(5,15,false)
console.log(`Held on both reins: a timid horse jumps ${timid} of ${many}, a bold one ${bold}. Ridden forward the timid one jumps ${ridden}.`)
assert.ok(timid<=2,'Who holds a frightened horse is refused');assert.ok(ridden>=7,'Who rides him forward is not');assert.ok(bold>timid,'And courage helps')
