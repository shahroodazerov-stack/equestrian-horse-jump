// A pram beside a couple at the rail. Carrycot, folding hood, chassis and
// spoked wheels in one draw for all of them.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import type {Guest} from './crowd-parties'
import {pairFrom} from './crowd-parties'

const {sin,cos,abs,sign,PI,pow,hypot}=Math
const P=(x:number,y:number,z:number)=>new T.Vector3(x,y,z)
// A skin over a grid of points, open or closed around.
function sheet(rows:T.Vector3[][],colour:number){
 const n=rows[0].length,g=new T.BufferGeometry(),index:number[]=[]
 g.setAttribute('position',new T.Float32BufferAttribute(rows.flat().flatMap(p=>[p.x,p.y,p.z]),3))
 for(let i=0;i+1<rows.length;i++)for(let j=0;j+1<n;j++){const a=i*n+j,b=a+1,c=a+n,d=c+1;index.push(a,c,b,b,c,d)}
 g.setIndex(index);g.computeVertexNormals()
 // Where the hoops meet, a corner has no face of its own: it takes the light of the point beside it.
 const l=g.attributes.normal;for(let k=0;k<l.count;k++)if(hypot(l.getX(k),l.getY(k),l.getZ(k))<.01){const q=k%n?k-1:k+1;l.setXYZ(k,l.getX(q),l.getY(q),l.getZ(q))}
 return dye(g,colour)
}
function dye(g:T.BufferGeometry,colour:number){
 const c=new T.Color(colour),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([c.r,c.g,c.b],i*3)
 g.setAttribute('color',new T.BufferAttribute(a,3));g.deleteAttribute('uv');return g
}
const shape=(g:T.BufferGeometry)=>{g.name='outline';return g}
function tube(points:T.Vector3[],r:number,colour:number,sides=7){return dye(new T.TubeGeometry(new T.CatmullRomCurve3(points,false,'catmullrom',.15),points.length>2?points.length*5:1,r,sides),colour)}
const chrome=0xb9bdc2,rubber=0x17181a,leather=0x4a2f20
function pram(cloth:number,blanket:number){
 const parts:T.BufferGeometry[]=[],a=.40,b=.185,rim=(t:number,s=1,y=0)=>{const c=cos(t),q=sin(t);return P(a*s*sign(c)*pow(abs(c),.78),y,b*s*sign(q)*pow(abs(q),.78))},round=Array.from({length:37},(_,i)=>i/36*2*PI)
 // Carrycot, with a rolled edge, and what lies over the child.
 parts.push(shape(sheet(([[.985,.765],[1.02,.772],[1.03,.760],[1.01,.735],[1.,.68],[.97,.61],[.90,.56],[.74,.532],[.02,.522]] as const).map(([s,y])=>round.map(t=>rim(t,s,y))).reverse(),cloth)))
 parts.push(shape(sheet([1,.93,.8,.6,.35,.02].map((s,i)=>round.map(t=>{const p=rim(t,s*.99,0);return P(p.x,.757+.052*(1-s*s)+.006*sin(p.x*31+p.z*9)*(i?1:0),p.z)})).reverse(),blanket)))
 // The hood: cloth hangs a little between four hoops.
 const hood=(k:number,colour:number,flip:boolean)=>{const rows=Array.from({length:21},(_,i)=>{const f=i/20*2.25,sag=1-.045*abs(sin(i/20*4*PI));return Array.from({length:19},(_,j)=>{const h=j/18*PI,r=(.345*k)*pow(sin(h),.62)*(.35+.65*sag);return P(-.075-cos(f)*r,.755+sin(f)*r*.98,(b+.012)*k*sign(cos(h))*pow(abs(cos(h)),.72))})});return sheet(flip?rows.reverse():rows,colour)}
 parts.push(shape(hood(1,cloth,true)),hood(.975,0xd9d2c2,false))
 parts.push(tube(Array.from({length:11},(_,j)=>{const h=j/10*PI,r=.348*pow(sin(h),.62);return P(-.075-cos(2.25)*r,.755+sin(2.25)*r*.98,(b+.014)*sign(cos(h))*pow(abs(cos(h)),.72))}),.007,chrome))
 // Chassis: two crossed sides, the push bar with its grip, axles and a basket.
 for(const z of [-1,1]){
  parts.push(tube([P(.30,.125,z*.235),P(.05,.42,z*.215),P(-.40,.93,z*.205),P(-.50,1.015,z*.20)],.0095,chrome))
  parts.push(tube([P(-.31,.135,z*.235),P(-.05,.40,z*.215),P(.22,.60,z*.19)],.0095,chrome))
  parts.push(tube([P(-.20,.255,z*.225),P(.18,.255,z*.225)],.006,chrome))
  for(const [x,r] of [[.30,.115],[-.31,.135]]){
   const tyre=new T.TorusGeometry(r-.015,.015,8,26);tyre.translate(x,r,z*.262);parts.push(shape(dye(tyre,rubber)))
   const ring=new T.TorusGeometry(r-.032,.005,5,22);ring.translate(x,r,z*.262);parts.push(dye(ring,chrome))
   const hub=new T.CylinderGeometry(.018,.018,.045,10);hub.rotateX(PI/2);hub.translate(x,r,z*.262);parts.push(dye(hub,chrome))
   for(let k=0;k<8;k++){const q=k/8*2*PI+.2;parts.push(tube([P(x,r,z*.262),P(x+cos(q)*(r-.03),r+sin(q)*(r-.03),z*.262)],.0025,chrome,4))}
  }
 }
 parts.push(tube([P(-.50,1.015,-.20),P(-.522,1.03,-.17),P(-.522,1.03,.17),P(-.50,1.015,.20)],.0135,leather,9))
 for(const [x,r] of [[.30,.115],[-.31,.135]])parts.push(tube([P(x,r,-.26),P(x,r,.26)],.007,chrome))
 const loop=(s:number,y:number)=>Array.from({length:25},(_,i)=>{const t=i/24*2*PI,c=cos(t),q=sin(t);return P(-.01+.235*s*sign(c)*pow(abs(c),.4),y,.205*s*sign(q)*pow(abs(q),.4))})
 parts.push(sheet([loop(.02,.175),loop(.86,.178),loop(.92,.19),loop(1,.27)],0x2b2d31))
 for(const g of parts)if(!g.index)throw Error('Pram without index')
 // What makes the outline comes first in the list: cloth and tyres, then the four thick tubes.
 const outline=parts.filter(g=>g.name==='outline'),rest=parts.filter(g=>g.name!=='outline'),g=mergeGeometries([...outline,...rest])!
 g.userData={outline:outline.reduce((n,p)=>n+p.index!.count,0)};for(const p of parts)p.dispose();return g
}
// One or two in the whole arena, on the open side of a couple.
export function prams(list:Guest[],most=2){
 const at:number[][]=[],near=(x:number,z:number,r:number,not?:Guest)=>list.some(q=>q!==not&&hypot(q.x-x,q.z-z)<r)
 for(const p of list){
  if(at.length>=most)break
  if(p.sheet!=='rail'||p.who!<pairFrom||[28,29,31].includes(p.who!)||p.y>1)continue
  for(const way of [1,-1]){
   const q=Math.round(p.yaw/(PI/2))*PI/2,x=p.x+cos(q)*way*1.02+sin(q)*.12,z=p.z-sin(q)*way*1.02+cos(q)*.12
   if(near(x,z,.62,p)||at.some(o=>hypot(o[0]-x,o[2]-z)<14))continue
   at.push([x,p.y,z,q+(way>0?0:PI)+.22*sin(p.phase*5)]);break
  }
 }
 return at.length?parked(at):undefined
}
// Prams at given places: x, y, z and the way they face. All of them in one draw, and of those only the ones that
// the lens sees, or the light for their shadow: across country most stand behind the rider's back.
export function parked(at:readonly number[][],reach=Infinity){
 const g=pram(0x27364a,0xcfc3ab),n=g.attributes.position.count,index=g.index!,outline=g.clone().setIndex(new T.BufferAttribute(index.array.slice(0,g.userData.outline),1))
 const mesh=new T.BatchedMesh(at.length,2*n,index.count+g.userData.outline,new T.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:.05,side:T.DoubleSide})),whole=mesh.addGeometry(g),bare=mesh.addGeometry(outline),o=new T.Object3D(),eye=new T.Vector3()
 at.forEach(([x,y,z,yaw])=>{o.position.set(x,y,z);o.rotation.y=yaw;o.updateMatrix();mesh.setMatrixAt(mesh.addInstance(bare),o.matrix)});g.dispose();outline.dispose()
 // Nobody counts spokes at thirty metres, and a shadow has none.
 const choose=mesh.onBeforeRender.bind(mesh)
 mesh.onBeforeRender=(r,s,camera,...rest)=>{
  eye.setFromMatrixPosition(camera.matrixWorld);const wide=(camera as T.PerspectiveCamera).fov??45
  at.forEach(([x,,z],i)=>{const d=hypot(x-eye.x,z-eye.z);mesh.setVisibleAt(i,d<reach);mesh.setGeometryIdAt(i,d*wide<30*45?whole:bare)});choose(r,s,camera,...rest)
 }
 mesh.onBeforeShadow=(r,_o,_c,light,...rest)=>{at.forEach((_,i)=>mesh.setGeometryIdAt(i,bare));choose(r,null!,light,...rest)}
 mesh.sortObjects=false;mesh.computeBoundingSphere();mesh.name='Prams';mesh.castShadow=mesh.receiveShadow=true;return mesh
}
