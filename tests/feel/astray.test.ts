// Somebody who rides past a fence, or on into the country, is told which way to turn. Somebody
// who rides the course is not.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {packAssists,presets} from '../../content/ride-events'
import {coursesAt} from '../../content/circuit'
import {trails} from '../../content/country'
import type {Course} from '../../content/courses'
import {Rider,skills} from '../../tools/riding/players'
import {newest} from '../../web/riding-core'
import {Run} from '../../web/run'
import {Astray} from '../../web/interface/astray'
import {Linger} from '../../web/interface/linger'
// The seconds with the line, and when it came first. The rider lets go of the turn after `lets`
// seconds on the course. Who listens turns for as long as the line stands there, a third of a
// second late, and has found back when he is on the line again and looks along it.
function round(c:Course,skill:keyof typeof skills,lets=Infinity,listens=false){
 const version=newest(c.mode),wasm=new WebAssembly.Module(readFileSync(`public/ride${version}.wasm`)),help=packAssists(presets.club,version)
 const run=new Run(wasm,c,0,help,0,0,undefined,{version}),who=new Rider(c,{...skills[skill],help:presets.club},1),lost=new Astray,line=new Linger
 let shown=0,first=-1;const said:number[]=[]
 for(let k=0;k<120*(lets<Infinity?lets+60:420)&&!run.finished;k++){
  const s=run.s,m=who.ride(s),gone=s[25]!>=0?s[26]!:-1,g=c.g[s[24]!],p=run.path[run.j]!;m[6]=help
  if(gone>=lets)m[0]=listens?said.at(-20)??0:0
  run.step(m)
  if(k%2)continue
  const side=lost.look(run.s,c,run.path,run.j,m[0]!),w=line.look(side?String(side):'',run.s[0]!/120);said.push(Number(w))
  // After a refusal he comes in again on a way of his own, and may be helped.
  if(w&&(listens||lets<Infinity||!s[28])){shown++;if(first<0)first=gone}
  if(listens&&first>0&&g&&Math.hypot(p[0]-s[1]!,p[1]-s[2]!)<5&&(g.p[0]-s[1]!)*g.d[0]+(g.p[1]-s[2]!)*g.d[1]>3&&Math.abs(lost.aside(s,c,run.path,run.j))<.4)return {shown:shown/60,first,back:gone-first}
 }
 return {shown:shown/60,first,back:-1,status:run.s[29]}
}
const rings=coursesAt(1).slice(0,3)
for(const c of [...rings,...trails.slice(0,3)])for(const skill of ['near','good','keyboard'] as const){const q=round(c,skill);assert.equal(q.status,1,c.id);assert.ok(q.shown<1,`${c.id}: ${skill} rides the course and is sent about for ${q.shown} s`)}
for(const c of [...rings,...trails])for(const at of [4,6,9,14,20]){
 const {back}=round(c,'near',at,true);assert.ok(back>0&&back<40,`${c.id}: lets go after ${at} s and has not found back`)}
for(const c of [rings[0]!,trails[0]!,trails[3]!]){const {first,shown}=round(c,'near',6);assert.ok(first>6&&shown>25,`${c.id}: ${shown} s of help for somebody who is lost`)}
console.log('Lost and found')
