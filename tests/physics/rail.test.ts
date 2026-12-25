// The rail of a ring stands where it is drawn, in a small hall too and in every class that is
// ridden there: the round, the jump-off and the short course against the clock. A horse that
// nobody steers, or that is steered straight at it, stays inside.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import test from 'node:test'
import {coursesAt,stops,visit} from '../../content/circuit'
import {dash} from '../../content/drawn'
import {cut} from '../../content/jumpoff'
import {packAssists,presets} from '../../content/ride-events'
import {neutral} from '../../content/horse'
import {floorOf} from '../../content/small'
import type {Course} from '../../content/courses'
import {Run} from '../../web/run'
import {empty} from '../../web/sim'
const wasm=new WebAssembly.Module(readFileSync('public/ride30.wasm'))
const at=(site:number)=>{
 const rounds=coursesAt(site).slice(0,2).map(c=>visit(c,site,0,stops[site].sand))
 return [...rounds,cut(rounds[0]),visit(dash(site)!,site,0,stops[site].sand)]
}
// With the help that turns him in time, and without it.
const helps=[packAssists(presets.guided,30),packAssists(presets.guided)]
function strays(c:Course,steer:number,help:number){
 const f=floorOf(c),run=new Run(wasm,c,0,help,0,3,undefined,{version:30,mount:neutral})
 run.follow=false
 let most=-99,running=0,longest=0
 while(!run.finished&&run.s[0]<45*120){
  const m=empty(),s=run.s,u=s[1],v=s[2];m[6]=run.rec.help;m[0]=steer;m[8]=m[9]=s[0]%60<10?1:0
  run.step(m);most=Math.max(most,Math.abs(s[1])-f.half,s[2]-f.north,-s[2]-f.south)
  // The legs canter and he gets nowhere: against the rail.
  running=s[4]>3&&Math.hypot(s[1]-u,s[2]-v)*120<s[4]*.4?running+1:0;longest=Math.max(longest,running)
 }
 return {most,longest}
}
for(const site of [5,4])test(`Nobody canters through the rail of ${stops[site].city}`,()=>{
 for(const c of at(site))for(const help of helps)for(const steer of [0,.35,-.35,.8]){
  const {most,longest}=strays(c,steer,help)
  assert(most<.05,`${c.id} steered ${steer}: ${most.toFixed(1)} m behind the rail`)
  assert(longest<60,`${c.id} steered ${steer}: canters on the spot for ${longest} ticks`)
 }
})
