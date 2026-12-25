// The air of a show is clear: after a clear round there is paper, and at night there are fireworks far behind
// the stand, but no cone of light lies between a lens and the pair, in no arena and at no hour.
import assert from 'node:assert/strict'
import * as T from 'three'
import {celebrate} from '../../web/celebrate'
import {tracks,visit} from '../../content/circuit'
const seen=new Set<string>();let places=0
for(const track of tracks)for(const night of [false,true]){
 const sc=new T.Scene(),c=visit(track,3,0,false,false,false),party=celebrate(sc,c,{light:1,low:false,night,open:true});places++
 for(const t of [.5,2,5,8]){party(t);sc.traverseVisible(o=>{if(o instanceof T.Mesh||o instanceof T.LineSegments||o instanceof T.Sprite)seen.add(o.name)})}
 // What adds its light to the picture stays beyond the far stand.
 sc.traverse(o=>{const m=(o as T.Mesh).material as T.Material|undefined;if(m?.blending!==T.AdditiveBlending)return
  const p=(o as T.Mesh).geometry.attributes.position;for(let i=0;i<p.count;i++)assert(p.getZ(i)<-110&&p.getY(i)>45,o.name+' stands in the air of the ring')})
}
assert.deepEqual([...seen].sort(),['Fireworks','Paper'])
console.log('Clear air: '+places+' evenings and days with paper and fireworks, and no cone of light')
