// The engine's own fences behind the door of the old ones: real rides go over both, and both must tell the same story.
// They share no line and are not the same to the bit, so what is asked is how often and by how much they differ.
// No riding uses them yet, so they are in no module of the game, and are built here.
import assert from 'node:assert/strict'
import {execFile,execFileSync} from 'node:child_process'
import {mkdtempSync,readFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {promisify} from 'node:util'
import {coursesAt} from '../../content/circuit'
import {raised} from '../../content/classes'
import {neutral} from '../../content/horse'
import {builtOf,floorsOf,gatesOf,gateWords,Over,type Told} from '../../web/physics/over'
import {Core} from '../../web/ride/core'
import {coreFile} from '../../web/riding-core'
import {Rider,skills} from '../../tools/riding/players'
const load=(f:string)=>new WebAssembly.Module(readFileSync('public/'+f)),ride=load(coreFile(34)),poles=load('world.wasm')
const dir=mkdtempSync(join(tmpdir(),'fences-')),program=join(dir,'course'),flags=['-std=c++20','-O2','-ffp-contract=off','-fno-exceptions','-fno-rtti','-Iengine']
try{
 // Four at a time, and only what the fences ask for.
 const files=['core/src/scalar.cpp','core/src/hash.cpp','physics/tools/course.cpp',...'course fence world solver closest manifold hollow shape tree still'.split(' ').map(f=>`physics/src/${f}.cpp`)].map(f=>'engine/'+f),objects:string[]=[],run=promisify(execFile)
 const left=[...files];await Promise.all([0,1,2,3].map(async()=>{for(let f;f=left.shift();){const o=join(dir,f.replaceAll('/','_')+'.o');await run('g++',[...flags,'-c',f,'-o',o]);objects.push(o)}}))
 execFileSync('g++',[...objects,'-o',program])
 let jumped=0,same=0,onlyOld=0,onlyNew=0,blows=0,off=0,sum=0,old=0,own=0,ticks=0;const which:string[]=[]
 for(const k of process.env.COURSES?.split(',').map(Number)??[2,5,9,13]){
  const c=raised(coursesAt(k)[k%3],140),built=builtOf(c),floor=floorsOf(c),sim=new Core(ride,c,{traits:{...neutral},ground:{grip:1,deep:0},start:3,seed:k+1,built,floor}),s=sim.state
  const who=new Rider(c,skills[k%2?'near':'beginner'],k+1),over=new Over(poles,c,built,floor),states:Buffer[]=[],first:Told[]=[],seen=new Set<number>()
  while(!s[29]&&s[0]<120*c.limit*2.4){
   sim.step(who.ride(s),()=>{});states.push(Buffer.from(s.slice(0,64).buffer));const t=performance.now();first.push(over.step(s));old+=performance.now()-t
   if(s[19]>=0)c.g.forEach((g,i)=>{if(g.k===1&&Math.hypot(s[1]-g.p[0],s[2]-g.p[1])<1.5)seen.add(i)})
  }
  const word=(n:number)=>Buffer.from(Int32Array.of(n).buffer),out=execFileSync(program,{input:Buffer.concat([word(c.g.length),Buffer.from(gatesOf(c,built,floor,gateWords)),word(states.length),...states]),maxBuffer:1<<28})
  const f=new Float32Array(new Uint8Array(out).buffer),n=new Int32Array(f.buffer);own+=f.at(-1)!;ticks+=states.length
  const second=states.map((_,i)=>({gate:n[9*i],down:n[9*i+1],blow:[...f.subarray(9*i+3,9*i+6)]}))
  const [a,b]=[first,second].map(told=>{const down=new Set<number>(),push=new Map<number,number>();for(const w of told)if(w.gate>=0){if(w.down)down.add(w.gate);push.set(w.gate,(push.get(w.gate)??0)+Math.hypot(...w.blow))}return {down,push}})
  for(const i of seen){
   jumped++;const x=a.down.has(i),y=b.down.has(i),u=a.push.get(i)??0,v=b.push.get(i)??0
   if(x===y)same++;else{if(x)onlyOld++;else onlyNew++;which.push(`course ${k}, fence ${i}: down only with the ${x?'old':'new'} ones, ${u.toFixed(1)} and ${v.toFixed(1)} Ns`)}
   if(u||v){blows++;off+=Math.abs(u-v);sum+=u}
  }
 }
 console.log({jumped,same,onlyOld,onlyNew,blows,'blow off %':Math.round(100*off/sum),'ms a tick, old':+(old/ticks).toFixed(4),'own, native':+(own/ticks).toFixed(4)});if(which.length)console.log(which.join('\n'))
 assert.ok(jumped>30&&same>=.9*jumped)
}finally{rmSync(dir,{recursive:true})}
