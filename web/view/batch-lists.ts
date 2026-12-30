// WHAT A BATCH SHOWS, WITHOUT ASKING TWICE. three.js finds out for every lens and every map of the sun which parts of a batch
// can be seen. For each part it builds a matrix and moves a sphere by it, though most parts have stood where they are since the
// place was built; and it sends the list to the card each time, because the picture and three maps of the sun write into one and the
// same list in turns. Here the spheres are kept until a part moves, and each lens has a list of its own, which is sent
// when something in it has changed. What is drawn, and in which order, stays as it was (tests/light/batch-lists.test.ts).
import * as T from 'three'
type Lens={list:T.DataTexture,order:Int32Array,starts:Int32Array,counts:Int32Array,count:number,version:number,culls:boolean,sorts:boolean,clear:boolean,proj:Float64Array,view:Float64Array,world:Float64Array,valid:boolean}
type Batch=T.BatchedMesh&{
 _instanceInfo:{visible:boolean,active:boolean,geometryIndex:number}[],_geometryInfo:{start:number,count:number}[]
 _multiDrawStarts:Int32Array,_multiDrawCounts:Int32Array,_multiDrawCount:number,_indirectTexture:T.DataTexture,_matricesTexture:T.DataTexture,_visibilityChanged:boolean
 kept_?:Kept
}
// ball: four numbers for each part, in the space of the batch. stale: from a part that has moved.
type Kept={own:T.DataTexture,ownStarts:Int32Array,ownCounts:Int32Array,lenses:Map<T.Camera,Lens>,ball:Float64Array,stale:Uint8Array,index:T.BufferAttribute|null,step:number,version:number}
const P=T.BatchedMesh.prototype as unknown as Record<string,(...of:never[])=>unknown>
export const before={ask:P.onBeforeRender,room:P.setInstanceCount,end:P.dispose}
const grid=new T.Matrix4(),eye=new T.Vector3(),ahead=new T.Vector3(),ball=new T.Sphere(),frustum=new T.Frustum(),planes=new Float64Array(24)
let depth=new Float64Array(256)
const same16=(a:Float64Array,b:ArrayLike<number>)=>{for(let i=0;i<16;i++)if(a[i]!==b[i])return false;return true}
const copy16=(a:Float64Array,b:ArrayLike<number>)=>{for(let i=0;i<16;i++)a[i]=b[i]}
// three has not sent its own list yet, and one that names only part 0 looks as if it had not changed.
const keep=(o:Batch,n:number)=>o.kept_??=(o._indirectTexture.needsUpdate=true,{own:o._indirectTexture,ownStarts:o._multiDrawStarts,ownCounts:o._multiDrawCounts,lenses:new Map(),ball:new Float64Array(4*n),stale:new Uint8Array(n).fill(1),index:null,step:1,version:1})
// Back to the one list that three knows.
function forget(o:Batch){const k=o.kept_;if(!k)return;o._indirectTexture=k.own;o._multiDrawStarts=k.ownStarts;o._multiDrawCounts=k.ownCounts;for(const l of k.lenses.values())if(l.list!==k.own)l.list.dispose();o.kept_=undefined}
function lensOf(k:Kept,camera:T.Camera,n:number){
 let l=k.lenses.get(camera);if(l)return l
 let list=k.own,starts=k.ownStarts,counts=k.ownCounts
 if(k.lenses.size){const {width,height,data}=k.own.image as unknown as {width:number,height:number,data:Uint32Array};list=new T.DataTexture(new Uint32Array(data.length),width,height,k.own.format as T.PixelFormat,k.own.type);list.needsUpdate=true;starts=new Int32Array(k.ownStarts.length);counts=new Int32Array(k.ownCounts.length)}
 k.lenses.set(camera,l={list,order:Int32Array.from({length:n},(_,i)=>i),starts,counts,count:0,version:-1,culls:false,sorts:false,clear:false,proj:new Float64Array(16),view:new Float64Array(16),world:new Float64Array(16),valid:false});return l
}
function ask(this:Batch,r:T.WebGLRenderer,scene:T.Scene|null,camera:T.Camera,geometry:T.BufferGeometry,material:T.Material){
 const {perObjectFrustumCulled:culls,sortObjects:sorts,_instanceInfo:info,_geometryInfo:shapes}=this,n=info.length
 if(!this._visibilityChanged&&!culls&&!sorts)return
 // What every lens sees alike needs one list, and what somebody sorts in his own way is left to three.
 if(!culls&&!sorts||(this as unknown as {customSort:unknown}).customSort||(camera as T.ArrayCamera).isArrayCamera){forget(this);(before.ask as (...of:unknown[])=>void).call(this,r,scene,camera,geometry,material);return}
 let k=keep(this,n);if(k.stale.length!==n){forget(this);k=keep(this,n)}
 const index=geometry.getIndex();if(index!==k.index){k.index=index;k.step=index?index.array.BYTES_PER_ELEMENT:1;k.version++}
 const l=lensOf(k,camera,n),clear=!!material.transparent
 const proj=camera.projectionMatrix.elements,view=camera.matrixWorldInverse.elements,world=this.matrixWorld.elements
 // Unchanged batch + unchanged camera/world matrices: reuse cached multi-draw buffers in O(1).
 if(l.valid&&!this._visibilityChanged&&l.version===k.version&&l.culls===culls&&l.sorts===sorts&&l.clear===clear&&same16(l.world,world)&&same16(l.view,view)&&same16(l.proj,proj)){
  this._indirectTexture=l.list;this._multiDrawStarts=l.starts;this._multiDrawCounts=l.counts;this._multiDrawCount=l.count;return
 }
 const data=l.list.image.data as unknown as Uint32Array,{ball:b,stale,step}=k,{order,starts,counts}=l
 if(culls){
  frustum.setFromProjectionMatrix(grid.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(this.matrixWorld),camera.coordinateSystem,(camera as unknown as {reversedDepth?:boolean}).reversedDepth)
  for(let i=0;i<6;i++){const {normal:q,constant}=frustum.planes[i];planes[4*i]=q.x;planes[4*i+1]=q.y;planes[4*i+2]=q.z;planes[4*i+3]=constant}
 }
 if(sorts){grid.copy(this.matrixWorld).invert();eye.setFromMatrixPosition(camera.matrixWorld).applyMatrix4(grid);ahead.set(0,0,-1).transformDirection(camera.matrixWorld).transformDirection(grid);if(depth.length<n)depth=new Float64Array(2*n)}
 let count=0,changed=false
 // In the order of the last picture, which is nearly the one that is wanted now. Those that are seen move to the front of it.
 for(let j=0;j<n;j++){
  const i=sorts?order[j]:j,q=info[i];if(!q.visible||!q.active)continue
  const at=4*i
  if(stale[i]){this.getMatrixAt(i,grid);this.getBoundingSphereAt(q.geometryIndex,ball)!.applyMatrix4(grid);b[at]=ball.center.x;b[at+1]=ball.center.y;b[at+2]=ball.center.z;b[at+3]=ball.radius;stale[i]=0}
  const x=b[at],y=b[at+1],z=b[at+2],far=-b[at+3]
  if(culls){let e=0;while(e<24&&planes[e]*x+planes[e+1]*y+planes[e+2]*z+planes[e+3]>=far)e+=4;if(e<24)continue}
  if(!sorts){
   const s=shapes[q.geometryIndex];starts[count]=s.start*step;counts[count]=s.count;if(data[count]!==i){data[count]=i;changed=true}count++;continue}
  const d=(x-eye.x)*ahead.x+(y-eye.y)*ahead.y+(z-eye.z)*ahead.z;depth[i]=clear?-d:d
  order[j]=order[count];order[count++]=i
 }
 if(sorts){
  for(let j=1;j<count;j++){const i=order[j],d=depth[i];let m=j-1;while(m>=0&&(depth[order[m]]>d||depth[order[m]]===d&&order[m]>i)){order[m+1]=order[m];m--}order[m+1]=i}
  for(let j=0;j<count;j++){const i=order[j],s=shapes[info[i].geometryIndex];starts[j]=s.start*step;counts[j]=s.count;if(data[j]!==i){data[j]=i;changed=true}}
 }
 if(changed)l.list.needsUpdate=true
 l.count=count;l.version=k.version;l.culls=culls;l.sorts=sorts;l.clear=clear;l.valid=true;copy16(l.proj,proj);copy16(l.view,view);copy16(l.world,world)
 this._indirectTexture=l.list;this._multiDrawStarts=starts;this._multiDrawCounts=counts;this._multiDrawCount=count;this._visibilityChanged=false
}
P.onBeforeRender=ask as never
P.setInstanceCount=function(this:Batch,...of:never[]){forget(this);return before.room.apply(this,of)} as never
P.dispose=function(this:Batch){forget(this);return before.end.call(this)} as never
// Skip redundant matrix, geometry and visibility writes so unchanged instances never trigger texture uploads or re-culling.
{
 const wasMat=P.setMatrixAt
 P.setMatrixAt=function(this:Batch,id:number,m:T.Matrix4){
  const q=this._instanceInfo?.[id],tex=this._matricesTexture
  if(q?.active&&tex){
   const d=tex.image.data as unknown as Float32Array,e=m.elements,o=id*16
   let same=true;for(let j=0;j<16;j++)if(d[o+j]!==e[j]){same=false;break}
   if(same)return this
  }
  const out=(wasMat as (id:number,m:T.Matrix4)=>unknown).call(this,id,m),k=this.kept_
  if(k){if(id<k.stale.length)k.stale[id]=1;k.version++}
  return out
 } as never
 const wasGeo=P.setGeometryIdAt
 P.setGeometryIdAt=function(this:Batch,id:number,geo:number){
  const q=this._instanceInfo?.[id];if(q?.active&&q.geometryIndex===geo)return this
  const out=(wasGeo as (id:number,geo:number)=>unknown).call(this,id,geo),k=this.kept_
  if(k){if(id<k.stale.length)k.stale[id]=1;k.version++}
  return out
 } as never
 const wasVis=P.setVisibleAt
 P.setVisibleAt=function(this:Batch,id:number,v:boolean){
  const q=this._instanceInfo?.[id];if(q?.active&&q.visible===v)return this
  const out=(wasVis as (id:number,v:boolean)=>unknown).call(this,id,v),k=this.kept_
  if(k)k.version++
  return out
 } as never
 const wasAdd=P.addInstance
 P.addInstance=function(this:Batch,...of:never[]){
  const out=wasAdd.apply(this,of),k=this.kept_
  if(k){const i=out as number;if(i<k.stale.length)k.stale[i]=1;k.version++}
  return out
 } as never
 const wasDel=P.deleteInstance
 P.deleteInstance=function(this:Batch,...of:never[]){
  const out=wasDel.apply(this,of),k=this.kept_
  if(k)k.version++
  return out
 } as never
}
// A shape was changed in place, or all of them have moved up.
for(const name of ['setGeometryAt','optimize']){const was=P[name];P[name]=function(this:Batch,...of:never[]){forget(this);return was.apply(this,of)} as never}
// three.js BatchedMesh._initializeGeometry creates plain BufferAttribute(new Uint16Array(...)), stripping
// Float16BufferAttribute so WebGL reads half-float bit patterns (~15000) as raw integers. Preserve Float16!
{
 const wasInit=P._initializeGeometry
 if(wasInit)P._initializeGeometry=function(this:Batch,reference:T.BufferGeometry){
  const first=!(this as unknown as {_geometryInitialized:boolean})._geometryInitialized
  const out=(wasInit as (r:T.BufferGeometry)=>unknown).call(this,reference)
  if(first)for(const [k,a] of Object.entries(reference.attributes)){
   if(a instanceof T.Float16BufferAttribute||(a as {isFloat16BufferAttribute?:boolean}).isFloat16BufferAttribute){
    const d=this.geometry.getAttribute(k) as T.BufferAttribute|undefined
    if(d)this.geometry.setAttribute(k,new T.Float16BufferAttribute(d.array as Uint16Array,d.itemSize))
   }
  }
  return out
 } as never
}
