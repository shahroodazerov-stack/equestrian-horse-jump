// WHAT IS PAINTED WHILE A PLACE IS BUILT TAKES A QUARTER OF THE ROOM ON THE CARD. A canvas or a WebP goes there with
// four bytes a point, and every look at it fetches four. Here a second core writes it in the card's own blocks (BC7,
// engine/stream/pictures.h) while the page goes on building. The picture stays as wide and as high as it was, and its smaller
// levels are those that the card would have made. What cannot be kept closely enough goes as before: three
// channels that know nothing of each other, such as wear/wear.webp, are given up after the first rows.
//
//   squeeze(texture)          after it has been painted. Nothing is taken from it until the running part of the build is over
//   coming(image,'./a.webp')  as soon as the file is there, for a texture that is made of it later
//
// Whoever paints on a canvas again and sets needsUpdate gets the plain picture back, for good.
import * as T from 'three'
import {setBetween} from './between'
import {pressed,type Parts} from './parts'
import coarse from './coarse.json'
import {later,second} from './second'
import type {Squeezed} from './squeeze-there'
import {packed} from './packed'
import {fromFile} from './blocks-read'
import {awaited} from './awaited'
import {compare,pictureReader} from './textures'

type Source={width:number,height:number}
type Asked={wide:number,high:number,layers:number,light:boolean,turn:boolean,levels:boolean}
type Packed=Squeezed&{format?:T.AnyPixelFormat}
type Pending={there():boolean,or(none:()=>Parts<undefined>):Parts<Packed|undefined>}
type Work={name:string,fast?:boolean,ask:()=>Pending|undefined,going?:Pending|null,got?:Packed|null}
type Row={t:T.Texture,version:number,work:Work}
const files=new WeakMap<object,string>(),works=new WeakMap<object,Map<string,Work>>()
let fresh:T.Texture[]=[],open:Row[]=[],waiting:Work[]=[],going:Work[]=[],can=false,canPacked=false
// For the measurement and the comparison by eye.
export const squeezed={on:true,pictures:0,prebaked:0,refused:[] as string[],late:0,saved:0,waited:0}
export const squeezeFor=(r:T.WebGLRenderer)=>{
 can=!!r.extensions.get('EXT_texture_compression_bptc')
 canPacked=can||!!(r.extensions.get('WEBGL_compressed_texture_astc')||r.extensions.get('WEBGL_compressed_texture_etc')||r.extensions.get('WEBGL_compressed_texture_s3tc'))
 // tools/keep.mjs --card asks how much it was, and --plain goes without.
 const tool=globalThis as {pictures?:object,plainPictures?:boolean};tool.pictures=squeezed;if(tool.plainPictures)squeezed.on=false
}
const sizeOf=(i:unknown):Source=>{const q=i as HTMLImageElement;return {width:q.naturalWidth||q.width,height:q.naturalHeight||q.height}}
const least=256*256
const offPacked=()=>!canPacked||!squeezed.on
const offRuntime=()=>!can||!squeezed.on||typeof OffscreenCanvas==='undefined'
const off=()=>offPacked()&&offRuntime()
function packedKey(url:string|undefined,a:Asked){
 if(!url||compare.off||offPacked()||a.layers)return
 const clean=url.replace(/^\.\//,'')
 if(!clean.endsWith('.webp'))return
 const name=clean.slice(0,-5),entry=packed[name]
 if(!entry)return
 const [w,h,layers,up,srgb]=entry
 if(layers!==0||w!==a.wide||h!==a.high||!!up!==a.turn||!!srgb!==a.light)return
 return name
}
function loadPacked(name:string,levels:boolean):Pending{
 let done=false,got:Packed|undefined
 const p=fromFile(name,pictureReader).then(t=>{
  const mips=(t.mipmaps as unknown as Squeezed['levels'])
  got={levels:levels?mips:mips.slice(0,1),format:t.format,colour:50,cover:50}
  squeezed.prebaked++
 },()=>{}).finally(()=>{done=true})
 awaited(p)
 return {there:()=>done,or:function*(own){while(!done&&!pressed())yield;return done?got:yield* own()}}
}
function workFor(source:object,a:Asked){
 const all=works.get(source)??new Map<string,Work>(),key=JSON.stringify(a);works.set(source,all)
 let w=all.get(key);if(w)return w
 const url=files.get(source),pre=packedKey(url,a)
 w={name:(url??source.constructor.name)+' '+a.wide+' '+a.high,fast:!!pre,ask:()=>{
  if(pre)return loadPacked(pre,a.levels)
  if(offRuntime())return
  if(url)return later('squeeze',{...a,url:new URL(url,location.href).href}) as Pending
  if(ArrayBuffer.isView(source))return later('squeeze',{...a,data:source as Uint8Array}) as Pending
  // Its numbers and no picture: another core can only look into a picture of this one while this one has a pause, and a page
  // that builds without any let the others wait for six seconds.
  const x=new OffscreenCanvas(a.wide,a.high).getContext('2d',{willReadFrequently:true})!;x.drawImage(source as CanvasImageSource,0,0)
  const data=x.getImageData(0,0,a.wide,a.high).data;return later('squeeze',{...a,data,painted:true},[data.buffer]) as Pending
 }}
 all.set(key,w)
 // Pre-encoded KTX2 files start immediately without competing for CPU BC7 worker slots.
 if(pre){w.going=w.ask()??null}
 // Known to lose too much (tools/assets/coarse.ts): nobody has to press it to find that out.
 else if(url&&url.replace('./','') in coarse||offRuntime()){w.got=null;if(url&&url.replace('./','') in coarse)squeezed.refused.push(w.name)}
 else waiting.push(w)
 return w
}
// Nobody gets more than he can do soon, or what the builder waits for would stand behind it.
function pass(){
 going=going.filter(w=>w.going&&!w.going.there())
 const most=2*(second()?.length??0)
 while(waiting.length&&going.length<most){const w=waiting.shift()!;w.going=w.ask()??null;if(w.going)going.push(w)}
}
export function coming(image:HTMLImageElement,url:string,o:{light?:boolean,turn?:boolean,levels?:boolean}={}){
 files.set(image,url);if(off())return
 const {width,height}=sizeOf(image);if(fits(width,height))workFor(image,{wide:width,high:height,layers:0,light:!!o.light,turn:o.turn!==false,levels:o.levels!==false});pass()
}
const fits=(w:number,h:number)=>w%4===0&&h%4===0&&w*h>=least
export const squeezes=()=>!off()
export function squeeze<X extends T.Texture>(t:X):X{if(!off())fresh.push(t);return t}
// Between two parts of the build: what the last one painted is finished now.
function given(){
 if(off()){fresh=[];return}
 for(const t of fresh){
  const image=t.image as (Source&{data?:Uint8Array,depth?:number})|null;if(!image||t.format!==T.RGBAFormat||t.type!==T.UnsignedByteType||t.premultiplyAlpha||t.mipmaps.length)continue
  const {width,height}=sizeOf(image),rows=(t as T.DataArrayTexture).isDataArrayTexture;if(!fits(width,height))continue
  const levels=t.generateMipmaps&&t.minFilter!==T.LinearFilter&&t.minFilter!==T.NearestFilter
  open.push({t,version:t.version,work:workFor(rows?image.data!:image,{wide:width,high:height,layers:rows?image.depth!:0,light:t.colorSpace===T.SRGBColorSpace,turn:t.flipY&&!rows,levels})})
 }
 fresh=[];pass()
}
setBetween(given)
type Squeezable=T.CompressedTexture&{isCompressedTexture:boolean,isCompressedArrayTexture?:boolean}
// Once a picture lies on the card its numbers are let go (view/textures.ts). What it was painted from is still there, so if it
// leaves the card and somebody wants it again after all, it goes there as it was painted.
let here:{t:T.Texture,back():void}[]=[]
const gone=new Set<T.Texture>()
export const blocksLost=()=>{for(const t of gone)t.dispose()}
export function letGoOfBlocks(there:(t:T.Texture)=>boolean){
 here=here.filter(({t,back})=>{
  if(!there(t))return true
  const empty=new Uint8Array(0);t.source.dataReady=false;t.mipmaps=(t.mipmaps as unknown as {width:number,height:number}[]).map(l=>({...l,data:empty})) as never
  Object.defineProperty(t,'dispose',{configurable:true,value(){gone.delete(t);delete (t as {dispose?:unknown}).dispose;back();proto.set!.call(t,true)}});gone.add(t);return false
 })
}
const isRows=(t:T.Texture)=>!!(t as T.DataArrayTexture).isDataArrayTexture
const proto=Object.getOwnPropertyDescriptor(T.Texture.prototype,'needsUpdate')!
function put(t:T.Texture,a:Packed){
 const q=t as unknown as Squeezable,was={format:t.format,mipmaps:t.mipmaps,flipY:t.flipY,generateMipmaps:t.generateMipmaps},rows=(t as T.DataArrayTexture).isDataArrayTexture
 t.dispose()
 Object.assign(t,{format:a.format??T.RGBA_BPTC_Format,mipmaps:a.levels,flipY:false,generateMipmaps:false,isCompressedTexture:true});if(rows)q.isCompressedArrayTexture=true
 t.source.dataReady=true;t.needsUpdate=true
 const back=()=>{delete (t as {needsUpdate?:unknown}).needsUpdate;delete (t as {clone?:unknown}).clone;t.dispose();Object.assign(t,was,{isCompressedTexture:false});if(rows)q.isCompressedArrayTexture=false;t.source.dataReady=true}
 Object.defineProperty(t,'needsUpdate',{configurable:true,enumerable:false,set(v:boolean){if(v){back();proto.set!.call(t,v)}}})
 Object.defineProperty(t,'clone',{configurable:true,enumerable:false,value:()=>{const c=T.Texture.prototype.clone.call(t) as unknown as Squeezable;c.isCompressedTexture=true;if(rows)c.isCompressedArrayTexture=true;return c}})
 here.push({t,back})
 squeezed.pictures++;squeezed.saved+=3*a.levels.reduce((n,l)=>n+l.data.length,0)
}
// Before the pictures go to the card. What is not finished then goes as it is.
export function* settled():Parts<void>{
 const from=performance.now();given()
 const none=function*():Parts<undefined>{return undefined}
 while(waiting.length&&going.length){yield* wait(going[0]);pass()}
 for(const {t,version,work} of open){
  yield* wait(work)
  if(work.got&&t.version===version)put(t,work.got)
 }
 // Each picture has its own now. Two that were painted from one canvas had to share the answer until here.
 for(const {t,work} of open){const all=works.get(isRows(t)?(t.image as {data:object}).data:t.image as object);if(all)for(const [k,w] of all)if(w===work&&w.got)all.delete(k)}
 open=[];waiting=[];squeezed.waited=Math.round(performance.now()-from)
 function* wait(w:Work):Parts<void>{if(w.got===undefined){w.got=w.going?(yield* w.going.or(none))??null:null;if(w.going&&!w.got)squeezed.refused.push(w.name);if(!w.going&&!w.got)squeezed.late++;w.going=undefined}}
}
