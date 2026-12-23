// Where the prize-giving takes place: the spot where three horses stand in line,
// the lane beside the boards that the lap of honour takes, and the cameras. Pure
// geometry, tried on every course. Points are (u, v) as in a course, the eyes are
// in the world, where z is −v.
import type {Course,P} from '../../../content/courses'
import {gardens} from '../../corners'
import {room as fences} from '../way-out'
import {sight} from '../replay/shots'
import type {At} from '../replay/stock'
const {sin,cos,hypot,min,max,abs,PI}=Math
export type Side=1|-1
// The long side with the most people near it: 1 is where x is above zero. `places`
// holds x, y, z and a direction for everyone.
export function fullest(places:ArrayLike<number>):Side{
 let right=0,left=0
 for(let i=0;i<places.length;i+=4){
  const x=places[i],z=places[i+2];if(abs(z)>56||abs(x)<43||abs(x)>85)continue
  if(x>0)right+=1/(abs(x)-30);else left+=1/(abs(x)-30)
 }
 return left>right?-1:1
}

// --- What stands in the ring -------------------------------------------------
// Fences are not all of it. Beside most of them stands a box of flowers, and one or two
// gardens stand free. This is the rule of web/borders.ts, which plants while it
// decides; whoever changes it there has to change it here.
type Box={at:P,d:P,long:number,wide:number}
const known=new WeakMap<Course,Box[]>()
export function beds(c:Course):Box[]{
 const old=known.get(c);if(old)return old
 const out:Box[]=[]
 for(const g of c.g)if(g.k){
  let done=0
  for(const side of g.num%2?[-1,1]:[1,-1]){
   if(done&&g.num>1)break
   const d=side*(g.w/2+3.05),x=g.p[0]+d*g.d[1],v=g.p[1]-d*g.d[0]
   if(abs(x)>43.4||abs(v)>58.4||c.route.some(p=>hypot(x-p[0],v-p[1])<2.8)||c.g.some(q=>q!==g&&hypot(x-q.p[0],v-q.p[1])<q.w/2+2.6)||out.some(b=>hypot(x-b.at[0],v-b.at[1])<2.6))continue
   out.push({at:[x,v],d:g.d,long:1.3,wide:.65});done++
  }
 }
 for(const q of gardens(c).slice(0,2))out.push({at:[q.x,-q.z],d:[0,1],long:1.9,wide:1.9})
 known.set(c,out);return out
}
// Metres of free ground round a point.
export function room(c:Course,p:P){
 let best=fences(c,p)
 for(const b of beds(c)){const x=p[0]-b.at[0],v=p[1]-b.at[1];best=min(best,hypot(max(0,abs(x*b.d[1]-v*b.d[0])-b.long),max(0,abs(x*b.d[0]+v*b.d[1])-b.wide)))}
 return best
}

// --- The lane ----------------------------------------------------------------
// Along the long side with the middle of the ring on the left hand, so that the lens
// inside sees the rosette. It keeps clear of wings: of all ways through the strip
// beside the boards it is the one with the most room that hardly swings.
const inner=8,outer=41.4,fine=.2,ends=46,turn=9
// With less free ground than this nobody canters there, and the lap is left out.
export const enough=1
export type Lane={way:P[],room:number,side:Side}
export const stride=.5
export function lane(c:Course,side:Side):Lane{
 const n=Math.round((outer-inner)/fine)+1,m=2*ends+1,cost=new Float64Array(n*m),from=new Int8Array(n*m)
 const x=(i:number)=>side*(inner+i*fine),v=(j:number)=>side*(j-ends)
 for(let j=0;j<m;j++)for(let i=0;i<n;i++){
  const space=min(3,room(c,[x(i),v(j)])),own=5*max(0,2.6-space)**2+60*max(0,1.7-space)**2+.006*(inner+i*fine-39.8)**2
  let best=j?Infinity:0
  if(j)for(let k=-3;k<=3;k++){const q=i+k;if(q<0||q>=n)continue;const w=cost[(j-1)*n+q]+.5*k*k;if(w<best){best=w;from[j*n+i]=k}}
  cost[j*n+i]=best+own
 }
 let i=0;for(let q=1;q<n;q++)if(cost[(m-1)*n+q]<cost[(m-1)*n+i])i=q
 const raw:number[]=[];for(let j=m-1;j>=0;j--){raw[j]=inner+i*fine;i+=from[j*n+i]}
 // Steps of twenty centimetres become a curve.
 const soft=(list:number[],r:number)=>list.map((_,j)=>{let s=0,w=0;for(let k=-r;k<=r;k++){const q=list[min(m-1,max(0,j+k))],f=r+1-abs(k);s+=q*f;w+=f}return s/w})
 let line=soft(soft(raw,3),3)
 // What the smoothing took from the room is given back, a hand's breadth at a time.
 for(let k=0;k<40;k++){
  let near=false
  const moved=line.map((q,j)=>{const at=(w:number)=>room(c,[side*w,v(j)]),here=at(q);if(here>=1.7)return q;near=true;const o=at(min(outer,q+.3)),i=at(q-.3);return min(outer,max(inner,q+(o===i?0:o>i?.12:-.12)))})
  if(!near)break
  line=soft(moved,1)
 }
 const mid:P[]=[]
 for(let j=0;j<m-1;j++)for(const f of [0,stride])mid.push([side*(line[j]+(line[j+1]-line[j])*f),side*(j+f-ends)])
 mid.push([side*line[m-1],side*ends])
 // In and out through a wide corner at each end.
 const bend=(end:number,at:number):P[]=>Array.from({length:Math.floor(turn*PI/2/stride)},(_,k)=>{const a=(k+1)*stride/turn;return [side*(at-turn+turn*cos(a)),side*end*(ends+turn*sin(a))]})
 const way=[...bend(-1,line[0]).reverse(),...mid,...bend(1,line[m-1])]
 return {way,side,room:min(...way.map(p=>room(c,p)))}
}
// The point after `d` metres, which way it goes there, and what lies on the left.
export function along(way:readonly P[],d:number):{p:P,yaw:number}{
 const f=min(way.length-1.001,max(0,d/stride)),i=Math.floor(f),a=way[i],b=way[i+1],t=f-i
 // The direction of a longer piece, so that a camera on it does not twitch.
 const q=way[max(0,i-4)],r=way[min(way.length-1,i+5)]
 return {p:[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],yaw:Math.atan2(r[0]-q[0],r[1]-q[1])}
}
// Metres along the lane of the place nearest to a horse, looking on from `near`.
export function station(way:readonly P[],u:number,v:number,near=0){
 let best=0,d=Infinity
 for(let i=max(0,Math.floor(near/stride)-6);i<min(way.length-1,near/stride+60);i++){
  const a=way[i],b=way[i+1],x=b[0]-a[0],y=b[1]-a[1],t=max(0,min(1,((u-a[0])*x+(v-a[1])*y)/(x*x+y*y))),e=hypot(a[0]+x*t-u,a[1]+y*t-v)
  if(e<d){d=e;best=(i+t)*stride}
 }
 return best
}

