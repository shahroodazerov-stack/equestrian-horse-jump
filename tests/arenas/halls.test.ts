// Whoever sits next to the horse is drawn apart and not counted here.
// The two halls that are built as they stand for the show: a full house, nothing hanging in the
// way of a rider over the highest fence, nothing standing on the way round, and no broken corner.
import assert from 'node:assert/strict'
import * as T from 'three'
import {backlot} from '../rig-canvas'
import {coursesAt,stops,visit} from '../../content/circuit'
import {floorAt,inside} from '../../content/small'
import {loadSkies} from '../../web/sky-atlas'
await Promise.all([backlot(),loadSkies()])
const {venue}=await import('../../web/venue'),v=new T.Vector3()
for(const [site,full,half] of [[32,4900,4900],[8,3500,2500]] as const)for(const low of [true,false]){
 const f=floorAt(site),sc=new T.Scene(),c=visit(coursesAt(site)[0],site,0,stops[site].sand);venue(sc,c,low,!low);sc.updateMatrixWorld(true)
 let people=0,hangs=99,broken=0;const inWay=new Map<string,number>(),m=new T.Matrix4()
 sc.traverse(o=>{
  if(!(o instanceof T.Mesh)||!o.visible)return
  const g=o.geometry as T.InstancedBufferGeometry,p=g.attributes.position;if(g.attributes.trait){people+=g.instanceCount;return}
  if(!p||g.instanceCount<Infinity&&!(o instanceof T.InstancedMesh)&&g.isInstancedBufferGeometry)return
  let up:T.Object3D|null=o,name='';while(up&&!name){name=up.name;up=up.parent}
  const n=o instanceof T.InstancedMesh?o.count:1
  for(let k=0;k<n;k++){
   const at=o instanceof T.InstancedMesh?(o.getMatrixAt(k,m),m.premultiply(o.matrixWorld)):o.matrixWorld
   for(let i=0;i<p.count;i+=o instanceof T.InstancedMesh?3:1){
    v.fromBufferAttribute(p,i).applyMatrix4(at);if(!Number.isFinite(v.x+v.y+v.z)){broken++;continue}
    if(inside(f,v.x,v.z)<1.2)continue
    if(v.y>4.6)hangs=Math.min(hangs,v.y)
    else if(v.y>.55&&!c.g.some(g=>Math.hypot(g.p[0]+g.d[0]*g.l/2-v.x,g.p[1]+g.d[1]*g.l/2+v.z)<g.w/2+1.9)){for(const q of c.route)if(Math.hypot(q[0]-v.x,q[1]+v.z)<.45){inWay.set(name+' '+v.toArray().map(q=>q.toFixed(1)).join(','),1);break}}
   }
  }
 })
 const where=stops[site].name+(low?' low':'')
 console.log(where,people,'people, lowest thing over the sand',hangs.toFixed(1),'m, on the way round:',[...inWay].map(q=>q.join(' ')).join(', ')||'nothing')
 assert.equal(broken,0,where);assert.ok(people>(low?half:full),`${where}: only ${people} people came`)
 assert.equal([...inWay.values()].reduce((a,b)=>a+b,0),0,where+': something stands on the way round');assert.ok(hangs>9,`${where}: something hangs ${hangs.toFixed(1)} m over the sand`)
}
