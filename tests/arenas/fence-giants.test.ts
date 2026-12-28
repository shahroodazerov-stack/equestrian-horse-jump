// The one great fence of a ring: every course of a place that has one has exactly one, always at
// a fence that stands alone, and it keeps out of the way of poles, flags and horses.
import assert from 'node:assert/strict'
import * as T from 'three'
import {backlot} from '../rig-canvas'
import {coursesAt,formerly,stops,visit} from '../../content/circuit'
import {giantOf,wants} from '../../web/arena/fence-giants'
import {giants} from '../../web/arena/fence-giants-all'
import {design,polesAt} from '../../web/arena/fence-style'
import {lorries} from '../../web/arena/real/lots'
import {shows} from '../../web/arena/real/jumps'
import {dress} from '../../web/arena/fences'
import {feetOf,half,reach} from '../../web/arena/fence-feet'
import {withDetail} from '../../web/mesh'
await backlot()
assert.deepEqual(Object.keys(giants),Object.keys(wants))
const at=new T.Vector3(),lines:string[]=[]
for(const site of stops.keys())for(const own of new Set([...coursesAt(site),...formerly(site)])){
 const c=visit(own,site,0,stops[site].sand),jumps=c.g.filter(g=>g.k===1),big=jumps.filter(g=>design(c,g)?.giant),where=stops[site].city+' '+c.id
 // A show that brings its real fences has none.
 if(!wants[site]||lorries[site]){assert.equal(big.length,0,where);continue}
 assert.equal(big.length,1,where+' has '+big.length);const [g]=big,d=design(c,g)!
 assert(!g.part&&g.num!==jumps[0].num&&d.kind!=='water'&&d.kind!=='cross',where+' '+g.num)
 // It is a matter of looks alone: poles, boards and what stands under them stay.
 const {rails,room,hung}=d,p=polesAt(c,g);assert.deepEqual([p.front,p.room,p.hung],[rails,room,hung],where)
 assert.equal(giantOf({...c,g:c.g.map(q=>q===jumps[1]?{...q,giant:true}:q)},q=>design(c,q))?.num,jumps[1].num,where+': a course may name its own')
 if(coursesAt(site).includes(own))lines.push(where+': '+g.num)
}
// Doha and Geneva have the gates of the real shows, larger and finer.
for(const site of Object.keys(giants).map(Number).filter(s=>!lorries[s]&&s!==7&&s!==8)){
 // The lowest and the highest fence it is ever put on.
 const all=coursesAt(site).map(t=>visit(t,site,0,stops[site].sand)).map(c=>({c,g:c.g.find(g=>design(c,g)?.giant)!})).sort((a,b)=>a.g.h-b.g.h)
 for(const {c,g} of new Set([all[0],all[all.length-1],...all.filter(({c,g})=>design(c,g)!.room)]))for(const low of [true,false])withDetail(low,()=>{
  const d=design(c,g)!,still=new T.Group(),h=Math.max(1.55,g.h+.44),where=stops[site].city+' '+c.id+(low?' low':' high');dress(still,d,g,h,low);still.updateMatrixWorld(true);let n=0;const wide=[0,0]
  still.traverse(o=>{if(!(o instanceof T.Mesh)||o.name!=='Fence of the place')return;n+=(o.geometry.index?.count??0)/3;const p=o.geometry.attributes.position
   for(let i=0;i<p.count;i++){at.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);const out=Math.abs(at.x)-g.w/2
    assert(Number.isFinite(at.x+at.y+at.z),where);assert(at.y>=0,where+' is in the ground '+at.y);assert(out<(shows[site]?1.7:1.265),where+' reaches out '+out);wide[+(at.x>0)]=Math.max(wide[+(at.x>0)],out)
    if(out>.022)assert(at.y<h+(out>.57?.75:.045),where+' is too high '+at.y+' at '+out)
    if(out<-.10){assert(at.z<=.405&&at.z>=-g.l-.35,where+' lies in the way '+at.z);assert(at.y<d.level-.05,where+' reaches the pole '+at.y)}
    // The flag has sky behind it, and the pole its cups.
    if(out>.022&&out<.23)assert(at.z<.62&&at.z>-g.l-.62,where+' hides the upright')}})
  assert(n>(low?300:5000)&&n<(low?5000:45000),where+' has '+n+' triangles');assert(wide[0]>1.1&&wide[1]>1.1,where+' is no giant: '+wide)
  if(c===all[0].c)console.log(where+', fence '+g.num+': '+n+' triangles')
 })
}
// The florist stands his boxes round it and not into it.
for(const site of Object.keys(giants).map(Number).filter(s=>!lorries[s]&&s!==7&&s!==8)){const c=visit(coursesAt(site)[0],site,0,stops[site].sand),g=c.g.find(g=>design(c,g)?.giant)!;for(const f of feetOf(c))if(f.g===g)for(const p of f.plants)if(p.out<1.2&&p.out>.2&&p.z>-g.l)assert(Math.abs(p.z)-reach[p.role]*p.size>.36,stops[site].city+': '+p.role+' stands in the figure '+p.z)}
void half;console.log(lines.join('\n'))
