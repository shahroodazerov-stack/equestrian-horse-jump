// The lessons, the schooling round and the practice fences all stand in the
// ring that the first page shows. So the ring stays, and only what belongs to
// one course goes out and in: fences, flags, flowers and what lies at their feet.
import * as T from 'three'
import {schooling,type Course} from '../../content/courses'
import {lessons} from '../../content/lessons'
const taught=new Set(lessons.map(c=>c.id))
// Water would need its reflections built again, a fair or a night another ring.
export const staysHere=(c:Course)=>c.mode===0&&!c.circuit&&!c.land&&!c.night&&!c.entry&&!c.g.some(g=>g.k===2)
// A lesson begins inside the ring. Its way in is where the schooling round has
// it, and the grass is worn where that round is ridden every day.
export const ringOf=(c:Course):Course=>taught.has(c.id)?schooling:c
// Whoever rides in through the gate needs it in front of the start.
export const fitsIn=(ring:Course,next:Course)=>staysHere(next)&&(taught.has(next.id)||next.g[0].p[0]===ring.g[0].p[0])

const all=(list:Iterable<T.Object3D>)=>{
 const mats=new Set<T.Material>(),geos=new Set<T.BufferGeometry>()
 for(const root of list)root.traverse(o=>{
  if(!(o instanceof T.Mesh||o instanceof T.Line))return
  for(const m of [o.material,o.customDepthMaterial].flat())if(m)mats.add(m)
  geos.add(o.geometry)
 })
 return {mats,geos}
}
const mapsOf=(m:T.Material)=>(['map','bumpMap','normalMap','alphaMap'] as const).flatMap(k=>{const t=(m as T.MeshPhysicalMaterial)[k];return t instanceof T.Texture?[t]:[]})
// Takes a course out of the ring. What it shares with the rest stays, and the
// rest is thrown away two pictures later: until then the new course has taken
// over the shaders, and none of them has to be made again.
export function clearing(sc:T.Scene){
 let waiting:T.Object3D[]=[],wait=0
 function empty(){
  if(!waiting.length)return
  const {mats,geos}=all(waiting),kept=all(sc.children),maps=new Set([...kept.mats].flatMap(mapsOf))
  for(const root of waiting)root.traverse(o=>{if(o instanceof T.InstancedMesh)o.dispose()})
  for(const g of geos)if(!kept.geos.has(g))g.dispose()
  for(const m of mats)if(!kept.mats.has(m)){for(const t of mapsOf(m))if(!maps.has(t))t.dispose();m.dispose()}
  waiting=[]
 }
 return {
  take(list:readonly T.Object3D[]){empty();for(const o of list)sc.remove(o);waiting=[...list]},
  wait(){wait=2},
  drawn(){if(waiting.length&&--wait<0)empty()},
  empty
 }
}
// The materials that only these things have. The others are lit already.
export const ownMaterials=(sc:T.Scene,list:readonly T.Object3D[])=>{const mine=new Set(list),kept=all(sc.children.filter(o=>!mine.has(o))).mats;return [...all(list).mats].filter(m=>!kept.has(m))}
