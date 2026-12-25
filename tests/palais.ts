import * as T from 'three'
import assert from 'node:assert/strict'
import {V,bake} from '../web/mesh'
import {lunette,crown,palaisArcade} from '../web/grand-palais'
import {cross,gallery,nave,ring} from '../web/arena/palais-form'
import {floorAt} from '../content/small'

// Prove that the two transparent fans meet the barrel at all of its
// chords. A reversal or self-crossing would darken an overlapping pane.
const glass=new T.Group(),structure=new T.Group()
const ray=new T.Raycaster(),tri=new T.Triangle()
let checked=0
for(const side of [-1,1]){
 lunette(structure,glass,side)
 glass.updateMatrixWorld(true)
 const fan=glass.children.at(-1)!.getObjectByName('Fan glazing') as T.Mesh
 const metal=structure.children.at(-1)!.getObjectByName('Radial tracery') as T.Mesh
 const normal=V()
 for(const piece of [fan,metal]){
  const geo=piece.geometry as T.BufferGeometry
  const index=geo.index!.array,{position:p,color}=geo.attributes
  assert.equal(p.count,color.count)
  let area=0,smallest=Infinity
  for(let i=0;i<index.length;i+=3){
   tri.a.fromBufferAttribute(p,index[i])
   tri.b.fromBufferAttribute(p,index[i+1])
   tri.c.fromBufferAttribute(p,index[i+2])
   smallest=Math.min(smallest,tri.getArea())
   if(piece===fan)assert(tri.getNormal(normal).z>.999)
   area+=tri.getArea()
  }
  assert(smallest>.00001)
  if(piece===fan){
   const per=96/nave.chords
   assert.equal(per%1,0)
   // The area below the roof line, from its corners. Folds or gaps would change the sum.
   let expected=0
   for(let i=0;i<nave.chords;i++){const a=crown(per*i),b=crown(per*i+per);expected+=(a.x*b.y-b.x*a.y)/2}
   assert(Math.abs(area-expected)<.001*expected/100)
   for(let i=0;i<nave.chords;i++){
    const a=crown(per*i),b=crown(per*i+per)
    for(const v of [.071,.312,.634,.824,.935]){
     const p=a.clone().lerp(b,v)
     const x=-side*p.x
     for(const h of [-.023,.023]){
      ray.set(V(x,nave.eave+p.y+h,nave.z+side*(nave.length/2-2)),V(0,0,side))
      assert.equal(ray.intersectObject(piece).length,h<0?1:0)
      checked++
     }
    }
   }
  }
  console.log(side,piece.name,index.length/3,smallest,area)
 }
}
bake(glass,true)
assert.equal(glass.children.length,1)
console.log('Roof line probes',checked)

// The upper walk closes around the ring. At each corner the end
// wall supplies one pier shared with the arcade on the long wall.
const shell=new T.Group()
for(let i=0;i<4;i++)palaisArcade(shell,i)
shell.updateMatrixWorld(true)
const piers:T.Mesh[]=[],girders:T.Mesh[]=[]
shell.traverse(o=>{
 if(!(o instanceof T.Mesh))return
 if(o.name==='Nave pier')piers.push(o)
 if(o.name==='Arcaded girder')girders.push(o)
})
// Six bays on either long side make way for the great window of the
// crossing. Beside it the last arch rests on the stone pier.
const away=2*(cross.bays[1]-cross.bays[0]+1)
assert.equal(away,12)
const arches=gallery.bays.reduce((a,b)=>a+b)
assert.equal(piers.length,arches-2*(away/2-1))
assert.equal(girders.length,arches-away)
// The wall keeps its distance from the ring on all four sides, and no bay is far from 8.6 m.
{const f=floorAt(5);assert.deepEqual(gallery.d.map((d,i)=>d-[f.north,f.half,f.south,f.half][i]),[19,19,19,19])
 for(const i of [0,1,2,3]){const w=2*gallery.half[i]/gallery.bays[i];assert(w>8.1&&w<8.9,'A bay of '+w)}}
const supports=new Map<T.Mesh,number>()
for(const span of girders){
 const g=span.geometry as T.BufferGeometry
 g.computeBoundingBox()
 const radius=g.boundingBox!.max.x-.537/2
 for(const k of [-1,1]){
  const p=V(k*radius,12.746,-.531).applyMatrix4(span.matrixWorld)
  ray.set(p,V(0,-1,0))
  ray.ray.origin.y=13.235
  const hits=ray.intersectObjects(piers,false)
  assert.equal(new Set(hits.map(h=>h.object)).size,1)
  const support=hits[0].object as T.Mesh
  supports.set(support,(supports.get(support)??0)+1)
 }
}
assert.equal(supports.size,piers.length)
let single=0
for(const [pier,n] of supports){
 const p=pier.getWorldPosition(V())
 const beside=Math.abs(Math.abs(p.z-nave.z)-cross.pier)<.01&&Math.abs(p.x)>gallery.half[0]-1
 assert.equal(n,beside?1:2)
 if(beside)single++
}
assert.equal(single,4)
console.log(supports.size,'supports, paired across all four corners')

