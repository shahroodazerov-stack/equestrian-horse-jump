// The way in. Before the clock of the ride has begun, the pair comes down the lane
// behind the gate at a trot, the gate swings open before them, and they stop where
// the ride begins. It is a ride of its own in the simulation, so that legs, hooves
// and speed are true, and the ride that will be scored knows nothing of it.
import type {Course,Gate,P} from '../../content/courses'
import {stateSize} from '../../content/ride-events'
import {stops} from '../../content/circuit'
import {floorOf,inside} from '../../content/small'
import {entryOf} from '../arena/entry'
import {shows} from '../nature/run-of'
import {PoseBuffer} from '../pose'
import {Run} from '../run'
import {empty,type RideEvent} from '../sim'
import {free,open} from './ground'
import {ownBody} from '../ride/core'
import {bare} from './honour/march'
import {posted,sight} from './replay/shots'
import {led} from './way-out'
import type {At} from './replay/stock'
const {sin,cos,hypot,min,max,abs,PI}=Math
// Metres down the lane at the first picture, and the length of the whole in seconds.
const back=19.5
// In Cascais the wall of the avenue runs seven metres behind the gate, and what lies beyond it is a street. The way from the sand comes along that wall
// and turns in under the tower of the judges: there he begins at the wall, at a walk, and nobody goes down a lane with him.
const turnsIn=new Set(['cascais'])
export const noLane=(c:Course)=>!!c.circuit&&turnsIn.has(stops[c.circuit.site].place??'')
const far_=(c:Course)=>noLane(c)?stop(c)[1]+66:back
export const lasts=7
// The simulation knows no ground outside the boards, so there he rides so many metres
// further in, and is seen where he belongs.
const deep=24
// The gate belongs to the arena, the start line to the course. Where the two lie side
// by side he stops at the start, otherwise he turns along the boards towards it and the
// picture leaves him on his way. In a hall the ride may begin far up the ring: there he only
// gets on his way as well.
const beside=(c:Course)=>!within(c)&&abs(c.spawn[0]-entryOf(c))<2.8&&c.spawn[1]<-40
// Where he would stand if the start were at the gate.
const front=(c:Course)=>beside(c)?c.spawn[1]:max(-55.5,min(-50,c.spawn[1]))
// Metres from what stands on both sides of a fence.
const off=(g:Gate,x:number,v:number)=>{const a=x-g.p[0],b=v-g.p[1];return hypot(max(0,abs(a*g.d[1]-b*g.d[0])-g.w/2-.8),max(0,abs(a*g.d[0]+b*g.d[1])-g.l/2))}
// Which way he turns behind the gate, and how many metres after it. On the field along the boards
// towards the start. In a hall wherever fences and boards leave him the most room.
const ways=new WeakMap<Course,{to:number,deep:number,R:number}>()
function way(c:Course){
 let best=ways.get(c);if(best)return best
 const gate=entryOf(c),home=c.spawn[0]<gate?-1:1,f=floorOf(c);best={to:home,deep:1.2,R:4.5}
 if(f.outline){
  let most=-1e9
  for(const to of [home,-home])for(const deep of [1.2,2.5,4,6,8,10,13,16])for(const R of [4.5,6,8]){
   let room=2.4;const at=(x:number,v:number)=>{room=min(room,inside(f,x,-v)-.6,...c.g.filter(g=>g.k).map(g=>off(g,x,v)))}
   for(let v=1;v<deep;v++)at(gate,v-61)
   for(let b=0;b<PI/2;b+=.2)at(gate+to*R*(1-cos(b)),deep-61+R*sin(b))
   for(let u=R;u<19-deep;u++)at(gate+to*u,deep-61+R)
   const worth=room*3+(to===home?1:0)-deep*.05;if(worth>most){most=worth;best={to,deep,R}}
  }
 }
 ways.set(c,best);return best
}
// On a course that was drawn after a real one the start may lie anywhere in the ring. Then he rides in towards it.
const door=-54,within=(c:Course)=>c.spawn[1]>door+8,stop=(c:Course):P=>within(c)?[entryOf(c),door]:[c.spawn[0],front(c)]
// Straight down the lane, then to the place and the direction in which the ride begins, all of
// it `inward` metres further in than it is seen.
function track(c:Course,inward:number,v0:number):P[]{
 const [x,y0]=stop(c),y=y0+inward,a=c.yaw,gate=entryOf(c),post=inward-61,path:P[]=[]
 // At Falsterbo the arch is only as wide as a cart: where the start is well to one side he goes straight for another metre.
 const go=c.circuit?.site===18&&beside(c)&&abs(x-gate)>2?post+1:post
 for(let v=v0;v<go;v+=.5)path.push([gate,v])
 if(beside(c)){
  const n=Math.ceil((y-go)/.5);for(let i=0;i<=n;i++){const t=i/n,u=t*t*(3-2*t);path.push([gate+(x-gate)*u,go+(y-go)*t])}
  for(let d=.5;d<9;d+=.5)path.push([x+sin(a)*d,y+cos(a)*d])
 }else if(within(c)){
  // Ten metres straight on, and then a wide bow over to the side where it is.
  const [u,w]=c.spawn,o=post+3,m=o+10,to:P=[gate+(u-gate)*.5,m+max(9,(w+inward-m)*.5)];path.push([gate,o])
  for(let i=1;i<=80;i++){const t=i/80,s=1-t;path.push([s*s*gate+2*s*t*gate+t*t*to[0],s*s*o+2*s*t*m+t*t*to[1]])}
 }else{
  const {to,deep,R}=way(c),v=post+deep;for(let u=1;u<deep;u++)path.push([gate,post+u]);path.push([gate,v])
  for(let b=.1;b<PI/2;b+=.1)path.push([gate+to*R*(1-cos(b)),v+R*sin(b)])
  for(let u=R;u<(floorOf(c).outline?20:abs(x-gate))+R+6;u+=.5)path.push([gate+to*u,v+R])
 }
 return path
}
export class RideIn{
 readonly run:Run
 readonly pose=new PoseBuffer()
 // Ticks since the first picture.
 ticks=0
 private readonly end?:P
 private readonly inward:number
 private readonly gait:number
 constructor(wasm:WebAssembly.Module,readonly course:Course,horse:number,version:number,mount?:Run['rec']['mount'],
  // So many metres further down the lane he begins.
  further=0){
  if(noLane(course))further=0
  const inward=this.inward=deep+further,[x,y0]=stop(course),y=y0+inward,from:P=[entryOf(course),y-far_(course)-further],gait=this.gait=noLane(course)?1:2
  this.end=beside(course)?[x,y]:undefined
  const run=this.run=new Run(wasm,{...bare(course),spawn:from,yaw:0},horse,0,0,0,undefined,{version,mount}),s=run.s
  run.follow=true;run.line=track(course,inward,from[1]-2);shows(run,this.shown)
  // He is trotting when he comes into the picture.
  for(let i=0;i<420;i++){this.ride(gait,()=>{});s[1]=from[0];s[2]=from[1];s[3]=0}
  run.j=0;this.pose.previous.set(s)
 }
 private ride(gait:number,heard:(e:RideEvent)=>void){
  const {run}=this,s=run.s,c=empty();c[6]=led(run.version,run.rec.help)
  if(s[0]%12===0&&s[5]!==gait)c[5]=s[5]<gait?1:gait?2:4
  this.pose.previous.set(s);run.step(c,heard)
 }
 get left(){const s=this.run.s;return !this.end?Infinity:hypot(this.end[0]-s[1],this.end[1]-s[2])*(s[2]>this.end[1]?-1:1)}
 // Each event at the place where it is seen. On his own feet he needs longer to stand still.
 tick(heard:(e:RideEvent)=>void){this.ticks++;const d=this.left,[walk,halt]=this.run.version>=ownBody?[7,4.8]:[2.6,.8];this.ride(d>walk?this.gait:d>halt?1:0,e=>heard({...e,v:e.v-this.inward}))}
 // What is drawn, `part` of a tick after the last one.
 sample(part:number){const s=this.shown;s.set(this.pose.sample(this.run.s,part,this.run.rec.version));s[2]-=this.inward;return s}
 private readonly shown=new Float32Array(stateSize)
}
// The way that he is seen from there: from the gate on, or as far as the place where he halts.
const passes=(c:Course)=>{let long=0;const all=track(c,0,-58);return all.filter((p,i)=>(long+=i?hypot(p[0]-all[i-1][0],p[1]-all[i-1][1]):0)<(beside(c)?max(9.5,c.spawn[1]+58):within(c)?14:9.5)&&i%3===0)}
// How much of it is hidden. The post of a start line would go through his head when he turns off
// behind it.
const hides=(c:Course,at:At,way:readonly P[])=>way.filter(([x,v])=>posted(c,at,x,-v)||min(sight(c,at,[x,1.4,-v]),open(c,at,[x,1.4,-v]))<.2).length/way.length
// The lens stands inside the ring, low and near the way in, and looks at the gate.
export function porch(c:Course):At{
 const gate=entryOf(c),[u,w]=beside(c)?c.spawn:[gate+(within(c)?0:c.spawn[0]<gate?-.7:.7),-56],see:At[]=[[gate,1.4,71],[gate,1.4,64],[u,1.4,-w]],seen=passes(c)
 let best:At=[gate+4,1.35,43],cost=1e9
 for(const up of [1.3,1.9,2.8])for(const far of [12,14,10.5,16.5,19])for(let k=-8;k<=8;k++){
  if(!k)continue
  const a=k*.11,x=u+far*sin(a),v=w+far*cos(a);if(abs(x)>floorOf(c).half-3||free(c,x,v)<.6)continue
  const at:At=[x,up,-v],room=min(...see.map(q=>min(sight(c,at,q),open(c,at,q))))
  // A little from the side, so that one sees the horse and not only his chest.
  const price=30*max(0,.3-room)+6*hides(c,at,seen)+abs(abs(a)-.38)*2+abs(far-13)*.12+.5*(up-1.3)+(x*gate>gate*gate?.25:0)
  if(price<cost){cost=price;best=at}
 }
 return best
}
// After the lane, in which one has seen him from behind, he comes towards the lens and goes by
// it. It need not look into the lane any more.
export function meets(c:Course):At{
 const way=passes(c),n=way.length-1,mid=way[n>>1],f=floorOf(c)
 let best:At|undefined,cost=1e9
 for(const up of [1.3,1.9,2.8])for(const far of [12,10,14,16.5,19])for(let k=0;k<40;k++){
  const a=k*PI/20,x=mid[0]+far*sin(a),v=mid[1]+far*cos(a);if(abs(x)>f.half-1.6||v<2.2-f.south||free(c,x,v)<.6||way.some(p=>hypot(p[0]-x,p[1]-v)<5.5))continue
  const at:At=[x,up,-v],hidden=hides(c,at,way);if(hidden>.2)continue
  // The way he goes against the way to the lens.
  const front=(i:number)=>{const p=way[i],q=way[i+1];return ((q[0]-p[0])*(x-p[0])+(q[1]-p[1])*(v-p[1]))/hypot(q[0]-p[0],q[1]-p[1])/hypot(x-p[0],v-p[1])}
  const price=9*hidden+2.4*abs(front(0)-.72)+1.8*abs(front(n-1)-.6)+abs(far-12)*.12+.6*(up-1.3)
  if(price<cost){cost=price;best=at}
 }
 return best??porch(c)
}
