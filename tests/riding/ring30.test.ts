// Riding 30, the ring: work pays. With every help on the canter is ridden for him, the power for a
// big fence comes from his own leg, and whoever rides leg, rein and eye himself goes clear more often.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Core} from '../../web/ride/core'
import {Rider,skills} from '../../tools/riding/players'
import {clear,entitled,round,topHorse} from '../../tools/riding/round'
import {coursesAt} from '../../content/circuit'
import {raised} from '../../content/classes'
import {neutral} from '../../content/horse'
import {Happens,packAssists,presets,St} from '../../content/ride-events'
import {asksLeg,Quiet} from '../../web/ride/cue'
import {coreFile,newest} from '../../web/riding-core'
import type {Controls} from '../../web/sim'
assert.equal(newest(0),30);assert.equal(newest(2),30)
const wasm=new WebAssembly.Module(readFileSync('public/'+coreFile(30))),paris=coursesAt(5).find(c=>c.id==='gp105m')!
const at=(cm:number,help:number,seed=1)=>new Core(wasm,raised(paris,cm),{traits:{...neutral,...entitled(cm)},fatigue:0,start:3,ground:{grip:1,deep:0},seed})
// ---- Who does more goes clear more often ------------------------------------------------
const rides=(who:keyof typeof skills,cm:number,n=12)=>{let ok=0,rails=0;for(let i=0;i<n;i++){const r=round(raised(paris,cm),skills[who],{seed:i+1,traits:who==='near'?topHorse:entitled(cm)});ok+=+clear(r);rails+=r.rails}return {ok:ok/n,rails:rails/n}}
const steers=rides('pace',150),legs=rides('prompted',150),own=rides('good',130),same=rides('pace',130),best=rides('near',150)
console.log('Paris at 1.50 m: only steers',steers,'gives the leg',legs,'nearly perfect',best,'at 1.30 m: only steers',same,'own leg and reins',own)
assert(steers.ok<=.1&&steers.rails>legs.rails+1.5,'Who only steers gets over a big course');assert(own.rails<same.rails-.4,'Own legs and reins are worth less than the help')
assert(best.rails<1&&best.ok>.3,'Nobody gets round clear')
// ---- The leg at a big fence -----------------------------------------------------------------
const legged=(leg:boolean,cm:number)=>{const c=at(cm,packAssists(presets.guided,30)),s=c.state;let power=0
 while(s[0]<1200&&s[19]<0&&!s[29]){const far=s[20]===1&&s[21]<14,m=[0,0,0,0,0,0,packAssists(presets.guided,30),0,0,0] as unknown as Controls;if(leg&&far)m[8]=m[9]=1;c.step(m,()=>{});power=s[St.Impulsion]}return power}
const with_=legged(true,150),without=legged(false,150)
assert(without<.55&&with_>without+.3,`The leg fills him from ${without} to ${with_} only`)
const state=(f:Record<number,number>)=>{const s=new Float32Array(192);s[5]=s[6]=3;s[19]=-1;s[20]=s[24]=1;s[21]=12;s[St.Impulsion]=.5;for(const k in f)s[+k]=f[k];return s}
assert(asksLeg(state({}),{h:1.4})&&!asksLeg(state({}),{h:1})&&!asksLeg(state({[St.Impulsion]:.95}),{h:1.4})&&!asksLeg(state({19:.2}),{h:1.4}))
const big=raised(paris,150),page=new Quiet({leg:9,hand:9,turn:9})
assert.equal(page.ask(big,state({}),1,presets.guided,true),'leg');assert.equal(new Quiet({leg:9,hand:9,turn:9}).ask(big,state({}),1,presets.guided),'','An older riding asks for a leg that does nothing')
// ---- He says that the canter is dying before it does -------------------------------------------
{
 const none=packAssists(presets.expert,30),c=at(110,none),s=c.state;let warned=-1,fell=-1
 for(let t=0;t<1500&&fell<0;t++){c.step([.25,0,0,0,0,0,none,0,0,0] as unknown as Controls,()=>{});if(warned<0&&s[St.Fades]>.5)warned=t;if(s[6]<3)fell=t}
 assert(warned>0&&fell-warned>12&&fell-warned<360,`He says it at ${warned} and falls into the trot at ${fell}`)
 assert.equal(s[St.Before],3);assert(s[St.Changed]<.02)
 console.log('A canter that nobody carries: a warning',((fell-warned)/120).toFixed(2),'s before the trot')
}
// ---- A wrong fence ------------------------------------------------------------------------------
// The first fence stands somewhere else than he thinks, so the first one he jumps is the second.
{
 const course=raised(paris,100),far=course.g.map((g,i)=>i===1?{...g,p:[g.p[0]>0?-18:18,36] as typeof g.p}:g)
 const wrong=(help:number)=>{
  const c=new Core(wasm,{...course,g:far},{traits:{...neutral,...entitled(100)},fatigue:0,start:3,ground:{grip:1,deep:0},seed:1}),s=c.state,r=new Rider(course,skills.pace,'1');let cost=0
  while(!s[29]&&!cost&&s[0]<120*40){const m=r.ride(s);m[6]=help as never;c.step(m,e=>{if(e.type===Happens.WrongWay)cost=s[27]||99})}
  return {cost,status:s[29]}
 }
 const helped=wrong(packAssists(presets.guided,30)),club=wrong(packAssists({...presets.guided,takeOff:false},30)),alone=wrong(packAssists({...presets.guided,takeOff:false,turn:false},30))
 assert.deepEqual(helped,{cost:8,status:0},'With the leg ridden for him a wrong fence ends the round');assert.deepEqual(club,{cost:8,status:0},'With his turns ridden for him a wrong fence ends the round');assert.equal(alone.status,3,'Without help a wrong fence is forgiven')
}
