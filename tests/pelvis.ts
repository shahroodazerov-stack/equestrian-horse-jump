import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Vector3} from 'three'
import {quarters} from '../web/pelvis'
import {Sim,empty,gait} from '../web/sim'
import {schooling,xc,dressage} from '../content/courses'

const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
const a=new Vector3(),b=a.clone(),last=a.clone()
for(const [c,g] of [[schooling,1],[dressage('test','Test'),2],[schooling,3],[xc,4]] as const){
 const sim=new Sim(wasm,{...c,g:c.g.map(g=>({...g,p:[g.p[0]+200,g.p[1]]})),spawn:[0,-28],yaw:0}),s=sim.state
 let left=0,right=0,step=0,error=0
 for(let i=0;i<860;i++){
  const cmd=empty()
  if(i<g)cmd[5]=1
  sim.step(cmd,()=>{})
  if(i<360)continue
  const {dock,local}=quarters(s,Math.min(1,s[4]*.57),0,0,0)
  if(i>360)step=Math.max(step,last.distanceTo(dock))
  last.copy(dock)
  left=Math.min(left,dock.z);right=Math.max(right,dock.z)
  a.set(-.917,1.506,0);b.copy(a).applyMatrix4(local)
  error=Math.max(error,b.distanceTo(a.add(dock)))
 }
 console.log(gait[g],{left,right,step,error})
 assert.equal(s[6],g)
 assert.ok(right-left>.005&&right-left<.07)
 assert.ok(step<.01&&error<.002)
}
