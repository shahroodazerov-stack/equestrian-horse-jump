// Where a horse goes when the round is over: out of the last line in a wide
// bend, past the fences and away from the boards, long enough to come back to
// a walk. Pure geometry, so that it can be tried on every course.
import type {Course,P} from '../../content/courses'
import type {Run} from '../run'
import {empty,type RideEvent} from '../sim'
import {sight} from './replay/shots'
import type {At} from './replay/stock'
const {sin,cos,hypot,min,abs,PI}=Math
export const step=.5
// A bend, by radius and by how far it turns. Straight on comes first, tight bends last.
const bends=[{k:0,long:0},...[34,24,17,13,10,8.5,7.4].flatMap(r=>[1,-1].flatMap(side=>[45,70,90,110,135,165].map(turn=>({k:side/r,long:turn*Math.PI/180*r}))))]
// The boards.
const wide=43.6,deep=58.4
// How much room is left between a point and the nearest fence with its wings.
export function room(c:Course,p:P){
 let best=99
 for(const g of c.g){
  if(!g.k)continue
  const x=p[0]-g.p[0],v=p[1]-g.p[1],a=x*g.d[0]+v*g.d[1],s=x*g.d[1]-v*g.d[0],half=g.w/2+1.05
  best=min(best,hypot(a<0?-a:a>g.l?a-g.l:0,abs(s)>half?abs(s)-half:0))
 }
 return best
}
export function wayOut(c:Course,u:number,v:number,yaw:number,long=48):{path:P[],room:number}{
 let best:{path:P[],room:number}|undefined,worth=-1e9
 // First a few metres straight on, for a horse that is still landing.
 for(const straight of [1,4,8])for(const [i,b] of bends.entries()){
  const path:P[]=[[u,v]];let x=u,y=v,a=yaw,space=9
  for(let d=step;d<=long;d+=step){
   if(d>straight&&d<straight+b.long)a+=b.k*step
   x+=sin(a)*step;y+=cos(a)*step;path.push([x,y])
   // Two horse lengths ahead matter more than the end of the way.
   space=min(space,room(c,[x,y])-1,wide-abs(x),deep-abs(y))
  }
  // Enough room is enough. After that the easier bend is the better one.
  const value=min(space,2.2)*10-i*.05-straight*.02
  if(value>worth){worth=value;best={path,room:space}}
 }
 return best!
}

// --- The camera on the ground ------------------------------------------------------
// It stands inside the ring where he comes towards it and then goes by, never so
// near that the picture loses his head, and nothing is in front of it.
export type Tripod={at:At,near:number}
export function tripod(c:Course,path:readonly P[]):Tripod|undefined{
 const way=[32,38,44,50,56,60].map(i=>path[i]).filter(Boolean),mid=way[2]
 let best:Tripod|undefined,cost=1e9
 for(const far of [11,13,9.5,15.5,18])for(let k=0;k<20;k++){
  const a=k*PI/10,x=mid[0]+far*sin(a),v=mid[1]+far*cos(a);if(abs(x)>40||abs(v)>53)continue
  const near=min(...way.map(p=>hypot(p[0]-x,p[1]-v)));if(near<7||room(c,[x,v])<1.2)continue
  const at:At=[x,1.55,-v];if(way.some(p=>sight(c,at,[p[0],1.3,-p[1]])<.1))continue
  // From the front at first: the way he goes against the way to the lens.
  const seen=(i:number)=>{const p=way[i],q=way[i+1],d=hypot(x-p[0],v-p[1]);return ((q[0]-p[0])*(x-p[0])+(q[1]-p[1])*(v-p[1]))/3/d}
  const price=abs(far-12)*.12+2.4*abs(seen(0)-.86)+1.3*abs(seen(3)-.45)
  if(price<cost){cost=price;best={at,near}}
 }
 return best
}

// --- The ride goes on -----------------------------------------------------------
// The stored ride has ended and stays as it is. The horse does not know that: he
// canters round the bend, comes back to a trot and walks on a long rein.
export const seconds=8.4
// Seconds after the finish, and what the rider does from then on.
const plan=[{from:0,pace:-.4,collect:.35,down:0},{from:2.1,pace:0,collect:.2,down:1},{from:4.9,pace:0,collect:0,down:2}]
export class RideOut{
 readonly path:P[]
 private readonly time:number
 private readonly faults:number
 private readonly first:number
 private downs=0
 constructor(private readonly run:Run,course:Course){
  const s=run.s,r=run.rec
  this.time=s[26];this.faults=s[27];this.first=s[0]
  this.path=wayOut(course,s[1],s[2],s[3]).path
  // From here on nothing is written into the ride that was scored.
  run.rec={...r,steps:[],marks:[],events:r.events.slice(),result:{...r.result}}
  run.replaying=false;run.line=this.path;run.j=0;run.follow=true
 }
 get at(){return (this.run.s[0]-this.first)/120}
 tick(heard:(e:RideEvent)=>void){
  const {run}=this,s=run.s,c=empty(),now=plan[this.at<plan[1].from?0:this.at<plan[2].from?1:2]
  c[1]=now.pace;c[4]=now.collect;c[6]=run.rec.help
  if(this.downs<now.down){c[5]=2;this.downs++}
  // The finish has stopped the clock of the simulation. It runs on for the legs.
  s[29]=0;run.step(c,heard);s[29]=1;s[26]=this.time;s[27]=this.faults
 }
}
