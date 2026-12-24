// Nobody and nothing stands in water by mistake. A photographer stood in the
// pond at Pratoni and a judge sat with table and umbrella in the lake at
// Karuizawa, because they were asked for the ground of the simulation and not
// for the bank that is drawn. All eight courses are laid out here as in the game.
import assert from 'node:assert/strict'
import * as T from 'three'
import {trails} from '../../content/country'
import {relief} from '../../web/wild-relief'
import {dressFences} from '../../web/fence-dress'
import {desks} from '../../web/nature/landmarks'
import {above,bank,dry} from '../../web/nature/ashore'
import {fieldPeople} from '../../web/people/crowd-field'
import {roster} from '../../web/crowd'
import {sown} from '../../web/flora'

// What may stand in the water, by name: what dresses a fence that itself stands in a ford or at its edge
// (the wings and the great one of each course: a lion on his pier, a duck, a beast in the loch). These are
// built up from the bed. The torii, the boats and the mills at the water belong to web/nature/places-*.ts.
const wadesByRight=(name:string)=>/^(Landmark|Great) \d+ · /.test(name)
const wrong=new Map<string,number>(),no=(text:string)=>wrong.set(text,(wrong.get(text)??0)+1)
let stands=0,people=0,tables=0,guests=0,flowers=0,near=0
for(const c of trails){
 const r=relief(c)!
 for(const low of [false,true]){
  roster.length=0;const from=sown.length,root=new T.Group();dressFences(root,r,low)
  // A hand above the water under the soles, and a step and a half of dry bank around them.
  for(const p of roster){people++;const a=above(r,p.x,-p.z);if(a!==undefined&&a<2)near++;if(!dry(r,p.x,-p.z,bank))no(c.land+': somebody of the officials or watchers in the water');if(a!==undefined&&p.y-(r.height(p.x,-p.z)-a)<.09)no(c.land+': wet soles')}
  for(const d of desks){tables++;if(!dry(r,d.x,d.v,.6))no(c.land+': chair, umbrella or table in the water')}
  assert.ok(desks.length>=3*.8*c.g.filter(g=>g.k&&!g.alt&&!(g.part>1)).length,c.land+': the judges have been left out instead of moved')
  for(const b of sown.slice(from))if(b.kind.startsWith('bed')&&b.at.elements[13]<r.height(b.x,-b.z)+.1){flowers++;if((above(r,b.x,-b.z)??1)<0)no(c.land+': flowers in the water')}
  for(const o of root.children as T.Mesh[])if(o.name==='Fence dressing'){const p=o.geometry.getAttribute('position');for(let i=0;i<p.count;i+=9){const x=p.getX(i),v=-p.getZ(i);if((above(r,x,v)??1)<0){no(c.land+': casks or crates in the water');break}}}
   // The stall where the crowd gets its tea, all of it from peg to peg, and its flags (web/nature/stalls.ts).
   else if(/^Stall/.test(o.name)){const p=o.geometry.getAttribute('position');stands++;for(let i=0;i<p.count;i+=7){const x=p.getX(i),v=-p.getZ(i);if((above(r,x,v)??1)<0){no(c.land+': '+o.name+' in the water');break}}}
   else if(!wadesByRight(o.name)&&!/^(Built ground|Fence banners|Longer way)/.test(o.name))assert.fail('what is '+o.name+'?')
  // The crowd along the ropes, its chairs, rugs and stakes (web/people/crowd-field.ts).
  const field=fieldPeople(c,roster,low);for(const p of field.people){guests++;if((above(r,p.x,-p.z)??1)<.02)no(c.land+': a guest in the water')}
 }
}
for(const [t,n] of wrong)console.log('wrong:',t,n)
assert.ok(stands>=3*2*trails.length,'every course has a stall and its flags: '+stands);assert.equal(wrong.size,0,'see above');assert.ok(near>40,'the banks are not empty: '+near)
console.log(`dry feet: ${people} officials and watchers, ${near} of them by the water, ${tables/3} desks, ${guests} guests and ${flowers} beds on eight courses`)
