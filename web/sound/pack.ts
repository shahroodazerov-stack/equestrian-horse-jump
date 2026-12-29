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
type Index={file:string,rate:number,takes:Record<string,{at:number,len:number,hit:number,loud:number}>}
const packs=['menu','rail','hooves','crowd','horse','moments','stand','nature','world','sights','flight'] as const
export class Packs{
 private groups=new Map<string,Take[]>()
 private pending?:Promise<unknown>
 // One pack may fail without taking the others with it.
 load(base='./sound/'){return this.pending??=Promise.all(packs.map(name=>this.read(base,name).catch(()=>{})))}
 take(group:string,n:number){return this.groups.get(group)?.[n]}
 count(group:string){return this.groups.get(group)?.length??0}
 private async read(base:string,name:string){
  const get=async(file:string)=>{
   const response=await fetch(base+file)
   if(!response.ok)throw Error('Missing '+file)
   return response
  }
  const index:Index=await (await get(name+'.json')).json(),quiet=/mp3$/.test(index.file)?54:0
  // Decode at the rate of the file and not of the sound card, so that the takes
  // are the same samples on every machine.
  const decoded=async()=>(await new OfflineAudioContext(1,1,index.rate).decodeAudioData(await (await get(index.file)).arrayBuffer())).getChannelData(0)
  let pcm=await decoded()
  const found=new Map<string,Take[]>(),takes=Object.values(index.takes).map(t=>[Math.round(t.at*index.rate),Math.round(t.len*index.rate)] as const)
  if(takes.some(([from,n])=>from+n>pcm.length))throw Error('Short '+index.file)
  let there:Packed[]|undefined
  if(engine()){
   // Handed over and not copied: it is tens of megabytes. If nothing comes back, the file is read once more.
   const packed=later('sounds',{pcm,takes,quiet},[pcm.buffer]);while(!packed.there())await new Promise(ok=>setTimeout(ok,25))
   there=packed.now();if(!there&&!pcm.length)pcm=await decoded()
  }
  let copied=0
  for(const [i,[id,t]] of Object.entries(index.takes).entries()){
   const cut=id.lastIndexOf('-'),group=id.slice(0,cut),[from,n]=takes[i]
   // Five minutes of crowd in one go could cost a picture.
   if(!there&&(copied+=n)>1e6){copied=0;await new Promise(ok=>setTimeout(ok))}
   if(!found.has(group))found.set(group,[])
   found.get(group)![+id.slice(cut+1)]=new Kept(there?.[i]??pcm.subarray(from,from+n),index.rate,t.loud,quiet)
  }
  for(const [group,list] of found)this.groups.set(group,list)
 }
}
