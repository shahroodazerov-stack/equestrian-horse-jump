// Behind the last fence of the country. Nobody stops at the line there: the horse gallops
// through, comes back over sixty metres, and after five minutes the two of them walk into the
// land they have crossed. Pure geometry, tried on every course: the way he takes, the long lens
// that has him from the front, and the crane that goes up beside him until one sees where he is.
import type {Course,P} from '../../../content/courses'
import {posts} from '../../career/arrival/shots'
import {country} from '../arrival/country'
import type {At} from '../replay/stock'
import {step} from '../plan'
import type {Long} from './rider'
const {sin,cos,hypot,min,max,abs,atan2,PI}=Math
export type Ground={height:(x:number,v:number)=>number,near:(x:number,v:number)=>number}
// Seconds after the line: how long the long lens has him, and how long the crane takes.
export const face=[.85,3.5] as const,crane=[3.5,9.2] as const
// Metres he has gone by then, a horse at a gallop that is let down (web/show/way-out.ts).
const gone=(t:number)=>t<2?11*t:t<5?22+8*(t-2)-.55*(t-2)**2:41+4.6*(t-5)-.18*(t-5)**2
// Mown ground goes ten metres to each side of the track, and no tree stands on it.
const mown=9.4
// Straight on, and over to where the next ones start, because there the ground is mown as well.
export function pullUp(c:Course,u:number,v:number,yaw:number,g:Ground):P[]{
 const path:P[]=[],[sx,sv]=c.spawn;let x=u,y=v,a=yaw
 for(let i=0;i<190;i++){
  path.push([x,y])
  const d=hypot(sx-x,sv-y),to=atan2(sx-x,sv-y),off=atan2(sin(to-a),cos(to-a))
  // As long as he gallops a bend is wide. Where the next ones wait he goes straight on.
  if(d>14&&abs(off)<1.2)a+=max(-1,min(1,off*3))*step/(i<60?60:32)
  else if(g.near(x+7*sin(a),y+7*cos(a))>mown-1)a+=(g.near(x+7*sin(a+.4),y+7*cos(a+.4))<g.near(x+7*sin(a-.4),y+7*cos(a-.4))?1:-1)*step/18
  x+=sin(a)*step;y+=cos(a)*step
 }
 return path
}
const along=(path:readonly P[],m:number)=>path[min(path.length-1,Math.round(m/step))]
// Metres by which a line of sight clears the hills.
function over(g:Ground,from:At,to:At,least=.4){
 const far=hypot(to[0]-from[0],to[2]-from[2]);let room=9
 for(let d=2;d<far-1;d+=2){const k=d/far;room=min(room,from[1]+(to[1]-from[1])*k-g.height(from[0]+(to[0]-from[0])*k,-(from[2]+(to[2]-from[2])*k))-least)}
 return room
}
const spot=(g:Ground,p:P,up:number):At=>[p[0],g.height(p[0],p[1])+up,-p[1]]
// From the front, at the height of his face, and he comes nearer all the time. `sun` is where the
// light comes from: of two places the better one is that from which it falls on his face.
export function countryLens(c:Course,path:readonly P[],g:Ground,sun?:P):Long|undefined{
 const way=[0,.33,.66,1].map(k=>along(path,gone(face[0]+(face[1]-face[0])*k))),end=way[3]
 let best:Long|undefined,cost=1e9
 for(const up of [1.7,2.4,3.4])for(const far of [14,18,22,27,33])for(let k=0;k<48;k++){
  const a=k*PI/24,p:P=[end[0]+far*sin(a),end[1]+far*cos(a)];if(g.near(p[0],p[1])>mown)continue
  const near=min(...path.map(q=>hypot(q[0]-p[0],q[1]-p[1])));if(near<4.2)continue
  const at=spot(g,p,up),front=(i:number)=>{const q=way[i],r=way[i+1],d=hypot(p[0]-q[0],p[1]-q[1]);return ((r[0]-q[0])*(p[0]-q[0])+(r[1]-q[1])*(p[1]-q[1]))/hypot(r[0]-q[0],r[1]-q[1])/d}
  if(front(2)<.6||way.some(q=>over(g,at,spot(g,q,1.2))<0||g.near((q[0]+p[0])/2,(q[1]+p[1])/2)>mown))continue
  const price=1.2*abs(front(0)-.98)+1.4*abs(front(2)-.86)+abs(far-20)*.03+.3*(up-1.7)-(sun?.5*(sun[0]*(p[0]-way[2][0])+sun[1]*(p[1]-way[2][1]))/hypot(p[0]-way[2][0],p[1]-way[2][1]):0)-.15*min(2,posts(c,at,spot(g,way[1],1.6)))
  if(price<cost){cost=price;best={at,near}}
 }
 return best
}
export type Crane={see:(t:number,x:number,v:number)=>{at:At,to:At,fov:number,away:number}}
// It begins at the height of his shoulder in front of him, above the bracken, lets him go by, and
// goes up behind him.
// What the land is known for lies in the picture if it can be seen from there, and otherwise
// the way into it that is the longest. The horizon stays in the upper third of the picture.
export function countryCrane(c:Course,path:readonly P[],g:Ground):Crane|undefined{
 const from=along(path,gone(crane[0])),end=along(path,gone(crane[1])),mid=along(path,gone(4.6)),known=country[c.land??'']??[]
 const view=(at:At,a:number)=>{
  // How far one sees there from above, up to four hundred metres, by the angle under which the ground lies.
  let far=0,top=-9;for(let d=30;d<=400;d+=10){const y=g.height(at[0]+sin(a)*d,-at[2]+cos(a)*d)-at[1],k=y/d;if(k>top-.004){top=max(top,k);far+=10}}
  return far/370
 }
 let best:{at:At,up:At,turn:number}|undefined,cost=1e9
 for(const far of [8.5,10.5,13])for(let k=0;k<48;k++){
  const a=k*PI/24,p:P=[mid[0]+far*sin(a),mid[1]+far*cos(a)];if(g.near(p[0],p[1])>mown)continue
  if(min(...path.map(q=>hypot(q[0]-p[0],q[1]-p[1])))<5.2)continue
  const at=spot(g,p,2.1),rest=hypot(end[0]-p[0],end[1]-p[1]);if([from,mid,end].some(q=>over(g,at,spot(g,q,1.3))<0))continue
  // As high as lets one see down on him, and still leaves the sky above the land.
  const high:At=[p[0],max(at[1]+1.6,g.height(end[0],end[1])+1.45+.3*rest),-p[1]],to=atan2(end[0]-p[0],end[1]-p[1]),first=atan2(from[0]-p[0],from[1]-p[1]),pan=abs(atan2(sin(to-first),cos(to-first)))
  // One of the sights, in the outer third of the picture at the end.
  const sight=max(0,...known.map(q=>{const d=hypot(q.at[0]-high[0],q.at[2]-high[2]),off=atan2(q.at[0]-high[0],-(q.at[2]-high[2]))-to,b=abs(atan2(sin(off),cos(off)));return d<60||d>1500||b>.5||over(g,high,[q.at[0],q.at[1]+q.tall*.3,q.at[2]],-1)<0?0:min(1,q.tall/d*6)}))
  const price=-1.6*sight-1.3*view(high,to)+.5*max(0,pan-1.5)+abs(far-10)*.05+.03*max(0,18-rest)-.1*min(2,posts(c,at,spot(g,mid,1.4)))
  if(price<cost){cost=price;best={at,up:high,turn:to}}
 }
 if(!best)return
 const {at,up,turn}=best,ease=(k:number)=>{const q=max(0,min(1,k));return q*q*q*(q*(6*q-15)+10)}
 return {see(t,x,v){
  const k=ease((t-crane[0]-.5)/(crane[1]-crane[0]+.6)),eye:At=[at[0],at[1]+(up[1]-at[1])*k,at[2]]
  // While it goes up he sinks into the lower third, and above him the land opens.
  const y=g.height(x,v)+1.45,d=hypot(x-eye[0],-v-eye[2]),out=[x+sin(turn)*60,-v-cos(turn)*60],m=.05*k
  const to:At=[x+(out[0]-x)*m,y+k*d*.17,-v+(out[1]+v)*m]
  return {at:eye,to,fov:34+8*k,away:hypot(d,y-eye[1])}
 }}
}
