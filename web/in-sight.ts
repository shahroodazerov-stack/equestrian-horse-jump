// three draws an instanced mesh as a whole, so a bed behind the lens costs as
// much as the one in front of it. Here the rows that a camera can see stand at
// the front of the buffer and only those are drawn. The shadow of the sun sees
// other plants than the lens, so it gets a mesh of its own with the same
// triangles. In front there stand those whose shadow falls into the picture,
// then those in the map of the sun. Every other camera (water, big screen, distant shadow) draws all, but what
// stands lower than a knee throws nothing into the distant map: thirty metres away that is less than a line.
//
// Whoever fills the buffer needs to know nothing of this: write the rows in any
// order, set count and needsUpdate as ever. Between two frames count is always
// the number of all rows. Never keep a row number from one frame to the next.
//
// Bounding spheres stay RESIDENT in WASM linear memory once built, updated only
// when an instanced mesh's matrices change or rows swap — zero per-frame sphere copies!
import * as T from 'three'
import {shadowOnly} from './view/shadow-only'
import {engine,type Block,type Engine} from './engine/engine'
import {ballsOfRows,rowsInSight} from './engine/stage'
// front rows are seen. Of a shadow, the first inner rows also fall into the picture.
type Rows={
 mesh:T.InstancedMesh
 lists:T.InstancedBufferAttribute[]
 balls:Float32Array
 block?:Block
 owner?:Engine
 inner:number
 front:number
 all:number
}
type View={planes:Float32Array,reach:Float32Array}
type Plant={own:Rows,shade?:Rows,version:number}
// To compare pictures and costs: with off every camera draws all.
export const compare={off:false}
// Metres of room round what is seen. Within it nothing has to be sorted again
// when the camera turns, and wind and hoofs may bend a plant beyond its ball.
const room=1.2,bend=.35
// So few rows are asked faster here than in the engine.
const few=12
const grid=new T.Matrix4(),sun=new T.Vector3(),frustum=new T.Frustum(),whole=new Float32Array(4)
const view=():View=>({planes:new Float32Array(24),reach:new Float32Array(6)})
const lens=view(),box=view(),thrown=view()
function look(camera:T.Camera,to:View){
 camera.matrixWorldInverse.copy(camera.matrixWorld).invert()
 frustum.setFromProjectionMatrix(grid.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),camera.coordinateSystem)
 const pl=frustum.planes,dst=to.planes
 for(let i=0;i<6;i++){const p=pl[i],o=4*i;dst[o]=p.normal.x;dst[o+1]=p.normal.y;dst[o+2]=p.normal.z;dst[o+3]=p.constant}
}
// Metres that a ball reaches into what the planes enclose. Less than nothing is outside.
// A shadow reaches further, by the height of the plant and of a slope below it.
function depth({planes:p,reach}:View,b:Float32Array,i:number){
 const x=b[4*i],y=b[4*i+1],z=b[4*i+2],r=b[4*i+3];let least=Infinity
 for(let k=0,j=0;k<24;k+=4,j++){const d=p[k]*x+p[k+1]*y+p[k+2]*z+p[k+3]+(2*r+3)*reach[j];if(d<least){least=d;if(least<-r-room)break}}
 return least+r
}
let moved=false
function swap(a:Float32Array,i:number,j:number,n:number){for(let p=n*i,q=n*j,k=0;k<n;k++,p++,q++){const v=a[p];a[p]=a[q];a[q]=v}}

// Shared scratch block per Engine for one-time `eq_rows_balls` uploads and resident 3-view planes.
const scratchMap=new WeakMap<Engine,Block>()
const viewsMap=new WeakMap<Engine,Block>()
function scratchFor(e:Engine,bytes:number){
 let b=scratchMap.get(e)
 if(!b||!b.live||b.bytes<bytes){if(b?.live)b.free();scratchMap.set(e,b=e.alloc(Math.max(1<<16,bytes),'render'))}
 return b
}
function viewsFor(e:Engine){
 let b=viewsMap.get(e)
 if(!b||!b.live){viewsMap.set(e,b=e.alloc(384,'render'))} // 3 views x 128B (32 floats each)
 return b
}
function writeViewToWasm(vb:Block,slot:number,v:View){
 const f=vb.f32,off=slot*32
 f.set(v.planes,off);f.set(v.reach,off+24)
}
function liveBalls(r:Rows,e:Engine|undefined):Float32Array{
 if(r.block&&r.block.live&&r.owner===e)return r.balls=r.block.f32
 return r.balls
}
function ensureResident(r:Rows,e:Engine,maxCount:number):boolean{
 if(maxCount<few)return false
 if(r.block&&r.block.live&&r.owner===e&&r.block.bytes>=16*maxCount){r.balls=r.block.f32;return true}
 if(r.block?.live)r.block.free()
 const blk=e.alloc(16*maxCount,'render')
 r.block=blk;r.owner=e;r.balls=blk.f32
 return true
}