// --- The line ------------------------------------------------------------------
// The winner a length in front, the others behind on both sides. They have the full
// stand behind them. The lens looks at them and at it.
export type Stand={at:P,yaw:number}
export type Parade={slots:Stand[],side:Side,room:number}
// Metres back and to the left of the winner.
const slots=[[0,0],[2.5,2.9],[2.9,-2.9]]
const by=(p:P,yaw:number,ahead:number,left:number):P=>[p[0]+sin(yaw)*ahead-cos(yaw)*left,p[1]+cos(yaw)*ahead+sin(yaw)*left]
export const eyeAt=(q:Stand,ahead:number,left:number,up:number):At=>{const p=by(q.at,q.yaw,ahead,left);return [p[0],up,-p[1]]}
export function parade(c:Course,side:Side):Parade{
 const yaw=-side*PI/2
 let best:Parade|undefined,price=Infinity
 for(let x=-26;x<=34;x+=2)for(let v=-44;v<=44;v+=2){
  const at:P=[side*x,v],all=slots.map(([back,left]):Stand=>({at:by(at,yaw,-back,left),yaw}))
  // Nose, middle and tail of each, and the ground before them up to the lens.
  const space=min(...all.flatMap(q=>[1.4,0,-1.4].map(d=>room(c,by(q.at,q.yaw,d,0)))),...[3,5.5,8].map(d=>room(c,by(at,yaw,d,1.6))+.5))
  if(space<=0)continue
  const eye=eyeAt({at,yaw},...wide),clear=min(...all.map(q=>sight(c,eye,[q.at[0],1.3,-q.at[1]])))
  const value=9*max(0,2-space)**2+30*max(0,.2-clear)+.012*(x-22)**2+.004*v*v
  if(value<price){price=value;best={slots:all,side,room:min(space,clear+1)}}
 }
 return best??{slots:slots.map(([back,left])=>({at:by([side*20,0],yaw,-back,left),yaw})),side,room:0}
}
// Ahead, to the left and up, from the winner. All three fit into it.
export const wide:[number,number,number]=[9.6,3.4,1.25]

// --- The lap ----------------------------------------------------------------------
// How many fences stand in the foreground of a picture that goes from one point to
// another. They hide nobody, but they are what one looks at.
function before(c:Course,p:P,a:P,b:P){
 const yaw=(q:P)=>Math.atan2(q[0]-p[0],q[1]-p[1]),turn=(x:number)=>x-2*PI*Math.round(x/2/PI),mid=yaw([(a[0]+b[0])/2,(a[1]+b[1])/2]),half=max(abs(turn(yaw(a)-mid)),abs(turn(yaw(b)-mid)))+.12
 return c.g.filter(g=>g.k&&[-1,0,1].some(k=>{const q:P=[g.p[0]+g.d[1]*k*(g.w/2+1),g.p[1]-g.d[0]*k*(g.w/2+1)];return hypot(q[0]-p[0],q[1]-p[1])<hypot(a[0]-p[0],a[1]-p[1])+3&&abs(turn(yaw(q)-mid))<half})).length
}
// One lens on a tripod inside the ring looks out at the stand while they go by.
export type Post={at:At,room:number}
export function post(c:Course,l:Lane,from:number,to:number):Post{
 const seen=[0,.25,.5,.75,1].map(t=>along(l.way,from+(to-from)*t))
 let best:Post={at:[l.side*27,1.5,-seen[2].p[1]],room:-9},price=Infinity
 for(const far of [12,13,14,11,10,16,18.5,21])for(let k=-6;k<=16;k+=1)for(const up of [1.45,2.1]){
  const m=seen[3],p=by(m.p,m.yaw,k,far);if(abs(p[0])>38||abs(p[1])>54)continue
  const at:At=[p[0],up,-p[1]],stands=room(c,p)-.9,clear=min(...seen.flatMap(q=>[1.6,0,-1.6].map(d=>{const h=by(q.p,q.yaw,d,0);return sight(c,at,[h[0],1.5,-h[1]])}))),space=min(stands,clear)
  const value=30*max(0,.35-space)+1.6*before(c,p,seen[0].p,seen[4].p)+.1*abs(far-12.5)+.09*abs(k-6)+.5*(up-1.45)
  if(value<price){price=value;best={at,room:space}}
 }
 return best
}
export {by as beside}
