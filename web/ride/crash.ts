// A rider who comes off at a fence comes down in it. From riding 36 on the poles, the wings, the pots and the logs of the country
// are bodies, but the ride itself knows nothing of where he falls: that is worked out for the picture (people/ride-fall-weight.ts).
// So from the tick in which he lost his seat a second ride goes on beside the first, only for its fences. There his weight lies on
// the poles, and what it does with them is shown. Nothing of it comes back into the ride: the sheet, the replay and what is
// saved are the same as if nobody had looked.
//
// He is worked out when he is drawn, and the ride may be some ticks ahead by then. The horse is still at the
// fence, so the state of each tick is kept until the second ride has come to it.
import {Quaternion,Vector3} from 'three'
import type {Course} from '../../content/courses'
import type {Rails} from '../rail-motion'
import type {Obstacle} from '../engine/person'
import type {Core} from './core'
const reach=2.6,idle=30,free=28,words=128,up=new Vector3(0,1,0)
export type Struck=Obstacle&{gate:number,what:number}
export class Crash{
 readonly tick:number
 // From the first pole he moves on this one tells where they are, and no more the ride.
 leads=false
 // Lets him fall as far as a tick. He goes first, for a pole must not be anywhere before he has been there.
 private falls?:(tick:number)=>void
 private twin:Core;private from:Uint8Array;private states:Float32Array[]=[];private done:number;private turned:number
 private posts:Struck[]=[]
 private ways:{q:Quaternion,back:Quaternion,at:Vector3}[]
 constructor(core:Core,private rails:Rails,private course:Course,s:Float32Array,ground:(x:number,v:number)=>number){
  this.tick=this.done=s[0];this.turned=rails.turned;this.twin=core.twin();this.from=this.twin.snapshot()
  // The space of a fence in the world: x to the right of the jump, and he jumps towards -z.
  this.ways=course.g.map(g=>{const q=new Quaternion().setFromAxisAngle(up,Math.atan2(-g.d[0],g.d[1]));return {q,back:q.clone().invert(),at:new Vector3(g.p[0],ground(...g.p),-g.p[1])}})
  // Trunks and people of the country, as high as he could meet them.
  for(const [x,v,q] of core.setup.things??[])if((x-s[1])**2+(v-s[2])**2<144){const y=ground(x,v);this.posts.push({from:[x,y-.2,-v],to:[x,y+2,-v],r:q,goes:[0,0,0],kg:0,gate:-1,what:-1})}
  this.note(s)
 }
 // Whether this is still the fall that the ride tells of.
 holds(s:Float32Array){const a=this.states[0];return s[0]>this.tick||s[0]===this.tick&&this.turned===this.rails.turned&&s[1]===a[1]&&s[2]===a[2]&&s[3]===a[3]}
 note(s:Float32Array){
  const n=s[0]-this.tick;if(n>=0)this.states[n]??=s.slice(0,words)
  if(this.leads){this.falls?.(s[0]-idle);this.to(s[0]-idle)} // nobody draws him just now
  else this.to(Math.min(s[0],this.tick+free)) // or all of it would come in the one picture in which he begins to fall
 }
 // He falls once more, from the beginning. after: ticks until he is in the air.
 begin(after:number,falls:(tick:number)=>void){
  this.falls=falls;if(!this.leads&&this.done<=this.tick+after)return
  this.twin.restore(this.from);this.done=this.tick;if(this.leads){this.rails.back(this.tick);this.turned=this.rails.turned;this.leads=false}
 }
 private step(){
  const {twin}=this,s=this.states[Math.min(++this.done-this.tick,this.states.length-1)],own=twin.state
  for(let i=0;i<words;i++)if(i<64||s[i])own[i]=s[i]
  own[0]=this.done;twin.alone();if(this.leads)this.rails.lies(own,twin.shown()!)
 }
 private to(tick:number){while(this.done<tick)this.step()}
 // What is in his way at a tick, around a place of the world.
 around(tick:number,at:Vector3):Struck[]{
  this.to(tick);const all=this.posts.filter(o=>Math.hypot(o.from[0]-at.x,o.from[2]-at.z)<reach+o.r),p=new Vector3(),x=new Vector3(),q=new Quaternion(),a=(v:Vector3)=>v.toArray()
  this.course.g.forEach((g,gate)=>{
   if(!g.k||(at.x-g.p[0])**2+(at.z+g.p[1])**2>(reach+g.w/2+.8+g.l)**2)return
   const {q:way,at:home}=this.ways[gate],world=(v:Vector3)=>v.applyQuaternion(way)
   for(const o of this.twin.pieces(gate)){
    world(p.fromArray(o,6)).add(home);q.fromArray(o,9).premultiply(way);const bar=o[4]===0,r=o[2],goes=a(world(x.fromArray(o,13))),spins=a(world(x.fromArray(o,16)))
    x.set(bar?o[3]:0,0,0).applyQuaternion(q);if(Math.max(0,Math.hypot(p.x-at.x,p.y-at.y,p.z-at.z)-Math.hypot(o[3],o[4],o[5]))>reach)continue
    all.push({gate,what:o[0],kg:o[1],r:bar?r:0,from:a(p.clone().sub(x)),to:a(p.clone().add(x)),goes,spins,half:bar?undefined:[o[3],o[4],o[5]],turn:q.toArray()})
   }
  })
  return all
 }
 // He has given one of them a push: newton seconds, and where.
 gives(o:Struck,push:Vector3,where:Vector3){
  if(!o.kg)return
  if(!this.leads){this.leads=true;this.rails.back(this.done);this.turned=this.rails.turned}
  const {back,at}=this.ways[o.gate];this.twin.shove(o.gate,o.what,where.clone().sub(at).applyQuaternion(back),push.clone().applyQuaternion(back))
 }
}
