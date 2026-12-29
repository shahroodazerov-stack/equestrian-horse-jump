// Whoever works at the rail of a ring that is built as it really is: the crew inside it, the long lenses, those who have
// stopped for a word and the people of the story behind it. The place is built as the game builds it, and none of them
// stands in a wall, a hedge, a bench or a flag pole. Numbers of the stops as arguments look at those only.
// To build a place takes ten seconds. So every second one is in crowd-rail-odd.test.ts, for the limit of four minutes.
import assert from 'node:assert/strict'
import * as T from 'three'
import {backlot} from '../rig-canvas'
import {coursesAt,stops,visit} from '../../content/circuit'
import {floorAt} from '../../content/small'
import {present} from '../../web/people/cast'
import {crewPosts,passing,pressPlaces,starsAt} from '../../web/people/crowd-lane'
import {roomed} from '../../web/people/rail-room'
import {loadSkies} from '../../web/sky-atlas'
await Promise.all([backlot(),loadSkies()])
const {venue}=await import('../../web/venue')
const {min,max,hypot,ceil}=Math,only=process.argv.slice(2).map(Number),half=(globalThis as {half?:number}).half??0,body=.2,from=.35,to=1.7
let rings=0,seen=0
for(const [site,s] of stops.entries()){
 const f=floorAt(site);if(!s.real||!f.outline&&!roomed(site)||(only.length?!only.includes(site):site%2!==half))continue
 const c=visit(coursesAt(site)[0],site,0,s.sand),sc=new T.Scene();venue(sc,c,false,true);sc.updateMatrixWorld(true)
 const things=(sc.userData.ringThings as {things?:{x:number,z:number,r:number}[]}|undefined)?.things??[];present({hanneke:'rest',philippa:'rest'})
 const stars=starsAt(c,things),who=[...crewPosts(site,stars,f,c).flatMap(p=>[{what:'one of the crew',x:p.x,z:p.z},{what:'one of the crew',x:p.x,z:p.z+p.step}]),...pressPlaces(site,f).map(p=>({what:'a photographer',...p})),...passing(c).map(p=>({what:'somebody with a cup',x:p.x,z:p.z})),...stars.map(p=>({what:'somebody of the story',...p}))]
 const wrong=new Map<string,number>(),a=new T.Vector3(),b=new T.Vector3(),d=new T.Vector3(),p=new T.Vector3(),m=new T.Matrix4(),i_=new T.Matrix4(),box=new T.Box3(),near=(l:typeof who,x0:number,x1:number,z0:number,z1:number)=>l.filter(q=>q.x>x0-body&&q.x<x1+body&&q.z>z0-body&&q.z<z1+body)
 sc.traverse(o=>{
  if(!(o instanceof T.Mesh)||!o.visible||o.name==='Pressed sand')return;const g=o.geometry as T.BufferGeometry,at=g.attributes.position,ix=g.index;if(g.attributes.trait||!at||at.itemSize<3)return
  if(!g.boundingBox)g.computeBoundingBox();let name=o.name;for(let q=o.parent;!name&&q;q=q.parent)name=q.name
  for(let k=0,copies=o instanceof T.InstancedMesh?o.count:1;k<copies;k++){
   m.copy(o.matrixWorld);if(o instanceof T.InstancedMesh){o.getMatrixAt(k,i_);m.multiply(i_)}
   box.copy(g.boundingBox!).applyMatrix4(m);if(box.max.y<from||box.min.y>to)continue;const some=near(who,box.min.x,box.max.x,box.min.z,box.max.z);if(!some.length)continue
   for(let q=0,n=ix?ix.count:at.count;q+2<n;q+=3){
    for(const [v,j] of [[a,0],[b,1],[d,2]] as const)v.fromBufferAttribute(at,ix?ix.getX(q+j):q+j).applyMatrix4(m)
    if(max(a.y,b.y,d.y)<from||min(a.y,b.y,d.y)>to)continue
    const hit=near(some,min(a.x,b.x,d.x),max(a.x,b.x,d.x),min(a.z,b.z,d.z),max(a.z,b.z,d.z));if(!hit.length)continue
    const n=min(200,ceil(max(a.distanceTo(b),b.distanceTo(d),d.distanceTo(a))/.12)+1)
    for(let u=0;u<=n;u++)for(let v=0;v<=n-u;v++){p.copy(a).addScaledVector(b,u/n).addScaledVector(d,v/n).addScaledVector(a,-(u+v)/n);if(p.y>=from&&p.y<=to)for(const h of hit)if(hypot(p.x-h.x,p.z-h.z)<body)wrong.set(`${h.what} at ${h.x.toFixed(1)}, ${h.z.toFixed(1)} in ${name||'?'}`,0)}
   }
  }
 })
 rings++;seen+=who.length;console.log(`${site} ${s.name}: ${who.length} people at the rail, ${wrong.size} of them inside of something`)
 assert(!wrong.size,`${s.name}: ${[...wrong.keys()].join('; ')}`)
}
assert(rings>0);console.log(rings,'rings,',seen,'people at their rails')
