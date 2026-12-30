// SHARP ALONG THE SLANT. Ground and stands are seen at a flat angle, and to keep them sharp the card reads a picture up to eight
// times for one point (anisotropy). Timed over the whole scene that is 13% in Paris and 7% in Geneva between eight and four, and only
// two more below that. So every step of the settings has its own limit, and a card that is short of time gives up what an eye
// hardly finds.
//
// Every picture still says how sharp it wants to be. The limit counts at once, also for those on the card already, so none has
// to be sent again.
import * as T from 'three'
type Kept={ref:WeakRef<WebGLTexture>,type:number,wants:number}
const cards=new WeakMap<object,(n:number)=>void>()
let most=16
export function watchSlant(r:T.WebGLRenderer){
 const gl=r.getContext() as WebGL2RenderingContext,ext=gl.getExtension('EXT_texture_filter_anisotropic')
 if(!ext||cards.has(r))return
 const name=ext.TEXTURE_MAX_ANISOTROPY_EXT,set=gl.texParameterf.bind(gl),of=new WeakMap<WebGLTexture,Kept>(),all:Kept[]=[]
 const t2d=gl.TEXTURE_2D,t2da=gl.TEXTURE_2D_ARRAY,tcube=gl.TEXTURE_CUBE_MAP,t3d=gl.TEXTURE_3D
 const b2d=gl.TEXTURE_BINDING_2D,b2da=gl.TEXTURE_BINDING_2D_ARRAY,bcube=gl.TEXTURE_BINDING_CUBE_MAP,b3d=gl.TEXTURE_BINDING_3D
 gl.texParameterf=(type:number,what:number,value:number)=>{
  if(what!==name)return set(type,what,value)
  const bind=type===t2d?b2d:type===t2da?b2da:type===tcube?bcube:type===t3d?b3d:0
  const t=bind?gl.getParameter(bind) as WebGLTexture|null:null
  if(t){const k=of.get(t);if(k)k.wants=value;else{const k={ref:new WeakRef(t),type,wants:value};of.set(t,k);all.push(k)}}
  set(type,name,Math.min(value,most))
 }
 cards.set(r,n=>{
  let left=0
  for(const k of all){
   const t=k.ref.deref();if(!t||!gl.isTexture(t))continue
   all[left++]=k
   if(k.wants<2)continue
   r.state.bindTexture(k.type,t);set(k.type,name,Math.min(k.wants,n))
  }
  all.length=left
 })
}
export function limitSlant(r:T.WebGLRenderer,n:number){
 if(n===most)return
 most=n;cards.get(r)?.(n)
}
