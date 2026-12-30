// THE ONE LOADER FOR PICTURES FROM FILES. picture('crowd/rail') takes the
// compressed file if there is one (a quarter of the memory on the card) and the
// WebP if there is none or if it fails. tools/assets/compress.mjs makes the
// compressed files. See "Pictures from files" in docs/threads.md.
import * as T from 'three'
import type {KTX2Loader} from 'three/addons/loaders/KTX2Loader.js'
import {packed} from './packed'
import {aheadFor,putAway} from './ahead'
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
export const picturesFor=(r:T.WebGLRenderer)=>{known=r;aheadFor(r);r.domElement.addEventListener?.('webglcontextrestored',again)}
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
// And these are asked for while a place is built, never in the middle of a ride.
const built=/^(arena|places)\//
// Venue-scoped shared assets that can be immediately evicted when another venue doesn't reference them (e.g. stadium crowds on cross-country).
const venueOnly=/^(crowd|crags|cars|gear|sky)\//
// Held loosely: when nobody has a picture any more, this list doesn't keep it either.
const refs=new Set<WeakRef<T.Texture>>(),rows=new WeakMap<T.Texture,Row>()
const enter=(q:Row)=>{refs.add(new WeakRef(q.t));rows.set(q.t,q)}
function* large(){for(const r of refs){const t=r.deref();if(t)yield rows.get(t)!;else refs.delete(r)}}
// Optional external eviction callbacks (e.g. photo-sky.ts) invoked on venue eviction without circular imports.
const evictors=new Set<(keep?:ReadonlySet<T.Texture>)=>void>()
export const onEvict=(fn:(keep?:ReadonlySet<T.Texture>)=>void)=>{evictors.add(fn)}
// ONCE A PICTURE LIES ON THE CARD, THE PAGE NEED NOT HOLD IT AS WELL. Together they took over half a gigabyte of the
// player's memory. Once a place stands its CPU numbers are let go, and textures not used by the new place leave the card immediately.
const spare=8e6,resting:WeakRef<T.Texture>[]=[]
const idle=(t:T.Texture)=>{const at=resting.findIndex(r=>r.deref()===t);if(at>=0)resting.splice(at,1)}
const blockBytes=(f:T.AnyPixelFormat)=>{
 const n=f as unknown as number
 // 8-byte 4x4 block formats: BC1/DXT1, BC4/RGTC1, ETC2 RGB
 return n===0x83f0||n===0x83f1||n===0x8c4c||n===0x8c4d||n===0x8dbb||n===0x8dbc||n===0x9274||n===0x9275?8:16
}
const bytes=(q:Row)=>{const b=blockBytes(q.t.format);return (q.t.mipmaps as unknown as Level[]).reduce((n,l)=>n+Math.ceil(l.width/4)*Math.ceil(l.height/4)*b*Math.max(1,q.only?.length??q.w.layers??1),0)}
const read=(q:Row,again=2):Promise<void>=>q.away??=(async()=>{
 try{
  const file=async():Promise<T.CompressedTexture>=>{try{return await fromFile(q.name,pictureReader)}catch(e){if(!again--)throw e;await new Promise(go=>setTimeout(go,700));return file()}}
  const t=await file();if(!q.gone)return
  q.fresh=false;q.t.format=t.format;q.t.type=t.type;(q.t as unknown as {isCompressedTexture:boolean}).isCompressedTexture=true
  back(q);q.full.splice(0,Infinity,...t.mipmaps as unknown as Level[]);const {width}=q.t.image as {width:number}
  if(q.only){q.full.splice(0,Infinity,...layersOf(q.full,q.w.layers!,q.only));(q.t.image as {depth:number}).depth=q.only.length}
  q.t.mipmaps=q.full.filter(l=>l.width<=width) as never;q.t.source.dataReady=true;fit(q);q.t.needsUpdate=true
 }catch(e){console.warn(q.name+'.ktx2: '+(e instanceof Error?e.message:e))}finally{q.away=undefined}
})()
function reload(q:Row){if(q.away)return;owed++;awaited(read(q).finally(()=>{owed--}))}
function back(q:Row){
 q.gone=false;delete (q.t as {needsUpdate?:unknown}).needsUpdate;delete (q.t as {dispose?:unknown}).dispose;idle(q.t)
}
function trimResting(){
 let total=0
 for(let i=resting.length-1;i>=0;i--){
  const t=resting[i].deref();if(!t){resting.splice(i,1);continue}
  const o=rows.get(t);if(o)total+=bytes(o)
 }
 while(total>spare&&resting.length){
  const t=resting.shift()!.deref(),o=t&&rows.get(t)
  if(o){total-=bytes(o);if(o.version===undefined)watched(o);leave(o)}
 }
}
function rest(q:Row){
 const empty=new Uint8Array(0);q.gone=true
 q.t.source.dataReady=false
 q.t.mipmaps=(q.t.mipmaps as unknown as Level[]).map(l=>({...l,data:empty})) as never;q.full.length=0
 Object.defineProperty(q.t,'needsUpdate',{configurable:true,set(v:boolean){if(v)reload(q)}})
 Object.defineProperty(q.t,'dispose',{configurable:true,value(){
  if(ofPlace(q)||built.test(q.name)||venueOnly.test(q.name))return leave(q)
  idle(q.t);resting.push(new WeakRef(q.t))
  trimResting()
 }})
}
// Off the card, and not read before somebody shows it.
function leave(q:Row){if(q.fresh)return;idle(q.t);T.Texture.prototype.dispose.call(q.t);versionOf(q,0);q.fresh=true}
const ofPlace=(q:Row)=>!!q.w.when||!!q.w.some||placed.test(q.name)
const versionOf=(q:Row,v:number)=>{if(q.version===undefined)q.t.version=v;else q.version=v}
// three asks a picture for its version each time something is drawn with it. So that is how a picture knows that it is shown.
function watched(q:Row){
 q.version=q.t.version
 Object.defineProperty(q.t,'version',{configurable:true,enumerable:true,get(){q.shown=true;if(q.fresh)need(q.t);return q.version},set(v:number){q.version=v}})
}
const there=(t:T.Texture)=>{const on=known!.properties.get(t) as {__webglTexture?:unknown,__version?:number};return !!on.__webglTexture&&on.__version===(rows.get(t)?.version??t.version)}
function isVisible(o:T.Object3D){
 for(let p:T.Object3D|null=o;p;p=p.parent)if(!p.visible)return false
 return true
}
function collectTextures(root:T.Object3D){
 const keep=new Set<T.Texture>(),seen=new Set<T.Material>()
 let uncompiled=false,hasStructure=false
 const take=(v:unknown)=>{
  if(Array.isArray(v)){for(const x of v)if((x as T.Texture|null)?.isTexture)keep.add(x as T.Texture);return}
  if((v as T.Texture|null)?.isTexture)keep.add(v as T.Texture)
 }
 if((root as T.Scene).isScene){take((root as T.Scene).environment);take((root as T.Scene).background)}
 root.traverse(o=>{
  const q=o as T.Mesh,vis=isVisible(o)
  for(const m of [q.material,q.customDepthMaterial,q.customDistanceMaterial].flat() as (T.Material|undefined)[]){
   if(!m||seen.has(m))continue;seen.add(m)
   for(const v of Object.values(m))take(v)
   const props=known?.properties.get(m) as {uniforms?:Record<string,T.IUniform>}|undefined
   const own=props?.uniforms??(m as T.ShaderMaterial).uniforms
   if(own)for(const u of Object.values(own))take(u?.value)
   if(m.name==='Structure'||/finish/i.test(m.customProgramCacheKey?.()??''))hasStructure=true
   // Materials with custom onBeforeCompile only expose their bound uniform textures after compilation.
   if(known&&vis&&!props?.uniforms&&!(m as T.ShaderMaterial).isShaderMaterial&&Object.hasOwn(m,'onBeforeCompile'))uncompiled=true
  }
 })
 return {keep,uncompiled,hasStructure}
}
// Pre-frame-1 venue preparation (call in making() before allThere()): resets per-venue usage tracking
// and re-requests any previously-evicted textures needed by `activeScene` without evicting uncompiled onBeforeCompile textures.
let activeKeep:WeakSet<T.Texture>|undefined
export function prepareVenue(activeScene?:T.Object3D){
 clearTimeout(soon)
 for(const q of large())q.shown=false
 if(!activeScene)return
 const {keep,hasStructure}=collectTextures(activeScene)
 if(hasStructure)for(const q of large())if(/^(places\/(finishes|walls)|arena\/craft)/.test(q.name))keep.add(q.t)
 activeKeep=new WeakSet(keep)
 for(const t of keep){const q=rows.get(t);if(q?.fresh)need(t)}
}
// Immediate (0 ms) post-frame-1 / post-compile GPU eviction of textures unused by `activeScene`.
// If called before `activeScene`'s onBeforeCompile materials have compiled, safely falls back to `prepareVenue()`
// and defers eviction until compilation finishes so uniform-bound textures (e.g. places/finishes) are never dropped prematurely.
export function evictVenue(activeScene?:T.Object3D){
 clearTimeout(soon)
 if(activeScene){
  const {keep,uncompiled,hasStructure}=collectTextures(activeScene)
  if(hasStructure)for(const q of large())if(/^(places\/(finishes|walls)|arena\/craft)/.test(q.name))keep.add(q.t)
  for(const t of keep){const q=rows.get(t);if(q?.fresh)need(t)}
  if(uncompiled){
   for(const q of large())q.shown=false
   activeKeep=new WeakSet(keep)
   const ref=new WeakRef(activeScene)
   const retry=()=>{const s=ref.deref();if(!s||!known)return;if(arriving()){soon=setTimeout(retry,1500);return}evictVenue(s)}
   soon=setTimeout(retry,2500)
   return
  }
  activeKeep=new WeakSet(keep)
  if(known){
   for(const q of large()){
    if(keep.has(q.t)||q.shown){keep.add(q.t);q.shown=true;if(!q.gone&&!q.away&&there(q.t))rest(q);continue}
    if(!q.away&&(ofPlace(q)||built.test(q.name)||venueOnly.test(q.name))){if(q.version===undefined)watched(q);if(!q.gone)rest(q);leave(q)}
   }
   trimResting();letGoOfBlocks(there);putAway()
  }
  for(const fn of evictors)fn(keep)
  // After newly uploaded textures land on the card, release their CPU copies promptly without evicting active ones.
  const dropCpu=()=>{
   if(!known)return
   if(arriving()){soon=setTimeout(dropCpu,1500);return}
   for(const q of large())if(!q.gone&&!q.away&&there(q.t))rest(q)
   trimResting();letGoOfBlocks(there);putAway()
  }
  soon=setTimeout(dropCpu,2500)
  return
 }
 activeKeep=undefined
 if(known){
  for(const q of large()){
   if(!q.gone&&!q.away){if(there(q.t))rest(q);else if(!q.shown&&(ofPlace(q)||built.test(q.name))){if(q.version===undefined)watched(q);rest(q);leave(q)}}
   if(q.gone&&!q.away&&!q.shown&&ofPlace(q))leave(q)
  }
  trimResting();letGoOfBlocks(there);putAway()
 }
 for(const fn of evictors)fn(undefined)
}
let soon:ReturnType<typeof setTimeout>|undefined
// Called when a place stands. Drops CPU copies once on GPU and evicts unshown venue textures.
export function letGoOfNumbers(after=4000){
 clearTimeout(soon);activeKeep=undefined;for(const q of large())q.shown=false
 const sweep=()=>{
  if(!known)return
  if(arriving()){soon=setTimeout(sweep,1500);return}
  for(const q of large()){
   const kept=!!activeKeep?.has(q.t)
   if(!q.gone&&!q.away){if(there(q.t))rest(q);else if(!kept&&!q.shown&&(ofPlace(q)||built.test(q.name))){if(q.version===undefined)watched(q);rest(q);leave(q)}}
   if(q.gone&&!q.away&&!kept&&!q.shown&&(ofPlace(q)||venueOnly.test(q.name)&&q.version!==undefined))leave(q)
  }
  trimResting();letGoOfBlocks(there);putAway()
  for(const fn of evictors)fn(undefined)
 }
 soon=setTimeout(sweep,after)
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
 most=side;for(const l of large())if(l.fresh)continue;else if(l.gone)reload(l);else fit(l)
}
// A place is about to stand that shows this picture. Its file is read now, and the first picture of the place waits for it
// (awaited.ts, and firstView in present.ts for the pages that have no loading screen).
let owed=0
export const arriving=()=>owed>0
export function need(t:T.Texture){
 const q=rows.get(t);if(!q?.fresh)return
 reload(q)
}
// Whether it can be shown at once. One that has left the card is empty until its file is read again: whoever has something
// else to show meanwhile asks here first.
export const atHand=(t:T.Texture)=>!rows.get(t)?.fresh
// Of a sheet with many layers this place shows only these. The others stay away from the card. What comes back says where
// each of them lies now.
export function only(t:T.Texture,layers:readonly number[]):(layer:number)=>number{
 const q=rows.get(t);if(!q?.w.some||!layers.length)return l=>l
 const had=q.only,want=[...new Set(layers)].sort((a,b)=>a-b)
 // Only keep what is on the card if it matches the exact active layer set for this venue (no unused crowd layers sitting in VRAM).
 const same=!!had&&had.length===want.length&&want.every((l,i)=>had[i]===l)
 if(!same){
  q.only=want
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
 const row:Row={t,name,full:(t.mipmaps as unknown as Level[]).slice(),w,gone:false};enter(row);if(!w.near)fit(row);if(ofPlace(row)||built.test(name)||venueOnly.test(name))watched(row)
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
export {decoded} from './ahead'
