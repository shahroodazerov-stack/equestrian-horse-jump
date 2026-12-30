import * as T from 'three'
import {sections} from './batches'
import {compact} from './detail'
export {withDetail} from './detail'
import {attachShadowLite} from './lite'
import {eased,lengthwise,weathered} from './wear'
import {squeeze} from './view/squeeze'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
export const mix=T.MathUtils.lerp,clip=(x:number,lo=0,hi=1)=>Math.max(lo,Math.min(hi,x))
export type M=T.Material|string|number
const materials=new Map<M,T.Material>()
export function material(c:M,rough=.67,metal=0){
 if(c instanceof T.Material)return c
 if(!materials.has(c))materials.set(c,weathered(new T.MeshStandardMaterial({color:c,roughness:rough,metalness:metal}),{chips:.25,grime:.6}))
 return materials.get(c)!
}
export function group(parent:T.Object3D,x=0,y=0,z=0){const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g}
export function mesh(root:T.Object3D,geo:T.BufferGeometry,c:M,x=0,y=0,z=0){
 const o=new T.Mesh(geo,material(c));o.position.set(x,y,z);root.add(o);o.castShadow=o.receiveShadow=true;return o
}
const unit=new T.BoxGeometry(),ball=new T.SphereGeometry(1,20,14),smallBall=new T.SphereGeometry(1,10,7)
export function box(r:T.Object3D,c:M,x:number,y:number,z:number,w:number,h:number,d:number){
 let o=mesh(r,unit,c,x,y,z);o.scale.set(w,h,d);return o
}
export function oval(r:T.Object3D,c:M,x:number,y:number,z:number,w:number,h:number,d:number){
 let o=mesh(r,compact?smallBall:ball,c,x,y,z);o.scale.set(w,h,d);return o
}
export function hoop(r:T.Object3D,c:M,x:number,y:number,z:number,rad:number,thick:number){
 const g=new T.TorusGeometry(rad,thick,compact?5:8,compact?16:32);quantizeGeometry(g,{allowPositionScale:false,minCount:Infinity})
 return mesh(r,g,c,x,y,z)
}
export function rod(r:T.Object3D,c:M,a:T.Vector3,b:T.Vector3,w:number,w2=w,n=12){
 const v=b.clone().sub(a),g=new T.CylinderGeometry(w2,w,v.length(),compact?Math.min(n,7):n);quantizeGeometry(g,{allowPositionScale:false,minCount:Infinity})
 const o=mesh(r,g,c)
 o.position.copy(a).lerp(b,.5);o.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());return o
}
export function curve(r:T.Object3D,c:M,pts:number[][],t:number,s=12,n=7){
 const g=new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p))),compact?Math.max(5,Math.round(s*.68)):s,t,compact?Math.min(4,n):n);quantizeGeometry(g,{allowPositionScale:false,minCount:Infinity})
 return mesh(r,g,c)
}

