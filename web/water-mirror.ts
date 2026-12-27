// A camera below the jump sees the mounted pair through the pool's
// footprint. The asymmetric near plane is the waterline itself. Its
// corners always land on the same four texels, including on camera cuts.
import * as T from 'three'
import {economy} from './lite'
import {headless} from './saddle-view'
import {fordPlane} from './ford-plane'
import type {Renderer} from './render'
import {pairReflection} from './nature/mirror'
import {alone,still} from './view/feed'

type Pool=T.Mesh<T.PlaneGeometry,T.MeshStandardMaterial>

export function poolCamera(camera:T.PerspectiveCamera,pool:Pool,eye:T.Vector3,plane?:ReturnType<typeof fordPlane>){
 const {width,height}=plane??pool.geometry.parameters
 const local=pool.worldToLocal(eye.clone())
 if(plane)local.applyMatrix4(plane.inverse)
 const level=plane?0:.068
 const depth=local.y-level
 if(depth<.035)return false
 const reflected=local.clone().setY(level-depth)
 pool.getWorldQuaternion(camera.quaternion)
 if(plane){
  reflected.applyMatrix4(plane.local)
  camera.quaternion.multiply(new T.Quaternion().setFromRotationMatrix(plane.local))
 }
 camera.position.copy(pool.localToWorld(reflected))
 camera.rotateX(Math.PI/2)
 camera.near=depth
 camera.far=depth+8
 camera.projectionMatrix.makePerspective(-width/2-local.x,width/2-local.x,
  height/2-local.z,-height/2-local.z,depth,depth+8,camera.coordinateSystem)
 camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
 camera.updateMatrixWorld()
 return true
}

