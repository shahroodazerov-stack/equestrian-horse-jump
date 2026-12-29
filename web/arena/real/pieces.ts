// A frame is cut into cells so that what lies behind the lens is not drawn. Where it stands across a corner of the grid that leaves
// slivers of four triangles, and each costs as much to call for as a whole stand. Here the small ones go back to their neighbour.
import * as T from 'three'
type Piece=T.Mesh<T.BufferGeometry,T.Material>
export function pieces(root:T.Object3D,least=3000){
 const sets=new Map<unknown,Piece[]>()
 for(const o of root.children)if(o instanceof T.Mesh&&!(o instanceof T.InstancedMesh)&&o.geometry.index&&o.geometry.boundingBox){const k=o.geometry.attributes.position;sets.get(k)?.push(o)??sets.set(k,[o])}
 const count=(o:Piece)=>o.geometry.index!.count/3,mid=new T.Vector3(),to=new T.Vector3()
 for(const set of sets.values())while(set.length>1){
  set.sort((a,b)=>count(a)-count(b));const o=set[0];if(count(o)>=least)break
  o.geometry.boundingBox!.getCenter(mid);let best=Infinity,home=set[1]
  for(const q of set.slice(1)){if(q.material!==o.material)continue;const d=q.geometry.boundingBox!.getCenter(to).distanceTo(mid);if(d<best){best=d;home=q}}
  if(best===Infinity)break
  const g=home.geometry,box=g.boundingBox!.union(o.geometry.boundingBox!);g.setIndex([...Array.from(g.index!.array),...Array.from(o.geometry.index!.array)]);g.boundingSphere=box.getBoundingSphere(new T.Sphere())
  o.removeFromParent();set.shift()
 }
 return root
}
