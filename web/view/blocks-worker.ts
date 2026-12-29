// Reads picture files beside the page and unfolds them (blocks.ts). A file that is not of the packaged game goes back as it came.
import {Engine} from '../engine/engine'
import {ours,unfold,type Blocks} from './blocks'
export type Asked={id:number,name:string,at:string}
export type Got={id:number,blocks?:Blocks,file?:ArrayBuffer,failed?:string}
const own=globalThis as unknown as {onmessage:((e:MessageEvent<Asked>)=>void)|null,postMessage(what:Got,give:Transferable[]):void}
let engine:Promise<Engine>|undefined
own.onmessage=async({data:{id,name,at}})=>{
 try{
  engine??=fetch(new URL('./engine.wasm',at)).then(async r=>new Engine(await WebAssembly.compile(await r.arrayBuffer())))
  const r=await fetch(new URL('./'+name+'.ktx2',at));if(!r.ok)throw Error('is not there ('+r.status+')')
  const file=new Uint8Array(await r.arrayBuffer());if(!ours(file))return own.postMessage({id,file:file.buffer},[file.buffer])
  const blocks=unfold(await engine,file);own.postMessage({id,blocks},blocks.levels.map(l=>l.data.buffer))
 }catch(e){own.postMessage({id,failed:e instanceof Error?e.message:String(e)},[])}
}
