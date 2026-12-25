// Reads public/crowd/cast.bin: the people of the career in person. Shapes, poses,
// six movements of the face and two pictures of 2048 for each. Written by
// tools/assets/people/crowd_cast.py.
import type {Shape} from './crowd-pack'
import {turnsOf} from './crowd-pack'

type Row={who:string,points:number,moving:number,full:number,lite:number,floor:number,poses:string[],rises:number[],data:[number,number],colour:[number,number],slope:[number,number]}
// What the figures of the public need to pose somebody: bones, bearings and the ground.
export type Frame=Pick<Shape,'joints'|'turns'|'poses'|'floor'>&{rises:number[]}
export type Star={who:string,frame:Frame,names:string[],points:number,position:Int16Array,normal:Int8Array,uv:Uint16Array,skin:Uint8Array,face:Int16Array,full:Uint16Array,lite:Uint16Array,colour:Blob,slope:Blob,dye?:readonly [number,number,number]}
export const starUnit=12000,faceUnit=20000,moodsOfFace=['joy','worry','warm','cold','hurt','blink'] as const
async function inflate(b:Uint8Array){return new Uint8Array(await new Response(new Blob([b as BlobPart]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer())}
export function starOf(row:Row,data:Uint8Array,colour=new Blob(),slope=new Blob()):Star{
 let from=0;const align=()=>{from+=(4-from%4)%4}
 // Low bytes and high bytes apart, each value as the difference to the last.
 const read=(rows:number,cols:number,wide:1|2)=>{const out=wide===1?new Uint8Array(rows*cols):new Uint16Array(rows*cols),n=rows*cols;for(let c=0;c<cols;c++){let last=0;for(let r=0;r<rows;r++){const k=c*rows+r;last+=data[from+k]+(wide===2?data[from+n+k]<<8:0);out[r*cols+c]=last}}from+=n*wide;align();return out}
 const P=read(row.points,3,2),uv=read(row.points,2,2) as Uint16Array,N=read(row.points,3,1),S=read(row.points,7,1),who=read(row.moving,1,2),M=read(row.moving,18,2),view=new DataView(data.buffer,data.byteOffset)
 const list=(n:number)=>{const out=new Uint16Array(n);for(let i=0;i<n;i++)out[i]=view.getUint16(from+2*i,true);from+=2*n;align();return out}
 const full=list(row.full*3),lite=list(row.lite*3),joints=new Float32Array(78);for(let i=0;i<78;i++,from+=2)joints[i]=view.getInt16(from,true)/6000;align()
 const turns=turnsOf(view,from,row.poses.length*26),position=new Int16Array(row.points*4),normal=new Int8Array(row.points*4),skin=new Uint8Array(row.points*8),face=new Int16Array(row.points*18)
 for(let i=0;i<row.points;i++){for(let k=0;k<3;k++){position[i*4+k]=P[i*3+k]<<16>>16;normal[i*4+k]=Math.max(-127,N[i*3+k]-128)}for(let k=0;k<7;k++)skin[i*8+k]=S[i*7+k]}
 for(let i=0;i<row.moving;i++)for(let k=0;k<18;k++)face[who[i]*18+k]=M[i*18+k]<<16>>16
 return {who:row.who,frame:{joints,turns,poses:new Int16Array(0),floor:row.floor,rises:row.rises},names:row.poses,points:row.points,position,normal,uv,skin,face,full,lite,colour,slope}
}
export async function unpackCast(file:ArrayBuffer){
 const head=new DataView(file).getUint32(0,true),table=JSON.parse(new TextDecoder().decode(new Uint8Array(file,4,head))) as {moods:string[],people:Row[]},part=([a,n]:[number,number])=>new Uint8Array(file,4+head+a,n),webp={type:'image/webp'}
 return Promise.all(table.people.map(async row=>starOf(row,await inflate(part(row.data)),new Blob([part(row.colour) as BlobPart],webp),new Blob([part(row.slope) as BlobPart],webp))))
}
