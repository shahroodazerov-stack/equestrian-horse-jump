// Where the prize-giving takes place: the spot where three or four horses stand in line,
// the lane beside the boards that the lap of honour takes, and the cameras. Pure
// geometry, tried on every course. Points are (u, v) as in a course, the eyes are
// in the world, where z is −v.
import type {Course,P} from '../../../content/courses'
import {floorAt,floorOf} from '../../../content/small'
import {alone,free,open} from '../ground'
import {beside as far,sightOf} from '../opening/sights'
import {lane as track,step,type Lane,type Side} from '../plan'
import {sight as over} from '../replay/shots'
import type {At} from '../replay/stock'
const {sin,cos,hypot,min,max,abs,PI}=Math
export type {Lane,Side}
const sight=(c:Course,from:At,to:At)=>min(over(c,from,to),open(c,from,to))
// The long side with the most people near it: 1 is where x is above zero. `places`
// holds x, y, z and a direction for everyone.
export function fullest(places:ArrayLike<number>,f=floorAt()):Side{
 let right=0,left=0
 for(let i=0;i<places.length;i+=4){
  const x=places[i],z=places[i+2];if(z>f.south-3||z<3-f.north||abs(x)<f.half-1||abs(x)>f.half+41)continue
  if(x>0)right+=1/(abs(x)-f.half+14);else left+=1/(abs(x)-f.half+14)
 }
 return left>right?-1:1
}

// --- The lane ----------------------------------------------------------------
// It runs beside the boards, see web/show/plan.ts. With less free ground than this
// nobody canters there: in a bend a horse swings out by half a metre, and the lap is left out.
export const enough=1.3
export const lane=(c:Course,side:Side):Lane=>track((x,y)=>free(c,x,y),side,floorOf(c))
export {step as stride}
// The point after `d` metres, which way it goes there, and what lies on the left.
export function along(way:readonly P[],d:number):{p:P,yaw:number}{
 const f=min(way.length-1.001,max(0,d/step)),i=Math.floor(f),a=way[i],b=way[i+1],t=f-i
 // The direction of a longer piece, so that a camera on it does not twitch.
 const q=way[max(0,i-4)],r=way[min(way.length-1,i+5)]
 return {p:[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],yaw:Math.atan2(r[0]-q[0],r[1]-q[1])}
}
// Metres along the lane of the place nearest to a horse, looking on from `near`.
export function station(way:readonly P[],u:number,v:number,near=0){
 let best=0,d=Infinity
 for(let i=max(0,Math.floor(near/step)-6);i<min(way.length-1,near/step+60);i++){
  const a=way[i],b=way[i+1],x=b[0]-a[0],y=b[1]-a[1],t=max(0,min(1,((u-a[0])*x+(v-a[1])*y)/(x*x+y*y))),e=hypot(a[0]+x*t-u,a[1]+y*t-v)
  if(e<d){d=e;best=(i+t)*step}
 }
 return best
}

