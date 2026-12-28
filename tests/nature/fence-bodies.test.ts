// The bodies of the cross-country fences: each one an idea of its own, and every one of them exactly the fence
// that the horse has to clear. Nothing stands above the measured top, nothing sticks out in front or behind.
import assert from 'node:assert/strict'
import * as T from 'three'
import {trails} from '../../content/country'
import {groundAt} from '../../content/courses'
import {countryJump,skins} from '../../web/country-fence'
import {main,nameOf} from '../../web/nature/fence-names'
import {sown} from '../../web/flora'

const quiet=new Set(['plain','hung']) // honest logs: water and longer ways may have more than two of them
let bodies=0,most=0,heavy=0,crowd=0,calls=0
const all=new Set<string>()
for(const c of trails){
 const skin=skins(),list=c.g.filter(main),names=list.map(g=>nameOf(c,g)!),count=new Map<string,number>(),cost:{x:number,v:number,near:number,far:number}[]=[]
 assert.ok(names.every(n=>n),c.land+': every fence has a name for its body')
 names.forEach((n,i)=>{if(i&&n!=='-')assert.notEqual(n,names[i-1],`${c.land}: ${list[i].num} is the fence before it once more`);count.set(n,(count.get(n)??0)+1);all.add(c.land+n)})
 for(const [n,k] of count)assert.ok(k<=(quiet.has(n)?3:2),`${c.land}: ${n} stands there ${k} times`)
 for(const g of c.g){
  if(g.k<3||!g.num)continue
  const node=new T.Group(),y0=groundAt(c,...g.p);node.position.y=y0;sown.length=0;countryJump(node,g,false,skin,c);node.updateMatrixWorld(true)
  let near=0,far=0,top=-9,own=0;const p=new T.Vector3(),name=nameOf(c,g)??'plain'
  node.traverse(o=>{
   if(!(o instanceof T.Mesh)||o.name.startsWith('Jump flags'))return
   let u:T.Object3D=o,second=false;while(u.parent){if(u.parent instanceof T.LOD)second=u.parent.levels[1].object===u;u=u.parent}
   const G=o.geometry as T.BufferGeometry,q=G.getAttribute('position'),n=(G.index?.count??q.count)/3;if(second)far+=n;else{near+=n;own+=+!o.userData.loose} // a loose piece goes into the call of its material, see gather.ts
   // A corner without a direction for its light is black in the game, and the glow of the lens spreads it over the fence.
   const N=G.getAttribute('normal');if(N){let lost=0;for(let i=0;i<N.count;i++)if(Math.hypot(N.getX(i),N.getY(i),N.getZ(i))<.3)lost++;assert.equal(lost,0,`${c.land} ${g.num} ${name}: ${lost} corners of ${o.name} have no direction`)}
   if(!main(g)||name==='-')return // the log at the lip of a drop stands on its steps
   for(let i=0;i<q.count;i++){
    p.fromBufferAttribute(q,i).applyMatrix4(o.matrixWorld);p.y-=y0;assert.ok(Number.isFinite(p.x+p.y+p.z),name)
    if(Math.abs(p.x)<g.w/2+.2)top=Math.max(top,Math.min(p.y,g.h+.012));if(Math.abs(p.x)>g.w/2)continue
    assert.ok(p.y<g.h+.012,`${c.land} ${g.num} ${name}: ${(p.y-g.h).toFixed(3)} m above the measured top`)
    assert.ok(p.z<.36&&p.z>-g.l-.36,`${c.land} ${g.num} ${name}: reaches ${p.z.toFixed(2)} m, spread ${g.l}`)
   }
  })
  if(main(g)&&name!=='-'){bodies++;assert.ok(top>g.h-(g.k===5?.32:.05),`${c.land} ${g.num} ${name}: only ${top.toFixed(2)} m high`)}
  assert.ok(sown.every(s=>s.kind!=='brush')===(g.k!==5&&!g.corner),'green on a brush and on nothing else')
  most=Math.max(most,near);if(main(g))heavy=Math.max(heavy,far);calls=Math.max(calls,own);cost.push({x:g.p[0],v:g.p[1],near,far})
 }
 // What the fences of a course may cost from any place of the ride, and that is without what the lens leaves out.
 for(const o of cost){const seen=cost.reduce((n,q)=>{const d=Math.hypot(q.x-o.x,q.v-o.v);return n+(d<42?q.near:d<260?q.far:0)},0);crowd=Math.max(crowd,seen);assert.ok(seen<34000,`${c.land}: ${Math.round(seen)} triangles in all directions`)}
}
assert.ok(calls<=6,'draw calls of one fence')
console.log(`fence bodies: ${bodies} fences, ${all.size} different ones, at most ${most} triangles near, ${heavy} far, ${Math.round(crowd)} around one place, ${calls} calls`)
