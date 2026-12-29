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
export async function loadCore(version:number){
 await loadWorld()
 const file=coreFile(version),had=open.get(file)
 if(had)return had
 const res=await fetch('./'+file)
 if(!res.ok)throw Error('Missing '+file)
 const core=await WebAssembly.compile(await res.arrayBuffer())
 open.set(file,core);return core
}
// Before the first page: everything but the very old rides, which only the
// archive asks for.
export const openCores=()=>Promise.all(cores.filter(c=>c.last>4).map(c=>loadCore(c.last)))
// The module for a saved ride. Rides up to revision 4 need loadCore first.
export function coreOf(version:number){
 const core=open.get(coreFile(version))
 if(!core)throw Error('Riding '+version+' is not loaded')
 return core
}
// The module for a rated ride, and for a pose that nobody rides.
export const liveCore=(_mode?:number)=>coreOf(ratedVersion)
