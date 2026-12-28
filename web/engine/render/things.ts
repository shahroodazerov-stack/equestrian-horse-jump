// What stands in the way of light in a place: the triangles of everything that is large, still and solid, as
// nine numbers each, for the rays of engine/render/rays.h. A railing or a chair does not matter to a lamp, and leaves
// and people are left out because the light goes through between them.
import * as T from 'three'
const least=.08 // square metres
export function thingsOf(root:T.Object3D,most=600000){
 let out=new Float32Array(9*4096),n=0
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),u=new T.Vector3(),v=new T.Vector3(),m=new T.Matrix4()
 root.updateMatrixWorld()
 const add=(g:T.BufferGeometry,world:T.Matrix4)=>{
  const p=g.attributes.position,index=g.index,all=index?.count??p.count,to=Math.min(all,g.drawRange.start+g.drawRange.count),flat=(p as T.BufferAttribute).isBufferAttribute&&p.itemSize>=3&&!p.normalized,array=(p as T.BufferAttribute).array,step=p.itemSize,e=world.elements
  const read=(at:T.Vector3,i:number)=>{
   const k=index?index.array[i]:i;let x,y,z;if(flat){x=array[k*step];y=array[k*step+1];z=array[k*step+2]}else{x=p.getX(k);y=p.getY(k);z=p.getZ(k)}
   at.set(e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14])
  }
  for(let i=g.drawRange.start;i+2<to&&n<most;i+=3){
   read(a,i);read(b,i+1);read(c,i+2)
   if(u.subVectors(b,a).cross(v.subVectors(c,a)).lengthSq()<4*least*least)continue
   if(9*n+9>out.length){const more=new Float32Array(out.length*2);more.set(out);out=more}
   a.toArray(out,9*n);b.toArray(out,9*n+3);c.toArray(out,9*n+6);n++
  }
 }
 root.traverseVisible(o=>{
  const q=o as T.Mesh&{isBatchedMesh?:boolean,isSkinnedMesh?:boolean,isInstancedMesh?:boolean};if(!q.isMesh||q.isBatchedMesh||q.isSkinnedMesh||q.userData.horizon||q.userData.groundGrid)return
  const g=q.geometry as T.BufferGeometry,l=[q.material].flat() as T.Material[],size=g.attributes.position?.itemSize
  if(!(size>=3)||(g as T.InstancedBufferGeometry).isInstancedBufferGeometry||'leaf' in g.attributes||l.some(m=>m.transparent||m.alphaTest>0||m.alphaHash||!m.depthWrite||m.side===T.BackSide))return
  if(!q.isInstancedMesh){add(g,q.matrixWorld);return}
  const row=q as unknown as T.InstancedMesh;if(row.count>3000)return
  for(let i=0;i<row.count;i++){row.getMatrixAt(i,m);add(g,m.premultiply(row.matrixWorld))}
 })
 return out.slice(0,9*n)
}
