import * as T from 'three'
import {engine,type Block,type Engine} from './engine/engine'
import {floorOf} from './engine/render/floor'
import './engine/render/still'

// Narrow the submitted index range without changing the ground used by
// the riding model, survey cameras or ray tests. Ground meshes are direct
// scene children. They receive shadows but do not cast them.
type Run={box:T.Box3,start:number,end:number}
// Animated batches use conservative world envelopes. A skin's raw
// positions are relative to its joints and cannot be culled directly.
const motionRuns=(g:T.BufferGeometry):Run[]|undefined=>g.userData.flagRuns??g.userData.motionRuns

const planesMap=new WeakMap<Engine,Block>()
function planesBlockFor(e:Engine){
 let b=planesMap.get(e)
 if(!b||!b.live)planesMap.set(e,b=e.alloc(192,'render')) // 48 floats (up to 2 views x 6 planes)
 return b
}

// Boxes in one list of plain numbers, and one box for every sixteen that follow each other. A hall has four thousand strips of roof and stand, and one after the other
// they took a millisecond of every picture. Most sixteens lie wholly in the picture or wholly beside it.
// When the C++ engine is active, strips stay resident in WASM memory and cull via 4-wide SIMD (+ parallelFor).
const crew=16
class Boxes{
 private own=new Float64Array(0);private crews=new Float64Array(0);private count=0
 // The planes of what is seen, for a mesh that stands elsewhere: only the distance is another there.
 private readonly planes=new Float64Array(48);private views=0
 private readonly planes32=new Float32Array(48)
 private ox=0;private oy=0;private oz=0
 // Optional resident C++ WASM StripCuller handle.
 private handle=0;private owner:Engine|undefined
 private visBuf:ArrayBuffer|undefined;private visPtr=0;private visView:Uint8Array|undefined

