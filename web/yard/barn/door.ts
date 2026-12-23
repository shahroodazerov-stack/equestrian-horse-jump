// The stable door. You come along the yard, and a head comes round to see who
// it is. How it comes, or whether, is the first thing you learn of a horse.
import * as T from 'three'
import {V,mix} from '../../mesh'
import {ease} from '../loose'
import type {Loose,Wish} from '../loose'
import type {Manner} from '../hands'
import type {Lens,Stage} from './stage'
import {doorside,doorway,indoors,thing} from './things'

// Bearing of the open side of the box, seen from above, and where it stands.
const place={bearing:236*Math.PI/180,x:.25,z:-.35,behind:.94,eye:1.70}
export type Box=ReturnType<typeof box>
export function box(set:Stage){
 const out=V(Math.cos(place.bearing),0,Math.sin(place.bearing)),turn=Math.atan2(out.x,out.z),root=new T.Group(),hinge=new T.Group(),leaf=thing('door')
 root.position.set(place.x,0,place.z);root.rotation.y=turn
 // The leaf hangs on its right-hand post and swings out into the yard.
 hinge.position.set(.622,0,.014);leaf.position.set(-.622,0,-.014);hinge.add(leaf);root.add(thing('front'),thing('room'),hinge);set.world.add(root);root.updateMatrixWorld(true)
 doorway.value.set(-out.x,0,-out.z,-(out.x*place.x+out.z*place.z));doorside.value.set(out.z,0,-out.x,out.z*place.x-out.x*place.z);indoors(root)
 return {root,out,heading:-place.bearing,
  open(amount:number){hinge.rotation.y=-1.75*amount},
  // A place in front of the door: metres to its right, height, metres out.
  at:(x:number,y:number,z:number)=>root.localToWorld(V(x,y,z)),
  shade(h:Loose){indoors(h.root)},
  dispose(){doorway.value.set(0,0,0,99);set.world.remove(root)}
 }
}
// What the horse does from the moment the yard door creaks. Seconds since then.
export function greeting(b:Box,m:Manner,you:T.Vector3,t:number):Wish{
 const quick=mix(1.5,.8,m.lively),u=ease((t-.5*quick)/(1.6*quick)),stays=m.door==='waits'?.25:m.door==='turns'?0:m.door==='looks'?.72:1
 const stand=b.at(m.door==='turns'?.35:.03,0,-place.behind-(m.door==='waits'?.75:m.door==='turns'?.95:0)),heading=b.heading+(m.door==='turns'?1.15:.03)
 // At first it looks at the back wall and one ear knows already.
 const wall=b.at(-1.1,1.1,-1.9),look=wall.lerp(you,u)
 return {place:stand,heading,look,heed:mix(.62,m.door==='turns'?.35:.62,u),level:mix(-.45,mix(-.35,.45,m.lively)*stays,u),
  // A friendly one brings its nose over the door and a little to one side.
  reach:b.at(.30,1.40+.03*Math.sin(t*.9),.86),near:.62*u*(m.door==='comes'?1:m.door==='looks'?.35:0),hark:[u<1?you:undefined,undefined],flare:.5*ease((t-1.8)/.8)*(1-ease((t-3.4)/1.2))}
}
export function doorLens(b:Box):Lens{return {from:b.at(-.95,place.eye-.06,2.42),to:b.at(.06,1.52,.42),fov:33,open:.017,bright:1.42}}
