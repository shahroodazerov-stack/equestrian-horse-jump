// Recordings of real timber, hooves and crowds, cut into takes by
// tools/sound/build.py: one file and one index per pack. Until a pack has
// arrived, or if it never does, the computed sounds in voices.ts play instead.
export type Take={buffer:AudioBuffer,loud:number}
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
   // Five minutes of crowd are 30 MB. Copied in one go they could cost a picture.
   if((copied+=n)>2e6){copied=0;await new Promise(ok=>setTimeout(ok))}
   const buffer=a.createBuffer(1,n,index.rate)
   buffer.getChannelData(0).set(pcm.subarray(from,from+n))
   if(!found.has(group))found.set(group,[])
   found.get(group)![+id.slice(cut+1)]={buffer,loud:t.loud}
  }
  for(const [group,list] of found)this.groups.set(group,list)
 }
}
