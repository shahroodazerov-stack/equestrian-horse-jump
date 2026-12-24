// Steps in the ground of the country: the picture and the ride have to share every
// edge to the centimetre, the built ground may not leave a seam, and each question
// with a step has a way beside it that stays on the meadow.
import assert from 'node:assert/strict'
import * as T from 'three'
import {trails,inWater,waterAt} from '../../content/country'
import {groundAt,suggested,terrain} from '../../content/courses'
import {relief,step} from '../../web/wild-relief'
import {builtGround,edgeOf} from '../../web/nature/ground-steps'
import {homeOf,groundAt as local} from '../../web/country-fence'

let sites=0,edges=0,most=0
for(const c of trails.filter(c=>c.steps)){
 const r=relief(c)!,land=c.land!
 // The heights that people, props and grass stand on are those of the ride.
 for(const q of c.steps!)for(let a=-24;a<44;a+=.7)for(let b=-8;b<=8;b+=1.6){
  const x=q.p[0]+a*q.d[0]+b*q.d[1],v=q.p[1]+a*q.d[1]-b*q.d[0];if(r.near(x,v)>7||inWater(c,x,v))continue
  const gap=Math.abs(r.height(x,v)-groundAt(c,x,v));assert.ok(gap<.09,`${land}: ${gap.toFixed(2)} m off at an edge`)
 }
 // One tile like those of wild-ground.ts, only large enough for all of it.
 const root=new T.Group(),p:number[]=[],w=r.nx
 for(let j=0;j<r.nz;j++)for(let i=0;i<w;i++)p.push(r.x0+i*step,r.h[j*w+i],r.z0+j*step)
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));const tile=new T.Mesh(g,new T.MeshBasicMaterial());tile.name='Countryside';root.add(tile)
 const before=Float32Array.from(p);builtGround(root,r,false)
 const patches=root.children.filter(o=>o.name==='Built ground') as T.Mesh[];assert.ok(patches.length,land+' has built ground')
 const now=g.getAttribute('position');let sunk=0;for(let k=0;k<now.count;k++)if(now.getY(k)<before[3*k+1]-1)sunk++;assert.ok(sunk>50)
 for(const o of patches){
  sites++;const q=o.geometry.getAttribute('position'),n=o.geometry.getAttribute('normal');most=Math.max(most,q.count/3)
  let area=0,x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let k=0;k<q.count;k+=3){const [ax,az,bx,bz,cx,cz]=[q.getX(k),q.getZ(k),q.getX(k+1),q.getZ(k+1),q.getX(k+2),q.getZ(k+2)],s=((bx-ax)*(cz-az)-(cx-ax)*(bz-az))/2;assert.ok(s<1e-3,'faces up');area-=s}
  for(let k=0;k<q.count;k++){x0=Math.min(x0,q.getX(k));x1=Math.max(x1,q.getX(k));z0=Math.min(z0,q.getZ(k));z1=Math.max(z1,q.getZ(k));assert.ok(Math.abs(Math.hypot(n.getX(k),n.getY(k),n.getZ(k))-1)<1e-3&&n.getY(k)>0)}
  assert.ok(Math.abs(area-(x1-x0)*(z1-z0))<.5,`${land}: the patch has a hole of ${((x1-x0)*(z1-z0)-area).toFixed(2)} square metres`)
  // Its rim lies on the ground around it.
  for(let k=0;k<q.count;k++){const x=q.getX(k),z=q.getZ(k);if(Math.min(Math.abs(x-x0),Math.abs(x-x1),Math.abs(z-z0),Math.abs(z-z1))>.001)continue
   const u=(x-r.x0)/step,m=(z-r.z0)/step,i=Math.min(w-2,Math.floor(u)),j=Math.floor(m),a=u-i,b=m-j,at=(s:number,t:number)=>before[3*((j+t)*w+i+s)+1],y=(at(0,0)*(1-a)+at(1,0)*a)*(1-b)+(b>1e-6?(at(0,1)*(1-a)+at(1,1)*a)*b:0);assert.ok(Math.abs(q.getY(k)-y)<.012,`${land}: a seam of ${(q.getY(k)-y).toFixed(3)} m`)}
 }
 for(const g of c.g){
  const q=edgeOf(c,g);if(!q)continue
  edges++;assert.equal(homeOf(g),c)
  // Before it he stands on the ground of the ride, behind it higher or lower by the height of the step.
  const low=local(g,0,-g.l-1.2,c)-local(g,0,0,c),plain=terrain(g.p[0]+(g.l+1.2)*g.d[0],g.p[1]+(g.l+1.2)*g.d[1])-terrain(...g.p);assert.ok(Math.abs(low-plain-q.h)<.13,`${land} ${g.num}: the step is ${(low-plain).toFixed(2)} m, not ${q.h}`)
  const wide=c.g.find(o=>o.alt&&o.num===g.num&&o.part===g.part);assert.ok(wide,`${land} ${g.num}: a way beside the step`)
  for(const a of [-3,0,3])for(const b of [-wide!.w/2,wide!.w/2]){const x=wide!.p[0]+a*wide!.d[0]+b*wide!.d[1],v=wide!.p[1]+a*wide!.d[1]-b*wide!.d[0];assert.ok(Math.abs(groundAt(c,x,v)-terrain(x,v))<.05,`${land} ${g.num}: the longer way stays on the meadow`)}
 }
 // The longer way never meets an edge.
 let last=NaN;for(const [x,v] of suggested(c,true)){const y=groundAt(c,x,v);if(Number.isFinite(last)&&Math.abs(y-last)>.25&&!c.g.some(g=>g.part>0&&!c.g.some(o=>o.alt&&o.num===g.num&&o.part===g.part)&&Math.hypot(g.p[0]-x,g.p[1]-v)<4))assert.fail(land+': an edge on the longer way');last=y}
}
// The drop at Burghley ends in the river.
{const c=trails.find(t=>t.land==='autumn')!,g=c.g.find(g=>edgeOf(c,g))!;for(const d of [1.5,4,8]){const x=g.p[0]+d*g.d[0],v=g.p[1]+d*g.d[1];assert.ok(inWater(c,x,v),`no water ${d} m behind the drop`);assert.ok(waterAt(c,x,v)!-groundAt(c,x,v)<.45,'too deep')}}
console.log(`steps: ${edges} edges in ${sites} places, at most ${Math.round(most)} triangles in a patch`)
