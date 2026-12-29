// The lane behind the rail: no two places alike, nobody inside somebody else, everybody on the
// paved strip, and the people of the story keep their own place.
import assert from 'node:assert/strict'
import {schooling} from '../../content/courses'
import {coursesAt,stops,visit} from '../../content/circuit'
import {cast,roster} from '../../web/crowd'
import {photographers} from '../../web/press'
import {present} from '../../web/people/cast'
import {floorAt,inside} from '../../content/small'
import {railStrip} from '../../web/people/rail-room'
import {crewPosts,crewWho,inWay,passing,pressPlaces,starsAt} from '../../web/people/crowd-lane'

assert.deepEqual([...crewWho],cast.crew)
const near=(a:{x:number,z:number},b:{x:number,z:number})=>Math.hypot(a.x-b.x,a.z-b.z)
present({tomek:'rest',hanneke:'rest',philippa:'rest'})
let bare=0,spots=new Map<string,number>()
const hedged=new Set([31])
for(let site=0;site<stops.length;site++){
 const c=visit(coursesAt(site).includes(schooling)?schooling:coursesAt(site)[0],site,0,stops[site].sand),stars=starsAt(c),crew=crewPosts(site,stars).flatMap(p=>[{x:p.x,z:p.z},{x:p.x,z:p.z+p.step}]),before=roster.length;photographers(undefined,site)
 const press=roster.splice(before),guests=passing(c),name=stops[site].name
 // Barcelona's rail stands against its hedge on both sides: the photographers kneel on the sand there, web/arena/barcelona.ts puts them.
 assert(crew.length>=4&&crew.length<=8&&(press.length>0)!==hedged.has(site),name);if([-1,1].some(s=>!press.some(p=>p.x*s>0)))bare++
 // How far outside the rail, whatever shape the ring has.
 const f=floorAt(site),{north}=f,out=(p:{x:number,z:number})=>f.outline?-inside(f,p.x,p.z):Math.abs(p.x)-f.half-1;for(const p of [...press,...guests]){
  // In a real ring the walk may lie behind a row of benches or a hedge, farther out than the lane of the others.
  const [near_,far]=f.outline&&railStrip(site,p.x,p.z)||[.5,2.4];assert(out(p)>near_-.02&&out(p)<far+.02&&p.z<55&&p.z>4-north,`${name}: somebody at ${p.x.toFixed(2)} ${p.z.toFixed(2)}`)}
 // The lane behind the gate is for those who ride in; whoever waits stands beside it.
 if(f.outline)for(const [x,z,held] of [[0,62,true],[-1.2,75,true],[1.2,95,true],[2,70,false],[-2,90,false],[0,55,false]] as const)assert.equal(inWay({x:f.gate+x,z},f),held,`${name}: the lane at ${x}, ${z}`)
 // The crew waits between the ground of the horses and the rail, where they are at a fence in a few steps.
 for(const p of crew)assert(out(p)<-.25&&out(p)>(f.outline?-1.6:-.7),`${name}: one of the crew at ${p.x.toFixed(2)}`)
 for(const s of stars)for(const p of crew)assert(near(s,p)>1,`${name}: the crew stands in front of somebody of the story`)
 const all=[...crewPosts(site).flatMap(p=>[{x:p.x,z:p.z},{x:p.x,z:p.z+p.step}]),...press];all.forEach((p,i)=>all.slice(0,i).forEach(q=>assert(near(p,q)>.7,`${name}: two people in one place`)))
 for(const p of [...crew,...press]){const k=Math.sign(p.x)+','+Math.round(p.z/2);spots.set(k,(spots.get(k)??0)+1)}
 assert.deepEqual(crewPosts(site),crewPosts(site));assert.deepEqual(pressPlaces(site),pressPlaces(site))
}
const most=Math.max(...spots.values());console.log(stops.length,'places,',bare,'with no lens on one side, the busiest two metres are taken at',most)
assert(bare>=4&&most<=stops.length*.42,'The same spot is taken at too many places')
