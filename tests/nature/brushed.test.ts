// What flies off a fence: the same for the same ride, leaves only where there is green, a splinter only after a hard
// knock, and nothing that begins anywhere else than at the fence or flies backwards against the horse.
import assert from 'node:assert/strict'
import {trails} from '../../content/country'
import {Happens} from '../../content/ride-events'
import {groundAt} from '../../content/courses'
import {bits,counts,whereIs,type Blow} from '../../web/nature/brushed'

let leaves=0,chips=0,most=0
for(const c of trails)for(const [i,g] of c.g.entries()){
 if(g.k<3||g.k>5)continue
 const blow=(type:number,value:number,limb=1,plane=0):Blow=>({tick:5000+i,type,index:i,value,limb,plane})
 assert.ok(!counts(blow(Happens.Landing,0),g)&&counts(blow(Happens.Solid,0),g),'a landing is no knock')
 assert.equal(counts(blow(Happens.Cleared,0,-1,-1),g),g.k===5,'he goes through the top of every brush, and of nothing else')
 assert.equal(counts(blow(Happens.Rattle,.01),g),g.k===5,'a stroke of the hoof on timber raises nothing')
 for(const e of [blow(Happens.Rattle,.04),blow(Happens.Rattle,.22,2,1),...(g.k===5?[blow(Happens.Cleared,0,-1,-1)]:[blow(Happens.Solid,0,-1,-1)])]){
  const all=bits(c,g,e,.4,8,false);assert.deepEqual(all,bits(c,g,e,.4,8,false),'the same leaves every time');most=Math.max(most,all.length)
  assert.ok(bits(c,g,e,.4,8,true).length<=all.length,'no more on Performance')
  for(const b of all){
   assert.equal(b.kind==='leaf'||b.kind==='twig',g.k===5,'leaves from a hedge and splinters from timber');b.kind==='leaf'?leaves++:b.kind==='chip'?chips++:0
   const x=b.at[0]-g.p[0],v=-b.at[2]-g.p[1],along=x*g.d[0]+v*g.d[1],out=x*g.d[1]-v*g.d[0],y=b.at[1]-groundAt(c,...g.p)
   assert.ok(Math.abs(out)<g.w/2+.2&&along>-.3&&along<g.l+.3&&y>g.h-.25&&y<g.h+.3,`${c.land} ${g.num}: ${b.kind} begins at ${out.toFixed(2)}, ${along.toFixed(2)}, ${y.toFixed(2)}`)
   for(let t=0;t<4;t+=.1){const o=whereIs(b,t);if(!o)continue;assert.ok(Number.isFinite(o.x+o.y+o.z)&&(b.kind==='puff'||o.y>=b.floor-1e-6)&&Math.hypot(o.x-b.at[0],o.z-b.at[2])<9,'stays on the ground and near by')}
  }
  if(g.k!==5)assert.equal(all.some(b=>b.kind==='chip'),e.type===Happens.Solid||e.value>.036,'a splinter only after a hard knock')
 }
}
assert.ok(leaves>500&&chips>200)
console.log(`brushed: ${leaves} leaves and ${chips} splinters over all courses, at most ${most} things from one touch`)