export function waterMirror(sc:T.Scene,actor:T.Group,rider:T.Group){
 const pools:Pool[]=[]
 sc.traverse(o=>{if((o.name==='Open water'||o.userData.crossing)&&o instanceof T.Mesh)pools.push(o as Pool)})
 // Rivers, lakes and the strand of a landscape carry one picture of the pair.
 const wild=pairReflection(sc,actor,rider)
 if(!pools.length)return wild
 const camera=new T.PerspectiveCamera()
 const frustum=new T.Frustum(),clip=new T.Matrix4()
 const reflected=new T.Frustum(),body=new T.Sphere(new T.Vector3(),3.6)
 const surfaces=pools.map(pool=>{
  const {position,normal,color}=pool.geometry.attributes
  const plane=pool.userData.crossing?fordPlane(pool.geometry):undefined
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',position)
  geometry.setAttribute('normal',normal)
  geometry.setIndex(pool.geometry.index)
  const uv=new T.BufferAttribute(new Float32Array(position.count*2),2).setUsage(T.DynamicDrawUsage)
  const colour=new T.BufferAttribute(new Float32Array(position.count*4),4).setUsage(T.DynamicDrawUsage)
  geometry.setAttribute('uv',uv)
  geometry.setAttribute('color',colour)
  const target=new T.WebGLRenderTarget(plane?512:384,plane?512:256,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
  const material=new T.MeshBasicMaterial({map:target.texture,vertexColors:true,transparent:true,depthWrite:false,
   polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
  const image=new T.Mesh(geometry,material)
  image.name='Water reflection'
  image.renderOrder=pool.renderOrder+1
  image.visible=false
  pool.add(image)
  // Copy only objects rooted at the crossing. Positions and moving
  // flags share their original geometry, materials and morph weights.
  const copies:T.Mesh[]=[]
  const add=(source:T.Mesh)=>{
   source.updateWorldMatrix(true,false)
   const copy=source.clone(false)
   copy.matrixAutoUpdate=false
   copy.matrix.copy(source.matrixWorld)
   copy.morphTargetInfluences=source.morphTargetInfluences
   copies.push(copy)
  }
  if(plane){
   for(const part of pool.parent!.children)if(part!==pool)
    part.traverse(o=>{if(o instanceof T.Mesh)add(o)})
  }else{
   const bank=pool.parent?.getObjectByName('Water banks')
   if(bank instanceof T.Mesh)add(bank)
  }
  const {width,height}=plane??pool.geometry.parameters
  const p=plane?.positions??position
  const n=new T.Vector3()
  function scatter(eye:T.Vector3){
   const e=pool.worldToLocal(eye.clone())
   if(plane)e.applyMatrix4(plane.inverse)
   const fade=plane?1-T.MathUtils.smoothstep(e.length(),32,52):1
   for(let i=0;i<position.count;i++){
    const x=p.getX(i),z=p.getZ(i),y=p.getY(i)
    const dx=e.x-x,dy=e.y-y,dz=e.z-z
    n.fromBufferAttribute(normal,i)
    if(plane)n.transformDirection(plane.inverse)
    const nx=n.x,nz=n.z
    const cos=Math.min(1,Math.max(0,(dx*nx+dy*n.y+dz*nz)/Math.hypot(dx,dy,dz)))
    const weight=.25+.65*(1-cos)**4
    // Wind and hoof ripples perturb the lookup on both axes. Limit
    // horizontal shifts at grazing incidence to keep the edges dry.
    const sway=Math.min(1.15,.55/Math.max(.15,cos))
    // Project the actual vertex from the reflected eye onto the
    // fitted plane before adding the wave deflection. A deviation
    // of a few centimetres matters near the horse's feet.
    const offset=plane?y/Math.max(.23,e.y+y):0
    const u=x+nx*sway+dx*offset,v=z+nz*sway+dz*offset
    uv.setXY(i,.5+u/width,.5+v/height)
    if(plane)colour.setXYZW(i,.86,.88,.82,weight*fade*Math.max(0,color.getW(i)-.55)*2.2)
    else colour.setXYZW(i,.74,.91,1,weight)
   }
   uv.needsUpdate=colour.needsUpdate=true
  }
  return {pool,image,copies,target,scatter,plane}
 })
 function update(r:Renderer,lens:T.PerspectiveCamera){
  lens.updateMatrixWorld();wild?.update(r,lens)
  frustum.setFromProjectionMatrix(clip.multiplyMatrices(lens.projectionMatrix,lens.matrixWorldInverse),lens.coordinateSystem)
  for(const {pool,image,copies,target,scatter,plane} of surfaces){
   image.visible=false
   pool.updateWorldMatrix(true,false)
   if(plane&&pool.getWorldPosition(body.center).distanceToSquared(lens.position)>52*52)continue
   if(!frustum.intersectsObject(pool)||!poolCamera(camera,pool,lens.position,plane))continue
   if(r.getRenderTarget())continue
   scatter(lens.position)
   // The pond is often in view at the far end of the course. Skip
   // the full skinned draw outside its reflected frustum. Keep the
   // banks moving even before the horse reaches the approach.
   reflected.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),camera.coordinateSystem)
   body.center.copy(actor.position)
   body.center.y+=1.68
   const mounted=actor.visible&&reflected.intersectsSphere(body)
   const visible=rider.visible,masked=!!rider.userData.headless
   const clear=r.getClearColor(Object.assign(new T.Color(),{a:0})),alpha=r.getClearAlpha()
   try{
    if(r instanceof T.WebGLRenderer)r.info.render.frame++
    if(mounted){rider.visible=true;if(masked)headless(rider,false)}
    r.setRenderTarget(target)
    r.setClearColor(0,0)
    const brief=economy(true)
    try{alone(sc,mounted?[...copies,actor]:copies,()=>still(r,()=>r.render(sc,camera)))}finally{economy(brief)}
    image.visible=true
   }finally{
    r.setClearColor(clear,alpha)
    r.setRenderTarget(null)
    if(mounted){rider.visible=visible;if(masked)headless(rider,true)}
   }
  }
 }
 // What is mirrored may still have a shader of its own, such as a flag at a ford. They are made
 // behind the loading screen, not when the first water comes into view.
 function warm(r:Renderer){
  wild?.warm(r)
  const visible=rider.visible,masked=!!rider.userData.headless
  rider.visible=true;if(masked)headless(rider,false)
  try{for(const {copies,target} of surfaces){r.setRenderTarget(target);alone(sc,[...copies,actor],()=>r.compile(sc,camera))}}
  finally{r.setRenderTarget(null);rider.visible=visible;if(masked)headless(rider,true)}
 }
 return {update,warm,dispose(){wild?.dispose();for(const {target} of surfaces)target.dispose()}}
}
