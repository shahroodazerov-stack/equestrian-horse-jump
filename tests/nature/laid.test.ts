// What is laid stone by stone, cut into a bank or left by the ice stands in batches (web/nature/batch.ts), which no other
// test of the rooms can see into. Every piece is asked with every corner of its nearest form: nothing solid within
// reach of a stirrup, on either way, up to the height of a rider's hat; and nothing that is not a number.
import * as T from 'three'
import assert from 'node:assert/strict'
import {trails} from '../../content/country'
import {relief} from '../../web/wild-relief'
import {clearOf,growRooms} from '../../web/nature/rooms'
import {buildRooms} from '../../web/nature/rooms-build'
import {wayside} from '../../web/nature/wayside'
import {lanes,markLanes} from '../../web/nature/lanes'

console.warn=()=>{}
const only=process.argv[2]?.split(','),least=4.5,hat=2.9
for(const c of trails){
 if(only&&!only.includes(c.land!))continue
 const r=relief(c)!,root=new T.Group(),clear=clearOf(r);growRooms(r,[],[],false);wayside(root,r,false);buildRooms(root,r,{value:0},false)
 const p=new T.Vector3(),m=new T.Matrix4();let pieces=0,close=99,where=''
 for(const o of root.children)if((o as T.BatchedMesh).isBatchedMesh){const b=o as T.BatchedMesh,pos=b.geometry.getAttribute('position'),idx=b.geometry.index!;b.userData.select?.(new T.Vector3(1e6,0,0))
  for(let i=0;i<b.instanceCount;i++){b.getMatrixAt(i,m);const [x0,z0]=[m.elements[12],m.elements[14]];if(!Number.isFinite(x0+z0))assert.fail(`${c.name}: ${b.name} is nowhere`)
   // Its nearest form: he comes and looks at it.
   b.userData.select?.(p.setFromMatrixPosition(m));const range=b.getGeometryRangeAt(b.getGeometryIdAt(i))!;pieces++
   // Bracken, barley and twigs may brush his boot (company.test.ts asks them, and feet.test.ts what stands beside the flags of a fence); of what hangs over the way every trunk and mast is wood.
   const soft=b.name==='Company'||b.name==='At the feet of the fences'?b.geometry.getAttribute('leaf'):undefined
   const step=soft?1:Math.max(1,Math.floor(range.count/900));for(let j=range.start;j<range.start+range.count;j+=step){const k=idx.getX(j);if(soft&&!(soft.getW(k)>1.5&&soft.getX(k)<.5&&soft.getY(k)<.05))continue;p.fromBufferAttribute(pos,k).applyMatrix4(m);const up=p.y-r.height(p.x,-p.z);// The crumbs at the toe of a bank are ground, not a thing one can hit.
    if(up<(b.name==='Banks'?.35:.12)||up>hat)continue;const d=clear(p.x,-p.z);if(d<close){close=d;where=`${b.name} at ${p.x.toFixed(1)}, ${(-p.z).toFixed(1)}, ${up.toFixed(2)} m high`}}}}
 if(process.env.SHOW)console.log(c.land,pieces,'pieces, closest',close.toFixed(2),where)
 else assert.ok(close>=least,`${c.name}: ${where} stands ${close.toFixed(2)} m from the way`)
 // The boards that show the longer way stand beside the straight one.
 markLanes(root,r,false);assert.equal(root.children.filter(o=>o.name.startsWith('Longer way')).length,lanes(c).length)
}
if(!process.env.SHOW)console.log('Laid clear of the way')
