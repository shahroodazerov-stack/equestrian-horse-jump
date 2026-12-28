// Recordings of real timber, hooves and crowds, cut into takes by
// tools/sound/build.py: one file and one index per pack. Until a pack has
// arrived, or if it never does, the computed sounds in voices.ts play instead.
import {engine} from '../engine/engine'
import {packSound,unpackSound,type Packed} from '../engine/sound'
export type Take={readonly buffer:AudioBuffer,loud:number}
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
 constructor(pcm:Float32Array,private rate:number,readonly loud:number,quiet=0){
  this.length=pcm.length
  let low=0,high=0
  for(let i=0;i<pcm.length;i++){const v=pcm[i];if(v<low)low=v;else if(v>high)high=v}
  let s=2**-14;while(-low>s||high*32768>s*32767)s*=2
  const k=32768/s,e=engine();this.scale=s/32768
  if(e){this.packed=packSound(e,pcm,k,quiet);return}
  const out=this.small=new Int16Array(pcm.length)
  for(let i=0;i<out.length;i++)out[i]=Math.round(pcm[i]*k)
 }
 read(to:Float32Array){
  const from=this.small,k=this.scale
  if(from)for(let i=0;i<from.length;i++)to[i]=from[i]*k
  else unpackSound(engine()!,this.packed!,to)
 }
 get buffer(){
  const was=this.made??this.seen?.deref();if(was)return was
  const b=new AudioBuffer({length:this.length,sampleRate:this.rate});this.read(b.getChannelData(0))
  if(b.duration<1.5)this.made=b;else this.seen=new WeakRef(b)
  return b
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
  const index:Index=await (await get(name+'.json')).json(),raw=await (await get(index.file)).arrayBuffer()
  // Decode at the rate of the file and not of the sound card, so that the takes
  // are the same samples on every machine.
  const a=new OfflineAudioContext(1,1,index.rate),pcm=(await a.decodeAudioData(raw)).getChannelData(0)
  const found=new Map<string,Take[]>()
  let copied=0
  for(const [id,t] of Object.entries(index.takes)){
   const cut=id.lastIndexOf('-'),group=id.slice(0,cut),n=Math.round(t.len*index.rate),from=Math.round(t.at*index.rate)
   if(from+n>pcm.length)throw Error('Short '+index.file)
   // Five minutes of crowd in one go could cost a picture.
   if((copied+=n)>1e6){copied=0;await new Promise(ok=>setTimeout(ok))}
   if(!found.has(group))found.set(group,[])
   found.get(group)![+id.slice(cut+1)]=new Kept(pcm.subarray(from,from+n),index.rate,t.loud,/mp3$/.test(index.file)?54:0)
  }
  for(const [group,list] of found)this.groups.set(group,list)
 }
}
