// The first half of public.py: out of the FBX of a Rocketbox avatar come its corners, its bones and what holds them together.
//
//   node tools/assets/people/public.mjs FILE.fbx OUT       writes OUT.json and OUT.raw, bones and corners as they stood when it was bound
import {readFileSync,writeFileSync} from 'node:fs'
globalThis.window=globalThis;globalThis.document={createElementNS:()=>({style:{},addEventListener(){},removeEventListener(){}})}
const T=await import('three'),{FBXLoader}=await import('three/examples/jsm/loaders/FBXLoader.js')
const say=console.warn;console.warn=()=>{}
for(let a=2;a<process.argv.length;a+=2){
 const [file,out]=process.argv.slice(a),b=readFileSync(file),g=new FBXLoader().parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),'')
 g.updateMatrixWorld(true);const all=[];g.traverse(o=>{if(o.isSkinnedMesh)all.push(o)})
 // There are up to four of the same body in it, from fine to coarse. The finest is the one that is kept.
 const m=all.sort((p,q)=>q.geometry.attributes.position.count-p.geometry.attributes.position.count)[0],A=m.geometry.attributes,n=A.position.count,v=new T.Vector3(),turn=new T.Matrix3().getNormalMatrix(m.bindMatrix)
 const V=new Float32Array(3*n),N=new Float32Array(3*n),U=new Float32Array(2*n),J=new Uint16Array(4*n),W=new Float32Array(4*n),of=new Uint8Array(n)
 for(let i=0;i<n;i++){v.fromBufferAttribute(A.position,i).applyMatrix4(m.bindMatrix).toArray(V,3*i);v.fromBufferAttribute(A.normal,i).applyMatrix3(turn).normalize().toArray(N,3*i);U[2*i]=A.uv.getX(i);U[2*i+1]=1-A.uv.getY(i);for(let k=0;k<4;k++){J[4*i+k]=A.skinIndex.getComponent(i,k);W[4*i+k]=A.skinWeight.getComponent(i,k)}}
 const kinds=[].concat(m.material).map(q=>q.name.split('_').pop());for(const q of m.geometry.groups)of.fill(q.materialIndex,q.start,q.start+q.count)
 const at=m.skeleton.boneInverses.map(q=>new T.Vector3().setFromMatrixPosition(q.clone().invert()).toArray())
 writeFileSync(out+'.raw',Buffer.concat([V,N,U,J,W,of].map(x=>Buffer.from(x.buffer))));writeFileSync(out+'.json',JSON.stringify({n,kinds,bones:m.skeleton.bones.map(q=>q.name),at,levels:all.map(q=>[q.name,q.geometry.attributes.position.count/3])}))
}
console.warn=say
