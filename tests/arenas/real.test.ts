// A place that is built as it really is (web/arena/real) closes its own ring. Nothing of it stands on the lawn
// but what is said to stand there, every course leads round what does, and somebody sits in the stands.
import assert from 'node:assert/strict'
import * as T from 'three'
import {backlot} from '../rig-canvas'
import {coursesAt,stops,visit} from '../../content/circuit'
import {floorAt,inside,roomAt,standing} from '../../content/small'
import {loadSkies} from '../../web/sky-atlas'
import {readFileSync} from 'node:fs'
import {Core,type Things} from '../../web/ride/core'
import {roundThings} from '../../web/ride/round-things'
const riding=new WebAssembly.Module(readFileSync(new URL('../../public/ride34.wasm',import.meta.url)))
await Promise.all([backlot(),loadSkies()])
const {venue}=await import('../../web/venue'),{Print}=await import('../../web/arena/parts')
// The six great rings on grass. The others have tests of their own.
const only=process.argv[2]?.split(',').map(Number)??[1,2,3,10,14,16],{max,min}=Math

// A pond, a bank or old trees stay where they are: the builder of the course goes round them.
for(const site of stops.keys()){
 const f=floorAt(site);if(!f.outline)continue
 for(const c of coursesAt(site)){
  // Whoever built the course over the water of the ring jumps it: that one is no obstacle then.
  const over={...f,isles:f.isles?.filter(([x,z])=>!c.g.some(g=>g.k===2&&Math.hypot(g.p[0]-x,-g.p[1]-z)<6.5))}
  for(const p of c.route)assert(roomAt(over,p[0],-p[1])>.8,`${c.id} leads through something at ${p.map(v=>v.toFixed(1))}`)
  for(const g of c.g)assert(roomAt(over,g.p[0],-g.p[1])>2,`${c.id}: fence ${g.num} stands in something`)
 }
}
let n=0
for(const site of stops.keys()){
 if(!stops[site].real||!floorAt(site).outline||!only.includes(site))continue
 const f=floorAt(site),at=stops[site].name,sc=new T.Scene();venue(sc,visit(coursesAt(site)[0],site,0,stops[site].sand),true,false);sc.updateMatrixWorld(true)
 // A ride begins with all of it in the ring.
 const stood=(sc.userData.ringThings?.things??[] as {x:number,z:number,r:number}[]).filter((t:{r:number})=>t.r>.05).map((t:{x:number,z:number,r:number})=>[t.x,-t.z,t.r] as Things[number])
 new Core(riding,coursesAt(site)[0],{things:roundThings(stood)});for(const t of stood)for(let i=0;i<12;i++){const a=i*Math.PI/6,x=t[0]+(t[2]*.95)*Math.cos(a),v=t[1]+(t[2]*.95)*Math.sin(a);assert.ok(roundThings([t]).some(q=>Math.hypot(q[0]-x,q[1]-v)<=q[2]),at+': a hole in what stands there')}
 // Everything that is a metre high and more keeps off the lawn, two metres inside the rail.
 const wrong=new Map<string,[number,number]>(),things=(sc.userData.ringThings?.things??[]) as {x:number,z:number,r:number}[];let triangles=0
 sc.traverse(o=>{
  if(!(o instanceof T.Mesh)||!o.visible||!o.geometry.attributes.position||o.geometry instanceof T.InstancedBufferGeometry||o instanceof T.InstancedMesh)return
  let up:T.Object3D|null=o,name='';while(up&&!name){name=up.name;up=up.parent}
  if(!/^(Grandstand|Printed|Stand|Bank|Show village)/.test(name)&&!name.startsWith(stops[site].city.split(' ')[0])&&!name.startsWith('Sociedade'))return
  const {position:p}=o.geometry.attributes,x=o.geometry.index,v=new T.Vector3(),q=[0,0,0]
  for(let k=0;k<(x?.count??p.count);k+=3){let low=99,high=-99,mx=0,mz=0;triangles++;for(let i=0;i<3;i++){v.fromBufferAttribute(p,x?x.getX(k+i):k+i).applyMatrix4(o.matrixWorld);low=min(low,v.y);high=max(high,v.y);mx+=v.x/3;mz+=v.z/3}q[0]=mx;q[1]=mz
   // The leaves of the gate stand open into the ring.
   if(low<2.4&&high>.5&&!(mz>55&&Math.abs(mx-f.gate)<5)&&inside(f,mx,mz)>2.2&&![...f.isles??[],...standing[site]??[]].some(([a,b,r])=>Math.hypot(a-mx,b-mz)<r+2.6)&&!things.some(t=>Math.hypot(t.x-mx,t.z-mz)<t.r+2.6))wrong.set(name,[mx,mz])}
 })
 // A hundred and eighty folding chairs once hung in the sky over a stand in Aachen: their height and their place had been swapped.
 const seat=new T.Matrix4();sc.traverse(o=>{if(!(o instanceof T.InstancedMesh)||!/chair|table|bench|stool/i.test(o.name+(o.parent?.name??'')))return;for(let i=0;i<o.count;i++){o.getMatrixAt(i,seat);const y=seat.premultiply(o.matrixWorld).elements[13];assert(y>-3&&y<18,`${at}: ${o.name||o.parent?.name} hangs ${y.toFixed(0)} m high`)}})
 assert.deepEqual(Print.lost.splice(0),[],`${at}: these signs found no room on their sheet and hang there grey`)
 assert(triangles>2000,`${at}: there are no stands`);assert(!wrong.size,`${at}: ${[...wrong].map(([k,p])=>`${k} at ${p.map(v=>v.toFixed(1))}`).join(', ')} stands on the lawn`)
 for(const o of things)assert(inside(f,o.x,o.z)-o.r>-.5,`${at}: something grows in the rail at ${o.x.toFixed(1)}, ${o.z.toFixed(1)}`)
 n++
}
assert(n>0);console.log(`${n} real rings are closed, and their courses go round what stands in them`)