 take(runs:readonly Run[]){
  const n=this.count=runs.length
  const e=engine()
  if(e&&typeof e.x.render_strips_create==='function'&&n>=16){
   if(this.owner!==e){this.free();this.owner=e}
   if(!this.handle)this.handle=e.x.render_strips_create(n)
   if(this.handle){
    const ptr=e.x.render_strips_boxes_ptr(this.handle,n)
    if(ptr){
     const dst=new Float32Array(e.x.memory.buffer as ArrayBuffer,ptr,6*n)
     for(let j=0;j<n;j++){
      const {min,max}=runs[j].box,o=6*j
      dst[o]=min.x;dst[o+1]=min.y;dst[o+2]=min.z;dst[o+3]=max.x;dst[o+4]=max.y;dst[o+5]=max.z
     }
     e.x.render_strips_commit(this.handle,n)
     this.visBuf=undefined;this.visView=undefined
     return
    }
   }
  }
  const m=Math.ceil(n/crew);if(this.own.length<6*n){this.own=new Float64Array(6*n);this.crews=new Float64Array(6*m)}
  const {own,crews}=this
  for(let j=0;j<n;j++){
   const {min,max}=runs[j].box,o=6*j,c=6*Math.floor(j/crew);own[o]=min.x;own[o+1]=min.y;own[o+2]=min.z;own[o+3]=max.x;own[o+4]=max.y;own[o+5]=max.z
   for(let k=0;k<3;k++){crews[c+k]=j%crew?Math.min(crews[c+k],own[o+k]):own[o+k];crews[c+3+k]=j%crew?Math.max(crews[c+3+k],own[o+3+k]):own[o+3+k]}
  }
 }
 look(at:T.Vector3,v0?:T.Frustum,v1?:T.Frustum){
  this.ox=at.x;this.oy=at.y;this.oz=at.z
  let o=0;this.views=0
  if(v0){
   this.views++;const pl=v0.planes
   for(let i=0;i<6;i++){const {normal:n,constant}=pl[i];this.planes32[o]=n.x;this.planes[o++]=n.x;this.planes32[o]=n.y;this.planes[o++]=n.y;this.planes32[o]=n.z;this.planes[o++]=n.z;this.planes32[o]=constant;this.planes[o++]=constant+n.x*at.x+n.y*at.y+n.z*at.z}
  }
  if(v1){
   this.views++;const pl=v1.planes
   for(let i=0;i<6;i++){const {normal:n,constant}=pl[i];this.planes32[o]=n.x;this.planes[o++]=n.x;this.planes32[o]=n.y;this.planes[o++]=n.y;this.planes32[o]=n.z;this.planes[o++]=n.z;this.planes32[o]=constant;this.planes[o++]=constant+n.x*at.x+n.y*at.y+n.z*at.z}
  }
 }
 // 0 outside of all views, 1 cut by the edge of one, 2 wholly inside one.
 private place(b:Float64Array,o:number){
  const p=this.planes;let most=0
  for(let v=0;v<this.views;v++){
   let now=2
   for(let k=24*v,e=k+24;k<e;k+=4){
    const x=p[k],y=p[k+1],z=p[k+2],d=p[k+3]
    if((x>0?b[o+3]:b[o])*x+(y>0?b[o+4]:b[o+1])*y+(z>0?b[o+5]:b[o+2])*z+d<0){now=0;break}
    if(now===2&&(x>0?b[o]:b[o+3])*x+(y>0?b[o+1]:b[o+4])*y+(z>0?b[o+2]:b[o+5])*z+d<0)now=1
   }
   if(now===2)return 2;if(now>most)most=now
  }
  return most
 }
 // Writes 1 for each box that is seen and 0 for the others. Returns whether anything changed.
 seen(to:Uint8Array){
  const e=engine()
  if(this.handle&&this.owner===e&&e){
   const pb=planesBlockFor(e)
   const len=24*this.views
   const pf=pb.f32
   for(let i=0;i<len;i++)pf[i]=this.planes32[i]
   const changed=e.x.render_strips_cull(this.handle,pb.at,this.views,this.ox,this.oy,this.oz)!==0
   if(changed){
    const buf=e.x.memory.buffer as ArrayBuffer,vp=e.x.render_strips_visible_ptr(this.handle)
    if(!this.visView||this.visBuf!==buf||this.visPtr!==vp||this.visView.length<this.count){
     this.visBuf=buf;this.visPtr=vp;this.visView=new Uint8Array(buf,vp,this.count)
    }
    to.set(this.visView)
   }
   return changed
  }
  let changed=false
  for(let c=0,j=0;j<this.count;c++){
   const all=this.place(this.crews,6*c),end=Math.min(this.count,j+crew)
   for(;j<end;j++){const keep=all===1?+(this.place(this.own,6*j)>0):all>>1;if(to[j]!==keep){to[j]=keep;changed=true}}
  }
  return changed
 }
 free(){
  if(this.handle&&this.owner){this.owner.x.render_strips_free?.(this.handle);this.handle=0}
  this.owner=undefined;this.visBuf=undefined;this.visView=undefined
 }
}

const sharedWorld=new T.Box3()
function boxInViews(box:T.Box3,offset:T.Vector3,frustum:T.Frustum,sun?:T.Frustum){
 sharedWorld.copy(box).translate(offset)
 return frustum.intersectsBox(sharedWorld)||!!sun?.intersectsBox(sharedWorld)
}

