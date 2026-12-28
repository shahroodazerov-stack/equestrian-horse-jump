// THE ONE LOADER FOR PICTURES FROM FILES. picture('crowd/rail') takes the
// compressed file if there is one (a quarter of the memory on the card) and the
// WebP if there is none or if it fails. tools/assets/compress.mjs makes the
// compressed files. See "Pictures from files" in docs/threads.md.
import * as T from 'three'
import type {KTX2Loader} from 'three/addons/loaders/KTX2Loader.js'
import {packed} from './packed'

export type Want={
 srgb?:boolean,      // colour for the eye, against numbers for a shader
 repeat?:boolean,    // a tile
 up?:boolean,        // false: drawn from the top down, as flipY=false
 layers?:number,     // a sheet of squares, four in a row, that becomes a texture array
 anisotropy?:number, // sharpness at a shallow angle, 8 if nothing is said
 near?:boolean,      // horse and rider: no preset makes it smaller
 side?:number,       // never larger than this, whatever the preset takes
 least?:number,      // and never smaller than this
 share?:boolean      // small as it is, but there are many layers of it: a preset that takes 1024 has it half as wide
}
// To compare by eye: set off before the game loads, and every WebP comes back.
export const compare={off:false}
let known:T.WebGLRenderer|undefined,going:Promise<KTX2Loader>|undefined,most=0
// The renderer says which kinds of compression this card can read.
export const picturesFor=(r:T.WebGLRenderer)=>{known=r}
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
const large:{t:T.Texture,full:Level[],w:Want}[]=[]
function fit(t:T.Texture,full:Level[],w:Want){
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
 most=side;for(const l of large)fit(l.t,l.full,l.w)
}
async function compressed(name:string,w:Want){
 const [,,layers,up,srgb]=packed[name]
 if(!!up!==(w.up!==false&&!w.layers)||(w.layers??0)!==layers||!!srgb!==!!w.srgb)throw Error('public/'+name+'.ktx2 was made for another use. See tools/assets/compress-sets.mjs')
 const t=await (await pictureReader()).loadAsync('./'+name+'.ktx2') as T.CompressedTexture
 if(!w.near){const full=(t.mipmaps as unknown as Level[]).slice();large.push({t,full,w});fit(t,full,w)}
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
 t.wrapS=t.wrapT=w.repeat?T.RepeatWrapping:T.ClampToEdgeWrapping;t.anisotropy=w.anisotropy??8;t.needsUpdate=true
 return t
}
