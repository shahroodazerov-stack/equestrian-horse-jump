// Each carved log is drawn once in web/nature/fence-relief.ts and cut from that drawing into a fine picture. Who changes
// the drawing cuts the picture again (tools/assets/relief.ts, then relief.py), or the fur lies beside the fox.
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import * as T from 'three'
import {trails} from '../../content/country'
import {groundAt} from '../../content/courses'
import {cutsOf,sealOf} from '../../tools/assets/relief-cuts'
import {countryJump,skins} from '../../web/country-fence'
import {drawn} from '../../web/nature/fence-relief'
const cuts=cutsOf(),seals=JSON.parse(readFileSync('tools/assets/relief.json','utf8')) as Record<string,number>
assert.deepEqual(cuts.map(c=>c.name).sort(),Object.keys(seals).sort(),'a picture for every carved log')
for(const c of cuts){
 assert.equal(sealOf(c),seals[c.name],c.name+' is drawn differently from its picture')
 for(const end of ['.webp','-o.webp','.ktx2','-o.ktx2'])assert.ok(existsSync(`public/country/carved-${c.name}${end}`),c.name+end)
}
// With its picture a log is one more mesh, close by only, and it lies where the bare one lies.
for(const c of cuts)drawn(c.name,new T.Texture(),new T.Texture())
console.warn=()=>{};let most=0
for(const c of trails){const skin=skins();for(const g of c.g)if(g.k===3){
 const n=new T.Group();n.position.y=groundAt(c,...g.p);countryJump(n,g,false,skin,c)
 n.traverse(o=>{if(!(o instanceof T.Mesh)||!o.name.endsWith('carving'))return
  let far=false;for(let u:T.Object3D=o;u.parent;u=u.parent)if(u.parent instanceof T.LOD)far=u.parent.levels[1].object===u
  assert.ok(!far,'far away it is drawn with everything else');assert.ok(!o.castShadow)
  const q=o.geometry as T.BufferGeometry,p=q.getAttribute('position'),uv=q.getAttribute('uv');most=Math.max(most,q.index!.count/3)
  for(let i=0;i<p.count;i++){assert.ok(p.getY(i)<g.h+.012&&p.getZ(i)<.36,g.num+' reaches out');assert.ok(uv.getX(i)>-1e-6&&uv.getX(i)<1+1e-6&&uv.getY(i)>=0&&uv.getY(i)<=1)}})
}}
assert.ok(most>1000&&most<12000,'triangles of a carved front: '+most)
console.log(`carved logs: ${cuts.length}, at most ${most} triangles`)
