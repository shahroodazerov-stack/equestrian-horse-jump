// A round of a great class begins in the lane behind the gate: the pair starts thirty metres down it and trots straight to the ring, seen from before
// and from behind (web/show/ride-in.ts, web/show/entrance.ts). Nothing may stand on that way: a rider once came through a brick garage in Cascais.
import assert from 'node:assert/strict'
import * as T from 'three'
import {backlot} from '../rig-canvas'
import {coursesAt,stops,visit} from '../../content/circuit'
import {floorAt} from '../../content/small'
import {loadSkies} from '../../web/sky-atlas'
await Promise.all([backlot(),loadSkies()])
const {venue}=await import('../../web/venue'),{noLane}=await import('../../web/show/ride-in')
// The rings one asks for, 8,32 for example, or one of the four parts of all of them. By itself it takes the first part; the others stand in tools/test.sh.
const asked=process.argv[2]??'1/4',[part,parts]=asked.split('/').map(Number),only=parts?[...stops.keys()].filter(s=>s%parts===part-1):asked.split(',').map(Number),{max,min}=Math
// Half of what a horse with a rider needs, from the boards to behind the first lens, from the knee to over the hat.
const half=1.25,from=60.8,low=.35,high=2.6,loud=!!process.argv[3]
for(const site of only){
 // Where a street lies behind the gate he begins at its wall.
 const f=floorAt(site),course=visit(coursesAt(site)[0],site,0,stops[site].sand),to=noLane(course)?67.4:93,sc=new T.Scene();venue(sc,course,true,false);sc.updateMatrixWorld(true)
 const met=new Map<string,number[]>(),v=[new T.Vector3(),new T.Vector3(),new T.Vector3()],m=new T.Matrix4(),box=new T.Box3(new T.Vector3(f.gate-half,low,from),new T.Vector3(f.gate+half,high,to)),t=new T.Triangle()
 sc.traverse(o=>{
  if(!(o instanceof T.Mesh)||!o.visible||!o.geometry.attributes.position||o.geometry instanceof T.InstancedBufferGeometry)return
  let up:T.Object3D|null=o,name='';while(up){if(up.name)name=up.name+(name?' > '+name:'');up=up.parent}
  // The leaves of the gate swing open before them, and what flies or rides moves on.
  if(/gate|sky|horizon|bird|ground|terrain|hill|sea|water/i.test(name))return
  const p=o.geometry.attributes.position,x=o.geometry.index,many=o instanceof T.InstancedMesh?o.count:1,n=x?.count??p.count
  for(let i=0;i<many;i++){
   if(o instanceof T.InstancedMesh)o.getMatrixAt(i,m),m.premultiply(o.matrixWorld);else m.copy(o.matrixWorld)
   if(many>1){if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();const s=o.geometry.boundingSphere!.clone().applyMatrix4(m);if(!box.intersectsSphere(s))continue}
   for(let k=0;k<n;k+=3){for(let j=0;j<3;j++)v[j].fromBufferAttribute(p,x?x.getX(k+j):k+j).applyMatrix4(m)
    if(max(v[0].x,v[1].x,v[2].x)<box.min.x||min(v[0].x,v[1].x,v[2].x)>box.max.x||max(v[0].z,v[1].z,v[2].z)<from||min(v[0].z,v[1].z,v[2].z)>to||max(v[0].y,v[1].y,v[2].y)<low||min(v[0].y,v[1].y,v[2].y)>high)continue
    t.set(v[0],v[1],v[2]);if(!box.intersectsTriangle(t))continue
    const q=met.get(name)??[999,-999,999,-999,0,99,-99],near=[0,1,2].map(j=>v[j]);for(const a of near){q[0]=min(q[0],max(a.x,box.min.x));q[1]=max(q[1],min(a.x,box.max.x));q[2]=min(q[2],max(a.z,from));q[3]=max(q[3],min(a.z,to));q[5]=min(q[5],a.y);q[6]=max(q[6],a.y)}q[4]++
    met.set(name,q);if(loud&&q[4]<4000)(sc.userData.hits??=[]).push([name,...near.flatMap(a=>[a.x,a.y,a.z])])}}})
 if(loud){for(const [k,q] of met)console.log(site,k,q[4],'x',q[0].toFixed(2),q[1].toFixed(2),'z',q[2].toFixed(2),q[3].toFixed(2),'y',q[5].toFixed(2),q[6].toFixed(2))
  const rows=new Map<string,number>();for(const h of (sc.userData.hits??[]) as [string,...number[]][]){const z=(h[3]+h[6]+h[9])/3,k=h[0].split(' > ').at(-1)+' z '+Math.round(max(from,min(to,z)));rows.set(k,(rows.get(k)??0)+1)}console.log([...rows].map(([k,n])=>`${k}: ${n}`).join('\n'))}
 else assert(!met.size,`${stops[site].name}: ${[...met].map(([k,q])=>`${k} at ${q[0].toFixed(1)}, ${q[2].toFixed(1)}`).join('; ')} stands in the way of who rides in`)
}
console.log(`the way in is free at ${only.length} rings`)
