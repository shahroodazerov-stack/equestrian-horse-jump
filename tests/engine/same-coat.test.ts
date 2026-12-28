// The coat on the seat and over a raised arm, from the engine (engine/anim/coat.h) and from the script: the same
// corner by corner. WHO=1 for one rider, SPEED=1 says what a picture of the whole pair costs.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {SkinnedMesh} from 'three'
import {ride} from '../people/seat-kit'
import {Engine,setEngine} from '../../web/engine/engine'
import {byWeight} from '../../web/people/ride-skirts'
// Not where the skirts hang (flaps.test.ts), but how the cloth is laid from there.
byWeight.skirts=false
const {loadRider}=await import('../../web/rider'),list=process.env.WHO?[+process.env.WHO]:[0,1,2,3,4,5];await Promise.all(list.map(loadRider))
const anim=new Engine(new WebAssembly.Module(readFileSync('public/engine.wasm')))
for(const who of list)for(const gait of ['canter','jump'] as const){
 const seen:{at:Float32Array,up:Int8Array}[][]=[],spent:number[]=[]
 for(const m of [undefined,anim]){
  setEngine(m);const r=await ride(who,gait,false),a=r.actor,suit=a.root.getObjectByName('Rider suit') as SkinnedMesh,mine:typeof seen[0]=[];let n=0,last=0,time=0
  r.each(()=>{
   if(n>2)time+=performance.now()-last
   if(n%4===3){const g=suit.geometry.attributes;mine.push({at:Float32Array.from(g.position.array),up:Int8Array.from(g.normal.array)})}
   a.root.userData.moment=gait==='canter'&&n>=9&&n<42?{name:'clear',t:(n-9)/30}:undefined;suit.userData.close=true;n++;last=performance.now()
  });seen.push(mine);spent.push(time/(n-3))
 }
 const [a,b]=seen;assert.equal(a.length,b.length);let moved=0,at=0,up=0,sum=0,far=0,turned=0
 for(let f=0;f<a.length;f++){
  for(let i=0;i<a[f].at.length;i+=3){const d=Math.hypot(a[f].at[i]-b[f].at[i],a[f].at[i+1]-b[f].at[i+1],a[f].at[i+2]-b[f].at[i+2]);if(a[0].at[i]!==a[f].at[i])moved++;if(d>1e-6){sum+=d;far++}if(!(d<=at))at=d}
  for(let i=0;i<a[f].up.length;i++){const d=Math.abs(a[f].up[i]-b[f].up[i]);if(d>up)up=d;if(d>3)turned++}
 }
 console.log(`rider ${who} ${gait}: ${moved} places moved, at most ${(at*1000).toFixed(3)} mm apart (${far} above a thousandth, together ${(sum*1000).toFixed(1)} mm), slopes ${up}/127, ${turned} above 3`+(process.env.SPEED?`, script ${spent[0].toFixed(2)} ms, engine ${spent[1].toFixed(2)} ms`:''))
 assert(moved>200);assert(at<.0005,`${at} m apart`);// Where a cell of the net lies on the very edge of a triangle, rounding decides whether it counts, and the slope there may be another.
 assert(turned<moved*1e-4)
}
console.log('OK the engine lays the coat as the script does')
