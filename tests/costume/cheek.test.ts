// The cheekpieces of the bridle hang straight from the headpiece to the bit on every head, and they lie on the cheek.
// Bent along with the head they ran in waves over a heavy cheek (web/costume/cheek.ts).
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {drawnIn} from '../../web/horse/head-form'
import {builds,shaped} from '../../web/horse/build'
import {hanging,straight} from '../../web/costume/cheek'

const loader=new GLTFLoader();loader.setMeshoptDecoder(MeshoptDecoder)
async function read(file:string){
 const b=readFileSync(file),{scene}=await loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.length) as ArrayBuffer,'')
 const all:T.BufferGeometry[]=[];scene.traverse(o=>{if((o as T.Mesh).isMesh)all.push((o as T.Mesh).geometry)});return all
}
const skin=(await read('public/horse/body.glb'))[0],leather=(await read('public/horse/tack.glb')).find(g=>g.userData.part==='leather')!
const STEP=.02,mean=(l:number[])=>l.reduce((s,v)=>s+v,0)/l.length
for(const [k,b] of builds.entries()){
 const head=shaped(skin,b),raw=drawnIn(leather);raw.userData.hangs=hanging(leather);const g=shaped(raw,b,true);straight(g,head)
 const mesh=new T.Mesh(head,new T.MeshBasicMaterial({side:T.DoubleSide})),ray=new T.Raycaster(),p=g.attributes.position,n=g.attributes.normal,rest=g.attributes.rest??p
 for(const [which,list] of Object.entries(hanging(leather))){
  const rows=new Map<number,[number,number][]>(),heights:number[]=[];let turn=0
  for(const i of list!){
   const y=rest.getY(i);if(p.getZ(i)>-.03||n.getZ(i)>-.6||y<1.64||y>1.92)continue
   const r=Math.floor(y/STEP);rows.set(r,[...rows.get(r)??[],[p.getX(i),p.getY(i)]]);if(turn++%6)continue
   ray.set(new T.Vector3(p.getX(i),p.getY(i),-.4),new T.Vector3(0,0,1));ray.far=.45;const hit=ray.intersectObject(mesh)[0];if(hit)heights.push((hit.point.z-p.getZ(i))*1000)
  }
  // Seen from the side: the middles of the strap against the line through all of them, square to it.
  const mids=[...rows.values()].filter(l=>l.length>5).map(l=>[mean(l.map(q=>q[0])),mean(l.map(q=>q[1]))]),mx=mean(mids.map(q=>q[0])),my=mean(mids.map(q=>q[1]))
  const slope=mids.reduce((s,q)=>s+(q[0]-mx)*(q[1]-my),0)/mids.reduce((s,q)=>s+(q[1]-my)**2,0),off=Math.max(...mids.map(q=>Math.abs(q[0]-mx-slope*(q[1]-my))/Math.hypot(1,slope)))*1000
  const sunk=heights.filter(h=>h<0).length/heights.length
  console.log(`build ${k} ${which}: ${mids.length} places, off the line ${off.toFixed(1)} mm, over the skin ${Math.min(...heights).toFixed(1)} to ${Math.max(...heights).toFixed(1)} mm, ${(100*sunk).toFixed(1)}% in it`)
  assert.ok(mids.length>9,'the strap is there')
  assert.ok(off<3,`build ${k}: the ${which} strap is ${off.toFixed(1)} mm off a straight line`)
  assert.ok(sunk<.02,`build ${k}: ${(100*sunk).toFixed(1)}% of the ${which} strap is in the cheek`)
 }
}
