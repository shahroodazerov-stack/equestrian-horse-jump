import * as T from 'three'
import assert from 'node:assert/strict'
import {V,bake} from '../web/mesh'
import {lunette,crown,palaisArcade} from '../web/grand-palais'
import {cross,nave} from '../web/arena/palais-form'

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
      ray.set(V(x,nave.eave+p.y+h,side*81),V(0,0,side))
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
for(let i=0;i<4;i++){
 const long=i%2!==0,ang=i*Math.PI/2,d=long?45:60
 const st=new T.Group()
 st.rotation.y=ang
 st.position.set(-d*Math.sin(ang),0,-d*Math.cos(ang))
 shell.add(st)
 palaisArcade(st,long)
}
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
assert.equal(piers.length,64-2*(away/2-1))
assert.equal(girders.length,64-away)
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
 const beside=Math.abs(Math.abs(p.z)-cross.pier)<.01&&Math.abs(p.x)>60
 assert.equal(n,beside?1:2)
 if(beside)single++
}
assert.equal(single,4)
console.log(supports.size,'supports, paired across all four corners')
