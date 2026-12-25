// Round on the spot, from a halt. The rein alone leads him round slowly and on his shoulders, the leg of that side turns him
// round his hind feet, up to sixty degrees a second. He steps: each hoof stands still while it carries. The other
// leg and both together still send him forward.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {coursesAt} from '../../content/circuit'
import {neutral} from '../../content/horse'
import {Happens,packAssists,presets} from '../../content/ride-events'
import {coreFile} from '../../web/riding-core'
import {Run} from '../../web/run'
import {empty} from '../../web/sim'
const version=34,wasm=new WebAssembly.Module(readFileSync('public/'+coreFile(version))),c=coursesAt(5)[0]!,verbose=process.argv.includes('-v')
type Aid=(t:number)=>{steer:number,left?:number,right?:number}
const press=(t:number,every=.7,long=.22)=>t>=0&&t%every<long?.7:0
function stands(aid:Aid,seconds:number,help=0){
 const run=new Run(wasm,{...c,spawn:[0,-20],yaw:.4},0,help,0,0,undefined,{version,mount:{...neutral}}),s=run.s,from={yaw:s[3],u:s[1],v:s[2]}
 let fast=0,jerk=0,slips=0,near=9,least=4,was=0,before:{m:number,p:number[][],l:number[][]}|undefined,leap=0,hind=0,steps=0,far=0;const rates:number[]=[]
 for(let i=0;i<seconds*120;i++){
  const m=empty(),a=aid(i/120);m[6]=help;m[0]=a.steer;m[8]=a.left??0;m[9]=a.right??0
  const y=s[3];run.step(m,e=>{if(e.type===Happens.Step)steps++})
  const rate=(s[3]-y)*120;rates.push(rate);fast=Math.max(fast,Math.abs(rate));jerk=Math.max(jerk,Math.abs(rate-was));was=rate
  const dx=Math.sin(s[3]),dz=Math.cos(s[3]),l=[0,1,2,3].map(k=>[s[48+4*k],s[50+4*k],s[49+4*k]]),p=l.map(([x,z])=>[s[1]+dx*x+dz*z,s[2]+dz*x-dx*z]),mask=s[15]
  least=Math.min(least,[0,1,2,3].filter(k=>mask>>k&1).length)
  for(let k=0;k<4;k++)for(let j=0;j<k;j++)near=Math.min(near,Math.hypot(l[k][0]-l[j][0],l[k][1]-l[j][1]))
  if(before)for(let k=0;k<4;k++){const d=Math.hypot(p[k][0]-before.p[k][0],p[k][1]-before.p[k][1]);if(mask>>k&before.m>>k&1)slips=Math.max(slips,d);else leap=Math.max(leap,d);leap=Math.max(leap,Math.abs(l[k][2]-before.l[k][2]))}
  before={m:mask,p,l};far=Math.max(far,Math.hypot(s[1]-from.u,s[2]-from.v));hind=Math.max(hind,...[0,2].map(k=>Math.hypot(p[k][0]-(from.u-.78*Math.sin(from.yaw)),p[k][1]-(from.v-.78*Math.cos(from.yaw)))))
 }
 return {turned:(s[3]-from.yaw)*180/Math.PI,fast:fast*180/Math.PI,jerk,slips:slips*1000,near:near*100,least,leap:leap*1000,far,hind,steps,gait:s[6],speed:s[4],rates,s}
}
const show=(n:string,r:ReturnType<typeof stands>)=>{if(verbose)console.log(n,'turned',r.turned.toFixed(0),'fast',r.fast.toFixed(0),'jerk',r.jerk.toFixed(3),'slips mm',r.slips.toFixed(2),'hooves cm',r.near.toFixed(1),'feet down',r.least,'a foot goes mm',r.leap.toFixed(0),'far',r.far.toFixed(2),'hind',r.hind.toFixed(2),'steps',r.steps,'gait',r.gait,'v',r.speed.toFixed(2))}
for(const way of [1,-1]){
 const leg=(t:number,on:number)=>way>0?{right:on}:{left:on}
 const well=stands(t=>({steer:t>.5&&t<3.5?way:0,...leg(t,t<3.5?press(t-.7):0)}),5);show('rein and leg',well)
 const rein=stands(t=>({steer:t>.5&&t<3.5?way:0}),5);show('rein alone',rein)
 const held=stands(t=>({steer:t>.5&&t<3.5?way:0,...leg(t,t>.7&&t<3.5?.7:0)}),5);show('leg that stays on',held)
 const lent=stands(t=>({steer:t>.5&&t<3.5?way:0}),5,packAssists(presets.guided,version));show('leg lent',lent)
 for(const r of [well,rein,held,lent]){
  assert.ok(r.turned*way>10);assert.equal(r.gait,0,'he walks off');assert.ok(r.slips<.5,`a hoof that carries slides ${r.slips.toFixed(1)} mm`);assert.ok(r.least>=2,`${r.least} feet on the ground`)
  assert.ok(r.near>9,`two hooves are ${r.near.toFixed(1)} cm apart`);assert.ok(r.leap<60,`a foot goes ${r.leap.toFixed(0)} mm in a tick`);assert.ok(r.jerk<.06,'he begins or ends all at once')
  assert.equal(r.rates.at(-1),0,'he does not stop')
 }
 assert.ok(well.fast>45&&well.fast<65,`${well.fast}`);assert.ok(well.turned*way>1.7*rein.turned*way);assert.ok(held.turned*way<.85*well.turned*way&&held.turned*way>rein.turned*way)
 assert.ok(well.hind<.55,`the hind feet leave their place by ${well.hind.toFixed(2)} m`)
 // Both legs, and the outer one, send him on.
 for(const both of [true,false]){const r=stands(t=>({steer:way*.5,left:way<0&&!both?0:press(t-.5,9),right:way>0&&!both?0:press(t-.5,9)}),3);show(both?'both legs':'outer leg',r);assert.ok(r.speed>.8,'he does not go on')}
}
// Nobody asks: he stands like a post.
const still=stands(()=>({steer:0}),3);assert.equal(still.turned,0);assert.equal(still.far,0);assert.equal(still.steps,0)
console.log('He turns on the spot, hoof by hoof')