// The hired stands. Whoever is booked has a tread and a seat under him, no
// stair, way out or missing field; blocks keep clear of one another and of the
// great piers, which come down to their stone between them.
{
 await (await import('./rig-canvas')).backlot()
 const {blocks,cabins,leaning,palaisStands,tread,edge}=await import('../web/arena/palais-stands')
 const {paired}=await import('../web/arena/palais-wall')
 const bays:import('../web/terrace').Bay[]=[],guests:import('../web/terrace').Patron[]=[],chairs:number[][]=[]
 palaisStands({sc:new T.Group(),at:new T.Object3D(),w:0,side:4,low:true,night:false,trim:0x2f5f56,gold:0xd9ac5d,seat:0x486966,site:5,guests,chairs,bays},()=>{})
 const local=(side:number,x:number,z:number)=>{const a=side*Math.PI/2,d=side%2?ring.x:-ring.far,u=x+d*Math.sin(a),v=z+d*Math.cos(a);return [u*Math.cos(a)-v*Math.sin(a),u*Math.sin(a)+v*Math.cos(a)]}
 const near=(p:{x:number,z:number})=>[0,1,3].map(side=>({side,at:local(side,p.x,p.z)})).filter(({side,at})=>blocks[side].some(o=>at[0]>o.u0&&at[0]<o.u1&&at[1]<edge(o.first)&&at[1]>edge(o.last+1)))
 let seated=0
 for(const {people} of bays)for(const p of people){
  const on=near(p);assert.equal(on.length,1,'Someone sits beside the stands')
  const {side,at:[u]}=on[0],o=blocks[side].find(q=>u>q.u0&&u<q.u1)!
  assert(Math.abs(p.y-tread(p.row))<1e-9&&p.row>=o.first&&p.row<=o.last,'Someone sits in the air')
  assert(o.aisles.every(x=>Math.abs(u-x)>.8),'Someone sits on the stairs')
  assert(!o.hole||p.row<o.hole.from||p.row>o.hole.to||u<o.hole.u0-.2||u>o.hole.u1+.2,'Someone sits in the way out')
  if(o.kind==='shell')assert(chairs.some(c=>Math.hypot(c[0]-p.x,c[2]-p.z)<.12&&Math.abs(c[1]-p.y)<1e-9),'A guest without a chair')
  seated++
 }
 assert(seated>1500,'The stands are empty: '+seated)
 const widths:string[]=[]
 for(const side of [0,1,3]){
  const list=[...blocks[side].map(o=>({u0:o.u0,u1:o.u1,back:edge(o.last+1)})),...cabins[side].map(x=>({u0:x-5.25,u1:x+5.25,back:-11.2}))].sort((a,b)=>a.u0-b.u0)
  widths.push(...blocks[side].map(o=>(o.u1-o.u0).toFixed(1)))
  for(let i=1;i<list.length;i++)assert(list[i].u0-list[i-1].u1>.7,'Two blocks touch at '+list[i].u0)
  if(side%2)for(const z of paired){const u=(side===1?-1:1)*(nave.z+z),half=(Math.abs(z)===cross.pier?1.15:.85)+.7;for(const b of list)assert(Math.abs(z)!==cross.pier||u+half<b.u0||u-half>b.u1,'A great pier stands in the seats')}
 }
 assert.equal(new Set(widths).size,widths.length,'Two blocks came out of one mould')
 // A wall of people behind every fence: two thirds of both long sides have their first row right
 // behind the rail, and whoever leans on it has the rail before him and no seat in his place.
 const share=[1,3].map(side=>{const [lo,hi]=side===1?[-ring.near,-ring.far]:[ring.far,ring.near];return blocks[side].filter(o=>!o.first).reduce((n,o)=>n+Math.min(hi,o.u1)-Math.max(lo,o.u0),0)/(hi-lo)})
 // On the left the riders have ten metres of steps of their own (web/arena/palais-boxes.ts).
 assert(share[0]+.098>2/3&&share[1]>2/3-.002,'The first rows stand back: '+share)
 for(const o of leaning)assert(o.u1-o.u0>4&&edge(0)<-1.6)
 console.log({seated,chairs:chairs.length,blocks:widths.length,share:share.map(v=>+v.toFixed(2))})
}
