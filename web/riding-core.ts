// Which simulation rides which ride. A finished one is never changed again, so
// a replay stays what it was. The newest is the one that players ride.
// To begin a new riding: raise `newest`, and it alone is played by ride.wasm.
export const newest=21
const finished:[last:number,file:string][]=[[4,'ride-v4.wasm'],[21,'ride-v21.wasm']]
export const coreFile=(version:number)=>finished.find(([last])=>version<=last)?.[1]??'ride.wasm'
const open=new Map<string,WebAssembly.Module>()
async function load(file:string){
 const had=open.get(file)
 if(had)return had
 const res=await fetch('./'+file)
 if(!res.ok)throw Error('Missing '+file)
 const core=await WebAssembly.compile(await res.arrayBuffer())
 open.set(file,core);return core
}
export const loadCore=(version:number)=>load(coreFile(version))
// Before the first page: the riding of today and that of the saved rides.
export async function openCores(){
 const [now]=await Promise.all([load('ride.wasm'),load('ride-v21.wasm')])
 return now
}
// The module for a saved ride. Rides up to revision 4 need loadCore first.
export function coreOf(version:number){
 const core=open.get(coreFile(version))
 if(!core)throw Error('Riding '+version+' is not loaded')
 return core
}
