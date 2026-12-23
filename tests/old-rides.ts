// The finished simulations never change, so every saved ride plays as it did.
// If this fails, somebody compiled or edited one of them: take it back.
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {coreFile,newest} from '../web/riding-core'
import {Run} from '../web/run'
import {empty,currentRevision} from '../web/sim'
import {schooling} from '../content/courses'
import type {Ride} from '../web/vault'
const sha=(f:string)=>createHash('sha256').update(readFileSync(f)).digest('hex').slice(0,16)
for(const [file,hash] of Object.entries({'public/ride-v4.wasm':'7c6901d626f7ee8e','public/ride.wasm':'50fa503c504ecbb0','sim/ride-v4.cpp':'b97038c2bdffe3ad','sim/ride.cpp':'8187326edc857ab9'}))assert.equal(sha(file),hash,file+' is finished and must not change')
assert.equal(currentRevision,21)
assert.equal(newest(1),21)
assert.deepEqual([4,5,21].map(coreFile),['ride-v4.wasm','ride.wasm','ride.wasm'])
assert.throws(()=>coreFile(99))
const core=new WebAssembly.Module(readFileSync('public/ride.wasm'))
const all:Ride[]=JSON.parse(readFileSync('public/rounds.json','utf8')).slice(0,5)
const known={
 '0 school 8':244423937,
 '0 school 14':244423937,
 '0 school 21':-1567157557,
 '1 school 8':710667185,
 '1 school 14':710667185,
 '1 school 21':1977169787,
 '2 balanced 8':1253623940,
 '2 balanced 14':458884166,
 '2 balanced 21':-857326310,
 '3 deep 8':-1723656196,
 '3 deep 14':1776571326,
 '3 deep 21':460360850,
 '4 late 8':425118970,
 '4 late 14':-14309316,
 '4 late 21':275589456
}
let checked=0
for(const [i,old] of all.entries())for(const version of [8,14,21]){
 // Everything the ride ever sent, folded into one number per revision.
 const run=new Run(core,schooling,old.horse,old.help,old.fatigue,old.start,{...old,c:schooling,version})
 let sum=7
 const note=(n:number)=>{sum=Math.imul(sum,31)+Math.round(n*1000)|0}
 while(!run.finished&&run.s[0]<old.ticks)run.step(empty(),e=>[e.tick,e.type,e.index,e.value,e.u,e.v].forEach(note))
 run.s.slice(0,48).forEach(note)
 const key=i+' '+old.id+' '+version
 if(process.argv[2]==='--print')console.log(` '${key}':${sum},`)
 else assert.equal(sum,(known as Record<string,number>)[key],key+' plays differently')
 checked++
}
console.log(checked,'old rides play as they did')
