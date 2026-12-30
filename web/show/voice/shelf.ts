// The recorded sentences of the two at the microphone. tools/voice speaks them
// before the game is built, one pack for each kind of line, and `index.json` says
// where each one lies. What is not here stays a caption.
import type {Voice as Commentator} from '../commentary'
import {close,crumbs} from './pieces'
// The two at the microphone, the man who speaks over the loudspeakers, and your trainer.
export type Voice=Commentator|'ring'|'trainer'
export type Clip={pack:number,at:number,size:number,seconds:number}
export type Placed={clip:Clip,at:number}
// In the middle of a phrase the quiet at the ends of two clips goes into each other, so
// many seconds of it. Between two phrases everybody has their own breath: after a comma,
// and after a full stop.
const tight=.1,breath:Record<Voice,[comma:number,stop:number]>={caller:[.03,.2],expert:[.08,.34],ring:[.14,.45],trainer:[.06,.3]}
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
 // Whether the server honored HTTP 206 Range requests; once false, fall back to cached per-pack fetch.
 private ranged?:boolean
 // Bounded cache of recently decoded clips so repeated calls ("Clear.", "Four faults.") decode once.
 private decoded=new Map<string,AudioBuffer>()
 private opened?:Promise<void>
 constructor(private base='./sound/voice/'){}
 get size(){return this.clips.size}
 fill(x:Index){this.packs=x.packs;for(const [key,pack,at,size,h] of x.list)this.clips.set(key,{pack,at,size,seconds:h/100})}
 // The list is short and comes with the game. The packs wait for the first class.
 open(){return this.opened??=fetch(this.base+'index.json').then(r=>{if(!r.ok)throw Error('No voices');return r.json()}).then((x:Index)=>this.fill(x)).catch(()=>{})}
 private one(voice:Voice,text:string){return this.clips.get(keyOf(voice,text))}
 // The recordings that make a sentence, each with the second at which it begins, or
 // nothing if one of them is missing. Every clip has a little quiet at both ends.
 find(voice:Voice,pieces:readonly string[]):Placed[]|undefined{
  const out:Placed[]=[];let at=0
  for(const [n,p] of pieces.entries())for(const [i,q] of (this.one(voice,p)?[p]:crumbs(p)??[p]).entries()){
   const clip=this.one(voice,q);if(!clip)return
   if(i||n&&close(pieces[n-1],p))at-=tight;else if(n)at+=breath[voice][/[.?]$/.test(pieces[n-1])?1:0]
   out.push({clip,at});at+=clip.seconds
  }
  return out
 }
 // How long this takes when it is spoken.
 readonly spoken=(voice:Voice,pieces:readonly string[])=>{const all=this.find(voice,pieces),last=all?.at(-1);return last&&last.at+last.clip.seconds}
 private file(n:number){
  let f=this.files.get(n)
  if(!f){f=fetch(this.base+this.packs[n]).then(r=>r.ok?r.blob():undefined).catch(()=>undefined);this.files.set(n,f);void f.then(b=>{if(!b)this.files.delete(n)})}
  return f
 }
 // Opens the compact voice index only; individual clips stream strictly on demand via read()
 // instead of sequentially downloading all 50.9 MB of voice/*.bin at ride start.
 async warm(_only?:string){await this.open()}
 private async bytes(c:Clip):Promise<ArrayBuffer|undefined>{
  const pack=this.packs[c.pack];if(!pack)return
  if(this.files.has(c.pack)||this.ranged===false){
   const b=await this.file(c.pack)
   return b?b.slice(c.at,c.at+c.size).arrayBuffer():undefined
  }
  try{
   const res=await fetch(this.base+pack,{headers:{Range:`bytes=${c.at}-${c.at+c.size-1}`}})
   if(res.status===206){this.ranged=true;return res.arrayBuffer()}
   if(res.ok){
    // Server ignored Range and sent the full pack: keep it cached so it is never fetched twice.
    this.ranged=false
    const blob=await res.blob()
    this.files.set(c.pack,Promise.resolve(blob))
    return blob.slice(c.at,c.at+c.size).arrayBuffer()
   }
  }catch{}
  return undefined
 }
 async read(c:Clip):Promise<AudioBuffer|undefined>{
  const id=c.pack+':'+c.at+':'+c.size,had=this.decoded.get(id)
  if(had){this.decoded.delete(id);this.decoded.set(id,had);return had}
  const raw=await this.bytes(c);if(!raw)return
  try{
   const buf=await new OfflineAudioContext(1,1,24000).decodeAudioData(raw)
   this.decoded.set(id,buf)
   if(this.decoded.size>64){const first=this.decoded.keys().next().value;if(first!==undefined)this.decoded.delete(first)}
   return buf
  }catch{return}
 }
}
