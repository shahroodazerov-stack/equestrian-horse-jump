// A picture that no file has compressed is unpacked again on its way to the card, on the page's own core: a fifth of a second
// for a sky. So another core unpacks it before that, and for the first journey that copy takes its place.
//
//   decoded(t,url)   `t` has to be ready for the card otherwise, and `url` the file that its image was read from
//   putAway()        what nobody has shown by now lets its copy go. Two of the three riders wait behind the scenes for a whole
//                    evening, and theirs were 88 MB
//   soonShown(t)     somebody puts it on after all: another core unpacks it again. For any other picture it does nothing
//
// Decodes directly from the already-loaded HTMLImageElement via createImageBitmap (zero double-fetch!).
import * as T from 'three'
import {withThree} from '../engine/kept'
import {awaited} from './awaited'
withThree(T)
type Card=Pick<T.WebGLRenderer,'properties'>
let card:Card|undefined
export const aheadFor=(r:Card)=>{card=r}
const open=new Map<T.Texture,()=>void>(),shut=new WeakMap<T.Texture,string>()
const inflight=new Map<string,Promise<Blob>>()
const there=(t:T.Texture)=>{const on=card!.properties.get(t) as {__webglTexture?:unknown,__version?:number};return !!on.__webglTexture&&on.__version===t.version}
export function decoded<X extends T.Texture>(t:X,url:string):X{void ahead(t,url);return t}

// Single-fetch + off-main-thread bitmap decode helper for callers that do not need an HTMLImageElement.
export async function fetchImageBitmap(url:string,flipY=true):Promise<ImageBitmap>{
 const res=await fetch(url)
 if(!res.ok)throw Error('No picture '+url)
 return createImageBitmap(await res.blob(),{premultiplyAlpha:'none',colorSpaceConversion:'none',imageOrientation:flipY?'flipY':'none'})
}

function fetchBlobOnce(url:string):Promise<Blob>{
 let p=inflight.get(url)
 if(!p){
  p=fetch(url).then(r=>r.blob()).finally(()=>{inflight.delete(url)})
  inflight.set(url,p)
 }
 return p
}

async function ahead(t:T.Texture,url:string){
 const {image,version}=t as {image:HTMLImageElement,version:number}
 if(!card||typeof createImageBitmap==='undefined'||!(image instanceof HTMLImageElement)||there(t))return
 const opts:ImageBitmapOptions={premultiplyAlpha:'none',colorSpaceConversion:'none',imageOrientation:t.flipY?'flipY':'none'}
 try{
  // Decode directly from the already-fetched HTMLImageElement (no second HTTP fetch!).
  // Fall back to a single deduplicated fetch only if the element has not loaded dimensions yet.
  let copy:ImageBitmap
  if(image.naturalWidth>0&&image.complete!==false){
   try{copy=await createImageBitmap(image,opts)}
   catch{copy=await createImageBitmap(await fetchBlobOnce(url),opts)}
  }else{
   copy=await createImageBitmap(await fetchBlobOnce(url),opts)
  }
  if(t.image!==image||t.version!==version||there(t)||copy.width!==image.naturalWidth||t.premultiplyAlpha){copy.close();return}
  const {flipY,onUpdate}=t,back=()=>{open.delete(t);t.onUpdate=onUpdate;t.image=image;t.flipY=flipY;copy.close()}
  t.image=copy;t.flipY=false;t.onUpdate=q=>{back();onUpdate?.(q)};open.set(t,()=>{back();shut.set(t,url)})
 }catch{/* it is unpacked on its way, as ever */}
}
export function putAway(){for(const close of [...open.values()])close()}
export function soonShown(t:T.Texture){
 const url=shut.get(t);if(!url)return
 shut.delete(t);awaited(ahead(t,url))
}
