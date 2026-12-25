// The pictures behind the page after a ride. While one reads, the pair walks on a long rein, and
// the picture does not stay with one lens for a minute: it goes along beside him, it has his face,
// it sees him from far away with what the place is known for behind him, and it lies in the sand
// before the horse. Pure geometry, tried on every course. web/interface/cooldown.ts draws it.
import type {Course,P} from '../../../content/courses'
import {free,open} from '../ground'
import {beside} from '../opening/sights'
import {step} from '../plan'
import {posted,sight} from '../replay/shots'
import type {At} from '../replay/stock'
const {sin,cos,hypot,min,atan2,PI}=Math
// Metres before the horse, up, and to its right.
export type Seat=readonly [ahead:number,up:number,side:number]
export type Name='along'|'face'|'far'|'sand'
// `seats` go along with him, the best first, and `far` stands on the ground instead. The lens
// looks at `to`, `span` is how tall the picture is there in metres, and `stays` how many seconds
// it is seen. `does` is what he does in it: web/people/ride-moments.ts.
export type View={name:Name,seats:readonly Seat[],to:Seat,span:number,open:number,stays:number,does?:'lane'|'stand'}
const both=(...all:Seat[]):Seat[]=>all.flatMap(([a,u,s]):Seat[]=>[[a,u,-s],[a,u,s]])
const along:View={name:'along',seats:[...both([6,1,3.6],[4.4,1.1,5],[7.4,1.3,2],[1.2,1.2,7],[5.6,2.7,4]),[7,4.4,0]],to:[.3,1.62,0],span:3.42,open:.03,stays:11}
const face:View={name:'face',seats:both([7.6,1.75,3],[6.4,1.7,4.6],[8.8,1.9,1.7],[9.5,2.3,4.4],[5,1.9,5.6],[11,2.7,2.4]),to:[.42,1.93,0],span:2.05,open:.045,stays:8.4,does:'lane'}
const far:View={name:'far',seats:[],to:[.2,1.75,0],span:5.6,open:.02,stays:10,does:'stand'}
const sand:View={name:'sand',seats:both([5.6,.42,2.1],[4.6,.42,3.2],[6.8,.5,1.2]),to:[.55,1.28,0],span:2.95,open:.035,stays:8}
export const program:readonly View[]=[along,face,far,sand]
// Metres a second at the walk, and how many seconds of it a picture must be good for.
const walks=1.6,least=5
export type Place=readonly [x:number,v:number,yaw:number]
export const seat=([x,v,yaw]:Place,[ahead,up,side]:Seat,ground=0):At=>[x+sin(yaw)*ahead+cos(yaw)*side,ground+up,-v-cos(yaw)*ahead+sin(yaw)*side]
// Whether a lens has room there and sees both of them, and no post or sign cuts the horse in two.
export function clear(c:Course,at:At,[x,v]:Place){
 const to:At=[x,1.5,-v];return free(c,at[0],-at[2])>.35&&sight(c,at,to)>.1&&open(c,at,to)>.15&&!posted(c,at,x,-v)
}
// The same for a lens that stands far away and stays: his ears, his hips and the rider's head are free as well.
const body=[[1.5,1.7],[-1.1,1.2],[0,2.1]] as const
const whole=(c:Course,at:At,q:Place)=>clear(c,at,q)&&body.every(([ahead,up])=>{const to=seat(q,[ahead,up,0]);return sight(c,at,to)>.05&&open(c,at,to)>0})
// Where he will be, one place for each half second: `path` is the line that he rides.
export function ahead(now:Place,path:readonly P[]):Place[]{
 const all=[now],by=walks/2/step;for(let i=by;i<path.length-1;i+=by){const p=path[i|0],q=path[(i|0)+1];all.push([p[0],p[1],atan2(q[0]-p[0],q[1]-p[1])])}
 return all
}
const good=(all:readonly boolean[])=>{const i=all.indexOf(false);return (i<0?all.length:i)/2}
// A tripod for the way that comes: from the front half of him or from his side, not from above, and rather
// where he has what the place is known for behind him. Behind a fence he goes for a second at most, and rather never.
function tripod(c:Course,way:readonly Place[]):At|undefined{
 const mid=way[way.length>>1],end=way[way.length-1];let best:At|undefined,cost=1e9
 for(const up of [1.9,3.2,5])for(const away of [17,23,13,29])for(let k=0;k<24;k++){
  const a=k*PI/12,at:At=[mid[0]+away*sin(a),up,-mid[1]-away*cos(a)],x=at[0]-end[0],v=-at[2]-end[1],from=(x*sin(end[2])+v*cos(end[2]))/hypot(x,v)
  if(from<-.2||free(c,at[0],-at[2])<.6||way.some(p=>hypot(p[0]-at[0],p[1]+at[2])<8))continue
  const price=1.6*beside(c,at,[mid[0],1.7,-mid[1]])+.12*(up-1.9)+.02*Math.abs(away-17)+.4*Math.abs(from-.35);if(price>=cost)continue
  const hidden=way.filter(p=>!whole(c,at,p)).length/way.length;if(hidden>.1||price+12*hidden>=cost)continue
  cost=price+12*hidden;best=at
 }
 return best
}
export type Shown={view:View,n:number,at?:At,seat?:Seat,good:number,past:readonly Name[]}
// The next picture is the one that he has not had for longest and that lasts, or else the one that
// lasts longest. It is never the same twice, and not the same side of him where there is another. `n`
// counts them, and `good` says how long he is seen in it.
export function after(c:Course,way:readonly Place[],was?:Shown):Shown{
 const past=was?[...was.past,was.view.name]:[],n=past.length,same=(s:Seat)=>was?.seat&&s[2]*was.seat[2]>0?1:0,need=min(least,(way.length-1)/2);let spare:Shown|undefined
 const tried=(view:View):Shown|undefined=>{
  if(view===far){const at=tripod(c,way.slice(0,2*view.stays));return at&&{view,n,at,good:view.stays,past}}
  let best:Shown|undefined
  for(const seat_ of [...view.seats].sort((a,b)=>same(a)-same(b))){
   if(seat_===was?.seat&&view===was.view)continue
   const t=good(way.map(p=>clear(c,seat(p,seat_),p)));if(!best||t>best.good)best={view,n,seat:seat_,good:t,past}
   if(t>=need)break
  }
  return best
 }
 for(const view of [...program].sort((a,b)=>past.lastIndexOf(a.name)-past.lastIndexOf(b.name))){
  const q=view===was?.view?undefined:tried(view);if(q&&q.good>=need)return q
  if(q&&(!spare||q.good>spare.good))spare=q
 }
 const again=was&&(!spare||spare.good<3)?tried(was.view):undefined
 return again&&again.good>(spare?.good??-1)?again:spare??{view:along,n,seat:along.seats[along.seats.length-1],good:0,past}
}
// Whether it is time for that. A tripod is chosen for its whole time. One that goes along is left when
// something comes between, but not for one that is no better: he may walk past a fence.
const calm=2.6
export function next(c:Course,q:Shown|undefined,since:number,here:Place,lens:At|undefined,path:()=>readonly P[]):Shown|undefined{
 const ask=()=>after(c,ahead(here,path()),q)
 if(!q||since>q.view.stays)return ask()
 if(q.at||since<calm||clear(c,lens!,here))return
 const n=ask();if(n.good>=3||since>1.5*calm&&n.good>0)return n
}
