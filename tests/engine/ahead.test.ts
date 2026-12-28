// A fence that another core has drawn is the same fence.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {coursesAt,stops,visit} from '../../content/circuit'
import {backlot} from '../rig-canvas'
import {read,written} from '../../web/engine/kept'
import {design,drawFence} from '../../web/arena/fences'
import {Craft} from '../../web/arena/fences-craft'
import {Leaves} from '../../web/arena/planters-leaves'
test('fences from another core',async()=>{
 await backlot()
 let seen=0
 for(const site of [2,5,9,14,20])for(const c of [visit(coursesAt(site)[0],site,0,stops[site].sand)])for(const g of c.g.filter(g=>g.k===1)){
  const d=design(c,g);if(!d)continue
  const f={d,g,height:Math.max(1.55,g.h+.44),low:false},at=new T.Matrix4().makeRotationY(.7).setPosition(3,.1,-20)
  const here=drawFence(f),there=read(written(drawFence(JSON.parse(JSON.stringify(f))))) as typeof here
  assert.equal(there.length,here.length)
  for(const [i,a] of here.entries()){
   const b=there[i],one=new Craft(),two=new Craft();one.take(Craft.of(a.k),at);two.take(Craft.of(b.k),at)
   assert.ok(one.pos.length>0||a.l.idx.length>0||a.side===0);for(const k of ['pos','nor','col','uv','surf','idx','cast','feet'] as const)assert.deepEqual(two[k],one[k])
   const l=new Leaves(),m=new Leaves();l.take(Leaves.of(a.l),at);m.take(Leaves.of(b.l),at);assert.deepEqual(m.pos,l.pos);assert.deepEqual(m.idx,l.idx);seen++
  }
 }
 assert.ok(seen>20)
})
