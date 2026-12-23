// All poles of a ring that can fall become one mesh. Every pole keeps its own
// place in it, so it still falls, rolls and lies where it did. For Performance
// what stands still on the fences becomes one mesh for each paint as well. The
// other presets leave that apart, because there the fences behind the camera
// cost more than the calls.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {onVenue} from '../venue/parts'
type Solid=T.Mesh<T.BufferGeometry,T.Material>
const v=new T.Vector3()
// The parts stay where they are for whoever asks what a fence is made of: the
// painted shadows, the contact at the foot. No camera and no lamp sees them.
const retire=(o:T.Object3D)=>o.layers.disableAll()
// The canopy of an arena changes the paint of a fence after it was built.
// The joined mesh asks a part for its paint and never keeps it.
const follow=(o:T.Mesh,part:Solid)=>Object.defineProperty(o,'material',{get:()=>part.material,set(){},configurable:true,enumerable:true})
const kindOf=(o:Solid)=>[o.material.uuid,o.castShadow,o.receiveShadow,Object.entries(o.geometry.attributes).map(([k,a])=>k+a.itemSize+a.array.constructor.name+a.normalized).sort()].join()
const steady=(o:T.Object3D):o is Solid=>o instanceof T.Mesh&&!(o instanceof T.InstancedMesh)&&o.visible&&!Array.isArray(o.material)&&!o.material.transparent&&!!o.geometry.index&&!Object.keys(o.geometry.morphAttributes).length&&!o.userData.crossing&&o.name!=='Open water'
const sorted=(list:Solid[])=>{const m=new Map<string,Solid[]>();for(const o of list){const k=kindOf(o);m.get(k)?.push(o)??m.set(k,[o])}return [...m.values()]}
function gather(list:Solid[],place:(g:T.BufferGeometry,o:Solid,i:number)=>void){
 const all=list.map((o,i)=>{const g=o.geometry.clone();g.setDrawRange(0,Infinity);place(g,o,i);return g}),out=mergeGeometries(all,false)
 all.forEach(g=>g.dispose());return out
}
const stand=(sc:T.Object3D,o:T.Mesh,parts:Solid[],name:string)=>{follow(o,parts[0]);o.name=name;o.castShadow=parts[0].castShadow;o.receiveShadow=parts[0].receiveShadow;o.matrixAutoUpdate=false;sc.add(o);parts.forEach(retire)}
export function joinFences(sc:T.Object3D,all=true){
 const bones:T.Skeleton[]=[],made:T.Mesh[]=[]
 sc.updateMatrixWorld(true)
 const fixed:Solid[]=[],loose:Solid[]=[],turn=new T.Matrix3()
 for(const fence of sc.children)if(fence.userData.fence)for(const part of fence.children)part.traverse(o=>{if(steady(o))if(part.userData.jumpingPole)loose.push(o);else if(all)fixed.push(o)})
 for(const set of sorted(fixed))if(set.length>1){
  const g=gather(set,(g,o)=>{
   g.applyMatrix4(o.matrixWorld)
   // The way of the grain is a direction too.
   const a=g.getAttribute('along') as T.BufferAttribute|undefined;if(!a)return
   turn.setFromMatrix4(o.matrixWorld);for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix3(turn);a.setXYZ(i,v.x,v.y,v.z)}
  })
  if(!g)continue
  const o=new T.Mesh(g,set[0].material);stand(sc,o,set,'Fences');made.push(o)
 }
 for(const set of sorted(loose))if(set.length>1){
  const g=gather(set,(g,_,i)=>{const n=g.attributes.position.count,which=new Uint16Array(4*n),weight=new Float32Array(4*n);for(let k=0;k<n;k++){which[4*k]=i;weight[4*k]=1}g.setAttribute('skinIndex',new T.BufferAttribute(which,4));g.setAttribute('skinWeight',new T.BufferAttribute(weight,4))})
  if(!g)continue
  // A pole is the only bone of its own wood.
  const o=new T.SkinnedMesh(g,set[0].material);stand(sc,o,set,'Loose poles');o.frustumCulled=false
  const s=new T.Skeleton(set as unknown as T.Bone[],set.map(()=>new T.Matrix4()));o.bind(s,new T.Matrix4());bones.push(s);made.push(o)
 }
 const dispose=()=>{for(const s of bones)s.dispose()}
 return {dispose,take(){dispose();for(const o of made){sc.remove(o);o.geometry.dispose()}}}
}
onVenue('fences in one',({scene,course,low})=>{
 if(course.mode!==0&&course.mode!==3)return
 let one=joinFences(scene,low)
 // The next course in the same ring brings its own fences.
 return {change(){one.take();one=joinFences(scene,low)},dispose:()=>one.dispose()}
})