// --- The line ------------------------------------------------------------------
// The winner a length in front, the others behind on both sides. They have the full
// stand behind them, or what the place is known for. The lens looks at them and at it.
export type Stand={at:P,yaw:number}
export type Parade={slots:Stand[],side:Side,room:number}
// Metres back and to the left of the winner. The fourth place is yours, at the end.
const places=[[0,0],[2.5,2.9],[2.9,-2.9],[5.4,5.8]]
const by=(p:P,yaw:number,ahead:number,left:number):P=>[p[0]+sin(yaw)*ahead-cos(yaw)*left,p[1]+cos(yaw)*ahead+sin(yaw)*left]
export const eyeAt=(q:Stand,ahead:number,left:number,up:number):At=>{const p=by(q.at,q.yaw,ahead,left);return [p[0],up,-p[1]]}
export function parade(c:Course,side:Side,n=3):Parade{
 const f=floorOf(c),slots=places.slice(0,n),room=(p:P)=>alone(c,p[0],p[1]),known=sightOf(c),line=(at:P,yaw:number)=>slots.map(([back,left]):Stand=>({at:by(at,yaw,-back,left),yaw}))
 let best:Parade|undefined,price=Infinity
 const one=(at:P,yaw:number,own:number)=>{
  if(own>=price)return
  const all=line(at,yaw)
  // Nose, middle and tail of each, and the ground before them up to the lens.
  const space=min(...all.flatMap(q=>[1.4,0,-1.4].map(d=>room(by(q.at,q.yaw,d,0)))),...[3,5.5,8].map(d=>room(by(at,yaw,d,1.6))+.5))
  if(space<=0)return
  const eye=eyeAt({at,yaw},...wide),clear=min(...all.map(q=>sight(c,eye,[q.at[0],1.3,-q.at[1]])))
  const value=9*max(0,2-space)**2+30*max(0,.2-clear)+own
  if(value<price){price=value;best={slots:all,side,room:min(space,clear+1)}}
 }
 if(known){
  // What the place is known for stands behind them, so far away that it fills the picture, in
  // the shot of the whole line and in the one of the winner.
  const {at:[x,,z],tall}=known,deep=tall*2.8-10.5
  for(let u=14-f.half;u<=f.half-14;u+=2)for(let v=12-f.south;v<=f.north-6;v+=2)for(const lean of [0,-.2,.2,-.4,.4]){
   const at:P=[u,v],yaw=Math.atan2(u-x,v+z)+lean,q={at,yaw},off=hypot(u-x,v+z)-deep;if(abs(off)>16)continue
   one(at,yaw,.012*off*off+abs(lean)+2*far(c,eyeAt(q,8.5,2.2,1.25),eyeAt(q,-.9,-1,1))+1.2*far(c,eyeAt(q,6.2,-2.9,1.5),eyeAt(q,-.75,.25,1.4)))
  }
 }
 if(!best||best.room<1)for(let x=18-f.half;x<=f.half-10;x+=2)for(let v=15-f.south;v<=f.north-15;v+=2)one([side*x,v],-side*PI/2,.012*(x-f.half+22)**2+.004*v*v)
 return best??{slots:line([side*(f.half-24),0],-side*PI/2),side,room:0}
}
// Ahead, to the left and up, from the winner. The first three fit into it.
export const wide:[number,number,number]=[9.6,3.4,1.25]

// --- The lap ----------------------------------------------------------------------
// The fences in the foreground of a picture that goes from one point to another, and so much
// further to each side. They hide nobody, but they are what one looks at.
function before(c:Course,p:P,a:P,b:P,more:number){
 const yaw=(q:P)=>Math.atan2(q[0]-p[0],q[1]-p[1]),turn=(x:number)=>x-2*PI*Math.round(x/2/PI),mid=yaw([(a[0]+b[0])/2,(a[1]+b[1])/2]),half=max(abs(turn(yaw(a)-mid)),abs(turn(yaw(b)-mid)))+more
 return c.g.filter(g=>g.k&&[-1,0,1].some(k=>{const q:P=[g.p[0]+g.d[1]*k*(g.w/2+1),g.p[1]-g.d[0]*k*(g.w/2+1)];return hypot(q[0]-p[0],q[1]-p[1])<hypot(a[0]-p[0],a[1]-p[1])+3&&abs(turn(yaw(q)-mid))<half}))
}
// Half of what the lens on the tripod sees to each side of a horse, in radians.
const edge=.44
// What still stands before that lens, from the first horse to the last.
export const infront=(c:Course,{at}:Post,l:Lane,from:number,to:number)=>before(c,[at[0],-at[2]],along(l.way,from).p,along(l.way,to).p,edge)
// One lens on a tripod inside the ring looks out at the stand while they go by.
export type Post={at:At,room:number}
export function post(c:Course,l:Lane,from:number,to:number):Post{
 const seen=[0,.25,.5,.75,1].map(t=>along(l.way,from+(to-from)*t))
 const room=(p:P)=>free(c,p[0],p[1])
 const f=floorOf(c)
 let best:Post={at:[l.side*(f.half-17),1.5,-seen[2].p[1]],room:-9},price=Infinity
 for(const far of [12,13,14,11,10,16,18.5,21])for(let k=-6;k<=16;k+=1)for(const up of [1.45,2.1,3.2,4.6]){
  const m=seen[3],p=by(m.p,m.yaw,k,far);if(abs(p[0])>f.half-6||p[1]<5-f.south||p[1]>f.north-5)continue
  const at:At=[p[0],up,-p[1]],stands=room(p)-.9,clear=min(...seen.flatMap(q=>[1.6,0,-1.6].map(d=>{const h=by(q.p,q.yaw,d,0);return sight(c,at,[h[0],1.5,-h[1]])}))),space=min(stands,clear)
  const value=30*max(0,.35-space)+1.6*before(c,p,seen[0].p,seen[4].p,.12).length+.6*before(c,p,seen[0].p,seen[4].p,edge).length+.1*abs(far-12.5)+.09*abs(k-6)+.5*(up-1.45)
  if(value<price){price=value;best={at,room:space}}
 }
 return best
}
export {by as beside}
