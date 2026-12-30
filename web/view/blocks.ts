// PICTURES THAT LIE IN THE GAME THE WAY THE CARD READS THEM.
//
// The .ktx2 files in public/ are written for every card there is, and each start translated them into the blocks
// of this one: four seconds of three cores before the first ride. Every card a desktop computer has can read BC7. So the packaged
// game has the blocks themselves, the same to the bit as the translation gives, folded together without loss by our own
// packer (engine/stream/lz.h). To unfold them takes a ninth of the time. tools/pictures.mjs makes the files,
// desktop/build.mjs puts them in place of the others, under the same names.
//
// Such a file is a KTX2 file as the standard has it, with a way of packing of our own (the standard keeps numbers
// free for that). Whoever reads one asks `ours`. A build that has the files from public/, as one on the net does, goes on as before.
import type {Engine,Exports} from '../engine/engine'
type X=Exports&{eq_lz_room(size:number):number,eq_lz(from:number,size:number,to:number,effort:number):number,eq_unlz(from:number,size:number,to:number,whole:number):number}
export type Level={data:Uint8Array<ArrayBuffer>,width:number,height:number}
export type Blocks={width:number,height:number,layers:number,srgb:boolean,levels:Level[]}
const mark=[0xab,0x4b,0x54,0x58,0x20,0x32,0x30,0xbb,0x0d,0x0a,0x1a,0x0a],way=0x14551,plain=145,colour=146,head=80
const view=(b:Uint8Array)=>new DataView(b.buffer,b.byteOffset,b.byteLength)
export const ours=(b:Uint8Array)=>b.length>head&&mark.every((n,i)=>b[i]===n)&&view(b).getUint32(44,true)===way
const size=(w:number,h:number,layers:number)=>Math.ceil(w/4)*Math.ceil(h/4)*16*Math.max(1,layers)
export function unfoldRange(e:Engine,file:Uint8Array,fromLevel=0,toLevel?:number):Blocks{
 if(!ours(file))throw Error('No picture of the packaged game')
 const v=view(file),width=v.getUint32(20,true),height=v.getUint32(24,true),layers=v.getUint32(32,true),count=v.getUint32(40,true),x=e.x as X,levels:Level[]=[]
 const start=Math.max(0,Math.min(count,fromLevel)),end=Math.max(start,Math.min(count,toLevel??count))
 for(let i=start;i<end;i++){
  const at=head+i*24,from=Number(v.getBigUint64(at,true)),bytes=Number(v.getBigUint64(at+8,true)),whole=Number(v.getBigUint64(at+16,true)),w=Math.max(1,width>>i),h=Math.max(1,height>>i)
  if(from+bytes>file.length||whole!==size(w,h,layers))throw Error('The picture is damaged')
  // What could not be made smaller lies there as it is.
  if(bytes===whole){levels.push({data:file.slice(from,from+bytes) as Uint8Array<ArrayBuffer>,width:w,height:h});continue}
  const a=e.alloc(bytes,'stream'),b=e.alloc(whole,'stream')
  try{
   a.u8.set(file.subarray(from,from+bytes))
   if(!e.run(()=>x.eq_unlz(a.at,bytes,b.at,whole)))throw Error('The picture is damaged')
   levels.push({data:b.u8.slice() as Uint8Array<ArrayBuffer>,width:w,height:h})
  }finally{b.free();a.free()}
 }
 return {width:levels[0]?.width??width,height:levels[0]?.height??height,layers,srgb:v.getUint32(12,true)===colour,levels}
}
export function unfold(e:Engine,file:Uint8Array):Blocks{return unfoldRange(e,file,0)}
export function fold(e:Engine,{width,height,layers,srgb,levels}:Blocks,effort=96){
 const x=e.x as X,parts=levels.map(({data})=>{
  const a=e.alloc(data.length,'stream'),b=e.alloc(x.eq_lz_room(data.length),'stream')
  try{a.u8.set(data);const n=e.run(()=>x.eq_lz(a.at,data.length,b.at,effort));return n&&n<data.length?b.u8.slice(0,n):data}finally{b.free();a.free()}
 })
 const told=head+levels.length*24,first=told+44+15&~15,at:number[]=[];let end=first;for(const p of parts){at.push(end);end+=p.length+15&~15}
 const file=new Uint8Array(end),v=view(file);file.set(mark)
 ;[srgb?colour:plain,1,width,height,0,layers,1,levels.length,way,told,44,0,0].forEach((n,i)=>v.setUint32(12+i*4,n,true))
 parts.forEach((p,i)=>{[at[i],p.length,levels[i].data.length].forEach((n,k)=>v.setBigUint64(head+i*24+k*8,BigInt(n),true));file.set(p,at[i])})
 // What the standard wants to be told about the format: BC7, the primaries of BT.709, blocks of four by four in 16 bytes.
 ;[44,0,2|40<<16,134|1<<8|(srgb?2:1)<<16,3|3<<8,16,0,127<<16,0,0,0xffffffff].forEach((n,i)=>v.setUint32(told+i*4,n,true))
 return file
}