// Bring what is seen to the front of the first rows and answer with their number.
function sort(r:Rows,p:View,viewSlot:number,vb:Block|undefined,all:number,front:number,fresh:boolean,e:Engine|undefined){
 const balls=liveBalls(r,e)
 if(!fresh){
  let near=0,missing=false
  if(e&&all>=few){
   if(r.block&&r.block.live&&r.owner===e&&vb&&vb.live){
    // Zero-copy resident WASM visibility check (spheres stay in WASM memory!).
    near=e.x.eq_rows_in_sight(r.block.at,all,Math.min(front,0x7fffffff),vb.at+viewSlot*128,room)|0
   }else{
    near=rowsInSight(e,balls,all,front,p.planes,p.reach,room)
   }
   missing=near<0
  }else for(let i=0;i<all;i++){const d=depth(p,balls,i);if(d>0&&i>=front){missing=true;break}if(d>-room)near++}
  // Too much that has gone out of sight is worth a new order as well.
  if(!missing&&near>=front*.75-2)return front
 }
 let i=0,j=all-1,low=all,high=-1
 moved=true
 for(;;){
  while(i<=j&&depth(p,balls,i)>-room)i++
  while(i<j&&depth(p,balls,j)<=-room)j--
  if(i>=j)break
  swap(balls,i,j,4);for(const l of r.lists)swap(l.array as Float32Array,i,j,l.itemSize)
  low=Math.min(low,i);high=Math.max(high,j);i++;j--
 }
 if(high>=0)for(const l of r.lists){l.addUpdateRange(low*l.itemSize,(high+1-low)*l.itemSize);l.needsUpdate=true}
 return i
}
const listsOf=(m:T.InstancedMesh)=>[...new Set([m.instanceMatrix,m.instanceColor,...Object.values(m.geometry.attributes)])].filter((a):a is T.InstancedBufferAttribute=>a instanceof T.InstancedBufferAttribute)
// Plants, and what else stands still in long rows: seats, walls, stones, lamps.
export const worthy=(o:T.Object3D):o is T.InstancedMesh=>o instanceof T.InstancedMesh&&(o.userData.cell===true||/^(Planting|Undergrowth|Wild grass) · |^(Stones \d|Dry stone wall|Village lamps)$/.test(o.name))
// With light the shadows are those of the next lighter shape of the same plant.
export function onlySeen(sc:T.Scene,key:T.DirectionalLight,light=false,wanted=worthy){
 const found:T.InstancedMesh[]=[],plants:Plant[]=[],ball=new T.Sphere(),map=key.shadow.camera
 let eye:T.Camera|undefined,disposed=false
 const makeRows=(mesh:T.InstancedMesh,lists:T.InstancedBufferAttribute[]):Rows=>{
  const maxCount=mesh.instanceMatrix.count,e=engine()
  if(e&&maxCount>=few){
   const block=e.alloc(16*maxCount,'render')
   return {mesh,lists,balls:block.f32,block,owner:e,inner:Infinity,front:Infinity,all:0}
  }
  return {mesh,lists,balls:new Float32Array(4*maxCount),inner:Infinity,front:Infinity,all:0}
 }
 sc.updateMatrixWorld();sc.traverse(o=>{if(wanted(o))found.push(o)})
 for(const m of found){
  const own=makeRows(m,listsOf(m)),plant:Plant={own,version:-1}
  let full=m.count
  m.onBeforeRender=(_r,_s,camera)=>{full=m.count;if(camera===eye)m.count=Math.min(own.front,full)}
  m.onAfterRender=()=>{m.count=full}
  if(m.castShadow){
   // Shares every list of the plant but those with a row for each instance.
   const lighter=light?found.find(o=>o.parent===m.parent&&(o.name===m.name+'-far'||o.name===m.name.replace(/-far$/,'-thin')&&o!==m))?.geometry??m.geometry:m.geometry
   const g=new T.BufferGeometry();for(const [k,a] of Object.entries(lighter.attributes))if(!(a instanceof T.InstancedBufferAttribute))g.setAttribute(k,a)
   g.setIndex(lighter.index);g.boundingSphere=m.geometry.boundingSphere
   // Whoever has put the faces in a scattered order (flora.ts) says how many of them make a shadow.
   if(lighter===m.geometry&&m.userData.shadowed)g.setDrawRange(0,m.userData.shadowed as number)
   const o=new T.InstancedMesh(g,m.material,m.instanceMatrix.count),shade=makeRows(o,[o.instanceMatrix])
   o.name=m.name;o.customDepthMaterial=m.customDepthMaterial;o.frustumCulled=false;o.castShadow=o.receiveShadow=true;o.userData=m.userData
   o.position.copy(m.position);o.quaternion.copy(m.quaternion);o.scale.copy(m.scale);m.parent!.add(o)
   m.castShadow=false;m.userData={...m.userData,noShadow:true}
   const low=/^(Undergrowth|Wild grass) · |^Planting · (bed\d|pot|urn|patch|green|lavandin)/.test(m.name)
   o.onBeforeShadow=(_r,_o,camera,light)=>{o.count=light!==map?low?0:shade.all:!eye?shade.all:Math.min(camera===eye?shade.inner:shade.front,shade.all)}
   o.onBeforeRender=()=>{o.count=0};shadowOnly(o)
   plant.shade=shade
  }
  // Free resident WASM sphere blocks automatically if geometry is disposed without explicit dispose().
  m.geometry.addEventListener('dispose',()=>{
   if(own.block?.live){own.block.free();own.block=undefined}
   if(plant.shade?.block?.live){plant.shade.block.free();plant.shade.block=undefined}
  })
  plants.push(plant)
 }
 function dispose(){
  if(disposed)return
  disposed=true
  for(const p of plants){
   if(p.own.block?.live){p.own.block.free();p.own.block=undefined}
   if(p.shade?.block?.live){p.shade.block.free();p.shade.block=undefined}
  }
 }
 return {plants,dispose,
  // Call it when everything has chosen its plants and before the first picture.
  arrange(camera:T.PerspectiveCamera){
   eye=compare.off?undefined:camera;look(camera,lens)
   key.updateMatrixWorld();key.target.updateMatrixWorld();key.shadow.updateMatrices(key);look(map,box)
   // What the sun throws lies further along its rays.
   thrown.planes.set(lens.planes);sun.setFromMatrixPosition(key.matrixWorld).sub(ball.center.setFromMatrixPosition(key.target.matrixWorld)).normalize()
   for(let i=0;i<6;i++)thrown.reach[i]=Math.max(0,-(sun.x*lens.planes[4*i]+sun.y*lens.planes[4*i+1]+sun.z*lens.planes[4*i+2]))/Math.max(.08,sun.y)
   const e=engine(),vb=e?viewsFor(e):undefined
   if(vb){writeViewToWasm(vb,0,lens);writeViewToWasm(vb,1,box);writeViewToWasm(vb,2,thrown)}
   for(const plant of plants){
    const {own,shade}=plant,m=own.mesh,n=m.count
    if(shade)shade.mesh.visible=m.visible&&n>0
    if(!m.visible||!n)continue
    // three leaves the whole mesh out by itself.
    if(m.frustumCulled&&m.boundingSphere&&!shade){
     ball.copy(m.boundingSphere).applyMatrix4(m.matrixWorld)
     whole[0]=ball.center.x;whole[1]=ball.center.y;whole[2]=ball.center.z;whole[3]=ball.radius
     if(depth(lens,whole,0)<0)continue
    }
    const a=m.instanceMatrix,fresh=a.version!==plant.version||n!==own.all
    if(fresh){
     own.all=n
     if(!m.geometry.boundingSphere)m.geometry.computeBoundingSphere()
     const world=m.matrixWorld,q=m.geometry.boundingSphere!
     const useWasm=!!e&&n>=few
     if(useWasm&&ensureResident(own,e!,m.instanceMatrix.count)){
      // Compute bounding spheres directly into own.block in WASM linear memory (zero readback copy!).
      const sb=scratchFor(e!,80+64*n),sf=sb.f32
      sf.set(world.elements);sf[16]=q.center.x;sf[17]=q.center.y;sf[18]=q.center.z;sf[19]=q.radius
      sf.set((a.array as Float32Array).subarray(0,16*n),20)
      e!.x.eq_rows_balls(sb.at+80,n,sb.at,sb.at+64,bend,own.block!.at)
      own.balls=own.block!.f32
     }else if(useWasm){
      whole[0]=q.center.x;whole[1]=q.center.y;whole[2]=q.center.z;whole[3]=q.radius
      ballsOfRows(e!,a.array as Float32Array,n,world.elements,whole,bend,own.balls)
     }else{
      // A short list of a plant with many places: its block stays in use, and the memory below it may have moved since.
      const b=liveBalls(own,e)
      for(let i=0;i<n;i++){ball.copy(q).applyMatrix4(grid.fromArray(a.array,16*i).premultiply(world));b[4*i]=ball.center.x;b[4*i+1]=ball.center.y;b[4*i+2]=ball.center.z;b[4*i+3]=ball.radius+bend}
     }
     // Send only the rows that are in use.
     for(const l of own.lists)l.addUpdateRange(0,n*l.itemSize)
     if(shade){
      shade.all=n
      if(useWasm)ensureResident(shade,e!,m.instanceMatrix.count)
      const sb=liveBalls(shade,e),ob=liveBalls(own,e)
      sb.set(ob.subarray(0,4*n))
      shade.mesh.instanceMatrix.array.set(a.array.subarray(0,16*n))
      shade.mesh.instanceMatrix.addUpdateRange(0,16*n);shade.mesh.instanceMatrix.needsUpdate=true
     }
    }
    own.front=sort(own,lens,0,vb,n,own.front,fresh,e)
    if(shade){
     moved=false;shade.front=sort(shade,box,1,vb,n,shade.front,fresh,e)
     shade.inner=sort(shade,thrown,2,vb,shade.front,shade.inner,moved,e)
    }
    plant.version=a.version
   }
  }}
}
