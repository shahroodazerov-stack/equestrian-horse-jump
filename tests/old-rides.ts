// The finished simulations never change, so every saved ride plays as it did.
// If this fails, somebody compiled or edited one of them: take it back.
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {coreFile,newest} from '../web/riding-core'
import {Run} from '../web/run'
import {empty,currentRevision} from '../web/sim'
import {schooling} from '../content/courses'
import {neutral} from '../content/horse'
import {asRidden} from '../web/arena/fence-floor'
import type {Ride} from '../web/vault'
const sha=(f:string)=>createHash('sha256').update(readFileSync(f)).digest('hex').slice(0,16)
for(const [file,hash] of Object.entries({'public/ride-v4.wasm':'7c6901d626f7ee8e','public/ride.wasm':'50fa503c504ecbb0','sim/ride-v4.cpp':'b97038c2bdffe3ad','sim/ride.cpp':'8187326edc857ab9',
 'public/ride22.wasm':'e7cc7f07cf94e390','sim/old/ride22.cpp':'401a2996a5c7786a','sim/old/tuning.h':'d68cb727894b0508',
 'public/ride23.wasm':'f6ef32c39f0c25a8','sim/old/23/ride23.cpp':'f79da19820b46a0d','sim/old/23/tuning.h':'0de8335f3a81f7a4','sim/old/23/going.h':'bd2ffbb11a653715',
 'public/ride24.wasm':'71bb2340664f9c5f','sim/old/24/ride24.cpp':'fcd5bd5c71b610e6','sim/old/24/tuning.h':'c0db54f4575d1daf','sim/old/24/going.h':'bd2ffbb11a653715',
 'public/ride25.wasm':'a7355fd36a9375be','sim/old/25/going.h':'bd2ffbb11a653715','sim/old/25/ride25.cpp':'ef45c3442207b7d3','sim/old/25/tuning.h':'efab4f04ed1203a7',
 'public/ride26.wasm':'bbf944599adf2cb6','sim/old/26/ride26.cpp':'4510e2e95db78d69','sim/old/26/tuning.h':'f3207ab710d6f337','sim/old/26/going.h':'bd2ffbb11a653715',
 'sim/old/26/world/horse.h':'411b8d5ba576cd28','sim/old/26/world/rider.h':'4f261bdddb4b4f0b','sim/old/26/world/solid.h':'11cc6ba53d918217','sim/old/26/world/fence.h':'243fdaf06056b678','sim/old/26/world/over.h':'881aac42bc469661',
 'public/ride28.wasm':'bb3db150016b9a8a','sim/old/28/ride28.cpp':'0d3be9a03adaf743','sim/old/28/horse.h':'c5429f631f8784c3',
 'public/ride29.wasm':'e408aa0c4ccea1bb','sim/old/29/ride29.cpp':'986da0ea0e2cee7a','sim/old/29/world/fence.h':'243fdaf06056b678','sim/old/29/world/horse.h':'e2818afebbef6de7','sim/old/29/world/over.h':'881aac42bc469661','sim/old/29/world/rider.h':'4f261bdddb4b4f0b','sim/old/29/world/solid.h':'11cc6ba53d918217',
 'public/ride27.wasm':'6a03ea1b2a533ff4', 'public/ride30.wasm':'c1786ab9fe0cd924',
 'sim/old/30/going.h':'bd2ffbb11a653715', 'sim/old/30/ride30.cpp':'67b963746f8fa459', 'sim/old/30/tuning.h':'60769d0566bb3a70', 'sim/old/30/world/fence.h':'d7c3768b8d4d67ec',
 'sim/old/30/world/horse.h':'961e24a15b48524d', 'sim/old/30/world/over.h':'8e894ab9d3a6475b', 'sim/old/30/world/rider.h':'4f261bdddb4b4f0b', 'sim/old/30/world/solid.h':'11cc6ba53d918217',
 'public/ride35.wasm':'4d86da8cf75971a2', 'sim/old/35/going.h':'bd2ffbb11a653715', 'sim/old/35/ride35.cpp':'521f3b32ceb60ddb', 'sim/old/35/tuning.h':'d102ffb5743143fb', 'sim/old/35/world/fence.h':'86c4852b86e35b38', 'sim/old/35/world/horse.h':'735ac69eec1ce40b', 'sim/old/35/world/over.h':'8e894ab9d3a6475b', 'sim/old/35/world/rider.h':'4f261bdddb4b4f0b', 'sim/old/35/world/solid.h':'e4e85d2ebef2d1da',
 'public/ride34.wasm':'e2be8f85bc7802f3', 'sim/old/34/going.h':'bd2ffbb11a653715', 'sim/old/34/ride34.cpp':'61ab15cec95b9daf', 'sim/old/34/tuning.h':'e1f5d92fb4e2deb3', 'sim/old/34/world/fence.h':'86c4852b86e35b38', 'sim/old/34/world/horse.h':'aaa5c439f8327159', 'sim/old/34/world/over.h':'8e894ab9d3a6475b', 'sim/old/34/world/rider.h':'4f261bdddb4b4f0b', 'sim/old/34/world/solid.h':'e4e85d2ebef2d1da',
 'public/ride33.wasm':'ca55b6fb3e85dbca', 'sim/old/33/going.h':'bd2ffbb11a653715', 'sim/old/33/ride33.cpp':'70d5fa9a412d6cd3', 'sim/old/33/tuning.h':'432aaf7f6e884f7f', 'sim/old/33/world/fence.h':'86c4852b86e35b38', 'sim/old/33/world/horse.h':'aaa5c439f8327159', 'sim/old/33/world/over.h':'8e894ab9d3a6475b', 'sim/old/33/world/rider.h':'4f261bdddb4b4f0b', 'sim/old/33/world/solid.h':'e4e85d2ebef2d1da',
 'public/ride32.wasm':'b0257868788c8e5c', 'sim/old/32/going.h':'bd2ffbb11a653715', 'sim/old/32/ride32.cpp':'e605d1d0e6a053db', 'sim/old/32/tuning.h':'432aaf7f6e884f7f', 'sim/old/32/world/fence.h':'86c4852b86e35b38', 'sim/old/32/world/horse.h':'aaa5c439f8327159', 'sim/old/32/world/over.h':'8e894ab9d3a6475b', 'sim/old/32/world/rider.h':'4f261bdddb4b4f0b', 'sim/old/32/world/solid.h':'e4e85d2ebef2d1da'}))assert.equal(sha(file),hash,file+' is finished and must not change')
