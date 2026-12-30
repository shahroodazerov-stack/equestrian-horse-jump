// THE FLOOR OF A SAND RING IN AS FEW TRIANGLES AS IT NEEDS (engine/render/floor.h). footing.ts builds it as a net and
// takes squares out where hooves have pressed the sand. That net stays what everybody else works with. Only what the
// card is given is another list: large squares where the floor is even, small ones where it is not, and what lies
// behind the lens left out.
import * as T from 'three'
import {engine} from '../engine'
declare module '../engine'{interface Exports{
 render_floor_make(across:number,down:number,place:number,shade:number,wrong:number):number
 render_floor_free(floor:number):void
 render_floor_hole(floor:number,square:number,open:number):void
 render_floor_choose(floor:number,planes:number,count:number,more:number):number
}}
export const floorView={
 wrong:.008,  // of the shade on its corners: two steps of a screen at the worst place, on sand that is rough anyway
 more:3       // metres at the sides, so that a lens that turns does not need a new list every time
}
type View=(matrix:T.Matrix4,frustum:T.Frustum)=>T.BufferGeometry|null
// Nothing when this is no such floor, or without the engine: then the caller does what he did before.
export function floorOf(source:T.BufferGeometry):View|undefined{
 const e=engine(),order=source.index,p=source.attributes.position as T.BufferAttribute,colour=source.attributes.color as T.BufferAttribute|undefined
 const {widthSegments:nx,heightSegments:nz}=(source as T.PlaneGeometry).parameters??{},all=source.userData.floorIndex as ArrayLike<number>|undefined
 if(!e||!order||!all||!colour||!nx||!nz||p.count!==(nx+1)*(nz+1)||all.length!==nx*nz*6||!p.isBufferAttribute||!colour.isBufferAttribute)return
 const last=p.count-1,row=nx+1,at=new T.Vector3().fromBufferAttribute(p,0),right=new T.Vector3().fromBufferAttribute(p,1).sub(at),ahead=new T.Vector3().fromBufferAttribute(p,row).sub(at)
 // Level, and as regular as it says.
 const far=new T.Vector3().fromBufferAttribute(p,last),should=at.clone().addScaledVector(right,nx).addScaledVector(ahead,nz)
 if(far.distanceTo(should)>.01||all[0]!==0||all[1]!==row||all[2]!==1)return
 const geometry=new T.BufferGeometry(),open=new Uint8Array(nx*nz),plane=new T.Vector3()
 for(const [name,a] of Object.entries(source.attributes))geometry.setAttribute(name,a)
 const list=order.array instanceof Uint32Array?new Uint32Array(all.length):new Uint16Array(all.length),index=new T.BufferAttribute(list,1).setUsage(T.DynamicDrawUsage)
 index.name='Floor';geometry.setIndex(index)
 if(!source.boundingSphere)source.computeBoundingSphere()
 geometry.boundingSphere=source.boundingSphere;geometry.boundingBox=source.boundingBox
 let floor=0,shade=-1,holes=-1
 const planes=e.alloc(6*16,'render'),free=()=>{if(floor)e.x.render_floor_free(floor);floor=0}
 // Reuse one heap view (refreshed only when WASM memory grows) and one update-range record so each frame allocates zero bytes.
 let heapBuf:ArrayBufferLike|undefined,heapU32:Uint32Array|undefined
 const u32=()=>{const b=e.x.memory.buffer;if(b!==heapBuf){heapBuf=b;heapU32=new Uint32Array(b)}return heapU32!}
 const range={start:0,count:0}
 function make(){
  free()
  const room=e!.alloc(4*(9+p.count),'render'),n=room.f32
  n[0]=at.x;n[1]=at.y;n[2]=at.z;n[3]=right.x;n[4]=right.y;n[5]=right.z;n[6]=ahead.x;n[7]=ahead.y;n[8]=ahead.z
  // Its three colours carry the same number as a rule. Light through coloured glass would not, so the brightness counts.
  for(let i=0;i<p.count;i++)n[9+i]=.2126*colour!.getX(i)+.7152*colour!.getY(i)+.0722*colour!.getZ(i)
  floor=e!.run(x=>x.render_floor_make(nx,nz,room.at,room.at+36,floorView.wrong));room.free()
  open.fill(0);holes=-1;shade=colour!.version
 }
 source.addEventListener('dispose',()=>{free();planes.free();geometry.dispose()})
 return (matrix,frustum)=>{
  if(shade!==colour.version||!floor)make()
  if(holes!==order.version){
   holes=order.version
   // A square that was taken out has the same corner three times.
   const a=order.array;for(let q=0,k=0;q<open.length;q++,k+=6){const now=a[k]===a[k+1]?1:0;if(open[q]!==now){open[q]=now;e.x.render_floor_hole(floor,q,now)}}
  }
  const to=planes.f32;plane.setFromMatrixPosition(matrix)
  for(let i=0;i<6;i++){const f=frustum.planes[i],fn=f.normal,o=4*i;to[o]=fn.x;to[o+1]=fn.y;to[o+2]=fn.z;to[o+3]=f.constant+fn.x*plane.x+fn.y*plane.y+fn.z*plane.z}
  const ptr=e.x.render_floor_choose(floor,planes.at,6,floorView.more)
  const w=u32(),o=ptr>>>2,from=w[o],count=w[o+1],fresh=w[o+4]
  if(fresh&255){
   const src=from>>>2
   for(let i=0;i<count;i++)list[i]=w[src+i]
   geometry.setDrawRange(0,count)
   if(count){range.count=count;index.updateRanges.length=1;index.updateRanges[0]=range;index.needsUpdate=true}
  }
  return count?geometry:null
 }
}
