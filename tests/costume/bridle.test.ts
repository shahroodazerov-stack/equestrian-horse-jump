// The bridle lies on the head and not in it. The game draws head and bridle in by the same
// share (web/horse/head-form.ts), so a bridle that was cut on the narrow head ends up inside the cheeks.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {drawnIn} from '../../web/horse/head-form'

const loader=new GLTFLoader();loader.setMeshoptDecoder(MeshoptDecoder)
async function read(file:string){
 const b=readFileSync(file),{scene}=await loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.length) as ArrayBuffer,'')
 const all:T.BufferGeometry[]=[];scene.traverse(o=>{if((o as T.Mesh).isMesh)all.push((o as T.Mesh).geometry)});return all
}
const skin=(await read('public/horse/body.glb'))[0],P=skin.attributes.position,N=skin.attributes.normal,index=skin.index!
// The triangles of the head in cells of 2 cm.
const cell=.02,key=(x:number,y:number,z:number)=>Math.floor(x/cell)*73856093^Math.floor(y/cell)*19349663^Math.floor(z/cell)*83492791,cells=new Map<number,number[]>()
for(let f=0;f<index.count;f+=3){
 const lo=[9,9,9],hi=[-9,-9,-9]
 for(let k=0;k<3;k++){const i=index.getX(f+k),q=[P.getX(i),P.getY(i),P.getZ(i)];for(let a=0;a<3;a++){lo[a]=Math.min(lo[a],q[a]);hi[a]=Math.max(hi[a],q[a])}}
 if(hi[0]<1.05)continue
 for(let x=lo[0]-.012;x<hi[0]+.012+cell;x+=cell)for(let y=lo[1]-.012;y<hi[1]+.012+cell;y+=cell)for(let z=lo[2]-.012;z<hi[2]+.012+cell;z+=cell){const k=key(x,y,z),list=cells.get(k);if(list){if(list.at(-1)!==f)list.push(f)}else cells.set(k,[f])}
}
const tri=new T.Triangle(),v=new T.Vector3(),on=new T.Vector3(),n=new T.Vector3(),w=new T.Vector3(),m=new T.Vector3()
// How high a point lies over the skin, below zero in it; nothing when no skin is near.
function over(){
 let best=9,height=NaN
 for(const f of cells.get(key(v.x,v.y,v.z))??[]){
  tri.setFromAttributeAndIndices(P,index.getX(f),index.getX(f+1),index.getX(f+2));tri.closestPointToPoint(v,on);const d=on.distanceTo(v);if(d>=best)continue
  best=d;tri.getBarycoord(on,w);n.set(0,0,0);for(let k=0;k<3;k++)n.addScaledVector(m.fromBufferAttribute(N,index.getX(f+k)),w.getComponent(k))
  height=Math.sign(m.copy(v).sub(on).dot(n))*d
 }
 return height
}
for(const g of await read(process.env.TACK??'public/horse/tack.glb')){
 const part=(g.userData as {part:string}).part;if(part!=='leather'&&part!=='metal')continue
 const h=drawnIn(g),p=h.attributes.position,q=h.attributes.normal;let seen=0,sunk=0,ring=0,deep=0
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(p,i);if(v.x<1.12)continue
  const up=over();if(Number.isNaN(up))continue
  // Only what looks away from the skin: the under side may touch it.
  if(m.fromBufferAttribute(q,i).dot(n)<.5*n.length())continue
  // The mouthpiece goes in between the lips, the ring does not.
  const r=Math.hypot(v.x-1.3115,v.y-1.51),bit=part==='metal'&&v.x>1.26&&v.y<1.56
  if(bit){if(r>.030&&r<.043&&Math.abs(v.z)>.055){ring++;if(up<0)deep++}continue}
  seen++;if(up<.0005)sunk++
 }
 const share=sunk/seen;console.log(part,seen,'points over the skin,',(100*share).toFixed(1),'% sunk',part==='metal'?`, ring ${deep} of ${ring} in the skin`:'')
 assert.ok(seen>300&&share<(part==='leather'?.03:.04),`${part}: ${(100*share).toFixed(1)} % of the bridle lies in the head`)
 if(part==='metal')assert.ok(ring>60&&!deep,`${deep} of ${ring} points of the bit ring lie in the lip`)
}
console.log('bridle ok')
