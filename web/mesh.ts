import * as T from 'three'
import {sections} from './batches'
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
let compact=false
// Geometry choice is scoped to synchronous scene assembly. Physics has no graphics dependency.
export function withDetail<T>(low:boolean,build:()=>T){
 const prior=compact
 try{compact=low;return build()}finally{compact=prior}
}
export function box(r:T.Object3D,c:M,x:number,y:number,z:number,w:number,h:number,d:number){
 let o=mesh(r,unit,c,x,y,z);o.scale.set(w,h,d);return o
}
export function oval(r:T.Object3D,c:M,x:number,y:number,z:number,w:number,h:number,d:number){
 let o=mesh(r,compact?smallBall:ball,c,x,y,z);o.scale.set(w,h,d);return o
}
export function hoop(r:T.Object3D,c:M,x:number,y:number,z:number,rad:number,thick:number){
 return mesh(r,new T.TorusGeometry(rad,thick,compact?5:8,compact?16:32),c,x,y,z)
}
export function rod(r:T.Object3D,c:M,a:T.Vector3,b:T.Vector3,w:number,w2=w,n=12){
 const v=b.clone().sub(a),o=mesh(r,new T.CylinderGeometry(w2,w,v.length(),compact?Math.min(n,7):n),c)
 o.position.copy(a).lerp(b,.5);o.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());return o
}
export function curve(r:T.Object3D,c:M,pts:number[][],t:number,s=12,n=7){
 return mesh(r,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p))),compact?Math.max(5,Math.round(s*.68)):s,t,compact?Math.min(4,n):n),c)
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
export function bake(r:T.Object3D,vertex=false,cell=0){
 const sheet=vertex?cutoutSheet.get(r):undefined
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
  for(const piece of cell?sections(geometry,cell):[geometry])mesh(r,piece,key)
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
