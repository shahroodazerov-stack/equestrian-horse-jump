// Riding 27: the country on the horse with a body. A scripted rider gets round inside the time,
// he gallops for who stands in the stirrups and not for who sits, comes back for who sits down,
// and the page says so until it has worked three times.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Core} from '../../web/ride/core'
import {Rider,skills} from '../../tools/riding/players'
import {entitled} from '../../tools/riding/round'
import {trails} from '../../content/country'
import {neutral} from '../../content/horse'
import {Happens,presets,St} from '../../content/ride-events'
import {Quiet} from '../../web/ride/cue'
import {coreFile,newest} from '../../web/riding-core'
assert.equal(newest(2),27)
const wasm=new WebAssembly.Module(readFileSync('public/'+coreFile(27)))
const core=(land:number,seed=1)=>new Core(wasm,trails[land],{traits:{...neutral,...entitled(115)},fatigue:0,start:3,ground:{grip:1,deep:0},seed})
const said:string[]=[]
// ---- Eight countries, one round each ---------------------------------------------------
let clear=0
for(const [land,c] of trails.entries()){
 const sim=core(land),s=sim.state,man=new Rider(c,skills.good,'1');let falls=0,most=0
 while(!s[29]&&s[0]<900*120){sim.step(man.ride(s),e=>{if(e.type===Happens.Fall)falls++});most=Math.max(most,s[4])}
 assert.equal(s[29],1,`${c.id}: he comes home, at fence ${s[24]} of ${c.g.length}`)
 assert.equal(falls,0,c.id+': nobody falls')
 assert.ok(most>10.2&&most<14,`${c.id}: he gallops, ${most.toFixed(1)} m/s`)
 const late=s[26]-s[31];assert.ok(late<60,`${c.id}: ${late.toFixed(0)} s over the time`);if(!s[27])clear++
 said.push(`${c.id} ${s[26].toFixed(0)}/${s[31].toFixed(0)} s`)
}
// Six rounds of each gave 29 clear out of 48, so one round of each gives five, and now and then four.
assert.ok(clear>=4,`${clear} of 8 clear`)
// ---- With every help on he gallops as well, comes back for the fence, and nobody is sent home for the wrong one
let home=0,prompt=0
for(const [land,c] of trails.entries()){
 const sim=core(land),s=sim.state,man=new Rider(c,skills.pace,'1');let most=0
 while(!s[29]&&s[0]<900*120){sim.step(man.ride(s),()=>{});most=Math.max(most,s[4])}
 assert.notEqual(s[29],3,c.id+' with help: a wrong fence does not end the round')
 assert.ok(most>10.5,`${c.id} with help: ${most.toFixed(1)} m/s`);if(s[29]===1){home++;if(s[26]<s[31]+15)prompt++}
}
assert.ok(home>=6&&prompt>=5,`with help ${home} of 8 come home, ${prompt} in time`);said.push(`with help ${home} of 8 home, ${prompt} in time`)
// ---- Who sits, canters. Who stands up, gallops ------------------------------------------
// On the way to the first fence of the longest straight: the same leg, another seat.
const open=(up:boolean)=>{
 const sim=core(3),s=sim.state,man=new Rider(trails[3],skills.good,'1');let most=0
 while(s[0]<9*120&&!s[29]){const m=man.ride(s);if(s[0]>240){m[5]=up?m[5]&~2048|(s[0]%40===0?1024|512:0):m[5]&~(1024|512)|(s[0]%40===0?2048|256:0)}sim.step(m,()=>{});most=Math.max(most,s[4])}
 return {most,perch:s[St.Perch]}
}
const stands=open(true),sits=open(false)
assert.equal(stands.perch,3);assert.equal(sits.perch,0)
assert.ok(stands.most>10.5&&stands.most>sits.most+1.2,`standing ${stands.most.toFixed(1)}, sitting ${sits.most.toFixed(1)} m/s`)
said.push(`standing ${stands.most.toFixed(1)}, sitting ${sits.most.toFixed(1)} m/s`)
// ---- What the page says ---------------------------------------------------------------
{
 const c=trails[3],sim=core(3),s=sim.state,man=new Rider(c,skills.good,'1'),quiet=new Quiet({leg:3,hand:3,turn:3}),at:Record<string,number[]>={gallop:[],check:[]};let last=''
 while(!s[29]&&s[0]<900*120){sim.step(man.ride(s),()=>{});const ask=quiet.ask(c,s,Math.min(c.g.length-1,s[25]<0?0:s[24]),presets.expert);if(ask!==last&&at[ask])at[ask].push(s[24]);last=ask}
 assert.ok(at.gallop.length>=1,'light seat and leg are said');assert.ok(quiet.known.gallop!>=3,'and learnt')
 assert.ok(at.gallop.every(n=>n<=5),'after three times it is quiet: '+at.gallop)
 assert.ok(at.check.length<=8,'sitting down is said before a hard fence: '+at.check)
 said.push(`said: gallop at ${at.gallop}, come back at ${at.check}`)
}
console.log('Riding 27: '+said.join(' · ')+`, ${clear} of 8 clear`)