// Quantizes static geometry attributes in-place using standard WebGL2 normalized BufferAttributes
// (Int8 normals -75%, Uint16 normalized SDR colors -50%, Uint16/Int16 normalized UVs -50%,
// optional Int16 normalized positions with uniform scale -50%, and Uint16 indices -50%),
// 100% preserved by Three.js 0.180 mergeGeometries / BatchedMesh / clone / let-go.
export type QuantizeOptions={allowPositionScale?:boolean,allowColorNorm?:boolean,minCount?:number,maxExtent?:number}
export function quantizeGeometry(g:T.BufferGeometry,opts:QuantizeOptions={}){
 const pos=g.attributes.position as T.BufferAttribute|undefined
 const count=pos?.count??0,minCount=opts.minCount??1024
 let positionScale=1
 // Shrink 32-bit index buffers to 16-bit whenever all vertex indices fit in Uint16.
 if(g.index&&g.index.array instanceof Uint32Array&&count<=65535){
  const u16=new Uint16Array(g.index.count),src=g.index.array
  for(let i=0;i<u16.length;i++)u16[i]=src[i]
  g.setIndex(new T.BufferAttribute(u16,1))
 }
 if(count<minCount)return {positionScale}
 // Normals: Float32x3 (12 B) -> Int8x3 normalized (3 B, -75%). Axis normals ±1 are bit-exact.
 const nor=g.attributes.normal as T.BufferAttribute|undefined
 if(nor?.isBufferAttribute&&!nor.normalized&&nor.itemSize===3&&nor.array instanceof Float32Array){
  const src=nor.array,dst=new Int8Array(count*3)
  for(let i=0;i<count;i++){
   const o=3*i,x=src[o],y=src[o+1],z=src[o+2],l=Math.hypot(x,y,z)||1,s=127/l
   dst[o]=Math.max(-127,Math.min(127,Math.round(x*s)))
   dst[o+1]=Math.max(-127,Math.min(127,Math.round(y*s)))
   dst[o+2]=Math.max(-127,Math.min(127,Math.round(z*s)))
  }
  g.setAttribute('normal',new T.BufferAttribute(dst,3,true))
 }
 // UVs: Float32x2 (8 B) -> Uint16x2 [0,1] or Int16x2 [-1,1] normalized (4 B, -50%).
 const uv=g.attributes.uv as T.BufferAttribute|undefined
 if(uv?.isBufferAttribute&&!uv.normalized&&uv.itemSize===2&&uv.array instanceof Float32Array){
  const src=uv.array;let lo=Infinity,hi=-Infinity
  for(let i=0;i<src.length;i++){const v=src[i];if(v<lo)lo=v;if(v>hi)hi=v}
  if(Number.isFinite(lo)&&Number.isFinite(hi)){
   if(lo>=0&&hi<=1){
    const dst=new Uint16Array(src.length)
    for(let i=0;i<src.length;i++)dst[i]=Math.round(src[i]*65535)
    g.setAttribute('uv',new T.BufferAttribute(dst,2,true))
   }else if(lo>=-1&&hi<=1){
    const dst=new Int16Array(src.length)
    for(let i=0;i<src.length;i++)dst[i]=Math.max(-32767,Math.min(32767,Math.round(src[i]*32767)))
    g.setAttribute('uv',new T.BufferAttribute(dst,2,true))
   }
  }
 }
 // Vertex colors: Float32x3 (12 B) -> Uint16x3 normalized (6 B, -50%, 1/65535 precision) when SDR [0,1] and not radiosity-mutated.
 const col=g.attributes.color as T.BufferAttribute|undefined
 if(opts.allowColorNorm!==false&&col?.isBufferAttribute&&!col.normalized&&col.itemSize===3&&col.array instanceof Float32Array){
  const src=col.array;let lo=Infinity,hi=-Infinity
  for(let i=0;i<src.length;i++){const v=src[i];if(v<lo)lo=v;if(v>hi)hi=v}
  if(Number.isFinite(lo)&&Number.isFinite(hi)&&lo>=0&&hi<=1){
   const dst=new Uint16Array(src.length)
   for(let i=0;i<src.length;i++)dst[i]=Math.round(src[i]*65535)
   g.setAttribute('color',new T.BufferAttribute(dst,3,true))
  }
 }
 // Positions: Float32x3 (12 B) -> Int16x3 normalized (6 B, -50%) + uniform mesh scale when extent fits safely.
 if(opts.allowPositionScale&&pos?.isBufferAttribute&&!pos.normalized&&pos.itemSize===3&&pos.array instanceof Float32Array){
  const src=pos.array,limit=opts.maxExtent??24;let maxAbs=0
  for(let i=0;i<src.length;i++){const a=Math.abs(src[i]);if(a>maxAbs)maxAbs=a}
  if(maxAbs>1e-4&&maxAbs<=limit){
   const inv=32767/maxAbs,dst=new Int16Array(src.length)
   for(let i=0;i<src.length;i++)dst[i]=Math.max(-32767,Math.min(32767,Math.round(src[i]*inv)))
   g.setAttribute('position',new T.BufferAttribute(dst,3,true))
   g.boundingBox=null;g.boundingSphere=null
   positionScale=maxAbs
  }
 }
 return {positionScale}
}