function strips(source:T.BufferGeometry,court:boolean,step=60){
 const positions=source.attributes.position as T.BufferAttribute,order=source.index!
 const flat=!!positions.isBufferAttribute&&positions.itemSize===3&&!positions.normalized
 const geometry=new T.BufferGeometry()
 for(const [name,attr] of Object.entries(source.attributes))geometry.setAttribute(name,attr)
 // The dressage floor replaces small regions with deformed sand.
 // Keep the original bounding runs even when indices are zeroed out.
 // The replacement patch has its own geometry and stays independent.
 const original=court?source.userData.floorIndex as Uint16Array:undefined
 const data=order.array instanceof Uint32Array?new Uint32Array(order.count):new Uint16Array(order.count)
 const index=new T.BufferAttribute(data,1).setUsage(T.DynamicDrawUsage)
 geometry.setIndex(index)
 // Keep the original triangle order even at the clipped edges of a ditch.
 // One run usually covers ten adjacent grid squares in a single row.
 // The horizon instead uses a strip of six neighbouring longitudes.
 const envelopes=motionRuns(source)
 const runs:Run[]=envelopes??[],point=new T.Vector3()
 const boxes=new Boxes(),visible=new Uint8Array(envelopes?.length??Math.ceil(order.count/step))
 source.addEventListener('dispose',()=>{boxes.free();geometry.dispose()})
 // `read` is the list of triangles that the boxes were measured from, `lastIndex`
 // the one that was handed on. What stands behind the camera is only measured.
 let lastPosition=-1,read=-1,lastIndex=-1,lastCount=-1,seen=-1,moves=0
 return (matrix:T.Matrix4,frustum:T.Frustum,sun?:T.Frustum)=>{
  const count=Math.min(order.count,source.drawRange.count)
  const edited=lastIndex!==order.version
  const rebuild=(!court&&read!==order.version)||(!envelopes&&lastPosition!==positions.version)||lastCount!==count
  // Sand that is pressed in every picture lies under the horse, and the horse is what the lens looks at. To measure all
  // of it again and send a new list took longer than the few triangles beside the picture ever could.
  // Once it lies still for a picture it is measured as before.
  moves=seen>=0&&seen!==positions.version?moves+1:0;seen=positions.version
  if(!envelopes&&moves>3)return source
  if(rebuild){
   const reference=original??order.array
   const all=new T.Box3()
   if(envelopes)for(const run of envelopes)all.union(run.box)
   else for(let i=0,j=0;i<count;i+=step,j++){
    const end=Math.min(i+step,count)
    const run=runs[j]??={start:i,end,box:new T.Box3()}
    run.end=end
    const b=run.box
    b.makeEmpty()
    if(flat){
     // The sand near the horse moves in every picture. Plain numbers leave nothing for the collector.
     const l=positions.array;let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity
     for(let n=i;n<end;n++){const k=3*reference[n],x=l[k],y=l[k+1],z=l[k+2];if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;if(z<z0)z0=z;if(z>z1)z1=z}
     b.min.set(x0,y0,z0);b.max.set(x1,y1,z1)
    }else for(let n=i;n<end;n++)b.expandByPoint(point.fromBufferAttribute(positions,reference[n]))
    all.union(b)
   }
   if(!envelopes)runs.length=Math.ceil(count/step)
   geometry.boundingBox=all
   geometry.boundingSphere=all.getBoundingSphere(new T.Sphere())
   lastPosition=positions.version;lastCount=count;read=order.version
   visible.fill(2);boxes.take(runs)
  }
  // All tiles are translations. Transform their bounding boxes alone,
  // leaving vertex coordinates and normals identical to the full mesh.
  point.setFromMatrixPosition(matrix)
  if(!boxInViews(geometry.boundingBox!,point,frustum,sun))return null
  boxes.look(point,frustum,sun)
  const changed=boxes.seen(visible)||edited
  lastIndex=order.version
  if(changed){
   let length=0
   for(let j=0;j<runs.length;j++)if(visible[j]){
    const {start,end}=runs[j]
    index.array.set(order.array.subarray(start,end),length)
    length+=end-start
   }
   geometry.setDrawRange(0,length)
   if(length){
    index.clearUpdateRanges();index.addUpdateRange(0,length);index.needsUpdate=true
   }
  }
  return geometry.drawRange.count?geometry:null
 }
}

