// A TWIN THAT ONLY THROWS A SHADOW HAS NO BUSINESS IN THE PICTURE. Walls, plants, banks and fences have a plainer copy for the
// maps of the sun. In the picture that copy drew nothing, but three.js still looked up its shader, sent its colours and
// its light, and where it shared a material with what is seen, both looked for their shader anew each time. Such a
// copy lies on a layer that no lens sees. Only while the maps are drawn is it on the usual one.
import * as T from 'three'
export const SHADE=1<<30
const all:WeakRef<T.Object3D>[]=[]
const watched=new WeakSet<object>()
export function shadowOnly<K extends T.Object3D>(o:K){o.layers.mask=SHADE;all.push(new WeakRef(o));return o}
export function watchShadows(r:T.WebGLRenderer){
 const map=r.shadowMap as unknown as {render(...of:unknown[]):void,enabled:boolean}
 if(watched.has(map))return
 watched.add(map)
 const was=map.render
 map.render=function(){
  const n=all.length
  if(!n)return was.apply(this,arguments as unknown as unknown[])
  let gone=false
  for(let i=0;i<n;i++){
   const o=all[i].deref()
   if(!o)gone=true
   else if(o.layers.mask===SHADE)o.layers.mask=1
  }
  // Whoever was put on another layer by somebody else in the meantime stays there.
  try{return was.apply(this,arguments as unknown as unknown[])}finally{
   const cur=all.length
   if(gone){
    let write=0
    for(let i=0;i<cur;i++){
     const w=all[i],o=w.deref()
     if(o){if(o.layers.mask===1)o.layers.mask=SHADE;all[write++]=w}
    }
    all.length=write
   }else{
    for(let i=0;i<cur;i++){const o=all[i].deref();if(o&&o.layers.mask===1)o.layers.mask=SHADE}
   }
  }
 }
}
