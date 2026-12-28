// What a rider can make out from the ring. The rail is as near as a camera
// comes to all that is built outside it, so whatever is too small to see from
// there is left out before the parts are merged, and what is a few pixels wide
// gets by with fewer sides.
import * as T from 'three'
import {floorAt} from '../../content/small'
const {hypot,max,min,abs,floor}=Math
// Angle of one pixel at the size each setting draws in.
const pixel={low:.00135,high:.00088}
const plain=new T.BoxGeometry()
const size=new T.Vector3(),mid=new T.Vector3(),box=new T.Box3(),scale=new T.Vector3(),own=new T.Matrix4()
// near: metres from the ring that a camera of the show may come to its things.
export function glance(root:T.Object3D,low:boolean,near=4,ring=floorAt()){
 const X=ring.half-1,far=ring.north-1,gate=ring.south+8,px=low?pixel.low:pixel.high,bars=new Map<string,T.BufferGeometry>()
 root.updateWorldMatrix(true,true)
 root.traverse(o=>{
  if(!(o instanceof T.Mesh)||!o.visible||o instanceof T.InstancedMesh||o.userData.glazed)return
  const g=o.geometry as T.BufferGeometry;if(!g.boundingBox)g.computeBoundingBox()
  box.copy(g.boundingBox!);box.getSize(size).multiply(scale.setFromMatrixScale(o.matrixWorld));box.getCenter(mid).applyMatrix4(o.matrixWorld)
  const [,b,a]=[size.x,size.y,size.z].sort((p,q)=>p-q),away=max(near,hypot(max(0,abs(mid.x)-X),max(0,mid.z>0?mid.z-gate:-far-mid.z),mid.y>12?mid.y-6:0)-a/2),one=px*away
  if(b<one*.9||a*b<one*one*6){o.visible=false;return}
  // The rounded edge of a board is seven millimetres at most, of a baluster
  // four. Where that is under a pixel twelve triangles do for forty-four.
  if(g.type==='BoxGeometry'&&one>.9*min(.007,.22*min(size.x,size.y,size.z))&&abs(size.x-scale.x)+abs(size.y-scale.y)+abs(size.z-scale.z)<1e-6){o.geometry=plain;return}
  const c=g as T.CylinderGeometry
  if(c.type!=='CylinderGeometry'||b>one*14)return
  const p=c.parameters,n=b<one*5?4:6;if(p.radialSegments<=n)return
  const key=[p.radiusTop,p.radiusBottom,p.height,n].map(v=>v.toFixed(4)).join();let thin=bars.get(key)
  if(!thin)bars.set(key,thin=new T.CylinderGeometry(p.radiusTop,p.radiusBottom,p.height,n,1,b<one*4))
  o.geometry=thin
 })
 return root
}
// By day the shadow of all that stands outside the rail is in the map of the
// whole arena. The map that travels with the horse, drawn for every picture,
// need not hold it a second time.
export function outside(root:T.Object3D,ring=floorAt()){
 const X=ring.half-1,far=ring.north-1,near=ring.south-1
 root.updateWorldMatrix(true,true)
 root.traverse(o=>{
  if(!(o instanceof T.Mesh)||!o.castShadow)return
  const g=o.geometry as T.BufferGeometry
  if(!g.boundingBox)g.computeBoundingBox()
  // Clear of the ring by more than a stride: nothing there is touched by a hoof.
  const clear=(m:T.Matrix4)=>{box.copy(g.boundingBox!).applyMatrix4(m);return max(box.min.x-X,-X-box.max.x,box.min.z-near,-far-box.max.z)>1.4}
  let all=!g.boundingBox!.isEmpty()
  if(o instanceof T.InstancedMesh){all=all&&o.count>0&&o.count<400;for(let i=0;i<o.count&&all;i++){o.getMatrixAt(i,own);all=clear(own.premultiply(o.matrixWorld))}}else all=all&&clear(o.matrixWorld)
  if(all)o.castShadow=false
 })
}
// A second, lighter set of triangles over the same corners, for the shadow alone. It lies
// behind the first one in the index, so it costs neither a mesh nor a call.
export function shadeOf(g:T.BufferGeometry,idx:number[],cast:number[]){
 // Where little is saved a second set would only fill the memory.
 if(!cast.length||cast.length>idx.length*.8){g.setIndex(idx);return}
 const n=g.attributes.position.count,all=n>65535?new Uint32Array(idx.length+cast.length):new Uint16Array(idx.length+cast.length);all.set(idx);all.set(cast,idx.length)
 g.setIndex(new T.BufferAttribute(all,1));g.setDrawRange(0,idx.length);g.userData.shade=[idx.length,cast.length]
}
// The same for work that is already one lump: of a stair the lamp needs treads, risers and
// cheeks, not the round of each nosing. What is smaller than `area` throws no shadow.
export function coarse<M extends T.Mesh>(m:M,area:number):M{
 const g=m.geometry as T.BufferGeometry,p=g.attributes.position,n=g.index?g.index.count:p.count;if(n<9000||g.userData.shade)return m
 const all=g.index?Array.from(g.index.array):Array.from({length:n},(_,i)=>i),cast:number[]=[],a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
 for(let i=0;i<n;i+=3){a.fromBufferAttribute(p,all[i]);b.fromBufferAttribute(p,all[i+1]).sub(a);c.fromBufferAttribute(p,all[i+2]).sub(a);if(b.cross(c).length()>2*area)cast.push(all[i],all[i+1],all[i+2])}
 shadeOf(g,all,cast);return m
}
// What is one mesh for the whole ring is drawn into the map that travels with
// the horse only as far as it can fall into it. Across the way of the light the
// map is a band of thirty metres at any height, so the triangles are sorted
// along that line the first time they are drawn, and later one run of them will do.
export function strips<M extends T.Mesh>(m:M,step=4):M{
 const g=m.geometry as T.BufferGeometry,index=g.index;if(!index)return m
 const [first,many]=(g.userData.shade as [number,number]|undefined)??[0,index.count],whole=()=>g.userData.shade?g.setDrawRange(0,first):g.setDrawRange(0,Infinity)
 if(many<6000){if(g.userData.shade){m.onBeforeShadow=()=>g.setDrawRange(first,many);m.onAfterShadow=whole}return m}
 const across=new T.Vector3(),now=new T.Vector3(),a=new T.Vector3(),rows=80,from=-rows*step/2,starts=new Uint32Array(rows+1)
 const row=(u:number)=>max(0,min(rows-1,floor((u-from)/step)))
 let sorts=0
 const sort=()=>{
  const p=g.attributes.position,old=index.array.slice(first,first+many),n=many/3,of=new Uint8Array(n);starts.fill(0)
  for(let i=0;i<n;i++){const r=row(a.fromBufferAttribute(p,old[3*i]).applyMatrix4(m.matrixWorld).dot(across));of[i]=r;starts[r+1]++}
  for(let r=0;r<rows;r++)starts[r+1]+=starts[r]
  const at=starts.slice();for(let i=0;i<n;i++){const k=3*at[of[i]]++;for(let j=0;j<3;j++)index.array[first+k+j]=old[3*i+j]}
  // The triangles are the same, only in another order.
  g.userData.sorted=true;index.needsUpdate=true
 }
 m.onBeforeShadow=(_r,_o,_eye,lamp)=>{
  const {left,right}=lamp as T.OrthographicCamera;if(!(right-left<60)||sorts>4){g.setDrawRange(first,many);return}
  now.setFromMatrixColumn(lamp.matrixWorld,0)
  // The sun of a class stands still. A lamp that wanders gets the whole of it.
  if(!sorts||now.dot(across)<.99999){across.copy(now);sort();if(sorts++){g.setDrawRange(first,many);return}}
  const mid=a.setFromMatrixPosition(lamp.matrixWorld).dot(across)
  // A triangle is filed under its first corner: one strip more on each side.
  const r0=max(0,row(mid+left)-1),r1=min(rows-1,row(mid+right)+1);g.setDrawRange(first+3*starts[r0],3*(starts[r1+1]-starts[r0]))
 }
 m.onAfterShadow=whole
 return m
}
