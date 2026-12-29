// People as they stood (web/people/posed.ts): nobody meets his double, a hat sits on a head that was measured, and
// whoever wears two colours keeps them.
import assert from 'node:assert/strict'
import {backlot} from '../rig-canvas'
import {courseAt,visit} from '../../content/circuit'
import {inside,floorOf} from '../../content/small'
import {loadSkies} from '../../web/sky-atlas'
import type {Guest} from '../../web/people/crowd-parties'
await Promise.all([backlot(),loadSkies()])
const {bookFor,castPosed,loadPosed,mostPosed}=await import('../../web/people/posed'),{kindsAt}=await import('../../web/people/crowd-hats')
const say:string[]=[]
for(const [site,book] of [[20,'warm'],[22,'warm'],[8,'cool']] as const){
 const c=visit(courseAt(site,'masters3'+String(site).padStart(2,'0')),site,0,true,false);assert.equal(bookFor(c),book,'site '+site);await loadPosed(c)
 // A full row at the rail, and a second one behind it.
 const f=floorOf(c),row=(x:number,z:number,i:number)=>({x,y:0,z,yaw:-Math.PI/2,size:1,phase:i*1.7%6.283,shade:1,stand:true,sheet:'rail',who:6,cloth:0x336699,mirror:false,tilt:0,packed:0,sky:1}) as unknown as Guest
 const side=[...Array(60).keys()].map(i=>row(f.half+1+.6*(i%2),-18+.55*i,i)).filter(g=>inside(f,g.x,g.z)>-11),{list,standing}=castPosed(c,side,[],[],[])
 assert.ok(standing.length>=12&&standing.length<=mostPosed,`site ${site}: ${standing.length} of them came`);assert.equal(list.length+standing.length,side.length)
 for(const a of standing)for(const b of standing)if(a!==b&&a.i===b.i)assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>4,`site ${site}: the same stance twice within ${Math.hypot(a.x-b.x,a.z-b.z).toFixed(1)} m`)
 const kinds=kindsAt(c).length,hats=standing.filter(s=>s.hat).length;for(const s of standing)if(s.hat)assert.ok(s.hat.kind<kinds)
 if(!kinds)assert.equal(hats,0);if(site===20)assert.ok(hats/standing.length>.3,'on a beach at noon '+hats+' of '+standing.length+' have a hat')
 say.push(`${site}: ${standing.length} stand, ${hats} with a hat, ${standing.filter(s=>s.dye!==undefined).length} in another colour`)
}
console.log('As they stood: '+say.join('; '))
process.exit(0)