// Elliptical profile along height, each section is [height, fore radius, width, fore shift, side shift].
export function loft(r:T.Object3D,c:M,sections:number[][],n=24){
 if(compact)n=Math.min(n,12)
 const pos=[],uv=[],indices=[]
 for(let i=0;i<sections.length;i++){
  const [h,a,b,x=0,z=0]=sections[i]
  for(let j=0;j<n;j++){
   let ang=j/n*Math.PI*2;pos.push(x+a*Math.cos(ang),h,z+b*Math.sin(ang));uv.push(j/n,i/(sections.length-1))
   const k=i*n+j,l=i*n+(j+1)%n
   if(i)indices.push(k-n,k,l,l,l-n,k-n)
  }
 }
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals()
 quantizeGeometry(g,{allowPositionScale:false,minCount:0})
 return mesh(r,g,c)
}
// Small cutout decorations can share a vertex-coloured mesh. Send the
// opaque surfaces to the white square on their sheet, including the
// hardware that has to stay at the end of the index buffer.
export const cutoutSheet=new WeakMap<T.Object3D,T.MeshStandardMaterial>()
// web/arena/surfaces.ts may take a part over while it is merged: it writes the
// finish into the geometry and answers with its own material. Without it, or
// for a part that names no finish, nothing changes.
export const finishing:{dress?:(g:T.BufferGeometry,m:T.MeshStandardMaterial,low:boolean)=>T.Material|undefined}={}
const isFence=(r:T.Object3D)=>{for(let q:T.Object3D|null=r;q;q=q.parent)if(q.userData.fence)return true;return false}
function unpackForMerge(g:T.BufferGeometry,name:'position'|'normal'|'uv'|'color'){
 const a=g.attributes[name] as T.BufferAttribute|undefined
 if(!a||!a.isBufferAttribute||a.array instanceof Float32Array)return
 const out=new Float32Array(a.count*a.itemSize)
 if(a.itemSize===2)for(let i=0;i<a.count;i++){out[2*i]=a.getX(i);out[2*i+1]=a.getY(i)}
 else if(a.itemSize===3)for(let i=0;i<a.count;i++){out[3*i]=a.getX(i);out[3*i+1]=a.getY(i);out[3*i+2]=a.getZ(i)}
 else if(a.itemSize===4)for(let i=0;i<a.count;i++){out[4*i]=a.getX(i);out[4*i+1]=a.getY(i);out[4*i+2]=a.getZ(i);out[4*i+3]=a.getW(i)}
 g.setAttribute(name,new T.BufferAttribute(out,a.itemSize))
}
export function bake(r:T.Object3D,vertex=false,cell=0){
 const sheet=vertex?cutoutSheet.get(r):undefined,fence=isFence(r)
 let sets=new Map<T.Material,T.BufferGeometry[]>()
 r.updateWorldMatrix(true,true);let inv=r.matrixWorld.clone().invert()
 r.traverse(object=>{
  if(!(object instanceof T.Mesh)||!object.visible)return
  const m=object.material
  // Merging indexed primitives avoids uploading and shading repeated
  // corners. Don't weld coincident points at material or normal seams.
  const to=new T.Matrix4().multiplyMatrices(inv,object.matrixWorld)
  // Nothing sawn has a perfectly sharp edge. The light it catches shows.
  const e=to.elements,w=[0,1,2].map(i=>Math.hypot(e[4*i],e[4*i+1],e[4*i+2])),thin=Math.min(...w)
  const ease=object.geometry===unit&&vertex&&!compact&&thin>.008&&Math.max(...w)<6
  // A copy of the numbers. clone() would build a cylinder from its measures first and then write over it.
  const g:T.BufferGeometry=ease?eased(w[0],w[1],w[2],Math.min(.007,thin*.22)):new T.BufferGeometry().copy(object.geometry)
  if(ease)to.scale(new T.Vector3(1/w[0],1/w[1],1/w[2]))
  unpackForMerge(g,'position');unpackForMerge(g,'normal');unpackForMerge(g,'uv');unpackForMerge(g,'color')
  if(!g.index)g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i))
  if(vertex)g.setAttribute('along',lengthwise(g,to,g.attributes.position.count))
  g.applyMatrix4(to)
  // A finish brings its own colour in four bytes, so the colour in plain numbers is only written where there is none.
  const own=vertex&&!sheet?finishing.dress?.(g,m,compact):undefined,key=own??(vertex?sheet??plain:m)
  if(!own&&vertex&&!g.userData.preserveTint){
   const {r,g:green,b}=m.color,n=g.attributes.position.count,ink=new Float32Array(n*3);for(let i=0;i<n;i++){ink[3*i]=r;ink[3*i+1]=green;ink[3*i+2]=b}
   g.setAttribute('color',new T.BufferAttribute(ink,3));g.deleteAttribute('uv')
  }
  if(sheet&&m!==sheet)g.setAttribute('uv',new T.BufferAttribute(new Float32Array(g.attributes.position.count*2).fill(.75),2))
  if(!sets.has(key))sets.set(key,[])
  sets.get(key)!.push(g)
 })
 r.clear()
 for(const [key,geos] of sets){
  const geometry=mergeGeometries(geos,false)
  const isSurface='ink' in geometry.attributes
  const q=fence?{positionScale:1}:quantizeGeometry(geometry,{allowPositionScale:false,allowColorNorm:!cell,minCount:1024,maxExtent:24})
  for(const piece of cell?sections(geometry,cell):[geometry]){
   const o=mesh(r,piece,key)
   if(q.positionScale!==1)o.scale.multiplyScalar(q.positionScale)
   if(!fence&&!isSurface)attachShadowLite(o)
  }
  geos.forEach(v=>v.dispose())
 }
 return r
}
const plain=weathered(new T.MeshStandardMaterial({vertexColors:true,roughness:.5}),{splash:true})
// Tack is wiped down before the ring. No soil from the ground, no chips.
const carried=weathered(new T.MeshStandardMaterial({vertexColors:true,roughness:.42}),{chips:0,grime:.12})
plain.userData.kept=carried.userData.kept=true
// Give the pair its own copy of the shared paint, so that whatever is done
// to the tack for the camera or the light leaves the scenery alone.
export function separate(root:T.Object3D){
 root.traverse(o=>{if(o instanceof T.Mesh&&o.material===plain)o.material=carried})
}
export function canvasTexture(w:number,h:number,fn:(ctx:CanvasRenderingContext2D)=>void){
 let c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d')!);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=compact?1:4
 // Who paints nothing yet goes on painting for as long as the place stands: a board of lights.
 return fn.length?squeeze(t):t
}
export function rand(seed=2004){return ()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296}
