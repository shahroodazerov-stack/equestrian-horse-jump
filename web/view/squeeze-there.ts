// The other side of squeeze.ts, on a second core. It holds a band of the picture at a time in the engine, never all of it.
import {engine} from '../engine/engine'
declare module '../engine/engine'{interface Exports{
 eq_squeeze(rgba:number,wide:number,high:number,out:number,care:number,holes:number,loss:number):void
 eq_halve(rgba:number,wide:number,high:number,light:number,holes:number,out:number):void
}}
export type Level={data:Uint8Array,width:number,height:number}
export type Squeezed={levels:Level[],colour:number,cover:number}
export type Asked={wide:number,high:number,layers:number,light:boolean,turn:boolean,levels:boolean,url?:string,data?:Pixels,painted?:boolean}
type Pixels=Uint8Array|Uint8ClampedArray
const band=64,blocks=(w:number,h:number)=>((w+3)>>2)*((h+3)>>2)*16
// In decibels. Above 40 the difference is said to be out of sight, and the pictures that come from an artist here have 41 and more.
export const closest={colour:42,cover:40,rough:.01}
// Every level of one picture. `holes`: it was painted, and is black where nobody painted anything.
// `row` gives the rows from y on. Nothing if too much would go astray.
export function squeezeAll(rows:(y:number,n:number)=>Pixels,wide:number,high:number,light:boolean,all:boolean,holes=false):Squeezed|undefined{
 const e=engine();if(!e)return
 const from=e.alloc(4*wide*Math.min(high,band),'stream'),loss=e.alloc(32,'stream'),levels:Level[]=[]
 let to=e.alloc(Math.max(blocks(wide,band),4*(wide>>1||1)*band),'stream')
 let big=from,colour=0,cover=0
 try{
  for(let w=wide,h=high,next:Uint8Array|undefined,take=rows;;){
   const out=new Uint8Array(blocks(w,h)),more=all&&(w>1||h>1),W=Math.max(1,w>>1),H=Math.max(1,h>>1),half=more?new Uint8Array(4*W*H):undefined
   // Odd rows look beyond a band. Only small levels have them.
   const step=h%2||w%2?h:band
   if(4*w*step>big.bytes){if(big!==from)big.free();big=e.alloc(4*w*step,'stream')}
   loss.u8.fill(0)
   const count=()=>{const d=new Float64Array(loss.u8.slice().buffer,0,2),u=new Uint32Array(loss.u8.slice().buffer,16,4);return {off:d[0],cover:d[1],points:u[0],blocks:u[2],rough:u[3]}}
   const dB=(off:number,n:number)=>10*Math.log10(65025*n/(off+1e-9))
   for(let y=0;y<h;y+=step){
    const n=Math.min(step,h-y);big.u8.set(take(y,n))
    for(let q=0;q<n;q+=band){
     const m=Math.min(band,n-q);e.run(x=>x.eq_squeeze(big.at+4*w*q,w,m,to.at,+(w*h<=1<<17),+holes,loss.at));out.set(to.u8.subarray(0,blocks(w,m)),blocks(w,y+q))
    }
    if(half){
     // The small one goes where the blocks were.
     const m=Math.max(1,n>>1);if(4*W*m>to.bytes){to.free();to=e.alloc(4*W*m,'stream')}
     e.run(x=>x.eq_halve(big.at,w,n,+light,+holes,to.at));half.set(to.u8.subarray(0,4*W*m),4*W*(y>>1))
    }
    // Who is far from good after a quarter will not become good. At the end it has to be.
    if(w===wide&&h===high){const l=count(),end=y+n>=h,short=(least:number)=>dB(l.off,3*l.points)<closest.colour-least||dB(l.cover,l.points)<closest.cover-least;if(end?short(0)||l.rough>closest.rough*l.blocks:4*(y+n)>=h&&short(4))return}
   }
   if(w===wide&&h===high){const l=count();colour=dB(l.off,3*l.points);cover=dB(l.cover,l.points)}
   levels.push({data:out,width:w,height:h})
   if(!more)break
   next=half!;const all_=next,ww=W;take=(y,n)=>all_.subarray(4*ww*y,4*ww*(y+n));w=W;h=H
  }
 }finally{from.free();to.free();loss.free();if(big!==from)big.free()}
 return {levels,colour,cover}
}
// What an open picture says, or nothing if its numbers lie in another way than one after the other.
async function numbersOf(f:VideoFrame,a:Asked){
 const kind=/^(RGB|BGR)[AX]$/.exec(f.format??'')?.[1];if(!kind)return
 const all=new Uint8Array(4*a.wide*a.high);await f.copyTo(all)
 if(kind==='BGR')for(let i=0;i<all.length;i+=4){const b=all[i];all[i]=all[i+2];all[i+2]=b}
 if(f.format!.endsWith('X'))for(let i=3;i<all.length;i+=4)all[i]=255
 return all
}
// The rows of a file or of a painted picture, the way three hands them to the card: colour is not multiplied with its cover.
// No canvas: a picture that is drawn on one here waits for the page, and a page that builds without a pause let a sky wait for five seconds.
async function pixels(a:Asked):Promise<((y:number,n:number)=>Pixels)|undefined>{
 let all:Pixels|undefined=a.data
 if(a.url){
  const r=await fetch(a.url);if(!r.ok)return
  const file=await r.arrayBuffer(),decoder=new ImageDecoder({data:file,type:'image/webp',colorSpaceConversion:'none',premultiplyAlpha:'none'} as ImageDecoderInit),f=(await decoder.decode()).image
  if(f.displayWidth!==a.wide||f.displayHeight!==a.high)return
  all=await numbersOf(f,a);const holes=/A/.test(f.format??'A');f.close();decoder.close()
  if(!all){
   if(holes)return
   // As it is, such a frame gets its colours in a coarser way than the picture of a page has them.
   const image=await createImageBitmap(new Blob([file],{type:'image/webp'}),{colorSpaceConversion:'none',premultiplyAlpha:'none'}),whole=new VideoFrame(image,{timestamp:0});image.close()
   all=await numbersOf(whole,a);whole.close()
  }
 }
 return all&&((y,n)=>all.subarray(4*a.wide*y,4*a.wide*(y+n)))
}
export async function squeezeThere(a:Asked):Promise<Squeezed|undefined>{
 const rows=await pixels(a);if(!rows)return
 const {wide,high}=a
 // Turned over, so that the first row is the lowest, because no card turns blocks round.
 const turned=(y:number,n:number)=>{const from=rows(high-y-n,n),to=new Uint8Array(from.length);for(let i=0;i<n;i++)to.set(from.subarray(4*wide*i,4*wide*(i+1)),4*wide*(n-1-i));return to}
 if(!a.layers)return squeezeAll(a.turn?turned:rows,wide,high,a.light,a.levels,a.painted)
 // Sheets that lie one behind the other: for the card each level holds all of them.
 let all:Squeezed|undefined
 for(let k=0;k<a.layers;k++){
  const one=squeezeAll((y,n)=>rows(k*high+y,n),wide,high,a.light,a.levels);if(!one)return
  if(!k)all={...one,levels:one.levels.map(l=>({...l,data:new Uint8Array(l.data.length*a.layers)}))}
  one.levels.forEach((l,i)=>all!.levels[i].data.set(l.data,k*l.data.length));all!.colour=Math.min(all!.colour,one.colour);all!.cover=Math.min(all!.cover,one.cover)
 }
 return all
}
