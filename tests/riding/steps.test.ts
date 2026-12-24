// Steps up, drops and logs above a drop, version 25: he gets over them, body and feet go
// over the edge without a jerk, and no foot sinks into the ground on either side.
// The tables: npx tsx tools/riding/physics/steps.ts
import assert from 'node:assert/strict'
import {Core,Happens,module,neutral,quiet} from '../../tools/riding/physics/lib'
import {track,type Piece} from '../../tools/riding/physics/track'
import {groundAt,type P} from '../../content/courses'
import {packAssists} from '../../content/ride-events'
const wasm=await module(),help=packAssists({eye:2,takeOff:true,balance:true,seat:true})
const all:Record<string,[Piece[],number]>={
 'a low step up':[[{at:45,step:.6}],1],'a high one':[[{at:45,step:1.1}],1],'a small drop':[[{at:45,step:-.6}],1],'a big one':[[{at:45,step:-1.5}],1],
 'a log above a drop':[[{at:45,log:.9,step:-1.4}],1],'two steps with a bounce':[[{at:45,step:.8,flat:18},{at:49.25,step:.8}],2],'two with a stride':[[{at:45,step:.8,flat:22},{at:53,step:.8}],2]}
for(const [name,[pieces,efforts]] of Object.entries(all)){
 const c=track(pieces);let home=0
 for(let seed=1;seed<=4;seed++){
  const core=new Core(wasm,c,{traits:neutral,seed,ground:{grip:.9,deep:.1}}),s=core.state;let jumps=0,down=-99,was:number[]=[],speed:number[]=[]
  while(!s[29]&&s[0]<7200){
   const m=quiet();if(s[0]<2)m[5]=1;m[1]=.3;m[3]=s[20]>0&&s[21]<14?.3:0;m[6]=help
   core.step(m,e=>{if(e.type===Happens.Jumped)jumps++;if(e.type===Happens.Landing)down=s[0]})
   const now=[s[33]+s[16],...[0,1,2,3].map(i=>s[33]+s[49+4*i])],goes=now.map((y,i)=>(y-(was[i]??y))*120)
   if(s[0]>200&&(s[19]>=0||s[0]<down+60)&&speed.length){
    assert.ok(Math.abs(goes[0]-speed[0])<1.2,`${name}: the trunk changes its speed by ${(goes[0]-speed[0]).toFixed(2)} m/s in a tick at ${s[0]}`)
    for(let i=1;i<5;i++)assert.ok(Math.abs(goes[i])<20,`${name}: a foot moves up or down with ${goes[i].toFixed(1)} m/s at ${s[0]}`)
   }
   was=now;speed=goes
   const dx=Math.sin(s[3]),dz=Math.cos(s[3])
   for(let i=0;i<4;i++){const x=s[48+4*i],z=s[50+4*i],at:P=[s[1]+dx*x+dz*z,s[2]+dz*x-dx*z],low=s[33]+s[49+4*i]-groundAt(c,at[0],at[1]);assert.ok(low>-.05,`${name}: foot ${i} is ${(-100*low).toFixed(0)} cm in the ground at ${s[0]}`)}
  }
  home+=+(s[29]===1&&!s[28]&&jumps>=efforts)
 }
 assert.ok(home>=3,`${name}: ${home} of 4 get home`);console.log('ok',name)
}
