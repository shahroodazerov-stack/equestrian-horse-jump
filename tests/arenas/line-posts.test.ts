// The pair of posts at the start and the finish never stands on the track, on any course a
// place has ever offered and in none of the jump-offs. Run: npx tsx tests/arenas/line-posts.test.ts
import {strict as ok} from 'node:assert'
import {groundsAt,stops} from '../../content/circuit'
import type {Course} from '../../content/courses'
import {cut} from '../../content/jumpoff'
import {floorAt} from '../../content/small'
import {clearBoard,clearPost,postPlace,toTrack} from '../../web/venue/line-place'
let ends=0,aside=0,bare=0,squeezed=0,close=0
for(let site=0;site<stops.length;site++)for(const list of groundsAt(site))for(const c0 of list){
 const tight=!!floorAt(site).tight||!!stops[site].real||floorAt(site).half<30
 let off:Course|undefined;try{off=cut(c0)}catch{/* a course without a jump-off */}
 for(const c of off&&off!==c0?[c0,off]:[c0])for(const g of c.g)if(!g.k){
  const places=[-1,1].map(s=>postPlace(c,g,s)),name=`${stops[site].name} ${c.id} ${g.num?'finish':'start'}`
  ok.ok(places.some(Boolean),name+' has a post on neither side')
  places.forEach((p,i)=>{
   const s=i?1:-1;if(tight)close++;else ends++
   if(!p){tight?squeezed++:bare++;return}
   if(p.at!==g.w/2+.14)tight?squeezed++:aside++
   ok.ok(toTrack(c,g,s*p.at)>=clearPost,`${name}: a post on the track`)
   if(p.board)ok.ok([.22,.62,1.02].every(e=>toTrack(c,g,s*(p.at+e))>=clearBoard),`${name}: the board on the track`)
  })
 }
}
// Since the places have their real size there may be no ring as wide as a field left: the Grand Palais, 44 m wide, counts as narrow too.
ok.ok(!ends||aside&&aside+bare<ends*.02,`${aside} of ${ends} posts stand aside, ${bare} are missing`)
// On the quay of Monaco, on the beach and in the rings of real size a ring is narrower than a field, and the track comes back close to both lines.
ok.ok(squeezed<close*.15,`${squeezed} of ${close} posts stand aside or are missing in the narrow rings`)
console.log(`${ends} posts, ${aside} stand aside, ${bare} lie flat, none on the track`)
