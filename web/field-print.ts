import * as T from 'three'
import {groundAt,stepsAt,terrain,type Course} from '../content/courses'
import {relief,type Impression} from './footing'
import {groundNormal} from './ground'
import {wet} from './impacts'
import {clip,rand} from './mesh'

const span=.304
// Evaluate the same open heel and toe shear as the arenas. Tangent
// normals let a track face the actual sun after the horse has turned.
// The texture's +v runs from heel to toe.
export function tread(fore:boolean,low:boolean){
 const n=low?48:96,unit=span/n,r=rand(fore?27001:5791)
 const depth=new Float32Array(n*n)
 const ink=new Uint8Array(n*n*4),normals=new Uint8Array(n*n*4)
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const x=(i+.5-n*.5)*unit,v=(j+.5-n*.5)*unit
  // Firmer ground keeps a shallower impression behind the frog,
  // leaving two separate heel branches on either side of the cleft.
  const heel=1-.84*clip((-v-.013)/.058)*Math.exp(-((x/.033)**2))
  depth[j*n+i]=heel*relief(x,v,fore,.87+.26*r())*(.86+.14*Math.sin(x*121+v*92))
 }
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const k=i+j*n
  const dx=((depth[k-1]||0)-(depth[k+1]||0))/(unit*2)
  const dv=((depth[k-n]||0)-(depth[k+n]||0))/(unit*2)
  const norm=127/Math.hypot(dx,dv,1)
  normals.set([128+dx*norm,128+dv*norm,128+norm,255],4*k)
  const dust=clip(depth[k]*150),cut=clip(Math.hypot(dx,dv)*1.9)*clip(-depth[k]*190)
  const shade=.72+.5*r()
  // The turf is bruised and flattened where the foot rests. The shoe cuts to
  // the damp soil along the wall and leaves crumbs of it on the grass.
  const crumb=dust*(r()<.34?1:.12),alpha=.40*clip(-depth[k]*120)*(.62+.6*r())+.46*cut+.42*crumb
  ink.set([(68-14*cut+44*crumb)*shade,(62-22*cut+26*crumb)*shade,
   (30-4*cut+22*crumb)*shade,255*clip(alpha)],4*k)
 }
 const texture=(data:Uint8Array)=>{
  const map=new T.DataTexture(data,n,n)
  map.generateMipmaps=true;map.needsUpdate=true
  map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter
  map.anisotropy=low?1:4
  return map
 }
 const map=texture(ink),normalMap=texture(normals)
 map.colorSpace=T.SRGBColorSpace
 const mat=new T.MeshStandardMaterial({map,normalMap,transparent:true,depthWrite:false,roughness:.97})
 mat.addEventListener('dispose',()=>normalMap.dispose())
 return mat
}

const up=new T.Vector3(),right=new T.Vector3(),back=new T.Vector3()
export function printFrame(m:Impression,out:T.Matrix4,course?:Course){
 const {x,v,dir}=m,c=Math.cos(dir),s=Math.sin(dir)
 groundNormal(x,v,up)
 // On a bank, a ramp or in a sunken road the ground is not the meadow.
 if(course?.steps){const e=.05,a=(stepsAt(course,x+e,v)-stepsAt(course,x-e,v))/(2*e),b=(stepsAt(course,x,v+e)-stepsAt(course,x,v-e))/(2*e);if(a||b)up.set(up.x/up.y-a,1,up.z/up.y+b).normalize()}
 // Lift the footprint onto the worn strip and match its local slope.
 // Preserve the horizontal heading of the shoe in course coordinates.
 right.set(c,-(c*up.x+s*up.z)/up.y,s).normalize()
 back.crossVectors(right,up)
 const length=1+clip(m.speed/12)*.083+(m.landing?.109:0)
 return out.makeBasis(right,up,back.multiplyScalar(length)).setPosition(x,(course?groundAt(course,x,v):terrain(x,v))+.053,-v)
}

export function fieldPrints(sc:T.Scene,c:Course,low:boolean){
 const capacity=400,counts=[0,0],matrix=new T.Matrix4(),tint=new T.Color()
 const tracks=[false,true].map(fore=>{
  const geo=new T.PlaneGeometry(span,span).rotateX(-Math.PI/2)
  const mesh=new T.InstancedMesh(geo,tread(fore,low),capacity)
  mesh.name=fore?'Fore impressions':'Hind impressions'
  mesh.count=0;mesh.renderOrder=1;mesh.receiveShadow=true;mesh.frustumCulled=false
  mesh.setColorAt(0,tint)
  mesh.instanceColor!.setUsage(T.DynamicDrawUsage)
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  sc.add(mesh)
  return mesh
 })
 function clear(){
  counts.fill(0)
  for(const track of tracks)track.count=0
 }
 function stepAt(m:Impression){
  if(wet(c,m.x,m.v))return
  const i=m.limb%2,track=tracks[i],slot=counts[i]++%capacity
  track.setMatrixAt(slot,printFrame(m,matrix,c))
  track.setColorAt(slot,tint.setScalar((m.landing?.68:.95)+.097*Math.sin(m.tick*7.42)))
  track.count=Math.min(capacity,counts[i])
  track.instanceMatrix.needsUpdate=track.instanceColor!.needsUpdate=true
 }
 return {clear,stepAt}
}
