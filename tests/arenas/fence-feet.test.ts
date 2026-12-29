// Plants at the feet of every fence, on every course of every place: nothing on the line or in
// the way to a fence, nothing under the poles but what is low, both feet dressed unless the
// track or another fence is there, and a budget for the whole ring.
import assert from 'node:assert/strict'
import * as T from 'three'
import {coursesAt,formerly,stops,visit} from '../../content/circuit'
import {floorOf,inside} from '../../content/small'
import {backlot} from '../rig-canvas'
await backlot()
const {across,feetOf,half,outmost,reach}=await import('../../web/arena/fence-feet'),{florists,setOut}=await import('../../web/arena/fence-plants'),{gears}=await import('../../web/arena/real/gears')
const {hypot,abs,sin,cos}=Math
// ---- the choice ----
// A place built as it really is has the plants of its own event: web/arena/real/gear.ts.
for(const [site,s] of stops.entries())assert(gears[site]||florists[site],s.city+' has no florist')
for(const f of florists)assert(f.colours.length<3&&new Set(f.colours).size===f.colours.length&&f.greens[0]<f.greens[1])
assert.equal(new Set(florists.map(f=>[f.tall,f.shrub,f.mass,f.filler,f.pot].join())).size,florists.length,'Two shows have the same florist')
// ---- where ----
let feet=0,bare=0,least=99,close=0,squeezed=0
for(let site=0;site<stops.length;site++)if(!gears[site])for(const own of new Set([...coursesAt(site),...formerly(site)])){
 const c=visit(own,site,0,stops[site].sand);if(c.mode!==0&&c.mode!==3)continue
 const list=feetOf(c),floor=floorOf(c),jumps=c.g.filter(g=>g.k===1||g.k===2),at=stops[site].city+', '+c.id
 assert.deepEqual(feetOf(c),list,at+' is planted another way the second time')
 for(const f of list)for(const p of f.plants){
  // Three tubs under the rail of one upright in Monaco: between the wings, before the ground line, well under the last pole.
  if(p.under){const [a,o]=across(p.g,p.x,p.v);assert(floor.tight&&!p.g.l&&a<-.2&&a>-.5&&abs(o)+.2<p.g.w/2&&p.size*1.2<p.g.h-.2,at+', fence '+p.g.num+' has a tub in the way');continue}
  const r=reach[p.role]*p.size,h=half[p.role]*p.size,where=at+', fence '+p.g.num+', '+p.role
  for(const e of h?[-h,0,h]:[0]){
   const x=p.x+e*cos(p.yaw),v=p.v+e*sin(p.yaw),[a,s]=across(p.g,x,v),wide=abs(s)-p.g.w/2
   assert(inside(floor,x,-v)-r>.4,where+' stands in the boards')
   for(const q of c.route)least=Math.min(least,hypot(x-q[0],v-q[1])-r)
   assert(wide+r<outmost+.01,where+' stands too far out')
   // Between the uprights only what is low, close to them, and before the ground line.
   if(wide-r<-.02){if(p.role==='low'){assert(wide-r>-.47&&a<-.36,where+' stands under the poles: '+(wide-r).toFixed(2)+', '+a.toFixed(2))}else assert(wide-r>-.36&&abs(a+(a>0?-p.g.l:0))>.3,where+' reaches in too far: '+(wide-r).toFixed(2))}
   // (On the quay and on the beach one fence stands five metres before the next. There what is no wider than its own wing takes nothing more.)
   for(const o of c.g)if(o!==p.g&&!(floor.tight&&wide+r<1.2)){const [b,t]=across(o,x,v);assert(!(abs(t)<o.w/2+.3&&b>-(o.k?8.9:5.9)&&b<(o.k?o.l+6.9:5.9)),where+' stands in the way of fence '+o.num)}
  }
 }
 for(const g of jumps)for(const side of [-1,1]){const none=!list.some(f=>f.g===g&&f.side===side);if(floor.tight){close++;if(none)squeezed++}else{feet++;if(none)bare++}}
}
assert(least>1.15,'A plant is '+least.toFixed(2)+' m from the line')
assert(bare<feet*.006,bare+' of '+feet+' feet are bare')
// On the quay of Monaco and on the beach the ring is half as wide as a field: more often the track runs by where a tub would stand.
assert(squeezed<close*.08,squeezed+' of '+close+' feet are bare in the narrow rings')
// ---- what one picture draws ----
const card={getRenderTarget:()=>({height:1080})}
let top=[0,0]
for(let site=0;site<stops.length;site++)if(!gears[site])for(const low of [true,false]){
 const c=visit(coursesAt(site)[3],site,0,stops[site].sand),group=new T.Group(),out=setOut(group,c,low);assert(out)
 const eye=new T.PerspectiveCamera(58,16/9,.1,400),first=c.g.filter(g=>g.k)
 for(const g of first){
  // From the saddle, eight metres before the fence.
  eye.position.set(g.p[0]-g.d[0]*8,2.5,-(g.p[1]-g.d[1]*8));eye.lookAt(g.p[0],1,-g.p[1]);eye.updateMatrixWorld(true);let n=0
  for(const o of [out.leaves,out.pots]){(o.onBeforeRender as (...of:unknown[])=>void)(card,null,eye,o.geometry,o.material);const q=o as unknown as {_multiDrawCount:number,_multiDrawCounts:Int32Array};for(let i=0;i<q._multiDrawCount;i++)n+=q._multiDrawCounts[i]/3}
  assert(n<(low?25e3:180e3),stops[site].city+' draws '+n+' triangles of plants'+(low?' on Performance':''));top[+low]=Math.max(top[+low],n)
 }
 // Carried off for the prize-giving, and back.
 const shown=()=>out.plants.filter((_,i)=>out.leaves.getVisibleAt(i)&&out.pots.getVisibleAt(i)).length,back=(group.userData.lift as (t:(x:number,v:number)=>boolean)=>()=>void)((x,v)=>hypot(x-first[0].p[0],v-first[0].p[1])<5)
 const near=out.plants.filter(p=>hypot(p.x-first[0].p[0],p.v-first[0].p[1])<5).length
 assert(near>1,stops[site].city+' has nothing at the first fence');assert.equal(shown(),out.plants.length-near);back();assert.equal(shown(),out.plants.length)
}
console.log(feet+' feet, '+bare+' bare, never nearer than '+least.toFixed(2)+' m to the line. From the saddle at most '+top[0]+' triangles, '+top[1]+' on Performance')
