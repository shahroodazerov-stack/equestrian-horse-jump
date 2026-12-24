// Six horses, six ways of going: at the walk, the trot and the canter every one of them must be
// told from the other five by what shows in its outline alone. All six walk the same ride here,
// with the same hooves on the same spots and the same body, so that nothing but the way of going
// makes the difference. The table that it prints is the one in docs/gaits.md.
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {mare} from '../rig-canvas'
import {styles} from '../../web/horse/style-table'
import {good} from '../../web/horse/jump-form'
import {calm} from '../../web/horse/reactions'
import {pointAt} from '../../web/horse/rig-points'
import {ridden} from '../../tools/shoot/scripted'
const {pair}=await import('../../web/pair'),deg=180/Math.PI
const names=['Thalia','Orion','Sienna','Selene','Mistral','Vesper']
const run=ridden({rider:'paces',version:22}),actor=pair(await mare(true),0,run.course.mode,true,run.course)
actor.way.follow=undefined;actor.way.form=good;actor.way.mood=calm
const bone=(n:string)=>actor.horse.skeleton.bones.find(b=>b.name===n)!,v=new Vector3(),e=new Vector3()
const slope=(n:string)=>{const m=bone(n).matrix.elements;return Math.atan2(m[1],m[0])*deg}
const range=(x:number[])=>Math.max(...x)-Math.min(...x),mean=(x:number[])=>x.reduce((a,b)=>a+b)/x.length
// What can be read off an outline, and how much of it a person sees from the rail.
const seen={poll:5,nod:3,nose:7,back:1.2,trunk:1.2,croup:3,tail:14,knee:2.5,hock:2.5} as const
type Sight=Record<keyof typeof seen,number>
for(const [gait,from,to] of [['walk',180,340],['trot',480,570],['canter',860,960]] as const){
 const rows=styles.map(manner=>{
  actor.way.manner=manner
  const poll:number[]=[],nose:number[]=[],withers:number[]=[],trunk:number[]=[],croup:number[]=[],tail:number[]=[],toe:number[][]=[[],[],[],[]]
  for(let t=from;t<to;t+=2){
   run.seek(t);const s=run.s
   actor.pose(s,t/120,0,Infinity,false,run.prepared,0,run.lookAt(),run.rec.version,run.shoesAt());actor.root.updateMatrixWorld(true)
   poll.push(100*pointAt(actor.horse.skeleton,'poll',v).y-100*s[33]);withers.push(100*pointAt(actor.horse.skeleton,'withers',v).y-100*s[33])
   nose.push(slope('Poll'));trunk.push(slope('Spine'));croup.push(slope('Pelvis')-slope('Spine'))
   let end=0;for(const p of actor.tail.ends)end+=e.copy(p).applyMatrix4(actor.tail.mesh.matrixWorld).y;tail.push(100*end/actor.tail.ends.length-100*s[33])
   for(let i=0;i<4;i++)toe[i].push(100*v.setFromMatrixPosition(actor.feet[i].matrix).y)
  }
  return {poll:mean(poll),nod:range(poll),nose:mean(nose),back:range(withers),trunk:mean(trunk),croup:mean(croup),tail:mean(tail),knee:range(toe[1]),hock:range(toe[0])} as Sight
 })
 console.log(gait+'\n'+rows.map((r,i)=>names[i].padEnd(8)+Object.entries(r).map(([k,x])=>`${k} ${x.toFixed(1)}`.padEnd(13)).join('')).join('\n'))
 for(let i=0;i<6;i++)for(let j=0;j<i;j++){
  const far=(Object.keys(seen) as (keyof typeof seen)[]).map(k=>Math.abs(rows[i][k]-rows[j][k])/seen[k]),clear=far.filter(x=>x>=1).length
  assert(clear>=2&&Math.hypot(...far)>2.2,`${gait}: ${names[i]} and ${names[j]} move alike (${far.map(x=>x.toFixed(1)).join(' ')})`)
 }
}
