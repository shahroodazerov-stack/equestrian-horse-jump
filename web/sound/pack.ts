// Recordings of real timber, hooves and crowds, cut into takes by
// tools/sound/build.py: one file and one index per pack. Until a pack has
// arrived, or if it never does, the computed sounds in voices.ts play instead.
import {engine} from '../engine/engine'
import {later} from '../view/second'
import {scaleOf} from './packing'
import {packSound,unpacking,unpackSound,type Packed} from '../engine/sound'
export type Take={readonly buffer:AudioBuffer,loud:number}
// How long a take is, without making it ready.
export const lasts=(q:Take)=>q instanceof Kept?q.seconds:q.buffer.duration
// Lets a source play a take, as its own start() would. Twenty seconds of rain take a slow machine as long as a whole picture to
// unpack: a long take comes a piece at a time beside the pictures. If it is late, it begins where it would be by now.
export function play(q:Take,to:AudioBufferSourceNode,when=0,from=0,long=Infinity){
 // The clock of a sound card that has only just begun stands near nought, and what should have started before that starts with it.
 const begin=(at:number,done:number)=>{at=Math.max(0,at);if(long===Infinity)to.start(at,from+done);else to.start(at,from+done,long-done)}
 if(!(q instanceof Kept)||'startRendering' in to.context){to.buffer=q.buffer;begin(when,0);return}
 // Until it has begun, a source may not be told to stop.
 let ends=Infinity;to.stop=(t=0)=>{ends=t}
 const put=(b:AudioBuffer)=>{
  delete (to as {stop?:unknown}).stop;const now=to.context.currentTime,done=when?Math.max(0,now-when)*to.playbackRate.value:0,rest=to.loop?Infinity:Math.min(long,b.duration-from)
  if(ends<=now||done>=rest){to.onended?.(new Event('ended'));return}
  to.buffer=b;begin(when+(done?now-when:0),to.loop?done%b.duration:done);if(ends<Infinity)to.stop(ends)
 }
 q.give(put)
}
// The sound card wants four bytes for every sample, and forty-seven million of
// them wait here for the one place that needs them. They wait as whole numbers
// of two bytes, each take on a scale of its own, a power of two: what a FLAC
// file says comes back bit for bit, and a quiet take keeps its fine steps. A
// long take is made ready when it is played and goes when it has faded; steps
// and knocks stay ready once they were heard. With the engine they are packed
// as well (engine/sound): FLAC still bit for bit, what was an mp3 with a loss far
// below its own.
export class Kept implements Take{
 private small?:Int16Array
 private packed?:Packed
 private length:number
 private scale:number
 private made?:AudioBuffer
 private seen?:WeakRef<AudioBuffer>
 private waiting?:((b:AudioBuffer)=>void)[]
 constructor(pcm:Float32Array|Packed,private rate:number,readonly loud:number,quiet=0){
  this.length=pcm.length
  // Another core has packed it already.
  if(!(pcm instanceof Float32Array)){this.packed=pcm;this.scale=1/pcm.steps;return}
  const s=scaleOf(pcm),k=32768/s,e=engine();this.scale=s/32768
  if(e){this.packed=packSound(e,pcm,k,quiet);return}
  const out=this.small=new Int16Array(pcm.length)
  for(let i=0;i<out.length;i++)out[i]=Math.round(pcm[i]*k)
 }
 read(to:Float32Array){
  const from=this.small,k=this.scale
  if(from)for(let i=0;i<from.length;i++)to[i]=from[i]*k
  else unpackSound(engine()!,this.packed!,to)
 }
 get seconds(){return this.length/this.rate}
 get buffer(){
  const was=this.made??this.seen?.deref();if(was)return was
  const b=new AudioBuffer({length:this.length,sampleRate:this.rate});this.read(b.getChannelData(0))
  if(b.duration<1.5)this.made=b;else this.seen=new WeakRef(b)
  return b
 }
 // At once if it is ready or short, otherwise as soon as it is unpacked.
 give(to:(b:AudioBuffer)=>void){
  const e=engine(),packed=this.packed
  if(!packed||!e||this.seconds<1.5||this.seen?.deref()){to(this.buffer);return}
  if(this.waiting){this.waiting.push(to);return}
  const list=this.waiting=[to],b=new AudioBuffer({length:this.length,sampleRate:this.rate}),work=unpacking(e,packed,b.getChannelData(0))
  const go=()=>{
   for(const from=performance.now();!work.next().done;)if(performance.now()-from>1){setTimeout(go);return}
   this.waiting=undefined;this.seen=new WeakRef(b);for(const f of list)f(b)
  }
  setTimeout(go)
 }
}
type Index={file:string,opus?:string,rate:number,takes:Record<string,{at:number,len:number,hit:number,loud:number}>}
export type PackName='menu'|'rail'|'hooves'|'crowd'|'horse'|'moments'|'stand'|'nature'|'world'|'sights'|'flight'
const packs:readonly PackName[]=['menu','rail','hooves','crowd','horse','moments','stand','nature','world','sights','flight']
let opusSupport:boolean|undefined
export function canPlayOpus(){
 if(opusSupport!==undefined)return opusSupport
 try{opusSupport=typeof document!=='undefined'&&!!document.createElement('audio').canPlayType?.('audio/webm; codecs="opus"')}catch{opusSupport=false}
 return opusSupport
}
const idleTurn=()=>new Promise<void>(ok=>{
 const ric=(globalThis as {requestIdleCallback?:(cb:()=>void,opts?:{timeout:number})=>number}).requestIdleCallback
 if(typeof ric==='function')ric(()=>ok(),{timeout:1200})
 else setTimeout(ok,48)
})
const nextTick=()=>new Promise<void>(ok=>setTimeout(ok,0))
export class Packs{
 private groups=new Map<string,Take[]>()
 private loaded=new Set<PackName>()
 private loading=new Map<PackName,Promise<void>>()
 private failed=new Set<PackName>()
 private fastQueue:PackName[]=[]
 private idleQueue:PackName[]=[]
 private draining=false
 private base='./sound/'
 private pending?:Promise<unknown>
 // One pack may fail without taking the others with it. Eager full load for offline rendering and tests.
 load(base='./sound/'){
  this.base=base
  return this.pending??=Promise.all(packs.map(name=>this.loadOne(name,base,false).catch(()=>{})))
 }
 has(name:PackName){return this.loaded.has(name)}
 loadOne(name:PackName,base=this.base,cooperative=false):Promise<void>{
  if(this.loaded.has(name))return Promise.resolve()
  let p=this.loading.get(name)
  if(!p){
   p=this.read(base,name,cooperative).then(()=>{this.loaded.add(name);this.failed.delete(name)},err=>{this.failed.add(name);throw err}).finally(()=>{this.loading.delete(name)})
   this.loading.set(name,p)
  }
  return p
 }
 // Schedules packs lazily without stalling startup, first click, or Ride->ring.
 // `now` drains before `idle`, one pack at a time in cooperative slices.
 queue(names:readonly PackName[],base=this.base,priority:'now'|'idle'='idle'){
  this.base=base
  for(const name of names){
   if(this.loaded.has(name)||this.loading.has(name)||this.failed.has(name))continue
   if(priority==='now'){
    const i=this.idleQueue.indexOf(name);if(i>=0)this.idleQueue.splice(i,1)
    if(!this.fastQueue.includes(name))this.fastQueue.push(name)
   }else if(!this.fastQueue.includes(name)&&!this.idleQueue.includes(name)){
    this.idleQueue.push(name)
   }
  }
  if(!this.draining&&(this.fastQueue.length||this.idleQueue.length))void this.drain()
 }
 private async drain(){
  this.draining=true
  try{
   while(this.fastQueue.length||this.idleQueue.length){
    let name:PackName|undefined
    if(this.fastQueue.length){
     name=this.fastQueue.shift()
    }else{
     await idleTurn()
     name=this.fastQueue.length?this.fastQueue.shift():this.idleQueue.shift()
    }
    if(!name||this.loaded.has(name)||this.failed.has(name))continue
    await this.loadOne(name,this.base,true).catch(()=>{})
    if(this.fastQueue.length)await nextTick()
   }
  }finally{this.draining=false}
 }
 take(group:string,n:number){return this.groups.get(group)?.[n]}
 count(group:string){return this.groups.get(group)?.length??0}
 private async read(base:string,name:PackName,cooperative:boolean){
  const get=async(file:string)=>{
   const response=await fetch(base+file)
   if(!response.ok)throw Error('Missing '+file)
   return response
  }
  const index:Index=await (await get(name+'.json')).json()
  // Prefer transparent Opus/WebM when encoded in the pack index and supported, with automatic fallback.
  const candidates=index.opus&&index.opus!==index.file&&canPlayOpus()?[index.opus,index.file]:[index.file]
  // Decode at the rate of the file and not of the sound card, so that the takes
  // are the same samples on every machine.
  const decodeFile=async(file:string)=>(await new OfflineAudioContext(1,1,index.rate).decodeAudioData(await (await get(file)).arrayBuffer())).getChannelData(0)
  let usedFile=index.file,pcm:Float32Array|undefined,lastErr:unknown
  for(const file of candidates){
   try{pcm=await decodeFile(file);usedFile=file;break}catch(err){lastErr=err}
  }
  if(!pcm)throw lastErr??Error('Missing '+index.file)
  const quiet=/\.(mp3|webm|opus|ogg)$/i.test(usedFile)?54:0
  const entries=Object.entries(index.takes),takes=entries.map(([,t])=>[Math.round(t.at*index.rate),Math.round(t.len*index.rate)] as const)
  const maxEnd=takes.reduce((m,[from,n])=>Math.max(m,from+n),0)
  if(maxEnd>pcm.length){
   // Opus resamples from 48 kHz to index.rate; allow small tail rounding slack by zero-padding.
   if(/\.(webm|opus|ogg)$/i.test(usedFile)&&maxEnd-pcm.length<=Math.ceil(index.rate*.05)){
    const padded=new Float32Array(maxEnd);padded.set(pcm);pcm=padded
   }else throw Error('Short '+usedFile)
  }
  const found=new Map<string,Take[]>()
  let there:Packed[]|undefined
  // Only offload huge ambient packs (> 2M samples) to worker packing; keep small SFX packs off worker startup paths.
  if(engine()&&pcm.length>2e6){
   // Handed over and not copied: it is tens of megabytes. If nothing comes back, the file is read once more.
   const packed=later('sounds',{pcm,takes,quiet},[pcm.buffer])
   const ready=(packed as {ready?:()=>Promise<Packed[]|undefined>}).ready
   if(typeof ready==='function')there=await ready.call(packed)
   else{while(!packed.there())await new Promise(ok=>setTimeout(ok,25));there=packed.now()}
   if(!there&&!pcm.length)pcm=await decodeFile(usedFile)
  }
  let copied=0,sliceStart=typeof performance!=='undefined'?performance.now():0
  for(const [i,[id,t]] of entries.entries()){
   const cut=id.lastIndexOf('-'),group=id.slice(0,cut),[from,n]=takes[i]
   if(cooperative&&!there){
    // Keep main-thread slices under 1.5 ms so background SFX packing never causes a frame hitch.
    if(typeof performance!=='undefined'&&performance.now()-sliceStart>1.5){await nextTick();sliceStart=performance.now()}
   }else if(!there&&(copied+=n)>1e6){
    // Five minutes of crowd in one go could cost a picture.
    copied=0;await nextTick()
   }
   if(!found.has(group))found.set(group,[])
   found.get(group)![+id.slice(cut+1)]=new Kept(there?.[i]??pcm.subarray(from,from+n),index.rate,t.loud,quiet)
  }
  for(const [group,list] of found)this.groups.set(group,list)
 }
}
