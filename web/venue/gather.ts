// ALL FENCES OF A CROSS-COUNTRY COURSE IN A FEW CALLS. Every fence brought its own posts, boards, flags and up to five
// skins, and each of them was asked for once more by every shadow map: ninety calls for eight materials. Here one batch
// to a material holds them all. Each fence is still hidden, refined and culled by itself, and one plain batch without
// colours throws the shadow of everything.
import {squeeze} from '../view/squeeze'
import * as T from 'three'
import {shadowOnly} from '../view/shadow-only'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {lodNear} from '../country-fence'
import {joinAlike,joinCorners} from '../view/corners'
type Held={local:T.Object3D}
// Form 0 is met from the saddle, 1 stands across the park, 2 is the same from everywhere.
type Part={at:number,form:number,o:T.Mesh}
const same=(g:T.BufferGeometry)=>Object.keys(g.attributes).sort().join()+!!g.index
const drop=(o:T.Mesh)=>{o.removeFromParent();o.geometry.dispose()}
function batch(list:readonly T.BufferGeometry[],skin:T.Material){
 joinAlike(list)
 const sum=(f:(g:T.BufferGeometry)=>number)=>list.reduce((a,g)=>a+f(g),0)
 const o=new T.BatchedMesh(list.length,sum(g=>g.getAttribute('position').count),sum(g=>g.index?.count??0),skin)
 o.sortObjects=false;return o
}
// What never moves and has one skin, in pieces: one call for all of them, and each piece is still left out by itself when it lies
// outside the picture (or outside the map of the sun) or farther than `far` from the lens. The nearest come first, so
// that a dear skin is worked out once for every point and not again for what lies behind. `plain` holds a simpler shape of some
// pieces, which takes their place where all of the piece is farther than `from` metres from the lens.
export function oneCall(list:readonly T.BufferGeometry[],skin:T.Material,name:string,far=Infinity,plain?:{from:number,list:readonly (T.BufferGeometry|undefined)[]}){
 const o=batch([...list,...(plain?.list??[]).filter(g=>g!==undefined)],skin),balls:T.Sphere[]=[];o.name=name;o.sortObjects=true;o.receiveShadow=true
 for(const g of list){if(!g.boundingSphere)g.computeBoundingSphere();balls.push(g.boundingSphere!.clone());o.addInstance(o.addGeometry(g));g.dispose()}
 const forms=plain?.list.map(g=>{if(!g)return -1;const id=o.addGeometry(g);g.dispose();return id})??[],simple=forms.map(()=>false)
 if(far<Infinity||plain){
  const own=o.onBeforeRender.bind(o) as (...a:unknown[])=>void
  // A map of the sun asks without a scene. Its lens is far away, and what threw a shadow before still does.
  o.onBeforeRender=(r,s,lens,g,m,...rest)=>{
   if(s)for(let i=0;i<balls.length;i++){
    const away=balls[i].center.distanceTo(lens.position)-balls[i].radius;if(far<Infinity)o.setVisibleAt(i,away<far)
    // It changes back a little nearer than it changed, or a lens that sways would change it in every picture.
    if(plain&&forms[i]>=0&&simple[i]!==away>plain.from*(simple[i]?.93:1)){simple[i]=!simple[i];o.setGeometryIdAt(i,simple[i]?forms[i]:i)}}
   own(r,s,lens,g,m,...rest)}
 }
 o.computeBoundingSphere();return o
}
export function gather(sc:T.Object3D,held:readonly Held[]){
 const parts:Part[]=[],boards:T.Mesh[]=[],flags:T.Mesh[]=[],used=new Map<T.Material,Set<number>>()
 held.forEach(({local},at)=>{
  local.updateWorldMatrix(true,true)
  const walk=(o:T.Object3D,form:number)=>{
   if(o instanceof T.LOD){o.levels.forEach((l,i)=>walk(l.object,i));return}
   if(o instanceof T.Mesh&&!(o instanceof T.InstancedMesh)&&!(o instanceof T.BatchedMesh)&&!Array.isArray(o.material)){
    const m=o.material as T.MeshStandardMaterial
    if(o.name.startsWith('Jump flags'))flags.push(o)
    else if(m.map instanceof T.CanvasTexture&&(m.map.image as HTMLCanvasElement).width===192&&o.geometry instanceof T.PlaneGeometry)boards.push(o)
    else if(!m.transparent&&!o.customDepthMaterial&&!o.name.startsWith('Fence number')){parts.push({at,form,o});(used.get(m)??used.set(m,new Set).get(m)!).add(at)}
   }
   for(const q of o.children)walk(q,form)
  }
  walk(local,2)
 })
 for(const g of new Set(parts.map(p=>p.o.geometry as T.BufferGeometry)))joinCorners(g,true)
 // What a single fence has of its own stays with it.
 const taken=parts.filter(({o:{material:m}})=>used.get(m as T.Material)!.size>1||(m as T.Material).name.startsWith('Country ')),sets=new Map<string,Part[]>()
 for(const p of taken){const k=(p.o.material as T.Material).uuid+same(p.o.geometry);(sets.get(k)??sets.set(k,[]).get(k)!).push(p)}
 const rows:{batch:T.BatchedMesh,id:number,at:number,form:number}[]=[]
 const place=(o:T.BatchedMesh,g:T.BufferGeometry,to:T.Matrix4,at:number,form:number)=>{const id=o.addInstance(o.addGeometry(g));o.setMatrixAt(id,to);o.setVisibleAt(id,false);rows.push({batch:o,id,at,form});return id}
 // A log that its clips let go of moves in every call that draws it, see nature/loose-log.ts.
 const follow=(p:T.Mesh,o:T.BatchedMesh,id:number,home?:T.Matrix4)=>{const had=p.userData.follow,to=new T.Matrix4();p.userData.follow=(w:T.Matrix4)=>{had?.(w);o.setMatrixAt(id,home?to.multiplyMatrices(w,home):w)}}
 const stand=(o:T.BatchedMesh,name:string)=>{o.name=name;o.receiveShadow=true;o.computeBoundingSphere();sc.add(o)}
 for(const list of sets.values()){
  const skin=list[0].o.material as T.Material,o=batch(list.map(p=>p.o.geometry),skin)
  for(const p of list){const id=place(o,p.o.geometry,p.o.matrixWorld,p.at,p.form);if(p.o.userData.loose)follow(p.o,o,id)}
  o.userData.noShadow=true;stand(o,'Fences · '+(skin.name||'paint'))
 }
 // The shadow asks for corners and nothing else.
 const bare:[T.BufferGeometry,number,number,T.Mesh?][]=[],one=new T.Matrix4()
 held.forEach((_,at)=>{for(const form of [0,1,2]){
  const all=taken.filter(p=>p.at===at&&p.form===form&&p.o.castShadow)
  for(const loose of [false,true]){const list=all.filter(p=>!!p.o.userData.loose===loose);if(!list.length)continue
  bare.push([mergeGeometries(list.map(({o})=>{const g=new T.BufferGeometry(),p=o.geometry.getAttribute('position');g.setAttribute('position',p.clone());g.setIndex(o.geometry.index?.clone()??Array.from({length:p.count},(_,i)=>i));return g.applyMatrix4(o.matrixWorld)})),at,form,loose?list[0].o:undefined])}
 }})
 for(const [g] of bare)joinCorners(g,true,true)
 if(bare.length){
  const skin=taken.find(p=>(p.o.material as T.Material).side===T.DoubleSide)?.o.material as T.Material??taken[0].o.material,o=batch(bare.map(b=>b[0]),skin)
  for(const [g,at,form,log] of bare){const id=place(o,g,one,at,form);if(log)follow(log,o,id,log.matrixWorld.clone().invert());g.dispose()}
  const cast=o.onBeforeRender.bind(o) as (...a:unknown[])=>void
  o.onBeforeRender=()=>{(o as unknown as {_multiDrawCount:number})._multiDrawCount=0}
  o.onBeforeShadow=(r,_,__,lens,g,m)=>cast(r,null,lens,g,m)
  o.castShadow=true;shadowOnly(o);stand(o,'Fences · shade')
 }
 for(const p of taken)drop(p.o)
 numbers(sc,boards)
 const cloth=flags.length?bunting(sc,flags):undefined
 const far=held.map(()=>false),shown=held.map(()=>false),place_=held.map(h=>h.local.position),own=held.map((_,i)=>rows.filter(r=>r.at===i))
 // Once for every picture, from where the lens is.
 return (from:T.Vector3)=>{
  cloth?.()
  for(let i=0;i<held.length;i++){
   const on=held[i].local.visible,off=from.distanceTo(place_[i])>=(far[i]?lodNear*.94:lodNear)
   if(on===shown[i]&&off===far[i])continue
   shown[i]=on;far[i]=off
   for(const r of own[i])r.batch.setVisibleAt(r.id,on&&(r.form===2||r.form===+off))
  }
 }
}
// All numbers on one sheet.
function numbers(sc:T.Object3D,boards:readonly T.Mesh[]){
 if(!boards.length)return
 const first=(boards[0].material as T.MeshStandardMaterial).map as T.CanvasTexture,{width:w,height:h}=first.image as HTMLCanvasElement
 const skins=[...new Set(boards.map(o=>o.material as T.MeshStandardMaterial))],cols=8,lines=Math.ceil(skins.length/cols),sheet=document.createElement('canvas')
 sheet.width=w*cols;sheet.height=h*lines;const pen=sheet.getContext('2d')!;pen.fillStyle='#fffaef';pen.fillRect(0,0,sheet.width,sheet.height)
 skins.forEach((m,i)=>pen.drawImage(m.map!.image as HTMLCanvasElement,i%cols*w,(i/cols|0)*h))
 const geometry=mergeGeometries(boards.map(o=>{
  const g=o.geometry.clone().applyMatrix4(o.matrixWorld),uv=g.getAttribute('uv'),i=skins.indexOf(o.material as T.MeshStandardMaterial)
  for(let j=0;j<uv.count;j++)uv.setXY(j,(i%cols+uv.getX(j))/cols,1-((i/cols|0)+1-uv.getY(j))/lines);return g
 }))
 const map=new T.CanvasTexture(sheet);map.colorSpace=first.colorSpace;map.anisotropy=first.anisotropy;squeeze(map)
 const o=new T.Mesh(geometry,new T.MeshStandardMaterial({map}));o.name='Numbers of the fences';o.receiveShadow=true;o.userData.noShadow=true;geometry.computeBoundingSphere();sc.add(o)
 for(const b of boards)drop(b)
 for(const m of skins){m.map!.dispose();m.dispose()}
}
// The cloth of every pair of flags writes straight into one mesh (pennants in country-fence.ts).
export type Into={pos:Float32Array,nor:Float32Array,first:number,to:T.Matrix4,new:boolean}
function bunting(sc:T.Object3D,flags:readonly T.Mesh[]){
 const all=mergeGeometries(flags.map(o=>o.geometry.clone().applyMatrix4(o.matrixWorld))),pos=all.getAttribute('position') as T.BufferAttribute,nor=all.getAttribute('normal') as T.BufferAttribute
 pos.setUsage(T.DynamicDrawUsage);nor.setUsage(T.DynamicDrawUsage);let first=0
 const into=flags.map(o=>{const q:Into={pos:pos.array as Float32Array,nor:nor.array as Float32Array,first,to:o.matrixWorld.clone(),new:false};first+=o.geometry.getAttribute('position').count;o.userData.into=q;return q})
 const o=new T.Mesh(all,flags[0].material);o.name='Jump flags';o.castShadow=o.receiveShadow=true;all.computeBoundingSphere();all.boundingSphere!.radius+=.3;sc.add(o)
 for(const f of flags)drop(f)
 return ()=>{let moved=false;for(const q of into)if(q.new){q.new=false;moved=true}if(moved)pos.needsUpdate=nor.needsUpdate=true}
}
// The piece that a batch was fed with reads its corners in the batch from then on, and its own copy goes: everything
// stood twice in memory. The corners lie there in the same order, so whoever looks for a wall finds it where it was. It asks
// the batch each time and holds nothing itself, because the batch may leave its corners to the card (view/let-go.ts).
function share(o:T.BatchedMesh,id:number,g:T.BufferGeometry){
 const {vertexStart:from,vertexCount:n}=o.getGeometryRangeAt(id)!
 for(const [name,a] of Object.entries(g.attributes)){
  const all=o.geometry.getAttribute(name) as T.BufferAttribute;if(!(a instanceof T.BufferAttribute)||a.array.constructor!==all.array.constructor||a.count!==n)continue
  const k=a.itemSize;Object.defineProperty(a,'array',{enumerable:true,configurable:true,get:()=>(all.array as Float32Array).subarray(from*k,(from+n)*k)})
 }
}
// Landmarks, stalls and the buildings of the park are cut from two or three materials that are alike. Each piece keeps its
// own mesh, which is still shown and hidden by its distance and read by whoever wants to know where a wall stands, but
// it is on no layer that a lens sees. One batch to a material draws whatever is shown at the moment.
export function gatherPlaces(root:T.Object3D){
 const sets=new Map<string,T.Mesh[]>()
 for(const o of root.children){
  if(!(o instanceof T.Mesh)||o instanceof T.InstancedMesh||o instanceof T.BatchedMesh||o.children.length||o.customDepthMaterial||!o.castShadow||o.userData.noShadow||!/^(Landmark|Great|Fence dressing|Park ·|Stall|Longer way)/.test(o.name))continue
  const m=o.material as T.MeshStandardMaterial;if(m.transparent||!m.isMeshStandardMaterial)continue
  joinCorners(o.geometry,true)
  const k=[m.customProgramCacheKey(),m.side,m.roughness,m.metalness,m.color.getHex(),same(o.geometry)].join('|');(sets.get(k)??sets.set(k,[]).get(k)!).push(o)
 }
 const rows:{o:T.Mesh,on:boolean,batch:T.BatchedMesh,id:number}[]=[]
 for(const list of sets.values()){
  if(list.length<2)continue
  const o=batch(list.map(q=>q.geometry),list[0].material as T.Material)
  for(const q of list){q.updateMatrix();const g=o.addGeometry(q.geometry),id=o.addInstance(g);share(o,g,q.geometry);o.setMatrixAt(id,q.matrix);o.setVisibleAt(id,q.visible);q.layers.mask=0;rows.push({o:q,on:q.visible,batch:o,id})}
  o.name='Places';o.castShadow=o.receiveShadow=true;o.computeBoundingSphere();root.add(o)
 }
 return ()=>{for(const r of rows)if(r.o.visible!==r.on)r.batch.setVisibleAt(r.id,r.on=r.o.visible)}
}
