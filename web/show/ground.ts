// What stands in the ring besides the fences: trees, hedges, flower boxes, the
// table with the prizes. Whoever plants it writes it into the scene, and here it is
// read once a place is finished. So whatever runs through the ring after the round,
// and every camera on the ground, knows where it can go and what it can see.
import type {Object3D} from 'three'
import type {Course,Gate} from '../../content/courses'
import {stops} from '../../content/circuit'
import {asHome} from '../../content/home'
import {floorOf} from '../../content/small'
import {turned,type Disc} from '../arena/ring-plan'
import {standsAt} from '../home/people'
import {onVenue} from '../venue/parts'
import {chart,type Free} from './plan'
const {hypot,max,min,ceil}=Math
type Man={x:number,z:number}
const name=(c:Course)=>{const q=asHome(c);return q.id+' '+(q.circuit?.site??'')}
let ground:{of:string,things:Disc[],folk:readonly Man[],gate?:readonly Man[],free?:Free}={of:'',things:[],folk:[]}
export const things=(c:Course):Disc[]=>emptier.get(c)?.things??(name(c)===ground.of?ground.things:[])
// Who works in the ring during the ride: the crew beside a fence, two photographers on one knee,
// the course builder. They keep off the way of the horse, but not out of a picture.
const folk=(c:Course)=>name(c)===ground.of?ground.folk:[]
// The garden in each corner, see web/corners.ts. A ring in its real shape has what stands in the real one.
const corners=(c:Course)=>{const f=floorOf(c);return stops[c.circuit?.site??0]?.real?[]: [-1,1].flatMap(x=>[2-f.north,f.south-2].map((z):Disc=>({x:x*(f.half-2),z,r:2.7,h:2.4})))}
export function survey(c:Course,scene:Object3D){
 const list:Disc[]=[...scene.userData.ringThings?.things??[]]
 // At home there is no garden, but the trainer stands in the ring.
 if(c.home)list.push({...standsAt(c),r:.8,h:1.8});else if(c.mode===0||c.mode===3)list.push(...corners(c))
 // The boxes of flowers beside the fences, as a row of circles.
 for(const o of scene.children)if(o.name==='Flower border'&&o.userData.half){
  const [a,b]=o.userData.half as [number,number],n=ceil(a/b),r=b*1.15
  list.push(...turned(Array.from({length:n},(_,i)=>({x:(i-(n-1)/2)*2*(a-b)/max(1,n-1),z:0,r,h:.95,foot:!!o.userData.foot})),o.position.x,o.position.z,o.rotation.y))
 }
 ground={of:name(c),things:list,folk:scene.userData.onGrass??[],gate:scene.userData.atGate??[]}
}
onVenue('ground',({scene,course})=>{survey(course,scene);return undefined})
// The same ring when some of its fences and flowers have been carried away. It is a
// course of its own, and whoever asks for free ground with it gets that of the ring as it is then.
const emptier=new WeakMap<Course,{things:Disc[],free:Free}>()
export function without(c:Course,gone:readonly Gate[],stuff:readonly Disc[]):Course{
 const next={...c,g:c.g.filter(g=>!gone.includes(g))},left=things(c).filter(t=>!stuff.includes(t))
 emptier.set(next,{things:left,free:chart(next,left)});return next
}
// Metres of free ground round a point, up to four.
export function free(c:Course,x:number,y:number){
 const own=emptier.get(c);if(own)return own.free(x,y)
 if(name(c)!==ground.of)ground={of:name(c),things:[],folk:[]}
 return (ground.free??=chart(c,ground.things))(x,y)
}
// The same, and nobody at work stands there either.
export const alone=(c:Course,x:number,y:number)=>min(free(c,x,y),...folk(c).map(p=>hypot(p.x-x,p.z+y)-.6))
// Metres by which a line of sight clears what is planted and who stands there. Below 0 it is
// hidden.
export function open(c:Course,from:readonly number[],to:readonly number[]){
 let best=9
 const dx=to[0]-from[0],dz=to[2]-from[2],long=dx*dx+dz*dz||1
 for(const t of things(c)){
  const u=((t.x-from[0])*dx+(t.z-from[2])*dz)/long;if(u<=0||u>=1)continue
  const side=hypot(from[0]+dx*u-t.x,from[2]+dz*u-t.z)-t.r;if(side>=best)continue
  best=min(best,max(side,from[1]+(to[1]-from[1])*u-t.h-.1))
 }
 for(const p of folk(c)){
  if(hypot(p.x-from[0],p.z-from[2])<1.1)return -1
  const u=((p.x-from[0])*dx+(p.z-from[2])*dz)/long;if(u<=0||u>=1)continue
  // Close to the lens a man reaches into the picture long before he stands in the line, and his head
  // is at its lower edge when the line goes over him.
  const side=hypot(from[0]+dx*u-p.x,from[2]+dz*u-p.z)-.45-(u<.35?2.4*u:0);if(side>=best)continue
  best=min(best,max(side,from[1]+(to[1]-from[1])*u-1.95-(u<.35?.5:0)))
 }
 return best
}
// How many of those who stand round the way in would be in a picture there, before the one it is of: a
// lens at `from`, the middle of its picture at `to`, and so many metres to each side of that. `not` is a
// place where whoever stands belongs to the picture.
export function between(c:Course,from:readonly number[],to:readonly number[],half:number,not?:readonly number[]){
 const dx=to[0]-from[0],dz=to[2]-from[2],long=hypot(dx,dz)||1;if(name(c)!==ground.of)return 0
 return (ground.gate??[]).filter(p=>{
  if(not&&hypot(p.x-not[0],p.z-not[2])<.7)return false
  const x=p.x-from[0],z=p.z-from[2],on=(x*dx+z*dz)/long,off=Math.abs(x*dz-z*dx)/long
  return on>-.3&&on<long-.2&&off<max(.6,half*on/long+.35)
 }).length
}
