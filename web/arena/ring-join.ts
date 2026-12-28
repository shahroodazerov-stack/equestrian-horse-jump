// All poles of a ring that can fall become one mesh. Every pole keeps its own
// place in it, so it still falls, rolls and lies where it did. For Performance
// what stands still on the fences becomes one mesh for each paint as well. The
// other presets leave that apart, because there the fences behind the camera
// cost more than the calls.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {onVenue} from '../venue/parts'
import {strips} from './glance'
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
const settled=(turn:T.Matrix3)=>(g:T.BufferGeometry,o:Solid)=>{
 g.applyMatrix4(o.matrixWorld);turn.setFromMatrix4(o.matrixWorld)
 // The way of the grain is a direction too.
 for(const name of ['along','lay']){
  const a=g.getAttribute(name) as T.BufferAttribute|undefined;if(!a)continue
  for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix3(turn);if(name==='lay')v.normalize();a.setXYZ(i,v.x,v.y,v.z)}
 }
}
// On Performance all that is built of the stands and of the show village is one
// mesh for each paint. Cells of one building share their corners: they are put
// together again first, so that no corner is stored twice.
export function joinStands(sc:T.Object3D){
 sc.updateMatrixWorld(true)
 const list:Solid[]=[],turn=new T.Matrix3()
 sc.traverse(root=>{if(root.name==='Grandstand frame'||root.name==='Show village'||root.userData.gallerySeats)root.traverse(o=>{
  if(steady(o)&&!(o instanceof T.SkinnedMesh)&&!o.name&&o.layers.mask&&(o.geometry.attributes.lay||o.geometry.attributes.along)&&!list.includes(o))list.push(o)})})
 for(const set of sorted(list))if(set.length>1){
  const homes=new Map<unknown,Solid[]>();for(const o of set){const k=o.geometry.attributes.position;homes.get(k)?.push(o)??homes.set(k,[o])}
  const whole=[...homes.values()].map(q=>{if(q.length<2)return q[0]
   const g=new T.BufferGeometry();for(const [n,a] of Object.entries(q[0].geometry.attributes))g.setAttribute(n,a)
   g.setIndex(q.flatMap(o=>Array.from(o.geometry.index!.array)));const o=new T.Mesh(g,q[0].material) as Solid;o.matrixWorld.copy(q[0].matrixWorld);return o})
  const g=gather(whole,settled(turn));if(!g)continue
  stand(sc,strips(new T.Mesh(g,set[0].material)),set,'Stands in one')
 }
}
// A pole throws the shadow of a stick with eight sides, on corners that it has already. What
// is not round and thin, a gate or a plank, keeps all of its own.
function sticks(list:Solid[]){
 const out:number[]=[];let base=0,saved=false
 for(const {geometry:g} of list){
  const p=g.attributes.position,full=g.index!;if(!g.boundingBox)g.computeBoundingBox()
  const lo=g.boundingBox!.min.toArray(),hi=g.boundingBox!.max.toArray(),size=hi.map((h,i)=>h-lo[i]),L=size.indexOf(Math.max(...size)),[A,B]=[0,1,2].filter(i=>i!==L),thick=Math.max(size[A],size[B])
  if(size[L]<1.5||thick>.16||Math.min(size[A],size[B])<.6*thick||full.count<200)for(let i=0;i<full.count;i++)out.push(base+full.getX(i))
  else{
   const ends=[lo[L],hi[L]].map((end,e)=>Array.from({length:8},(_,k)=>{const a=k*Math.PI/4,c=Math.cos(a),s=Math.sin(a);let best=0,far=-1e9;for(let i=0;i<p.count;i++){const d=c*p.getComponent(i,A)+s*p.getComponent(i,B)-2*Math.abs(p.getComponent(i,L)-end)-(e?0:1e-6);if(d>far){far=d;best=i}}return base+best})),turn=(B-A+3)%3===1===(L===(B+1)%3)
   for(let k=0;k<8;k++){const a=ends[0][k],b=ends[0][(k+1)%8],c=ends[1][k],d=ends[1][(k+1)%8];turn?out.push(a,b,c,b,d,c):out.push(a,c,b,b,c,d)}
   saved=true
  }
  base+=p.count
 }
 return saved?new T.BufferAttribute(new Uint32Array(out),1):undefined
}
export function joinFences(sc:T.Object3D,all=true){
 const bones:T.Skeleton[]=[],made:T.Mesh[]=[]
 sc.updateMatrixWorld(true)
 const fixed:Solid[]=[],loose:Solid[]=[],turn=new T.Matrix3()
 for(const fence of sc.children)if(fence.userData.fence)for(const part of fence.children)part.traverse(o=>{if(steady(o))if(part.userData.jumpingPole)loose.push(o);else if(all)fixed.push(o)})
 for(const set of sorted(fixed))if(set.length>1){
  const g=gather(set,settled(turn))
  if(!g)continue
  const o=strips(new T.Mesh(g,set[0].material));stand(sc,o,set,'Fences');made.push(o)
 }
 for(const set of sorted(loose))if(set.length>1){
  const g=gather(set,(g,_,i)=>{const n=g.attributes.position.count,which=new Uint16Array(4*n),weight=new Float32Array(4*n);for(let k=0;k<n;k++){which[4*k]=i;weight[4*k]=1}g.setAttribute('skinIndex',new T.BufferAttribute(which,4));g.setAttribute('skinWeight',new T.BufferAttribute(weight,4))})
  if(!g)continue
  // A pole is the only bone of its own wood.
  const o=new T.SkinnedMesh(g,set[0].material);stand(sc,o,set,'Loose poles');o.frustumCulled=false
  // At rest all poles of a set lie on the same spot. Whoever joins corners there ties two fences together with a black line.
  o.userData.whole=true
  const s=new T.Skeleton(set as unknown as T.Bone[],set.map(()=>new T.Matrix4()));o.bind(s,new T.Matrix4());bones.push(s);made.push(o)
  // For the shadow alone. A stick has corners only at its two ends, so in the picture every pole had the colour of its last field from end to end, and
  // the stripes came and went with the distance of the camera.
  const stick=sticks(set),whole=g.index;if(stick){o.onBeforeShadow=()=>{g.index=stick};o.onAfterShadow=()=>{g.index=whole}}
 }
 const dispose=()=>{for(const s of bones)s.dispose()}
 return {dispose,take(){dispose();for(const o of made){sc.remove(o);o.geometry.dispose()}}}
}
onVenue('fences in one',({scene,course,low})=>{
 if(course.mode!==0&&course.mode!==3)return
 if(low)joinStands(scene)
 let one=joinFences(scene,low)
 // The next course in the same ring brings its own fences.
 return {change(){one.take();one=joinFences(scene,low)},dispose:()=>one.dispose()}
})
