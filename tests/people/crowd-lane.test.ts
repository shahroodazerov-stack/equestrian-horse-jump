// The lane behind the rail: no two places alike, nobody inside somebody else, everybody on the
// paved strip, and the people of the story keep their own place.
import assert from 'node:assert/strict'
import {schooling} from '../../content/courses'
import {coursesAt,stops,visit} from '../../content/circuit'
import {cast,roster} from '../../web/crowd'
import {photographers} from '../../web/press'
import {present} from '../../web/people/cast'
import {floorAt} from '../../content/small'
import {crewPosts,crewWho,passing,pressPlaces,starsAt} from '../../web/people/crowd-lane'

assert.deepEqual([...crewWho],cast.crew)
const near=(a:{x:number,z:number},b:{x:number,z:number})=>Math.hypot(a.x-b.x,a.z-b.z)
present({tomek:'rest',hanneke:'rest',philippa:'rest'})
let bare=0,spots=new Map<string,number>()
for(let site=0;site<stops.length;site++){
 const c=visit(coursesAt(site).includes(schooling)?schooling:coursesAt(site)[0],site,0,stops[site].sand),stars=starsAt(c),crew=crewPosts(site,stars).flatMap(p=>[{x:p.x,z:p.z},{x:p.x,z:p.z+p.step}]),before=roster.length;photographers(undefined,site)
 const press=roster.splice(before),guests=passing(c),name=stops[site].name
 assert(crew.length>=4&&crew.length<=8&&press.length,name);if([-1,1].some(s=>!press.some(p=>p.x*s>0)))bare++
 const half=floorAt(site).half,north=floorAt(site).north;for(const p of [...press,...guests])assert(Math.abs(p.x)>half+1.5&&Math.abs(p.x)<half+3.4&&p.z<55&&p.z>4-north,`${name}: somebody at ${p.x.toFixed(2)} ${p.z.toFixed(2)}`)
 // The crew waits between the ground of the horses and the rail, where they are at a fence in a few steps.
 for(const p of crew)assert(Math.abs(p.x)>half+.3&&Math.abs(p.x)<half+.75,`${name}: one of the crew at ${p.x.toFixed(2)}`)
 for(const s of stars)for(const p of crew)assert(near(s,p)>1,`${name}: the crew stands in front of somebody of the story`)
 const all=[...crewPosts(site).flatMap(p=>[{x:p.x,z:p.z},{x:p.x,z:p.z+p.step}]),...press];all.forEach((p,i)=>all.slice(0,i).forEach(q=>assert(near(p,q)>.7,`${name}: two people in one place`)))
 for(const p of [...crew,...press]){const k=Math.sign(p.x)+','+Math.round(p.z/2);spots.set(k,(spots.get(k)??0)+1)}
 assert.deepEqual(crewPosts(site),crewPosts(site));assert.deepEqual(pressPlaces(site),pressPlaces(site))
}
const most=Math.max(...spots.values());console.log(stops.length,'places,',bare,'with no lens on one side, the busiest two metres are taken at',most)
assert(bare>=4&&most<=stops.length*.42,'The same spot is taken at too many places')
