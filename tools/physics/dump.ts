// What the page puts into the memory of the riding before a round, as a file: for
// tools/physics/break.sh, which rides the same rounds in a build that watches every access.
// Run: npx tsx tools/physics/dump.ts out.bin
import {readFileSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {coursesAt,stops} from '../../content/circuit'
import type {Course} from '../../content/courses'
import {neutral} from '../../content/horse'
import {gateWords} from '../../web/physics/over'
import {Core} from '../../web/ride/core'
import {coreFile,newest} from '../../web/riding-core'

type Memory={memory:WebAssembly.Memory}&Record<string,(...a:number[])=>number>
// Every block that load() in web/ride/core.ts writes and the line that is ridden, in the order in which sim/bench/break.cpp reads it.
export function blocks(core:Core,course:Course){
 const a=(core as unknown as {a:Memory}).a,at=(name:string,bytes:number)=>new Uint8Array(a.memory.buffer,a[name](),bytes).slice()
 return [new Uint8Array(new Int32Array([course.g.length]).buffer),at('sim_config',48*4),at('sim_course',64*48),at('sim_corners',64*4),
  at('sim_rises',a.sim_rises_room()*36),at('sim_posts',64*gateWords*4),at('sim_things',a.sim_things_room()*16),at('sim_bed',a.sim_bed_room()*8),
  new Uint8Array(new Int32Array([course.route.length]).buffer),new Uint8Array(new Float32Array(course.route.flat()).buffer)]
}
const wasm=await WebAssembly.compile(readFileSync(resolve('public',coreFile(newest(2))))),out:Uint8Array[]=[]
let rounds=0
for(const site of stops.keys())for(const [i,course] of coursesAt(site).entries()){
 if(course.mode===1)continue // dressage rides on a version of its own
 const u=course.spawn[0]+3,v=course.spawn[1]+9
 out.push(...blocks(new Core(wasm,course,{traits:neutral,seed:site*16+i,fatigue:i%3*.3,tack:{bit:i%3-1,leathers:0,spurs:i%3,studs:site%3},
  ground:i%2?{grip:.8,deep:.3,wet:.7,passes:9}:{grip:1,deep:0},things:course.mode===2?[]:[[u,v,.6],[u-9,v+4,1.2]]}),course));rounds++
}
writeFileSync(process.argv[2],Buffer.concat(out));console.log(rounds,'rounds')
