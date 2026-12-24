// The compiled physics of the ring, once for the whole page. A script that never
// loads it rides as well: then only the poles that the ride calls down fall, on
// the plain path of polePose in web/impacts.ts.
let ready:WebAssembly.Module|undefined,coming:Promise<void>|undefined
export const setWorld=(m:WebAssembly.Module|undefined)=>{ready=m}
export const worldModule=()=>ready
export function loadWorld(){
 if(ready)return Promise.resolve()
 return coming??=fetch('./world.wasm').then(async r=>{
  if(!r.ok)throw Error('Missing world.wasm')
  ready=await WebAssembly.compile(await r.arrayBuffer())
 }).catch(e=>{coming=undefined;throw e})
}
