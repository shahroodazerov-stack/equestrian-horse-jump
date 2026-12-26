// The old trees that hold a limb over the way (web/nature/boughs.ts). They are counted here tree by tree: nothing solid near
// the way, no twig in the face of rider or lens, every fence free, and never the same gate of two trees again.
import * as T from 'three'
import assert from 'node:assert/strict'
import {trails} from '../../content/country'
import {relief} from '../../web/wild-relief'
import {settle} from '../../web/wild-homes'
import {planOf,alsoOf} from '../../web/nature/moments/index'
import {wayOf} from '../../web/nature/progress'
import {clearOf,growRooms,hides,sightsOf} from '../../web/nature/rooms'
import {leant,reach,skirt,turnsOf,twigs} from '../../web/nature/boughs'
import {skirts} from '../../web/nature/skirts'

console.warn=()=>{};const show=!!process.env.SHOW
// A lean of a third of a radian to the east takes the top there and not down into the ground.
{const [x,y,z]=leant([0,10,0],turnsOf(.3,0),10);assert.ok(x>2&&x<3.2&&y>9.4&&y<10&&Math.abs(z)<.01);assert.deepEqual(leant([1,2,3],0,9),[1,2,3])}
for(const c of trails){
 const r=relief(c)!,homes=settle(new T.Group(),r,new T.Vector3(.5,.6,.5).normalize(),false),before=homes.keep.length;for(const o of [planOf(c.land),...alsoOf(c.land)])o?.claim?.(r,homes.keep,homes.trees,false)
 const g=growRooms(r,[...homes.solid.map(o=>({x:o.x,v:-o.z,r:o.w+1})),...homes.keep.slice(before),...homes.keep.filter(k=>k.field)],homes.keep,false),all=g.reach,clear=clearOf(r),sights=sightsOf(c),way=wayOf(r)
 if(!reach[c.land!]){assert.equal(all.length,0);continue}
 for(const b of all){const say=(t:string)=>`${c.name}, ${b.form} ${b.name} at metre ${b.m.toFixed(0)}: ${t}`,d=clear(b.x,-b.z);assert.ok(skirts[b.name!.replace('!','')]||b.kind==='scrub',say('has no table of its twigs'))
  assert.ok(d>=4.5,say(`${d.toFixed(2)} m from the way`));assert.ok(!sights.some(s=>Math.abs(s.gx-b.x)<62&&Math.abs(s.gv+b.z)<62&&hides(s,b.x,-b.z,.3)),say('before a fence'))
  // The stem as it leans: above two metres it may come nearer than four and a half, but not lower than hat and lens.
  const h=r.height(b.x,-b.z);for(let y=0;y<Math.min(9,b.h*.8);y+=.3){const [x,up,z]=leant([0,y,0],b.lean??0,b.h),e=clear(b.x+x,-(b.z+z));assert.ok(b.kind==='scrub'||e>4.35||h+up-r.height(b.x+x,-(b.z+z))>(e<4?3.2:2.0),say(`its stem ${(h+up).toFixed(1)} m up, ${e.toFixed(1)} m from the way`))}
  let low=99;twigs(r,b,(x,v,up)=>{const e=clear(x,v);if(e<1.7)low=Math.min(low,up);if(e<2.7)assert.ok(up>=skirt-.02,say(`a twig ${up.toFixed(1)} m high`))});assert.ok(low>=3.68,say(`a twig ${low.toFixed(1)} m over his head`))}
 // No pair: outside of the one tunnel two trees that face each other across the way stand at least a few strides apart, except for the one that a gale has thrown into another.
 const hand=(b:typeof all[number])=>{const p:[number,number,number]=[0,0,0];way.point(b.m,2,p);const q:[number,number,number]=[0,0,0];way.point(b.m,-2,q);return Math.hypot(p[0]-b.x,p[1]+b.z)<Math.hypot(q[0]-b.x,q[1]+b.z)?1:-1}
 const open=all.filter(b=>b.form!=='tunnel'&&b.form!=='hung'&&b.form!=='brush');for(const a of open)for(const b of open)if(a!==b&&hand(a)!==hand(b))assert.ok(Math.abs(a.m-b.m)>12,`${c.name}: a gate of two trees at metre ${a.m.toFixed(0)}`)
 const tunnel=all.filter(b=>b.form==='tunnel'),forms=new Set(all.map(b=>b.form));if(tunnel.length){const m=tunnel.map(b=>b.m);assert.ok(tunnel.length>=6&&Math.max(...m)-Math.min(...m)>32,`${c.name}: a tunnel of ${tunnel.length} trees over ${(Math.max(...m)-Math.min(...m)).toFixed(0)} m`)}
 assert.ok(all.length<170);assert.ok(c.land==='shore'||forms.size>=3,`${c.name}: only ${[...forms]}`)
 const count=(f:string)=>all.filter(b=>b.form===f).length;if(show)console.log(c.land,all.length,[...forms].map(f=>f+' '+count(f)).join(', '))
}
console.log('Old trees over the way')
