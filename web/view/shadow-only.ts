// A TWIN THAT ONLY THROWS A SHADOW HAS NO BUSINESS IN THE PICTURE. Walls, plants, banks and fences have a plainer copy for the
// maps of the sun. In the picture that copy drew nothing, but three.js still looked up its shader, sent its colours and
// its light, and where it shared a material with what is seen, both looked for their shader anew each time. Such a
// copy lies on a layer that no lens sees. Only while the maps are drawn is it on the usual one.
import * as T from 'three'
export const SHADE=1<<30
let all:WeakRef<T.Object3D>[]=[]
export function shadowOnly<K extends T.Object3D>(o:K){o.layers.mask=SHADE;all.push(new WeakRef(o));return o}
export function watchShadows(r:T.WebGLRenderer){
 const map=r.shadowMap as unknown as {render(...of:unknown[]):void,enabled:boolean},was=map.render
 map.render=function(...of){
  if(!all.length)return was.apply(this,of)
  let gone=false;for(const w of all){const o=w.deref();if(!o)gone=true;else if(o.layers.mask===SHADE)o.layers.mask=1}
  // Whoever was put on another layer by somebody else in the meantime stays there.
  try{was.apply(this,of)}finally{for(const w of all){const o=w.deref();if(o&&o.layers.mask===1)o.layers.mask=SHADE}if(gone)all=all.filter(w=>w.deref())}
 }
}
