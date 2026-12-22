import {backlot} from './rig-canvas'
import assert from 'node:assert/strict'
import * as T from 'three'
import {coursesAt,stops} from '../content/circuit'
import {V,withDetail} from '../web/mesh'
import {enclosure} from '../web/perimeter'
import {marquee} from '../web/marquee'
import type {Patron} from '../web/terrace'
await backlot()

let total=0,spacing=Infinity,gap=Infinity,visitors=0
const eyes=V(),end=V(),ray=new T.Raycaster()
const audited=new Set<string>()
for(const site of [1,2,3,4,6,7,9])for(const c of coursesAt(site)){
 const entry=c.g[0].p[0]
 const cast:Patron[]=[]
 for(const low of [false,true])withDetail(low,()=>{
  const key=[site,entry,low].join('|')
  total++
  if(audited.has(key))return
  audited.add(key)
  const guests:Patron[]=[]
  const parent=new T.Group()
  parent.rotation.y=Math.PI
  parent.position.z=60
  for(const {start,finish} of enclosure(2,entry)){
   const st=new T.Group()
   parent.add(st)
   const begin=guests.length
   marquee(st,start,finish,site,low,guests)
   if(!st.children.length){
    assert(finish-start<7)
    continue
   }
   parent.updateMatrixWorld(true)
   const bounds=new T.Box3().setFromObject(st)
   assert(bounds.min.z>64&&bounds.max.z<73.3)
   assert(bounds.min.x>=-finish+1&&bounds.max.x<=-start-1)
   gap=Math.min(gap,Math.max(bounds.min.x-entry,entry-bounds.max.x))
   const boards=st.getObjectByName('Deck boards')!
   const roof:T.Mesh[]=[]
   st.traverse(o=>{
    if(!(o instanceof T.Mesh))return
    if(o.name==='Roof cap'||o.name==='Finial')roof.push(o)
    if(o.name==='Tension roof'){
     roof.push(o)
     const n=o.geometry.attributes.normal
     for(let i=0;i<n.count;i++)assert(V().fromBufferAttribute(n,i).length()>.999)
    }
   })
   assert(roof.length>0)
   // Sight to the top of the rail boards from the five windows
   // spanning the officials' desk, including both diagonal views.
   for(let i=-2;i<=2;i++){
    eyes.set(7.42*i,5.86,75.78)
    for(let j=-44;j<=44;j+=2){
     end.set(j,1.68,60).sub(eyes).normalize()
     ray.set(eyes,end)
     const hits=ray.intersectObjects(roof,false)
     assert.equal(hits.length,0,'Obstructed sightline '+[i,j,site,entry,hits[0]?.point.toArray()])
    }
   }
   for(const p of guests.slice(begin)){
    ray.set(V(p.x,p.y+.2,p.z),V(0,-1,0))
    assert(Math.abs(ray.intersectObject(boards)[0].distance-.2)<1e-6)
    for(const q of guests)if(p!==q)spacing=Math.min(spacing,Math.hypot(p.x-q.x,p.z-q.z))
   }
  }
  assert(guests.length>=30)
  if(low)assert.deepEqual(guests,cast)
  else cast.push(...guests)
  visitors+=guests.length
 })
}
assert(gap>4&&spacing>.742)
console.log({total,distinct:audited.size,gap,spacing,visitors})
