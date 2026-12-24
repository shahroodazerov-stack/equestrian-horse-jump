// The recorded sentences of the two at the microphone. tools/voice speaks them
// before the game is built, one pack for each kind of line, and `index.json` says
// where each one lies. What is not here stays a caption.
import type {Voice} from '../commentary'
export type Clip={pack:number,at:number,size:number,seconds:number}
type Index={packs:string[],list:[key:string,pack:number,at:number,size:number,hundredths:number][]}
// The name of a recording is made of who says it and what. keys.py does the same sum.
export function keyOf(voice:Voice,text:string){
 let h=0x811c9dc5
 for(const c of voice[0]+text)for(let i=0;i<c.length;i++){const n=c.charCodeAt(i);h=Math.imul(h^(n&255),0x01000193);h=Math.imul(h^n>>>8,0x01000193)}
 return (h>>>0).toString(16).padStart(8,'0')
}
export class Shelf{
 private clips=new Map<string,Clip>()
 private packs:string[]=[]
 private files=new Map<number,Promise<Blob|undefined>>()
 private opened?:Promise<void>
 constructor(private base='./sound/voice/'){}
 get size(){return this.clips.size}
 fill(x:Index){this.packs=x.packs;for(const [key,pack,at,size,h] of x.list)this.clips.set(key,{pack,at,size,seconds:h/100})}
 // The list is short and comes with the game. The packs wait for the first class.
 open(){return this.opened??=fetch(this.base+'index.json').then(r=>{if(!r.ok)throw Error('No voices');return r.json()}).then((x:Index)=>this.fill(x)).catch(()=>{})}
 find(voice:Voice,text:string){return this.clips.get(keyOf(voice,text))}
 // How long this sentence takes when it is spoken, or nothing if nobody recorded it.
 readonly spoken=(voice:Voice,text:string)=>this.find(voice,text)?.seconds
 private file(n:number){
  let f=this.files.get(n)
  if(!f){f=fetch(this.base+this.packs[n]).then(r=>r.ok?r.blob():undefined).catch(()=>undefined);this.files.set(n,f);void f.then(b=>{if(!b)this.files.delete(n)})}
  return f
 }
 // All packs, one after the other, what is most urgent first: the browser keeps
 // them on disk, and a word at a rail cannot wait for a download.
 async warm(){await this.open();for(let i=0;i<this.packs.length;i++)await this.file(i)}
 async read(c:Clip):Promise<AudioBuffer|undefined>{
  const b=await this.file(c.pack);if(!b)return
  try{return await new OfflineAudioContext(1,1,24000).decodeAudioData(await b.slice(c.at,c.at+c.size).arrayBuffer())}catch{return}
 }
}
