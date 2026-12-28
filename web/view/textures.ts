// THE ONE LOADER FOR PICTURES FROM FILES. picture('crowd/rail') takes the
// compressed file if there is one (a quarter of the memory on the card) and the
// WebP if there is none or if it fails. tools/assets/compress.mjs makes the
// compressed files. See "Pictures from files" in docs/threads.md.
import * as T from 'three'
import type {KTX2Loader} from 'three/addons/loaders/KTX2Loader.js'
import {packed} from './packed'
import {awaited} from './awaited'
import {blocksLost,letGoOfBlocks} from './squeeze'

export type Want={
 srgb?:boolean,      // colour for the eye, against numbers for a shader
 repeat?:boolean,    // a tile
 up?:boolean,        // false: drawn from the top down, as flipY=false
 layers?:number,     // a sheet of squares, four in a row, that becomes a texture array
 anisotropy?:number, // sharpness at a shallow angle, 8 if nothing is said
 when?:boolean,      // read when a place asks for it with need(), not before
 near?:boolean,      // horse and rider: no preset makes it smaller
 side?:number,       // never larger than this, whatever the preset takes
 least?:number,      // and never smaller than this
 share?:boolean      // small as it is, but there are many layers of it: a preset that takes 1024 has it half as wide
}
// To compare by eye: set off before the game loads, and every WebP comes back.
export const compare={off:false}
let known:T.WebGLRenderer|undefined,going:Promise<KTX2Loader>|undefined,most=0
// The renderer says which kinds of compression this card can read.
export const picturesFor=(r:T.WebGLRenderer)=>{known=r;r.domElement.addEventListener?.('webglcontextrestored',again)}
async function reader(){
 const {KTX2Loader}=await import('three/addons/loaders/KTX2Loader.js'),files=new T.LoadingManager()
 // Our own copy of the part that unpacks, not one from the net.
 const code=new URL('../../node_modules/three/examples/jsm/libs/basis/basis_transcoder.js',import.meta.url).href,body=new URL('../../node_modules/three/examples/jsm/libs/basis/basis_transcoder.wasm',import.meta.url).href
 files.setURLModifier(u=>u.endsWith('basis_transcoder.js')?code:u.endsWith('basis_transcoder.wasm')?body:u)
 const loader=new KTX2Loader(files)
 // A page may ask for a picture before there is a renderer.
 const r=known??new T.WebGLRenderer({canvas:document.createElement('canvas')})
 loader.detectSupport(r);loader.setWorkerLimit(Math.min(4,Math.max(1,(navigator.hardwareConcurrency||4)-1)))
 if(!known){r.dispose();r.forceContextLoss()}
 return loader
}
// Without its compressed file a sheet is cut here, four squares in a row.
function cut(img:HTMLImageElement,layers:number){
 const n=img.naturalWidth/4,c=document.createElement('canvas');c.width=c.height=n
 const x=c.getContext('2d',{willReadFrequently:true})!,data=new Uint8Array(n*n*4*layers)
 for(let i=0;i<layers;i++){x.clearRect(0,0,n,n);x.drawImage(img,i%4*n,(i>>2)*n,n,n,0,0,n,n);data.set(x.getImageData(0,0,n,n).data,i*n*n*4)}
 return new T.DataArrayTexture(data,n,n,layers)
}
// The one that unpacks pictures, for models that carry theirs inside (web/view/models.ts).
export const pictureReader=()=>going??=reader()
type Level={data:Uint8Array,width:number,height:number}
type Row={t:T.Texture,name:string,full:Level[],w:Want,gone:boolean,fresh?:boolean,away?:Promise<void>}
const large:Row[]=[]
// ONCE A PICTURE LIES ON THE CARD, THE PAGE NEED NOT HOLD IT AS WELL. Together they took over half a gigabyte of the
// player's memory. Some time after a place stands its numbers are let go. From then on:
//   somebody lets the picture go from the card    it stays there, in case the next place wants it. Only when more than
//                                                 `spare` bytes lie idle does the one that waited longest leave, once its file is read
//                                                 again: should a place show it after all, it goes back to the card by itself
//   needsUpdate, another preset, a lost card      the file is read again, and the picture follows
const spare=160e6,resting:Row[]=[],proto=Object.getOwnPropertyDescriptor(T.Texture.prototype,'needsUpdate')!
const bytes=(q:Row)=>(q.t.mipmaps as unknown as Level[]).reduce((n,l)=>n+Math.ceil(l.width/4)*Math.ceil(l.height/4)*16*Math.max(1,q.w.layers??1),0)
const read=(q:Row,again=2):Promise<void>=>q.away??=(async()=>{
 try{
  const file=async():Promise<T.CompressedTexture>=>{try{return await (await pictureReader()).loadAsync('./'+q.name+'.ktx2') as T.CompressedTexture}catch(e){if(!again--)throw e;await new Promise(go=>setTimeout(go,700));return file()}}
  const t=await file();if(!q.gone)return
  const {fresh}=q;q.fresh=false;q.t.format=t.format;q.t.type=t.type;(q.t as unknown as {isCompressedTexture:boolean}).isCompressedTexture=true
  back(q);q.full.splice(0,Infinity,...t.mipmaps as unknown as Level[]);const {width}=q.t.image as {width:number}
  q.t.mipmaps=q.full.filter(l=>fresh||l.width<=width) as never;fit(q);q.t.needsUpdate=true
 }catch(e){console.warn(q.name+'.ktx2: '+(e instanceof Error?e.message:e))}finally{q.away=undefined}
})()
function back(q:Row){
 q.gone=false;delete (q.t as {needsUpdate?:unknown}).needsUpdate;delete (q.t as {dispose?:unknown}).dispose
 const at=resting.indexOf(q);if(at>=0)resting.splice(at,1)
}
function rest(q:Row){
 const empty=new Uint8Array(0);q.gone=true
 q.t.mipmaps=(q.t.mipmaps as unknown as Level[]).map(l=>({...l,data:empty})) as never;q.full.length=0
 Object.defineProperty(q.t,'needsUpdate',{configurable:true,set(v:boolean){if(v)void read(q)}})
 Object.defineProperty(q.t,'dispose',{configurable:true,value(){
  const at=resting.indexOf(q);if(at>=0)resting.splice(at,1);resting.push(q)
  while(resting.reduce((n,o)=>n+bytes(o),0)>spare){const o=resting.shift()!;void read(o).then(()=>{if(!o.gone)o.t.dispose()})}
 }})
}
const there=(t:T.Texture)=>{const on=known!.properties.get(t) as {__webglTexture?:unknown,__version?:number};return !!on.__webglTexture&&on.__version===t.version}
let soon:ReturnType<typeof setTimeout>|undefined
// Called when a place stands. Half a minute later nobody asks for any of it any more.
export function letGoOfNumbers(after=3e4){
 clearTimeout(soon);soon=setTimeout(()=>{if(!known)return;for(const q of large)if(!q.gone&&!q.away&&there(q.t))rest(q);letGoOfBlocks(there)},after)
}
// A card that was lost comes back empty. A picture without a version is not sent until its file is there.
const again=()=>{blocksLost();for(const q of large)if(q.gone&&!q.fresh){q.t.version=0;void read(q)}}
function fit({t,full,w}:Row){
 if(w.near)return
 // Leave the largest levels out. The rest is the same picture, half as wide.
 const top=Math.max(w.least??0,Math.min(most?w.share?full[0].width*Math.min(1,most/2048):most:Infinity,w.side??Infinity));let from=0;while(from<full.length-1&&Math.max(full[from].width,full[from].height)>top)from++
 // A compressed picture has to begin with a level that is a multiple of four wide and high, or it stays black.
 while(from&&(full[from].width%4||full[from].height%4))from--
 const im=t.image as {width:number,height:number,depth?:number}
 if(im.width===full[from].width)return
 t.mipmaps=full.slice(from) as unknown as T.Texture['mipmaps']
 t.image={...im,width:full[from].width,height:full[from].height}
 t.dispose();t.needsUpdate=true
}
// The longest side that a preset wants, 0 for all there is. Pictures that are
// on the card already are sent again, so this belongs where a venue is built.
export function pictureSize(side:number){
 if(side===most)return
 most=side;for(const l of large)if(l.fresh)continue;else if(l.gone)void read(l);else fit(l)
}
// A place is about to stand that shows this picture. Its file is read now, and the first picture of the place waits for it
// (awaited.ts, and firstView in present.ts for the pages that have no loading screen).
let owed=0
export const arriving=()=>owed>0
export function need(t:T.Texture){
 const q=large.find(q=>q.t===t);if(!q?.fresh||q.away)return
 owed++;awaited(read(q).finally(()=>{owed--}))
}
async function compressed(name:string,w:Want){
 const [width,height,layers,up,srgb]=packed[name]
 if(!!up!==(w.up!==false&&!w.layers)||(w.layers??0)!==layers||!!srgb!==!!w.srgb)throw Error('public/'+name+'.ktx2 was made for another use. See tools/assets/compress-sets.mjs')
 if(w.when&&!w.layers){
  const t=new T.CompressedTexture([],width,height),q:Row={t,name,full:[],w,gone:false,fresh:true};large.push(q);rest(q);return t as T.Texture
 }
 const t=await (await pictureReader()).loadAsync('./'+name+'.ktx2') as T.CompressedTexture
 const row:Row={t,name,full:(t.mipmaps as unknown as Level[]).slice(),w,gone:false};large.push(row);if(!w.near)fit(row)
 return t as T.Texture
}
// The compressed file or nothing, for whoever has the picture in another form as well.
export async function smaller(name:string,w:Want={}):Promise<T.CompressedTexture|undefined>{
 if(!packed[name]||compare.off||!known)return
 try{return await compressed(name,w) as T.CompressedTexture}catch(e){console.warn(name+'.ktx2: '+(e instanceof Error?e.message:e))}
}
export async function picture(name:string,w:Want={}):Promise<T.Texture>{
 let t:T.Texture|undefined,img:HTMLImageElement|undefined
 const small=!!packed[name]&&!compare.off,webp=async()=>{const i=new Image();i.src='./'+name+'.webp';await i.decode();return i}
 // Only the renderer of the game knows what the card can read. A page without
 // one takes the WebP and never opens a second renderer beside the first, except
 // where the compressed file is all there is.
 if(small&&!known)try{img=await webp()}catch{/* the packed game has no WebP of it */}
 if(small&&!img)try{t=await compressed(name,w)}catch(e){console.warn(name+'.ktx2: '+(e instanceof Error?e.message:e))}
 if(!t){
  img??=await webp()
  t=w.layers?cut(img,w.layers):new T.Texture(img);t.flipY=w.up!==false&&!w.layers
  t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true
 }
 t.name=name;t.colorSpace=w.srgb?T.SRGBColorSpace:T.NoColorSpace
 t.wrapS=t.wrapT=w.repeat?T.RepeatWrapping:T.ClampToEdgeWrapping;t.anisotropy=w.anisotropy??8;if(!w.when||!small||img)t.needsUpdate=true
 return t
}
