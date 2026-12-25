// What stands in the lane behind the gate of a ring: the whole place is built as the game builds it, and everything of it
// between the ankle and the hat is entered into a plan of the lane, ten centimetres to a field. In the frame of the lane
// (web/people/cast-passers.ts): X into the ring from its end, Z to the right of whoever rides in.
import * as T from 'three'
import {backlot} from '../rig-canvas'
import {coursesAt,stops,visit} from '../../content/circuit'
import {loadSkies} from '../../web/sky-atlas'
await Promise.all([backlot(),loadSkies()])
const {venue}=await import('../../web/venue'),{roster}=await import('../../web/crowd'),{entryOf}=await import('../../web/arena/entry')
const {floor,ceil,min,max,hypot}=Math
export const cell=.1,deep=34,half=7
export type Lane={site:number,name:string,at:(x:number,z:number)=>string|undefined,free:(x:number,z:number,r:number)=>string|undefined,people:[number,number][],print:()=>void}
export const courseOf=(site:number)=>coursesAt(site).map(c=>visit(c,site,0,stops[site].sand)).find(c=>(c.mode===0||c.mode===3)&&!c.land)!
const built=(site:number)=>{const c=courseOf(site),sc=new T.Scene();venue(sc,c,false,true);sc.updateMatrixWorld(true);return {c,sc,people:[...roster]}}
// The same place between other heights is not built again.
let last:({site:number}&ReturnType<typeof built>)|undefined
export function laneOf(site:number,from=.16,to=1.85):Lane{
 if(last?.site!==site)last={site,...built(site)}
 const {c,sc}=last,all=last.people
 const gate=entryOf(c),field=new Map<number,string>(),key=(i:number,j:number)=>i*1000+j,a=new T.Vector3(),b=new T.Vector3(),d=new T.Vector3(),p=new T.Vector3(),m=new T.Matrix4(),i_=new T.Matrix4(),box=new T.Box3()
 const lane=new T.Box3(new T.Vector3(gate-half,from,60.35),new T.Vector3(gate+half,to,60+deep))
 const tri=(name:string)=>{
  if(min(a.y,b.y,d.y)>to||max(a.y,b.y,d.y)<from||max(a.z,b.z,d.z)<60.35||min(a.z,b.z,d.z)>60+deep||min(a.x,b.x,d.x)>gate+half||max(a.x,b.x,d.x)<gate-half)return
  const n=min(260,ceil(max(a.distanceTo(b),b.distanceTo(d),d.distanceTo(a))/(cell*.8))+1)
  for(let u=0;u<=n;u++)for(let v=0;v<=n-u;v++){p.copy(a).addScaledVector(b,u/n).addScaledVector(d,v/n).addScaledVector(a,-(u+v)/n);if(p.y<from||p.y>to||p.z<60.35)continue;const i=floor((60-p.z)/cell),j=floor((p.x-gate+half)/cell);if(j>=0&&j<2*half/cell&&-i<=deep/cell)field.set(key(-i,j),name)}}
 sc.traverse(o=>{
  if(!(o instanceof T.Mesh)||!o.visible)return;const g=o.geometry as T.BufferGeometry;if(g.attributes.trait)return
  // The leaf that swings into the ring is gone by the time.
  const at=g.attributes.position,ix=g.index,copies=o instanceof T.InstancedMesh?o.count:1;if(!at||at.itemSize<3)return
  let name=o.name;for(let q=o.parent;!name&&q;q=q.parent)name=q.name;if(name==='Pressed sand')return
  if(!g.boundingBox)g.computeBoundingBox()
  for(let k=0;k<copies;k++){
   m.copy(o.matrixWorld);if(o instanceof T.InstancedMesh){o.getMatrixAt(k,i_);m.multiply(i_)}
   if(!box.copy(g.boundingBox!).applyMatrix4(m).intersectsBox(lane))continue
   const n=ix?ix.count:at.count;for(let q=0;q+2<n;q+=3){a.fromBufferAttribute(at,ix?ix.getX(q):q).applyMatrix4(m);b.fromBufferAttribute(at,ix?ix.getX(q+1):q+1).applyMatrix4(m);d.fromBufferAttribute(at,ix?ix.getX(q+2):q+2).applyMatrix4(m);tri(name||'?')}
  }
 })
 const people=all.filter(q=>Math.abs(q.x-gate)<half&&q.z>60.3&&q.z<60+deep).map(q=>[60-q.z,q.x-gate] as [number,number])
 const at=(x:number,z:number)=>field.get(key(floor(-x/cell)+(-x/cell%1?1:0),floor((z+half)/cell)))
 return {site,name:stops[site].name,at,people,
  // Whether a circle of `r` round a place is bare, and if not, what is in it.
  free(x,z,r){for(let u=-r;u<=r+1e-6;u+=cell/2)for(let v=-r;v<=r+1e-6;v+=cell/2)if(hypot(u,v)<=r){const q=at(x+u,z+v);if(q)return q};for(const [px,pz] of people)if(hypot(px-x,pz-z)<r+.28)return 'somebody of the show';return},
  print(){for(let x=0;x<deep;x+=.5){let l='';for(let z=-half;z<half;z+=.2){let hit=false;for(let u=0;u<.5;u+=cell)for(let v=0;v<.2;v+=cell)hit||=!!at(-x-u-.02,z+v+.02);l+=people.some(([px,pz])=>px<=-x&&px>-x-.5&&pz>=z&&pz<z+.2)?'P':hit?'#':Math.abs(z)<.1?'|':'.'}console.log(String(-x).padStart(6),l)}}}
}
