// Reads a packed file and unpacks it, beside the page (web/engine/kept.ts).
import {Engine} from './engine'
import {unpacked} from './kept'
type Own={onmessage:((e:MessageEvent<string>)=>void)|null,postMessage(what:unknown,give:Transferable[]):void}
const own=globalThis as unknown as Own
own.onmessage=async({data:at})=>{
 // A build that nobody packed has no such file. The program answers with 404, a server for developing with a page.
 const [file,code]=await Promise.all([fetch(at),fetch(new URL('../engine.wasm',at))]),b=file.ok&&code.ok?new Uint8Array(await file.arrayBuffer()):undefined
 const all=b&&b[0]===0x45&&b[1]===0x51?unpacked(new Engine(await WebAssembly.compile(await code.arrayBuffer())),b):undefined
 own.postMessage(all,all?[...all.values()].map(v=>v.buffer):[])
}
