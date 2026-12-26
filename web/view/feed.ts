// A SMALL PICTURE OF THE PAIR: on the live screen of an arena, in the water that he jumps. Each used to have a
// scene of its own with two lamps. For a graphics card that is another light, so horse, tack and rider were
// built as shaders a second time for it, which takes Windows most of a minute. Here they are drawn in the scene
// that they stand in, under its own light, sky and air, with everything else left out: the shaders are the same.
import type * as T from 'three'
export function alone(sc:T.Scene,things:readonly T.Object3D[],draw:()=>void){
 const all=sc.children,back=sc.background,own=(['onBeforeRender','onAfterRender'] as const).map(k=>[k,Object.hasOwn(sc,k)?sc[k]:undefined] as const)
 sc.children=[...all.filter(o=>(o as T.Light).isLight||o.userData.light),...things];sc.background=null
 for(const [k] of own)sc[k]=()=>{}
 try{draw()}finally{sc.children=all;sc.background=back;for(const [k,f] of own)if(f)sc[k]=f;else delete (sc as unknown as Record<string,unknown>)[k]}
}
// The same, with the shadows of the last picture.
export function still(r:T.WebGLRenderer,draw:()=>void){
 const {autoUpdate,needsUpdate}=r.shadowMap;r.shadowMap.autoUpdate=r.shadowMap.needsUpdate=false
 try{draw()}finally{r.shadowMap.autoUpdate=autoUpdate;r.shadowMap.needsUpdate=needsUpdate}
}
