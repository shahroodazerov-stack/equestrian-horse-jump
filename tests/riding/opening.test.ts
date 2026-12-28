// A pair is let get going: one low fence, two more by themselves, and only then a double
// or a treble. The ground plan and every fence that stays are those of the course before.
import assert from 'node:assert/strict'
import {courseAt,formerly,groundsAt,stops} from '../../content/circuit'
import {off} from '../../content/distances'
import {cut,shortened} from '../../content/jumpoff'
import {alone,early,opened,plainId} from '../../content/opening'
import {sunday,sundayOf} from '../../content/sunday'

let kinder=0,same=0,sites=0
for(const site of stops.keys()){
 const was=formerly(site),now=groundsAt(site).slice(1,-1).find(l=>l.slice(0,4).some(c=>plainId(c.id)!==c.id));if(!now)continue
 sites++
 for(const [k,c] of now.slice(0,4).entries()){
  assert.ok(!early(c.g),`${stops[site].city}, ${c.name} begins with a combination`)
  if(c===was[k]){same++;continue}
  kinder++;assert.equal(plainId(c.id),was[k].id);assert.equal(opened(c),c,'Once is enough')
  assert.equal(courseAt(site,c.id),c);assert.equal(courseAt(site,was[k].id),was[k],'An old ride finds its course')
  assert.equal(c.route,was[k].route);assert.equal(c.limit,was[k].limit)
  const g=c.g.slice(1,-1),old=was[k].g;assert.ok(g.every(q=>old.some(o=>o.p===q.p&&o.d===q.d&&o.style===q.style&&o.h>=q.h)));assert.deepEqual(g.filter(q=>q.num>alone),old.slice(1,-1).filter(q=>q.num>alone))
  assert.deepEqual([...new Set(g.map(q=>q.num))],[...new Set(old.slice(1,-1).map(q=>q.num))],'Every number is still there')
  assert.ok(g[0].h<=Math.max(...g.map(q=>q.h))-.1,c.id+' begins low')
  // What is left on one line fits a stride.
  for(const [a,b] of [[g[0],g[1]],[g[1],g[2]]]){const x=b.p[0]-a.p[0],y=b.p[1]-a.p[1],d=Math.hypot(x,y);if(d-a.l<29.6&&(x*a.d[0]+y*a.d[1])/d>.97&&a.d[0]*b.d[0]+a.d[1]*b.d[1]>.97)assert.ok(off(d-a.l)<.16,`${c.id}: ${(d-a.l).toFixed(1)} m from ${a.num} to ${b.num}`)}
 }
 for(const c of [now[0],now[2]])if(shortened(c))assert.ok(cut(c).g.length-2>5,c.id+' has a jump-off')
 const big=sundayOf(now);assert.ok(big,stops[site].city+' has a small course');const s=sunday(big);assert.ok(s.g.length-2>8&&cut(s).g.length-2>4,s.id);if(big.id!==plainId(big.id))assert.ok(!early(s.g),s.id)
}
// Every venue has drawn courses by now, which begin kindly of themselves. A career that
// began before that still rides these.
assert.ok(kinder+same===4*sites&&sites>=20&&kinder>same*2,`${kinder} and ${same}`)
console.log(`${sites} venues: ${kinder} courses begin more kindly, ${same} did already`)
