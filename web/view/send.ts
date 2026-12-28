// WHAT IS NOT SEEN YET GOES TO THE CARD AS WELL. three sends a shape with the first picture that shows it. Roots in a bank, a
// rope and the houses of a hamlet only show from eighty metres on, and are up to seventeen million bytes: a picture that
// comes with them is late. So they go behind the loading screen, one list of numbers after the other, and then need not stay
// here either (let-go.ts).
import * as T from 'three'
import {least,onCard} from './let-go'
let lone:{scene:T.Scene,mesh:T.Mesh,lens:T.Camera,none:T.BufferAttribute}|undefined
// three knows every list by itself and not by the shape it belongs to. So one shape of our own carries them there, and a
// single triangle of it is drawn into four pixels that nobody looks at. Its size is told, or three would measure rows that
// are no places.
function carrier(){
 if(lone)return lone
 const none=new T.BufferAttribute(new Float32Array(9),3),mesh=new T.Mesh(new T.BufferGeometry(),new T.MeshBasicMaterial({colorWrite:false,depthWrite:false,depthTest:false})),scene=new T.Scene()
 mesh.geometry.setAttribute('position',none);mesh.geometry.setDrawRange(0,3);mesh.geometry.boundingSphere=new T.Sphere();mesh.frustumCulled=false;scene.add(mesh);scene.matrixWorldAutoUpdate=false
 return lone={scene,mesh,lens:new T.Camera(),none}
}
// three only takes the numbers of a shape off the card with the shape when it has once drawn the shape itself. One that nobody
// ever came near would leave its own there for good, a few million bytes in every place. So it is drawn too, with no corner.
function meet(r:T.WebGLRenderer,g:T.BufferGeometry){
 const {scene,mesh,lens}=carrier(),own=mesh.geometry,{start,count}=g.drawRange,round=g.boundingSphere
 g.setDrawRange(0,0);g.boundingSphere??=own.boundingSphere;mesh.geometry=g
 try{r.render(scene,lens)}finally{mesh.geometry=own;g.setDrawRange(start,count);g.boundingSphere=round}
}
export function* sendShapes(r:T.WebGLRenderer,root:T.Object3D,most=2e6):Generator<undefined,void,undefined>{
 const rows:[T.BufferAttribute,T.BufferAttribute?][]=[],known=new Set<object>(),whole=new Map<number,T.BufferGeometry>()
 root.traverse(o=>{
  const g=(o as T.Mesh).geometry as T.BufferGeometry|undefined;if(!g||!(o instanceof T.Mesh)||!o.layers.mask||o instanceof T.SkinnedMesh||known.has(g)||g.morphAttributes.position)return
  known.add(g);const at=g.attributes.position,first=rows.length
  for(const a of [...Object.values(g.attributes),g.index]){
   if(!(a instanceof T.BufferAttribute)||a instanceof T.InstancedBufferAttribute||known.has(a)||Object.getOwnPropertyDescriptor(a,'array')?.get||a.usage!==T.StaticDrawUsage||!(a.array.byteLength>=least)||onCard(a.array))continue
   known.add(a);if(a!==g.index){if(a.gpuType===T.FloatType&&!(a.array instanceof Uint32Array)&&!(a.array instanceof Int32Array))rows.push([a])}
   else if(at instanceof T.BufferAttribute)rows.push([at,a])
  }
  if(rows.length>first)whole.set(rows.length-1,g)
 })
 if(!rows.length)return
 const {scene,mesh,lens,none}=carrier(),g=mesh.geometry,room=new T.WebGLRenderTarget(4,4);let bytes=0
 try{
  for(const [i,[a,list]] of rows.entries()){
   const was=r.getRenderTarget(),shape=whole.get(i),{autoUpdate,needsUpdate}=r.shadowMap
   g.setAttribute('position',a);g.setIndex(list??null);r.shadowMap.autoUpdate=r.shadowMap.needsUpdate=false;r.setRenderTarget(room)
   try{r.render(scene,lens);if(shape)meet(r,shape)}finally{g.setAttribute('position',none);g.setIndex(null);r.setRenderTarget(was);r.shadowMap.autoUpdate=autoUpdate;r.shadowMap.needsUpdate=needsUpdate}
   if((bytes+=(list??a).array.byteLength)>most&&i<rows.length-1){bytes=0;yield}
  }
 }finally{room.dispose()}
}
