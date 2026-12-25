// Three strides out his breath rises, and it is rougher at the end of a course than at its start.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {coursesAt,stops,visit} from '../../content/circuit'
import {neutral} from '../../content/horse'
import {Rider,skills} from '../../tools/riding/players'
import {Impacts,type Hit} from '../../web/impacts'
import {coreFile,newest} from '../../web/riding-core'
import {Run} from '../../web/run'
const c=visit(coursesAt(5)[0],5,0,stops[5].sand),version=newest(c.mode),core=new WebAssembly.Module(readFileSync('public/'+coreFile(version)))
const mean=(v:number[])=>v.reduce((a,b)=>a+b,0)/v.length
let rides=0
for(const die of [4,5,6]){
 const run=new Run(core,c,0,0,0,0,undefined,{version,mount:neutral,ground:{grip:1,deep:0,seed:die}}),man=new Rider(c,skills.good,die),fx=new Impacts(),s=run.s,hits:Hit[]=[],lifts:number[]=[]
 while(!run.finished&&s[0]<120*130){run.step(man.ride(s) as unknown as Parameters<Run['step']>[0],e=>{fx.event(e,c,s);if(e.type===3)lifts.push(e.tick)});fx.step(c,s,run.rails);hits.push(...fx.hits.splice(0))}
 if(s[29]!==1)continue
 rides++
 const out=hits.filter(h=>h.kind==='breath'&&h.rough!==undefined),left=(h:Hit)=>Math.min(...lifts.filter(t=>t>=h.tick).map(t=>t-h.tick))/120,air=(h:Hit)=>lifts.some(t=>h.tick>=t&&h.tick<t+130)
 const close=out.filter(h=>left(h)<1.5&&!air(h)),far=out.filter(h=>left(h)>2.6&&!air(h))
 assert.ok(close.length>12&&far.length>5,`${close.length} near, ${far.length} far`);assert.ok(mean(close.map(h=>h.level))>1.6*mean(far.map(h=>h.level)),'it leads the last strides')
 const n=Math.floor(out.length/3);assert.ok(mean(out.slice(-n).map(h=>h.rough!))>mean(out.slice(0,n).map(h=>h.rough!))+.05,'it gets rougher')
}
assert.ok(rides);console.log(`strides ok, ${rides} rides`)
