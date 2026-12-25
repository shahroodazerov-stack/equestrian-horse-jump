// The boards of a stable front are planed round at every edge, for the hand that lies on them.
// Of the boxes across the aisle and further down nobody sees that. This draws them with fewer
// triangles over the same points: all points of a little cube that face the same way become one,
// and what has no area left is not drawn.
import * as T from 'three'

const {round,abs}=Math,known=new WeakMap<T.BufferGeometry,T.BufferGeometry>()
// `cell` is the edge of the cube in metres.
export function coarse(g:T.BufferGeometry,cell:number){
 const old=known.get(g);if(old)return old
 const p=g.attributes.position,n=g.attributes.normal,first=new Map<string,number>(),to=new Uint32Array(p.count)
 for(let i=0;i<p.count;i++){
  const a=[n.getX(i),n.getY(i),n.getZ(i)],k=abs(a[0])>=abs(a[1])&&abs(a[0])>=abs(a[2])?0:abs(a[1])>=abs(a[2])?1:2,key=[round(p.getX(i)/cell),round(p.getY(i)/cell),round(p.getZ(i)/cell),k,a[k]>0?1:0].join()
  const f=first.get(key);if(f===undefined){first.set(key,i);to[i]=i}else to[i]=f
 }
 const all:number[]=[],m=g.index?.count??p.count,at=(k:number)=>to[g.index?g.index.getX(k):k]
 for(let k=0;k<m;k+=3){const a=at(k),b=at(k+1),c=at(k+2);if(a!==b&&b!==c&&a!==c)all.push(a,b,c)}
 const out=new T.BufferGeometry();for(const [name,a] of Object.entries(g.attributes))out.setAttribute(name,a)
 out.setIndex(all);out.boundingSphere=g.boundingSphere;out.boundingBox=g.boundingBox;known.set(g,out);return out
}
// Everything under it that is made of wood or iron.
export function plainer(root:T.Object3D){root.traverse(o=>{if(o instanceof T.Mesh&&/^(front|door)-(wood|iron)$/.test(o.name))o.geometry=coarse(o.geometry,o.name.endsWith('iron')?.007:.016)})}
