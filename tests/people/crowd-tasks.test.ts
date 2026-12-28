// People with something in their hands: they really have hold of it, whoever they are, and nobody's hand jumps.
import {readFileSync} from 'node:fs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {ask,ASKS,HOLD,scripted,STEP} from '../../web/people/crowd-body'
import {unpack} from '../../web/people/crowd-pack'
import {buildOf,does,doing,lifted,poleAt,type Does} from '../../web/people/crowd-tasks'
const raw=readFileSync('public/crowd/near.bin'),pack=await unpack(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length) as ArrayBuffer)
const all:Does[]=['leans','behind','pockets','pocket','hips','radio','snaps','low','tripod','shoulder','rakes','sweeps','carries','leads'],stands=pack.poses.indexOf('stand'),people=[...pack.people].filter(([k,q])=>/^(standing|job)/.test(k)&&q.shape.poses[stands]>=0)
const body=scripted(1),o=doing(),row=new Float32Array(ASKS)
const lay=(what:Does,t:number,phase:number,s:(typeof people)[0][1]['shape'],aim:number,mirror=false,since=0,high=1.1,lies=.06)=>{
 does(what,t,phase,buildOf(s.joints,s.floor),o,aim,mirror,since,high,lies);row.fill(0)
 const set:Partial<Record<keyof typeof ask,number>>={weight:1,up:-s.floor-o.sinks,forth:o.forth,over:o.over,lean:o.lean,sway:o.sway,swing:o.swing,legs:1,leg:.75,shoulders:o.twist,turned:0,look:1,looks:o.yaw,pitch:o.pitch,tip:o.tip,free:1,still:1,gap:20,size:1,low:.12,sunk:.9};for(const k in set)row[ask[k as keyof typeof ask]]=set[k as keyof typeof ask]!
 o.hands.forEach((g,k)=>row.set([...g.at,g.with,...g.along,g.curl,...g.elbow,...g.fingers],ask.hold+k*HOLD));o.feet.forEach((f,k)=>row.set([...f.at,f.with,f.yaw,f.pitch,f.knee],ask.step+k*STEP))
 body.poses(0,s.joints,[s.turns],[s.poses[stands]*104],1);body.rows.set(row.subarray(ask.weight),ask.weight);body.lay(1);return body.where
}
const off=(w:ArrayLike<number>,b:number,at:readonly number[])=>Math.hypot(w[b*3]-at[0],w[b*3+1]-at[1],w[b*3+2]-at[2])
test('every hand reaches what it holds, in everybody who can play it',()=>{
 assert.ok(people.length>4);const worst:[number,string]=[0,'']
 for(const [name,{shape}] of people)for(const what of all)for(const phase of [.13,.44,.71,.93])for(const t of [0,3.7,9.2])for(const aim of [-1.2,0,1.2]){
  const w=lay(what,t,phase,shape,aim);for(const k of [0,1])if(o.hands[k].with>0){const d=off(w,12+k,o.hands[k].at);if(d>worst[0]){worst[0]=d;worst[1]=`${name} ${what} ${phase} ${t} ${aim} ${k}`}}
  for(const k of [0,1])if(o.feet[k].with>0)assert.ok(off(w,24+k,o.feet[k].at)<.02,`${name} ${what}: foot ${off(w,24+k,o.feet[k].at)}`)
 }
 console.log('from the wrist to the middle of the grip at most',worst);assert.ok(worst[0]<.14,worst.join(' '))
})
test('two at a pole have hold of it from the ground to the cup, and set it down where it belongs',()=>{
 let worst=0,where='',fast=0
 for(const [name,{shape}] of people)for(const phase of [.13,.3])for(const high of [.5,.95,1.3,1.55]){
  let was:number[]|undefined
  for(let i=0;i<=lifted*60;i++){
   const t=i/60,w=lay('lifts',t,phase,shape,0,false,t,high),now=[...w].slice(36,42),[x,y]=poleAt(t,high,.06,buildOf(shape.joints,shape.floor).hip-.03)
   if(t>1.05&&t<3.6)for(const k of [0,1]){const d=Math.hypot(w[(12+k)*3]-x,w[(12+k)*3+1]-y);if(d>worst){worst=d;where=`${name} ${high} ${t.toFixed(2)}`}}
   if(was)for(const k of [0,3])fast=Math.max(fast,60*Math.hypot(...[0,1,2].map(c=>now[k+c]-was![k+c])));was=now
  }
  assert.ok(Math.abs(poleAt(lifted,high)[1]-high)<1e-6)
 }
 console.log('from the wrist to the pole at most',worst.toFixed(3),where,' fastest hand',fast.toFixed(2));assert.ok(worst<.15,where);assert.ok(fast<3.6)
})
test('no hand jumps from one picture to the next',()=>{
 const {shape}=people[0][1],most:Record<string,number>={}
 for(const what of all)for(const phase of [.13,.44,.71,.93]){let was:number[]|undefined;for(let i=0;i<60*70;i++){const w=lay(what,i/60,phase,shape,.8*Math.sin(i/90)),now=[...w].slice(36,42);if(was){const v=60*Math.max(Math.hypot(...[0,1,2].map(c=>now[c]-was![c])),Math.hypot(...[3,4,5].map(c=>now[c]-was![c])));most[what]=Math.max(most[what]??0,v)}was=now}}
 console.log('fastest hand in m/s',Object.entries(most).map(([k,v])=>k+' '+v.toFixed(2)).join(', '));for(const k in most)assert.ok(most[k]<3,k+' '+most[k])
})
test('the mirror image of somebody holds the camera in the same hand as everybody',()=>{
 const {shape}=people[0][1],b=buildOf(shape.joints,shape.floor);for(const what of all){const a=structuredClone(does(what,5,.4,b,o,.5)),m=does(what,5,.4,b,o,.5,true);for(const k of [0,1])a.hands[k].at.forEach((v,c)=>assert.ok(Math.abs(v-(c===2?-1:1)*m.hands[1-k].at[c])<1e-9));assert.deepEqual(a.tool,m.tool)}
})
