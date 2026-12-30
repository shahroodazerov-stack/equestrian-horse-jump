// Which simulation rides which ride. A finished one is never changed again, so
// a replay stays what it was: tests/old-rides.ts knows their bytes.
// To add a new riding, put it at the end of `cores` and raise `newest`.
import {loadWorld} from './physics/module'
const cores:{last:number,file:string}[]=[
 {last:4,file:'ride-v4.wasm'},
 {last:21,file:'ride.wasm'},
 {last:22,file:'ride22.wasm'},
 {last:23,file:'ride23.wasm'},
 {last:24,file:'ride24.wasm'},
 {last:25,file:'ride25.wasm'},
 {last:26,file:'ride26.wasm'},
 {last:27,file:'ride27.wasm'},
 {last:28,file:'ride28.wasm'},
 {last:29,file:'ride29.wasm'},
 {last:30,file:'ride30.wasm'},
 {last:31,file:'ride31.wasm'},
 {last:32,file:'ride32.wasm'},
 {last:33,file:'ride33.wasm'},
 {last:34,file:'ride34.wasm'},
 {last:35,file:'ride35.wasm'},
 {last:36,file:'ride36.wasm'},
 {last:37,file:'ride37.wasm'},
 {last:38,file:'ride38.wasm'}
]
// The version that a new ride is ridden with. Dressage (mode 1) has its own line with a
// schooled horse, sim/ride31.cpp. In the ring and in the country he is ridden on 38,
// sim/ride38.cpp: every horse has his own rhythm, with every help on the canter is ridden for him, the big fence is not,
// and a hill, water and a landing take their time and his strength. After a stumble he finds his feet or goes down.
export const newest=(mode:number)=>mode===1?31:38
// Championships and the career keep the riding that their rivals were measured
// against until those are set against the new one.
export const ratedVersion=21
// Hanneke's lessons speak of the aids of this riding, so a newer one does not change
// them by itself.
export const schoolVersion=30
// Versions from 5 on that a save may hold.
export const supported=(version:number)=>Number.isInteger(version)&&version>=5&&version<=Math.max(newest(0),newest(1),newest(2))
export const coreFile=(version:number)=>{
 const core=cores.find(c=>version<=c.last)
 if(!core)throw Error('No riding for version '+version)
 return core.file
}
const open=new Map<string,WebAssembly.Module>()
const loading=new Map<string,Promise<WebAssembly.Module>>()
async function compileWasm(res:Response){
 if(typeof WebAssembly.compileStreaming==='function'&&res instanceof Response&&res.headers.get('content-type')?.includes('wasm')){
  try{return await WebAssembly.compileStreaming(res.clone())}catch{}
 }
 return WebAssembly.compile(await res.arrayBuffer())
}
export async function loadCore(version:number){
 const file=coreFile(version),world=loadWorld(),had=open.get(file)
 if(had){await world;return had}
 let pending=loading.get(file)
 if(!pending){
  pending=(async()=>{
   const res=await fetch('./'+file)
   if(!res.ok)throw Error('Missing '+file)
   const core=await compileWasm(res)
   open.set(file,core);return core
  })()
  loading.set(file,pending)
  void pending.then(()=>loading.delete(file),()=>loading.delete(file))
 }
 const [,core]=await Promise.all([world,pending])
 return core
}
// Synchronous check and async on-demand loaders for discipline-specific and legacy replay cores.
export const hasCore=(version:number)=>open.has(coreFile(version))
export const ensureCore=(version:number)=>loadCore(version)
export function ensureCores(versions:Iterable<number>){
 const seen=new Set<string>(),unique:number[]=[]
 for(const v of versions){const f=coreFile(v);if(!seen.has(f)){seen.add(f);unique.push(v)}}
 return Promise.all(unique.map(loadCore))
}
// Which simulation core a course will ride on, without importing content/.
export const coreForCourse=(c:{mode:number,entry?:unknown,home?:boolean,circuit?:unknown,land?:unknown,night?:boolean})=>
 c.mode===1?newest(1):c.entry?33:c.home||c.mode===0&&!c.circuit&&!c.land&&!c.night?schoolVersion:newest(c.mode)
// Before the first page: only the active riding core (ride38) and the tiny rated core
// (ride.wasm, 32 KB) that liveCore() uses for idle/preview poses. Dressage (31), lessons (30),
// career (33) and legacy replay cores (ride-v4, ride22..37) load strictly on demand.
export const openCores=(versions:readonly number[]=[ratedVersion,newest(0)])=>ensureCores(versions)
// Loads every post-v4 riding core for offline scripts that replay arbitrary revisions synchronously.
export const openAllCores=()=>ensureCores(cores.filter(c=>c.last>4).map(c=>c.last))
// The module for a saved ride. Rides up to revision 4, dressage, lessons, career and legacy
// revisions need loadCore / ensureCore first.
export function coreOf(version:number){
 const core=open.get(coreFile(version))
 if(!core)throw Error('Riding '+version+' is not loaded')
 return core
}
// The module for a rated ride, and for a pose that nobody rides.
export const liveCore=(_mode?:number)=>coreOf(ratedVersion)
