// Whoever has lent the line and stops in front of a fence that is not his next one is led away from it
// and to his own. The way back used to be laid as if he stood in front of his own, so the horse was
// sent at the wrong fence again and stood there, for good at six stops in twenty-eight.
//   npx tsx tests/feel/wrong-stop.test.ts
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {coursesAt} from '../../content/circuit'
import {neutral} from '../../content/horse'
import {Happens,packAssists,presets} from '../../content/ride-events'
import {coreFile,newest} from '../../web/riding-core'
import {Run} from '../../web/run'
import {empty,followLine} from '../../web/sim'
const version=newest(0),wasm=new WebAssembly.Module(readFileSync('public/'+coreFile(version))),help=packAssists(presets.guided,version)
let stops=0,ended=0,home=0,slowest=0
for(const site of [1,5,12,23])for(const c of coursesAt(site).filter(c=>!c.mode).slice(0,2))for(const w of [3,4,5,6,7]){
 const g=c.g[w];if(!g?.k)continue
 // He starts straight in front of it, though the first fence is the one to jump, takes the leg off and pulls.
 const from={...c,spawn:[g.p[0]-22*g.d[0],g.p[1]-22*g.d[1]] as [number,number],yaw:Math.atan2(g.d[0],g.d[1])},run=new Run(wasm,from,0,help,0,0,undefined,{version,mount:{...neutral,courage:20,trust:20}});run.follow=true
 const way=Array.from({length:80},(_,i):[number,number]=>[g.p[0]+(i/2-24)*g.d[0],g.p[1]+(i/2-24)*g.d[1]])
 let stop=-1,away=-1,own=false,wrong=0
 while(!run.finished&&!own&&run.s[0]<120*110){
  const s=run.s,m=empty();m[6]=help
  if(s[5]<4&&s[0]%8===0)m[5]|=1
  if(stop<0){
   const left=(g.p[0]-s[1])*g.d[0]+(g.p[1]-s[2])*g.d[1];let j=0;for(let i=1;i<80;i++)if(Math.hypot(way[i][0]-s[1],way[i][1]-s[2])<Math.hypot(way[j][0]-s[1],way[j][1]-s[2]))j=i
   m[0]=followLine(s,way,j)||.06;if(left<12)m[5]=0;if(left<10)m[2]=m[3]=1
  }else if(c.g[s[24]].k&&s[19]<0&&s[21]<6)m[5]|=8
  run.step(m,e=>{
   if(stop<0){if(e.type===Happens.Refusal&&!e.side&&e.index===w)stop=s[0];return}
   if(e.type===Happens.WrongWay)wrong++
   if(e.type===Happens.Cleared&&e.index===1)own=true
  })
  if(stop>0&&away<0&&Math.hypot(s[1]-g.p[0],s[2]-g.p[1])>9)away=(s[0]-stop)/120
  if(stop<0&&s[0]>120*15)break
 }
 if(stop<0)continue
 // Before the start every stop counts, and a second one in front of another fence ends the round. That says nothing about the way.
 if(run.finished&&!own){ended++;if(away<0)continue}
 stops++;assert.ok(away>0&&away<12,`${c.id}, fence ${w}: he stands in front of it`);assert.equal(wrong,0,`${c.id}, fence ${w}: over a wrong one on the way back`)
 slowest=Math.max(slowest,away);if(own)home++
}
console.log(`${stops} stops at a wrong fence, away from it in ${slowest.toFixed(1)} s at most, ${home} times over his own after it, ${ended} rounds ended by a second stop`)
assert.ok(stops>=20&&home+ended>=stops&&home>=12)
