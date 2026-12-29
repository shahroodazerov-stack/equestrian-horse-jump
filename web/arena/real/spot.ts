// A stand of the kit (parts.ts) put down anywhere on the ground of a real ring.
import * as T from 'three'
import type {Making} from '../../tribunes'
import {begin} from '../parts'
import type {Open} from '../surfaces'
import {wayIn} from '../../../content/courses'
import type {Stage} from './stage'
// Its middle at x, z, the ring in front of it: turn 0 looks to +z, PI/2 to +x, PI to -z.
export function spot(s:Stage,x:number,z:number,turn:number,y=0):Making{
 const at=new T.Object3D();at.position.set(x,y,z);at.rotation.y=turn;at.updateMatrixWorld()
 return {sc:s.root,air:s.sc,at,w:90,side:1,low:s.low,night:s.night,evening:s.evening,trim:0xffffff,gold:0xffffff,seat:0x1f4f9c,site:s.site,guests:s.guests,chairs:s.chairs,bays:s.bays,flown:s.flown}
}
// Metres to the nearest point a horse of this course comes past.
export function track(c:Stage['c']){const way=[...c.route,...wayIn(c)];return (x:number,z:number)=>{let d=1e9;for(const p of way)d=Math.min(d,(p[0]-x)**2+(p[1]+z)**2);return Math.sqrt(d)}}
// begin() for a deep stand with a roof. The cards of the public take their light from the sky alone; what the lawn and
// the seats in front send up under a roof is added here, or the upper rows would be a black hole.
export function deep(s:Stage,m:Making,open:Open,seed:number,lift=.7){
 // What the sky block of light/nooks.ts counts for every place under a roof need not be taken off twice.
 const made=begin(m,(x,y,z,a,b,c)=>.55+.45*open(x,y,z,a,b,c),seed),{k}=made,seat=k.person
 k.person=(x,y,z,sit,turn,role)=>{const n=s.guests.length;seat(x,y,z,sit,turn,role);if(s.guests.length>n)s.guests[n].shade*=1+lift*(1-open(x,y+.9,z,0,1,0))}
 return made
}
