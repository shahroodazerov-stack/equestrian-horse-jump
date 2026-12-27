// With all the help on somebody new must not be worse off for trying. He holds on to the reins until
// he is over the fence, and where he comes close to it that costs him a pole every second time. The
// help gives the reins for him in the last strides. The same riders over the same courses, with that and without.
//   npx tsx tests/riding/gives.test.ts
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Run,again} from '../../web/run'
import {coreFile,newest} from '../../web/riding-core'
import {Happens,packAssists,presets} from '../../content/ride-events'
import {raised} from '../../content/classes'
import {coursesAt,stops,visit} from '../../content/circuit'
import {neutral} from '../../content/horse'
import {traitsOf} from '../../content/horses'
import {Rider,skills} from '../../tools/riding/players'
import {sampleGround} from '../../tools/riding/sample'
const version=newest(0),wasm=new WebAssembly.Module(readFileSync(new URL('../../public/'+coreFile(version),import.meta.url))),help=packAssists(presets.guided,version)
function round(site:number,seed:number,gives:boolean){
 const c=visit(raised(coursesAt(site)[seed%2],120),site,0,stops[site].sand),run=new Run(wasm,c,0,help,0,0,undefined,{version,mount:{...neutral,...traitsOf(seed%6)},ground:sampleGround(c)}),man=new Rider(c,skills.beginner,String(seed))
 run.follow=true;run.gives=gives
 while(!run.finished&&run.s[0]<120*200)run.step(man.ride(run.s))
 return run
}
const clear=(run:Run)=>+(run.s[29]===1&&!run.s[27]),poles=(run:Run)=>run.rec.events.filter(e=>e.type===Happens.Rail).length
let own=0,helped=0,falls=0,fewer=0,n=0,one:Run|undefined
for(let site=0;site<stops.length;site++)for(const seed of [1,2,3,4,5,6,7,8]){const a=round(site,seed,false),b=round(site,seed,true);own+=clear(a);helped+=clear(b);falls+=poles(a);fewer+=poles(b);n++;one??=b}
console.log(`Clear rounds of somebody new at 1.20 m with all the help on: ${own} of ${n} when he holds on, ${helped} when the help gives for him, and ${falls} poles become ${fewer}`)
// It was four of five poles until seven arenas got courses with more turns and combinations in them. There more
// of the poles come from where he goes off, which no rein can help. With first lines that ask something, 214 poles
// become 183 in 256 rounds, and 128 are clear. In 64 rounds the dice decide.
assert(helped>own&&fewer<.9*falls&&helped>=.45*n,'the help does not catch what his hands do')
// What the help did is in the ride itself, so a replay needs to know nothing of it.
const ride=one!.finish(0),back=again(wasm,ride,ride.ticks)
assert.deepEqual([...back.s],[...one!.s],'a saved ride plays as it was ridden')
console.log('OK')
