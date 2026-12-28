// The ring crew: they wait off the way of the horse, go in when the round is over and not
// before, reach the fences that are down without walking through another, and are always
// where the ride says, forwards and backwards.
import assert from 'node:assert/strict'
import {coursesAt,stops,visit} from '../../content/circuit'
import {floorAt,inside} from '../../content/small'
import {ringCrew,type Round} from '../../web/people/crowd-crew'

let furthest=0,through=0
for(let site=0;site<stops.length;site++)for(const base of new Set([coursesAt(site)[0],coursesAt(site).at(-1)!])){
 const c=visit(base,site,0,stops[site].sand),fences=c.g.flatMap((g,i)=>g.k?[i]:[]),round:Round={over:-1,down:i=>i===fences[1]||i===fences.at(-1)},crew=ringCrew(c,round),name=stops[site].name,f=floorAt(site)
 assert(crew.length>=4,name)
 const at=(t:number)=>{round.over=t;return crew.map(g=>{g.walk!(0);return {x:g.x,z:g.z,yaw:g.yaw,going:g.going!,bends:g.bends!}})},home=at(-1)
 // Off the route, inside the rail, still for as long as somebody rides.
 for(const p of home)assert((f.outline?inside(f,p.x,p.z)>.2&&inside(f,p.x,p.z)<1.6:Math.abs(p.x)>f.half)&&p.going===0&&p.bends===0)
 assert.deepEqual(at(.2),home)
 let last=at(0),stood=0
 for(let t=.1;t<(f.outline?110:60);t+=.1){
  const now=at(t);now.forEach((p,i)=>{
   const q=last[i],d=Math.hypot(p.x-q.x,p.z-q.z);assert(d<.22,`${name}: ${d.toFixed(2)} m in a tenth of a second`)
   assert(Math.abs(Math.atan2(Math.sin(p.yaw-q.yaw),Math.cos(p.yaw-q.yaw)))<.9,name+': somebody spins')
   // Nobody goes through a fence that stands.
   for(const [n,g] of c.g.entries()){if(!g.k||round.down(n))continue;const s=(o:{x:number,z:number})=>(o.x-g.p[0])*g.d[0]-(o.z+g.p[1])*g.d[1],u=(p.x-g.p[0])*g.d[1]+(p.z+g.p[1])*g.d[0];if(s(p)*s(q)<0&&Math.abs(u)<g.w/2)through++}
  });last=now;if(now.some(p=>p.bends>.9))stood=Math.max(stood,t);furthest=Math.max(furthest,...now.map((p,i)=>p.going>0?t:0))
 }
 assert(stood>0,name+': nobody reaches the rail')
 // Those who arrived stand at the two ends of a fence that is down.
 const came=last.filter((p,i)=>Math.hypot(p.x-home[i].x,p.z-home[i].z)>.5);assert(came.length===2*Math.min(crew.length/2,new Set([fences[1],fences.at(-1)]).size),name)
 for(const p of came)assert(fences.some(i=>round.down(i)&&Math.hypot(p.x-c.g[i].p[0],p.z+c.g[i].p[1])<c.g[i].w/2+1.2),name+': one stops somewhere else')
 // Back in the replay they are where they were.
 const again=at(4),first=at(4);assert.deepEqual(again,first);assert.deepEqual(at(-1),home)
}
console.log('The last arrives after',furthest.toFixed(1),'s, through a fence:',through);assert.equal(through,0)
