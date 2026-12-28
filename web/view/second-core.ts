// What the second core can do, see second.ts. A job gets plain values and gives plain values
// back. It must not ask for the page, the scene or the card: none of them exists here.
import {quickShapes} from '../engine/shapes'
import {combed} from '../people/cast-strands'
import {paintThere} from '../soil-paint'
import {written} from '../engine/kept'
import {Engine,setEngine} from '../engine/engine'
import {drawFence} from '../arena/fences'
import {layoutOf} from '../nature/arena-sand'
import {walkThere} from './flank'
import {squeezeThere} from './squeeze-there'
import {fencesThere} from '../nature/landmarks'
import {banksThere} from '../nature/bank'
import {packThere} from '../sound/packing'
import {firstOf,head,state} from './second'
quickShapes()
const jobs={ground:paintThere,hair:combed,fence:drawFence,sand:layoutOf,flank:walkThere,squeeze:squeezeThere,fences:fencesThere,banks:banksThere,sounds:packThere}
export type Jobs=typeof jobs
type Asked={id:number,job:keyof Jobs,with:never,shared?:SharedArrayBuffer&{grow(n:number):void}}
// Large rows of numbers are handed over and not copied.
const rows=(v:unknown,out=new Set<ArrayBuffer>())=>{
 if(ArrayBuffer.isView(v)){if(v.buffer instanceof ArrayBuffer)out.add(v.buffer)}else if(v&&typeof v==='object')for(const q of Object.values(v))rows(q,out)
 return out
}
const page=self as unknown as {onmessage:((e:MessageEvent<Asked|{at:string}>)=>void)|null,postMessage(m:unknown,give:Transferable[]):void}
// First comes the address of the page. An engine of its own is fetched from there, and whatever is asked meanwhile waits.
let ready:Promise<unknown>=Promise.resolve()
page.onmessage=({data})=>{
 if('at' in data)ready=fetch(new URL('./engine.wasm',data.at)).then(async r=>{if(r.ok)setEngine(new Engine(await WebAssembly.compile(await r.arrayBuffer())))}).catch(()=>{})
 else{waiting.push(data);ready=ready.then(next)}
}
// Pictures are only wanted at the end of a build, and one takes up to a second and a half. What the builder may stand and wait for goes first.
// Before each job there is a moment for what has been asked meanwhile, or nobody here would hear of it.
const waiting:Asked[]=[]
async function next(){
 const moment=new MessageChannel();await new Promise<unknown>(r=>{moment.port1.onmessage=r;moment.port2.postMessage(0)});moment.port1.close()
 return work(waiting.splice(firstOf(waiting),1)[0])
}
async function work({id,job,with:asked,shared}:Asked){
 const at=shared&&new Int32Array(shared,0,2)
 try{
  if(at)Atomics.store(at,0,state.begun)
  const answer=await jobs[job](asked)
  if(!shared||!at){page.postMessage({id,answer},[...rows(answer)]);return}
  const bytes=written(answer);shared.grow(head+bytes.length);new Uint8Array(shared,head).set(bytes);at[1]=bytes.length;Atomics.store(at,0,state.done);page.postMessage({id},[])
 }catch(e){if(at)Atomics.store(at,0,state.failed);page.postMessage({id,failed:(e as Error).message},[])}
}
