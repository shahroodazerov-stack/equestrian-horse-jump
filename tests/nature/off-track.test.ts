// The riding knows the ground of the track and not the hills beyond it. On the track the picture changes nothing;
// away from it horse and rider are carried over the land that is drawn, and through a river they wade.
import assert from 'node:assert/strict'
import {trails} from '../../content/country'
import {groundAt} from '../../content/courses'
import {carried,relief,standOn} from '../../web/wild-relief'

const state=(x:number,v:number,y:number)=>{const s=new Float32Array(64);s[1]=x;s[2]=v;s[33]=y;return s}
let far=0
for(const c of trails){
 const r=relief(c)!
 for(const [x,v] of c.route){const s=state(x,v,groundAt(c,x,v));assert.equal(carried(c,s),s,`${c.name}: the track itself is moved at ${x.toFixed(0)}, ${v.toFixed(0)}`)}
 for(let i=0;i<c.route.length-6;i+=60)for(const off of [-300,-120,-40,40,120,300]){
  const [x,v]=c.route[i],e=c.route[i+6],l=Math.hypot(e[0]-x,e[1]-v),X=x+(e[1]-v)/l*off,V=v-(e[0]-x)/l*off,s=carried(c,state(X,V,groundAt(c,X,V))),y=r.height(X,V)
  assert.ok(Math.abs(s[33]-standOn(c,X,V))<1e-3)
  assert.ok(s[33]>y-.05,`${c.name}: ${(y-s[33]).toFixed(1)} m under the ground, ${off} m beside the track`)
  // Where he is above the ground he is in the water. Coarse, because the bed is steeper than the map is fine.
  if(s[33]>y+.4)assert.ok(r.level[Math.round((-V-r.z0)/2.5)*r.nx+Math.round((X-r.x0)/2.5)]>y-.4,`${c.name}: in the air ${off} m beside the track`)
  far=Math.max(far,Math.abs(s[33]-groundAt(c,X,V)))
 }
}
assert.ok(far>20,'nobody has ridden up a hill')
