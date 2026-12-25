// The stable door. You come along the yard, and a head comes round to see who
// it is. How it comes, or whether, is the first thing you learn of a horse.
import * as T from 'three'
import {V,mix} from '../../mesh'
import {ease} from '../loose'
import type {Loose,Wish} from '../loose'
import type {Manner} from '../hands'
import {atDoor,shownOf,type Habits} from '../habits'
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
// Where it stands in its box and which way it faces, metres and radians.
const stands={
 comes:{x:.02,back:.97,turn:.02},      // chest against the door, neck over it
 looks:{x:.10,back:1.12,turn:.10},     // a step behind the door
 waits:{x:-.52,back:1.72,turn:.86},    // half turned, well back
 turns:{x:-.04,back:1.56,turn:2.52}     // the tail to you and the head in the corner
}
// So long the hay lasts that he had in his mouth when you came in, in seconds.
export const mouthful=7.2
// What the horse does from the moment the yard door creaks. Seconds since then.
// After a hard weekend (`tired`, 0 to 1) all of it is slower and lower. `habit` is what his riders have made of him
// (`../habits.ts`): whoever waits in the ring is late here as well.
export function greeting(b:Box,m:Manner,you:T.Vector3,t:number,tired=0,habit?:Partial<Habits>,seed=0):Wish{
 const own=shownOf(habit),w=weary(greets(b,m,you,t*(1-.45*tired)*(1-.40*(own?.waits??0))),tired);return own?atDoor(w,own,{t,seed,you,wall:b.at(3.2,.9,-.5)}):w
}
function weary(w:Wish,tired:number):Wish{
 if(!tired)return w
 return {...w,level:mix(w.level??0,-.52,.85*tired),near:(w.near??0)*(1-.62*tired),heed:(w.heed??0)*(1-.45*tired),doze:Math.max(w.doze??0,.62*tired),hark:tired>.5?[w.hark?.[0],undefined]:w.hark,flare:(w.flare??0)*(1-.6*tired)}
}
function greets(b:Box,m:Manner,you:T.Vector3,t:number):Wish{
 // No two of them greet alike: one stands higher and a little to the side, another low and straight, and some keep an ear for the neighbour.
 const own=m.seat??0,spare=own>.3?undefined:you
 const quick=mix(1.5,.8,m.lively)*{comes:.75,looks:1.1,waits:1.5,turns:1.7}[m.door],u=ease((t-.5*quick)/(1.6*quick)),at=stands[m.door],place=b.at(at.x,0,-at.back),heading=b.heading+at.turn
 // You have come in the middle of his hay. He hears you and stops, as they all do, with his mouth full, and
 // only when he knows who it is does he chew on.
 const hears_=.55*quick,chew=mix(.95*(1-ease((t-hears_)/.18)),.80,ease((t-2.25*quick)/.5))*(1-ease((t-mouthful)/.8))
 // At first it looks at the back wall and one ear knows already.
 const wall=b.at(-1.1,1.1,-1.9),smell=.5*ease((t-1.8)/.8)*(1-ease((t-3.4)/1.2))
 if(m.door==='comes')
  // The nose comes over the door and on towards you, both ears in front of it.
  // It takes in who that is with the nose far out, and then stands and looks.
  return {place,chew,heading:heading+(.08+.12*own)*u,look:wall.lerp(you,u),heed:.66,level:mix(-.35,mix(.20,.34,m.lively)+.13*own,u),reach:b.at(.04+.07*own+.02*Math.sin(t*.7),1.50+.03*Math.sin(t*.9),.98),near:mix(.52,.86,2*smell)*u,hark:u<.4?[you,undefined]:[you,spare],flare:smell}
 if(m.door==='looks')
  // The head goes up behind the door. It has seen you, and that will do.
  return {place,chew,heading:heading+.12*own*u,look:wall.lerp(you,u),heed:.62,level:mix(-.40,mix(.15,.50,m.lively)+.13*own,u),reach:b.at(.2+.07*own,1.5,.3),near:0,hark:[you,u>.7?spare:undefined],flare:smell}
 if(m.door==='waits')
  // It stays where it stands and turns no more than the head and one ear.
  return {place,chew,heading,look:wall.lerp(you,u),heed:mix(.4,.60,u),level:mix(-.45,-.02,u),reach:b.at(.2,1.4,.2),near:0,hark:[u>.2?you:undefined,undefined],pin:.16*u}
 // It hears you. The head lifts by a hand, an ear comes round, and then it has
 // heard enough and is alone again.
 const hears=ease((t-1.3*quick)/.9)*(1-ease((t-2.9*quick)/1.6))
 return {place,heading,look:b.at(1.6,.4,-3.4),heed:.35,level:mix(-.62,-.30,hears),reach:b.at(.4,.9,-3),near:0,hark:[hears>.4?you:undefined,undefined],pin:.42*(1-hears),doze:.35*(1-hears)}
}
export function doorLens(b:Box):Lens{return {from:b.at(-.95,place.eye-.06,2.42),to:b.at(.06,1.52,.42),fov:33,open:.017,bright:1.42}}
