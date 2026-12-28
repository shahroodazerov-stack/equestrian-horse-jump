// Whoever runs past a fence with the line lent is led back to that fence, in the ring and across the
// country, and not on to the next one. There each wrong fence costs 20, and he never came home.
import {sampleGround} from '../../tools/riding/sample'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {coursesAt} from '../../content/circuit'
import {trails} from '../../content/country'
import {Happens,packAssists,presets} from '../../content/ride-events'
import {newest} from '../../web/riding-core'
import {Run} from '../../web/run'
import {empty,followLine} from '../../web/sim'
const rings=[1,5,12,23].flatMap(site=>coursesAt(site).filter(c=>!c.mode).slice(0,2))
let rides=0,back=0
for(const c of [...trails,...rings])for(const side of [-1,1]){
 const version=newest(c.mode),core=new WebAssembly.Module(readFileSync(`public/ride${version}.wasm`)),help=packAssists(presets.guided,version)
 // A fence that stands alone, a while after the start: there he is steered out beside it and then let go.
 const at=c.g.findIndex((g,i)=>i>1&&g.k>0&&c.g.filter(q=>q.num===g.num).length===1),goal=c.g[at]!
 const run=new Run(core,c,0,help,0,0,undefined,{version,ground:sampleGround(c)});run.follow=true
 let past=false,wrong=0,cleared=false,asked=-1
 const aside=(goal.w??5)/2+3.5,way=Array.from({length:60},(_,i):[number,number]=>{const f=i/2-15,o=side*aside*Math.min(1,(f+15)/12);return [goal.p[0]+f*goal.d[0]+o*goal.d[1],goal.p[1]+f*goal.d[1]-o*goal.d[0]]})
 while(!run.finished&&!cleared&&run.s[0]!<120*200){
  const s=run.s,g=c.g[s[24]!]!,left=(g.p[0]-s[1]!)*g.d[0]+(g.p[1]-s[2]!)*g.d[1],m=empty();m[6]=help
  if(s[5]!<4&&s[0]!%8===0)m[5]|=1
  if(s[19]!>=0)m[4]=1
  if(!past&&s[24]===at&&left<24){let j=0;for(let i=1;i<60;i++)if(Math.hypot(way[i]![0]-s[1]!,way[i]![1]-s[2]!)<Math.hypot(way[j]![0]-s[1]!,way[j]![1]-s[2]!))j=i;m[0]=followLine(s,way,j)||.06}
  else if(g.k&&s[19]!<0&&left>0&&left<6&&asked!==s[24]){m[5]|=8;asked=s[24]!}
  run.step(m,e=>{
   if(e.type===Happens.Refusal&&e.side&&e.index===at)past=true
   if(e.type===Happens.WrongWay)wrong++
   // In a ring it is enough that he takes off at it again: fence 2 of the real Aachen lies eight metres from the hedge, and there he comes back to it across.
   if(past&&(e.type===Happens.Cleared||!c.mode&&e.type===Happens.TakeOff)&&e.index===at)cleared=true
  })
  if(!past&&s[24]===at&&(goal.p[0]-s[1]!)*goal.d[0]+(goal.p[1]-s[2]!)*goal.d[1]<-4)past=true
 }
 // In the ring there may be another fence on the way back. Across the country there is room.
 rides++;assert.ok(past,`${c.id}: he should have run past`);if(cleared&&(!wrong||!c.mode&&wrong<3))back++;else console.log(c.id,side,'fence',goal.num,'not found again, wrong ones:',wrong,'status',run.s[29],'at',(run.s[0]!/120).toFixed(0)+' s')
}
assert.equal(back,rides)
console.log(`${back} of ${rides} rides come back to the fence they ran past`)