assert.equal(currentRevision,21)
assert.deepEqual([0,1,2].map(newest),[38,31,38])
assert.deepEqual([4,5,21,22,23,24,25].map(coreFile),['ride-v4.wasm','ride.wasm','ride.wasm','ride22.wasm','ride23.wasm','ride24.wasm','ride25.wasm'])
assert.deepEqual([26,27,28,29,30,31,32,33,34,35,36,37,38].map(coreFile),['ride26.wasm','ride27.wasm','ride28.wasm','ride29.wasm','ride30.wasm','ride31.wasm','ride32.wasm','ride33.wasm','ride34.wasm','ride35.wasm','ride36.wasm','ride37.wasm','ride38.wasm'])
assert.throws(()=>coreFile(99))
const core=new WebAssembly.Module(readFileSync('public/ride.wasm'))
const all:Ride[]=JSON.parse(readFileSync('public/rounds.json','utf8')).slice(0,5)
const known={
 '0 school 8':244423937,
 '0 school 14':244423937,
 '0 school 21':-1567157557,
 '1 school 8':710667185,
 '1 school 14':710667185,
 '1 school 21':1977169787,
 '2 balanced 8':1253623940,
 '2 balanced 14':458884166,
 '2 balanced 21':-857326310,
 '3 deep 8':-1723656196,
 '3 deep 14':1776571326,
 '3 deep 21':460360850,
 '4 late 8':425118970,
 '4 late 14':-14309316,
 '4 late 21':275589456
}
let checked=0
for(const [i,old] of all.entries())for(const version of [8,14,21]){
 // Everything the ride ever sent, folded into one number per revision.
 const run=new Run(core,schooling,old.horse,old.help,old.fatigue,old.start,{...old,c:schooling,version})
 let sum=7
 const note=(n:number)=>{sum=Math.imul(sum,31)+Math.round(n*1000)|0}
 while(!run.finished&&run.s[0]<old.ticks)run.step(empty(),e=>[e.tick,e.type,e.index,e.value,e.u,e.v].forEach(note))
 run.s.slice(0,48).forEach(note)
 const key=i+' '+old.id+' '+version
 if(process.argv[2]==='--print')console.log(` '${key}':${sum},`)
 else assert.equal(sum,(known as Record<string,number>)[key],key+' plays differently')
 checked++
}
// From 22 on the horse and the ground belong to the ride. The hands here are a
// formula, good enough to reach stumbles, rails and lost stirrups.
// These are ridden live with the line lent, not from a save: a save holds what the hands did. The three on 30 are new since
// the lent line turns him with the weight and the leg too, and goes back to a missed fence, web/run.ts. Thalia comes home now.
const later:Record<number,{file:string,sums:Record<string,number>}>={22:{file:'public/ride22.wasm',sums:{Thalia:-783026597,Sienna:1013577090,Mistral:1137511860}},23:{file:'public/ride23.wasm',sums:{Thalia:1481385908,Sienna:-1505206488,Mistral:-2138876028}},24:{file:'public/ride24.wasm',sums:{Thalia:-1042476773,Sienna:-2083569516,Mistral:887326489}},25:{file:'public/ride25.wasm',sums:{Thalia:2055257485,Sienna:304836076,Mistral:-1394203873}},26:{file:'public/ride26.wasm',sums:{Thalia:181670797,Sienna:-80578667,Mistral:740075619}},30:{file:'public/ride30.wasm',sums:{Thalia:792784293,Sienna:-702168268,Mistral:1603331376}},32:{file:'public/ride32.wasm',sums:{Thalia:-803030541,Sienna:-481642873,Mistral:-1727012233}},34:{file:'public/ride34.wasm',sums:{Thalia:-803030541,Sienna:-481642873,Mistral:-1727012233}},35:{file:'public/ride35.wasm',sums:{Thalia:677542765,Sienna:377725742,Mistral:-729462219}}}
// The poles as they hung at these fences on the day of those rides: today other wings stand there.
const r=.38500000000000006,then=asRidden(schooling,[[],[2,0,r],[2,1,0],[2,0,0],[3,0,0],[3,3,0],[3,0,0],[3,0,0],[3,0,0],[]],[[],[.02,.17,r],...Array.from({length:7},()=>[0,0,0]),[]])
for(const [version,{file,sums}] of Object.entries(later))for(const [i,name] of ['Thalia','Sienna','Mistral'].entries()){
 const t=[50,20,80][i],mount={...neutral,temper:t,power:90-t/2,stride:t,care:100-t},run=new Run(new WebAssembly.Module(readFileSync(file)),then,0,[22,13,0][i],.1*i,3,undefined,{version:+version,mount,ground:{grip:1-.1*i,deep:.1*i,seed:77+i}})
 let sum=7
 const note=(n:number)=>{sum=Math.imul(sum,31)+Math.round(n*1000)|0}
 run.follow=true
 while(!run.finished&&run.s[0]<9000){
  const m=empty(),k=run.s[0];m[6]=run.rec.help;m[1]=Math.round(8*(.3+.5*Math.abs(k%700/350-1)))/8;m[3]=k%900<300?1:0
  if(k===4)m[5]=1
  if(k%97===0)m[5]|=8
  run.step(m,e=>[e.tick,e.type,e.index,e.value,e.cause??0,e.side??0,e.jump?.off??0].forEach(note))
 }
 run.s.slice(0,144).forEach(note)
 if(process.argv[2]==='--print')console.log(` ${version} '${name}':${sum},`,run.rec.events.map(e=>e.type).join(' '))
 else assert.equal(sum,sums[name],version+' '+name+' plays differently')
 checked++
}
console.log(checked,'old rides play as they did')
