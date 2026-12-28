// THE ONE LOADER FOR PICTURES FROM FILES. picture('crowd/rail') takes the
// compressed file if there is one (a quarter of the memory on the card) and the
// WebP if there is none or if it fails. tools/assets/compress.mjs makes the
// compressed files. See "Pictures from files" in docs/threads.md.
import * as T from 'three'
import type {KTX2Loader} from 'three/addons/loaders/KTX2Loader.js'
import {packed} from './packed'
import {awaited} from './awaited'
import {fromFile} from './blocks-read'
import {blocksLost,letGoOfBlocks} from './squeeze'
import {drawable} from './drawable'

export type Want={
 srgb?:boolean,      // colour for the eye, against numbers for a shader
 repeat?:boolean,    // a tile
 up?:boolean,        // false: drawn from the top down, as flipY=false
 layers?:number,     // a sheet of squares, four in a row, that becomes a texture array
 anisotropy?:number, // sharpness at a shallow angle, 8 if nothing is said
 when?:boolean,      // read when a place asks for it with need(), not before
 some?:boolean,      // of its layers a place takes only those that it says with only(), and it is read then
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
type Row={t:T.Texture,name:string,full:Level[],w:Want,gone:boolean,fresh?:boolean,only?:readonly number[],shown?:boolean,version?:number,away?:Promise<void>}
// What belongs to some places only: it leaves the card when the next place stands without it.
const placed=/^(trees|wild|props|country|flora|land)\//
// Held loosely: when nobody has a picture any more, this list doesn't keep it either.
const refs=new Set<WeakRef<T.Texture>>(),rows=new WeakMap<T.Texture,Row>()
const enter=(q:Row)=>{refs.add(new WeakRef(q.t));rows.set(q.t,q)}
function* large(){for(const r of refs){const t=r.deref();if(t)yield rows.get(t)!;else refs.delete(r)}}
// ONCE A PICTURE LIES ON THE CARD, THE PAGE NEED NOT HOLD IT AS WELL. Together they took over half a gigabyte of the
// player's memory. Some time after a place stands its numbers are let go. From then on:
//   somebody lets the picture go from the card    it stays there, in case the next place wants it. Only when more than
//                                                 `spare` bytes lie idle does the one that waited longest leave, once its file is read
//                                                 again: should a place show it after all, it goes back to the card by itself
//   needsUpdate, another preset, a lost card      the file is read again, and the picture follows
//   it belongs to some places only (`placed`)     half a minute after a new place stands that has not shown it, it leaves the
//                                                 card. The first thing that shows it again has the file read
const spare=64e6,resting:WeakRef<T.Texture>[]=[],proto=Object.getOwnPropertyDescriptor(T.Texture.prototype,'needsUpdate')!
const idle=(t:T.Texture)=>{const at=resting.findIndex(r=>r.deref()===t);if(at>=0)resting.splice(at,1)}
const bytes=(q:Row)=>(q.t.mipmaps as unknown as Level[]).reduce((n,l)=>n+Math.ceil(l.width/4)*Math.ceil(l.height/4)*16*Math.max(1,q.only?.length??q.w.layers??1),0)
const read=(q:Row,again=2):Promise<void>=>q.away??=(async()=>{
 try{
  const file=async():Promise<T.CompressedTexture>=>{try{return await fromFile(q.name,pictureReader)}catch(e){if(!again--)throw e;await new Promise(go=>setTimeout(go,700));return file()}}
  const t=await file();if(!q.gone)return
  q.fresh=false;q.t.format=t.format;q.t.type=t.type;(q.t as unknown as {isCompressedTexture:boolean}).isCompressedTexture=true
  back(q);q.full.splice(0,Infinity,...t.mipmaps as unknown as Level[]);const {width}=q.t.image as {width:number}
  if(q.only){q.full.splice(0,Infinity,...layersOf(q.full,q.w.layers!,q.only));(q.t.image as {depth:number}).depth=q.only.length}
  q.t.mipmaps=q.full.filter(l=>l.width<=width) as never;fit(q);q.t.needsUpdate=true
 }catch(e){console.warn(q.name+'.ktx2: '+(e instanceof Error?e.message:e))}finally{q.away=undefined}
})()
function back(q:Row){
 q.gone=false;delete (q.t as {needsUpdate?:unknown}).needsUpdate;delete (q.t as {dispose?:unknown}).dispose;idle(q.t)
}
function rest(q:Row){
 const empty=new Uint8Array(0);q.gone=true
 q.t.mipmaps=(q.t.mipmaps as unknown as Level[]).map(l=>({...l,data:empty})) as never;q.full.length=0
 Object.defineProperty(q.t,'needsUpdate',{configurable:true,set(v:boolean){if(v)void read(q)}})
 Object.defineProperty(q.t,'dispose',{configurable:true,value(){
  if(ofPlace(q))return leave(q)
  idle(q.t);resting.push(new WeakRef(q.t))
  const held=()=>resting.reduce((n,r)=>{const t=r.deref();return t?n+bytes(rows.get(t)!):n},0)
  while(held()>spare){const t=resting.shift()!.deref(),o=t&&rows.get(t);if(o)void read(o).then(()=>{if(!o.gone)o.t.dispose()})}
 }})
}
// Off the card, and not read before somebody shows it.
function leave(q:Row){if(q.fresh)return;T.Texture.prototype.dispose.call(q.t);versionOf(q,0);q.fresh=true}
const ofPlace=(q:Row)=>!!q.w.when||!!q.w.some||placed.test(q.name)
const versionOf=(q:Row,v:number)=>{if(q.version===undefined)q.t.version=v;else q.version=v}
// three asks a picture for its version each time something is drawn with it. So that is how a picture knows that it is shown.
function watched(q:Row){
 q.version=q.t.version
 Object.defineProperty(q.t,'version',{configurable:true,enumerable:true,get(){q.shown=true;if(q.fresh)need(q.t);return q.version},set(v:number){q.version=v}})
}
const there=(t:T.Texture)=>{const on=known!.properties.get(t) as {__webglTexture?:unknown,__version?:number};return !!on.__webglTexture&&on.__version===(rows.get(t)?.version??t.version)}
let soon:ReturnType<typeof setTimeout>|undefined
// Called when a place stands. Half a minute later nobody asks for any of it any more.
export function letGoOfNumbers(after=3e4){
 clearTimeout(soon);for(const q of large())q.shown=false
 soon=setTimeout(()=>{if(!known)return;for(const q of large()){if(!q.gone&&!q.away&&there(q.t))rest(q);if(q.gone&&!q.away&&!q.shown&&ofPlace(q))leave(q)}letGoOfBlocks(there)},after)
}
// A card that was lost comes back empty. A picture without a version is not sent until its file is there.
const again=()=>{blocksLost();for(const q of large())if(q.gone&&!q.fresh){versionOf(q,0);void read(q)}}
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
 most=side;for(const l of large())if(l.fresh)continue;else if(l.gone)void read(l);else fit(l)
}
// A place is about to stand that shows this picture. Its file is read now, and the first picture of the place waits for it
// (awaited.ts, and firstView in present.ts for the pages that have no loading screen).
let owed=0
export const arriving=()=>owed>0
export function need(t:T.Texture){
 const q=rows.get(t);if(!q?.fresh||q.away)return
 owed++;awaited(read(q).finally(()=>{owed--}))
}
// Of a sheet with many layers this place shows only these. The others stay away from the card. What comes back says where
// each of them lies now.
export function only(t:T.Texture,layers:readonly number[]):(layer:number)=>number{
 const q=rows.get(t);if(!q?.w.some||!layers.length)return l=>l
 const had=q.only
 // Whoever is on the card already may stay, unless too many of them have nothing to do here.
 if(!had||had.length>layers.length+4||layers.some(l=>!had.includes(l))){
  q.only=[...new Set(layers)].sort((a,b)=>a-b)
  if(!q.gone)rest(q)
  leave(q);(t.image as {depth:number}).depth=q.only.length
 }
 if(q.away)awaited(q.away);else need(t)
 const now=q.only!;return l=>Math.max(0,now.indexOf(l))
}
export function layersOf(levels:readonly Level[],all:number,which:readonly number[]):Level[]{
 return levels.map(l=>{const n=l.data.length/all,data=new Uint8Array(n*which.length);which.forEach((k,i)=>data.set(l.data.subarray(k*n,(k+1)*n),i*n));return {...l,data}})
}
async function compressed(name:string,w:Want){
 const [width,height,layers,up,srgb]=packed[name]
 if(!!up!==(w.up!==false&&!w.layers)||(w.layers??0)!==layers||!!srgb!==!!w.srgb)throw Error('public/'+name+'.ktx2 was made for another use. See tools/assets/compress-sets.mjs')
 if(w.when&&!w.layers||w.some&&w.layers){
  const t=w.layers?new T.CompressedArrayTexture([],width,height,layers,T.RGBA_BPTC_Format):new T.CompressedTexture([],width,height),q:Row={t,name,full:[],w,gone:false,fresh:true};enter(q);rest(q);watched(q);return t as T.Texture
 }
 const t=await fromFile(name,pictureReader)
 const row:Row={t,name,full:(t.mipmaps as unknown as Level[]).slice(),w,gone:false};enter(row);if(!w.near)fit(row);if(ofPlace(row))watched(row)
 return t as T.Texture
}
// The compressed file or nothing, for whoever has the picture in another form as well.
export async function smaller(name:string,w:Want={}):Promise<T.CompressedTexture|undefined>{
 if(!packed[name]||compare.off||!known)return
 try{return await compressed(name,w) as T.CompressedTexture}catch(e){console.warn(name+'.ktx2: '+(e instanceof Error?e.message:e))}
}
export async function picture(name:string,w:Want={}):Promise<T.Texture>{
 let t:T.Texture|undefined,img:HTMLImageElement|undefined
 const small=!!packed[name]&&!compare.off,webp=async()=>{const i=new Image();i.src='./'+name+'.webp';await drawable(i);return i}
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
 t.wrapS=t.wrapT=w.repeat?T.RepeatWrapping:T.ClampToEdgeWrapping;t.anisotropy=w.anisotropy??8;if(!(w.when||w.some)||!small||img)t.needsUpdate=true
 return t
}
// A picture that no file has compressed is unpacked again on its way to the card, on the page's own core: a fifth of a second
// for a sky. So another core unpacks it before that, and for the first journey that copy takes its place. `t` has to be ready
// for the card otherwise, and `url` the file that its image was read from.
export function decoded<X extends T.Texture>(t:X,url:string):X{
 const {image,version}=t as {image:HTMLImageElement,version:number};if(!known||typeof createImageBitmap==='undefined'||!(image instanceof HTMLImageElement)||there(t))return t
 void (async()=>{
  const copy=await createImageBitmap(await (await fetch(url)).blob(),{premultiplyAlpha:'none',colorSpaceConversion:'none',imageOrientation:t.flipY?'flipY':'none'})
  if(t.image!==image||t.version!==version||there(t)||copy.width!==image.naturalWidth||t.premultiplyAlpha){copy.close();return}
  const {flipY,onUpdate}=t;t.image=copy;t.flipY=false
  t.onUpdate=q=>{t.onUpdate=onUpdate;t.image=image;t.flipY=flipY;copy.close();onUpdate?.(q)}
 })().catch(()=>{})
 return t
}
