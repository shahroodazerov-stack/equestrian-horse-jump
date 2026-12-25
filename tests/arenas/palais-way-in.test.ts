// The painted rooms behind the arches of Paris: none of them stands in the passage through which the horse comes in, where the
// camera that goes before it looks back from the hall. And the arches beside it are not left empty for that.
import assert from 'node:assert/strict'
import * as T from 'three'
import {ring} from '../../web/arena/palais-form'
import {groundRooms} from '../../web/arena/palais-rooms'

const pen:unknown=new Proxy(()=>pen,{get:(_,k)=>k===Symbol.toPrimitive?()=>0:pen,set:()=>true})
;(globalThis as unknown as {document:unknown}).document={createElement:()=>({getContext:()=>pen,width:1,height:1})}
const rooms=groundRooms(true) as T.Mesh,at=new T.Raycaster();(rooms.material as T.Material).side=T.DoubleSide;rooms.updateMatrixWorld(true)
const seen=(x:number,y:number)=>{at.set(new T.Vector3(x,y,70),new T.Vector3(0,0,1));return at.intersectObject(rooms).length>0}
for(let x=-3.3;x<=3.3;x+=.3)for(const y of [.3,1.6,3,4.9])assert(!seen(ring.gate+x,y),`a room stands in the way in, ${x.toFixed(1)} m beside its middle at ${y} m`)
assert(seen(ring.gate-4.5,1.6)&&seen(ring.gate,6)&&seen(-ring.gate,1.6))
let area=0;const p=rooms.geometry.getAttribute('position'),ix=rooms.geometry.index!,q=new T.Triangle();for(let i=0;i<ix.count;i+=3)area+=q.setFromAttributeAndIndices(p,ix.getX(i),ix.getX(i+1),ix.getX(i+2)).getArea()
console.log('the way in is open,',(area/6.02/8.42).toFixed(1),'of 52 arches have a room')