// While a picture is drawn, the big surfaces have only the triangles that its own lens sees. Whoever looks another way in the middle of it, such as a pond
// that takes a picture of what stands round it, gets them whole: with the sky cut to the view of the rider, water mirrored a black one.
type UndoList={meshes:T.Mesh[],sources:T.BufferGeometry[],count:number}
const cut=new Set<UndoList>()
export function whole(draw:()=>void){
 const kept:{mesh:T.Mesh,geometry:T.BufferGeometry,visible:boolean}[]=[]
 for(const u of cut)for(let i=0;i<u.count;i++){
  const mesh=u.meshes[i],source=u.sources[i]
  kept.push({mesh,geometry:mesh.geometry,visible:mesh.visible})
  mesh.geometry=source;mesh.visible=true
 }
 try{draw()}finally{for(let i=0;i<kept.length;i++){const k=kept[i];k.mesh.geometry=k.geometry;k.mesh.visible=k.visible}}
}
export function surfaceView(){
 const cache=new WeakMap<T.BufferGeometry,ReturnType<typeof strips>>()
 const undo:UndoList={meshes:[],sources:[],count:0};cut.add(undo)
 const clip=new T.Matrix4(),frustum=new T.Frustum()
 function selectMesh(mesh:T.Mesh,matrix:T.Matrix4,step?:number,sun?:T.Frustum){
  // The engine chooses among its pieces by itself.
  if(mesh.pieces)return
  const m=matrix.elements
  if(m[0]!==1||m[5]!==1||m[10]!==1||m[1]||m[2]||m[4]||m[6]||m[8]||m[9])return
  const source=mesh.geometry as T.BufferGeometry
  if(!source.index||source.drawRange.start)return
  let select=cache.get(source)
  if(!select){const court=mesh.userData.groundGrid==='court';select=court&&floorOf(source)||strips(source,court,step);cache.set(source,select)}
  const active=select(matrix,frustum,sun)
  const k=undo.count++;undo.meshes[k]=mesh;undo.sources[k]=source
  if(active)mesh.geometry=active
  else mesh.visible=false
 }
 function begin(scene:T.Scene,camera:T.PerspectiveCamera,ground=true,gpu=false){
  camera.updateMatrixWorld()
  frustum.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),camera.coordinateSystem)
  const children=scene.children
  for(let ci=0;ci<children.length;ci++){
   const obj=children[ci]
   if(!obj.visible)continue
   // Both paths skip off-camera sky and animated batches at all detail
   // levels. Keep the light view for the gallery shadows below.
   if(gpu&&!obj.userData.gallerySeats&&!obj.userData.galleryShell&&!obj.userData.groundGrid&&!obj.userData.horizon&&
     !(obj instanceof T.Mesh&&motionRuns(obj.geometry)))continue
   if(obj.userData.gallerySeats){
    // The roof trusses can cast onto the track even when the roof
    // itself lies outside the lens. Retain the union of both views.
    let lamp:T.DirectionalLight|undefined,lightCount=0
    for(let li=0;li<children.length;li++){
     const c=children[li]
     if(c instanceof T.DirectionalLight&&c.castShadow){lamp=c;lightCount++}
    }
    if(lightCount!==1||!lamp)continue
    lamp.updateWorldMatrix(true,false)
    lamp.target.updateWorldMatrix(true,false)
    lamp.shadow.updateMatrices(lamp)
    const sun=lamp.shadow.getFrustum()
    obj.updateWorldMatrix(true,true)
    const parts=obj.children
    for(let pi=0;pi<parts.length;pi++){
     const part=parts[pi]
     if(part instanceof T.Mesh&&part.visible)
      selectMesh(part,part.matrixWorld,72,sun)
    }
   }else if(obj.userData.galleryShell){
    // Projected gallery lighting is baked before play. These sections
    // share one large vertex pool. Cull only consecutive groups of
    // triangles on the fixed, non-shadow-casting architectural shell.
    obj.updateWorldMatrix(true,true)
    const bays=obj.children
    for(let bi=0;bi<bays.length;bi++){
     const bay=bays[bi]
     if(bay instanceof T.Mesh&&bay.visible&&!bay.castShadow)
      selectMesh(bay,bay.matrixWorld,72)
    }
   }else if(obj.userData.horizon){
    // Use the translated sky group for this camera only. The relay
    // and the main camera have independent views of the same hills.
    obj.updateWorldMatrix(true,true)
    const bands=obj.children
    for(let bi=0;bi<bands.length;bi++){
     const band=bands[bi]
     if(band instanceof T.Mesh&&band.visible&&!band.castShadow&&band.userData.meridian)
      selectMesh(band,band.matrixWorld,6*band.userData.meridian)
     else if(band instanceof T.Mesh&&band.visible&&!band.castShadow&&(band.userData.cloudDome||band.userData.treeline))
      selectMesh(band,band.matrixWorld,48)
    }
   }else if(obj instanceof T.Mesh&&!obj.castShadow&&motionRuns(obj.geometry)){
    obj.updateMatrix()
    selectMesh(obj,obj.matrix)
   }else if(obj instanceof T.Mesh&&!obj.castShadow&&(ground&&obj.userData.groundGrid||obj.userData.groundGrid==='court')){
    // The floor of a sand ring is worth it in every quality: few triangles take half the time to paint (engine/render/floor.h).
    obj.updateMatrix()
    selectMesh(obj,obj.matrix)
   }
  }
 }
 function end(){
  for(let i=0;i<undo.count;i++){
   const mesh=undo.meshes[i]
   mesh.geometry=undo.sources[i];mesh.visible=true
  }
  undo.count=0
 }
 return {begin,end}
}
