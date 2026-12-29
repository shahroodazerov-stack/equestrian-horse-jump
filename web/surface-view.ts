import * as T from 'three'
import {floorOf} from './engine/render/floor'

// Narrow the submitted index range without changing the ground used by
// the riding model, survey cameras or ray tests. Ground meshes are direct
// scene children. They receive shadows but do not cast them.
type Run={box:T.Box3,start:number,end:number}
// Animated batches use conservative world envelopes. A skin's raw
// positions are relative to its joints and cannot be culled directly.
const motionRuns=(g:T.BufferGeometry):Run[]|undefined=>g.userData.flagRuns??g.userData.motionRuns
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
 source.addEventListener('dispose',()=>geometry.dispose())
 // Keep the original triangle order even at the clipped edges of a ditch.
 // One run usually covers ten adjacent grid squares in a single row.
 // The horizon instead uses a strip of six neighbouring longitudes.
 const envelopes=motionRuns(source)
 const runs:Run[]=envelopes??[],point=new T.Vector3(),world=new T.Box3()
 const visible=new Uint8Array(envelopes?.length??Math.ceil(order.count/step))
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
   visible.fill(2)
  }
  // All tiles are translations. Transform their bounding boxes alone,
  // leaving vertex coordinates and normals identical to the full mesh.
  point.setFromMatrixPosition(matrix)
  const inside=(box:T.Box3)=>{
   world.copy(box).translate(point)
   return frustum.intersectsBox(world)||!!sun?.intersectsBox(world)
  }
  if(!inside(geometry.boundingBox!))return null
  let changed=edited
  lastIndex=order.version
  for(let j=0;j<runs.length;j++){
   const keep=Number(inside(runs[j].box))
   if(visible[j]!==keep){visible[j]=keep;changed=true}
  }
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
const cut=new Set<{mesh:T.Mesh,source:T.BufferGeometry}[]>()
export function whole(draw:()=>void){
 const kept=[...cut].flat().map(({mesh,source})=>{const was={mesh,geometry:mesh.geometry,visible:mesh.visible};mesh.geometry=source;mesh.visible=true;return was})
 try{draw()}finally{for(const {mesh,geometry,visible} of kept){mesh.geometry=geometry;mesh.visible=visible}}
}
export function surfaceView(){
 const cache=new WeakMap<T.BufferGeometry,ReturnType<typeof strips>>()
 const undo:{mesh:T.Mesh,source:T.BufferGeometry}[]=[];cut.add(undo)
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
  undo.push({mesh,source})
  if(active)mesh.geometry=active
  else mesh.visible=false
 }
 function begin(scene:T.Scene,camera:T.PerspectiveCamera,ground=true,gpu=false){
  camera.updateMatrixWorld()
  frustum.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),camera.coordinateSystem)
  for(const obj of scene.children){
   if(!obj.visible)continue
   // Both paths skip off-camera sky and animated batches at all detail
   // levels. Keep the light view for the gallery shadows below.
   if(gpu&&!obj.userData.gallerySeats&&!obj.userData.galleryShell&&!obj.userData.groundGrid&&!obj.userData.horizon&&
     !(obj instanceof T.Mesh&&motionRuns(obj.geometry)))continue
   if(obj.userData.gallerySeats){
    // The roof trusses can cast onto the track even when the roof
    // itself lies outside the lens. Retain the union of both views.
    const lights=scene.children.filter((o):o is T.DirectionalLight=>o instanceof T.DirectionalLight&&o.castShadow)
    if(lights.length!==1)continue
    const lamp=lights[0]
    lamp.updateWorldMatrix(true,false)
    lamp.target.updateWorldMatrix(true,false)
    lamp.shadow.updateMatrices(lamp)
    const sun=lamp.shadow.getFrustum()
    obj.updateWorldMatrix(true,true)
    for(const part of obj.children){
     if(part instanceof T.Mesh&&part.visible)
      selectMesh(part,part.matrixWorld,72,sun)
    }
   }else if(obj.userData.galleryShell){
    // Projected gallery lighting is baked before play. These sections
    // share one large vertex pool. Cull only consecutive groups of
    // triangles on the fixed, non-shadow-casting architectural shell.
    obj.updateWorldMatrix(true,true)
    for(const bay of obj.children){
     if(bay instanceof T.Mesh&&bay.visible&&!bay.castShadow)
      selectMesh(bay,bay.matrixWorld,72)
    }
   }else if(obj.userData.horizon){
    // Use the translated sky group for this camera only. The relay
    // and the main camera have independent views of the same hills.
    obj.updateWorldMatrix(true,true)
    for(const band of obj.children){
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
  for(const {mesh,source} of undo){mesh.geometry=source;mesh.visible=true}
  undo.length=0
 }
 return {begin,end}
}
