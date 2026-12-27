// What stands behind the boards of each place, as a map of half metres: where a large piece finds
// ground that belongs to nobody. Writes DIR/SITE.json. verge.ts keeps what was read from it.
//   npx tsx tools/arena/outside.ts DIR SITE SITE ...
import {mkdirSync,writeFileSync} from 'node:fs'
import * as T from 'three'
import {backlot} from '../../tests/rig-canvas'
import {coursesAt,stops,visit} from '../../content/circuit'
import {loadSkies} from '../../web/sky-atlas'
await Promise.all([backlot(),loadSkies()])
const {venue}=await import('../../web/venue')
const [dir='outside',...sites]=process.argv.slice(2),W=320,H=400,X=80,Z=110
mkdirSync(dir,{recursive:true})
for(const site of sites.map(Number)){
 const c=visit(coursesAt(site)[3],site,0,stops[site].sand),sc=new T.Scene();venue(sc,c,false,true);sc.updateMatrixWorld(true)
 const high=new Float32Array(W*H),by=new Int16Array(W*H),names:string[]=[],v=new T.Vector3(),m=new T.Matrix4(),odd=new Set<string>()
 const mark=(x:number,y:number,z:number,n:number)=>{const i=Math.floor((x+X)*2),j=Math.floor((z+Z)*2);if(i<0||j<0||i>=W||j>=H||y<.3||y>20)return;const k=j*W+i;if(y>high[k]){high[k]=y;by[k]=n}}
 sc.traverse(o=>{
  if(!(o instanceof T.Mesh)||!o.visible)return
  let name=o.name;for(let p=o.parent;p&&!name;p=p.parent)name=p.name;const n=names.indexOf(name)<0?names.push(name)-1:names.indexOf(name),g=o.geometry as T.BufferGeometry,p=g.attributes.position
  if(/Ring rail|Sky|sky|horizon|Horizon/.test(name))return
  if(g.attributes.place){const a=g.attributes.place,q=(g as T.InstancedBufferGeometry).instanceCount;for(let i=0;i<Math.min(a.count,q);i++)mark(a.getX(i),1.7,a.getZ(i),n);return}
  if((g as T.InstancedBufferGeometry).isInstancedBufferGeometry){odd.add(name+' '+Object.keys(g.attributes).join());return}
  const each=(w:T.Matrix4)=>{
   const N=g.index?g.index.count:p.count,at=(k:number)=>v.fromBufferAttribute(p,g.index?g.index.getX(k):k).applyMatrix4(w),q=[0,0,0,0,0,0,0,0,0]
   for(let k=0;k+2<N;k+=3){for(let e=0;e<3;e++){at(k+e);q[3*e]=v.x;q[3*e+1]=v.y;q[3*e+2]=v.z}
    if(Math.max(q[1],q[4],q[7])<.3||Math.min(q[1],q[4],q[7])>14)continue
    const s=Math.min(40,Math.ceil(2.5*Math.max(Math.hypot(q[0]-q[3],q[2]-q[5]),Math.hypot(q[0]-q[6],q[2]-q[8]),Math.hypot(q[3]-q[6],q[5]-q[8]))))||1
    for(let a=0;a<=s;a++)for(let b=0;a+b<=s;b++){const A=a/s,B=b/s,C=1-A-B;mark(q[0]*C+q[3]*A+q[6]*B,q[1]*C+q[4]*A+q[7]*B,q[2]*C+q[5]*A+q[8]*B,n)}
   }}
  if(o instanceof T.InstancedMesh)for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);each(m.premultiply(o.matrixWorld))}else each(o.matrixWorld)
 })
 writeFileSync(`${dir}/${site}.json`,JSON.stringify({site,city:stops[site].city,names,high:Array.from(high,h=>Math.round(h*10)/10),by:Array.from(by),odd:[...odd]}))
 console.log(site,stops[site].city,names.length,[...odd].join(' | ').slice(0,300))
}
process.exit(0)
