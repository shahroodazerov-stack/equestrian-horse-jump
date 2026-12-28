// The ring crew. They wait in pairs inside the rail, away from the way of the horse, and
// watch. When the round is over they walk in to the fences that are down, by the shortest
// way that leads round the others, one to each end, and bend down for the rail. Where they
// are follows from the ride at one tick, so a replay has them in the same place.
import {floorOf} from '../../content/small'
import type {Course} from '../../content/courses'
import {crewPosts,starsAt,uniform} from './crowd-lane'
import type {Guest} from './crowd-parties'
import {twoSteps} from './crowd-walk'

const {abs,atan2,hypot,min,sign,sin,cos,PI}=Math
const clip=(x:number)=>x<=0?0:x>=1?1:x,ease=(x:number)=>{const k=clip(x);return k*k*(3-2*k)}
type Spot={x:number,z:number}
// Metres a second, and metres for two steps.
const pace=1.95
// From one place to another past the wings of the fences between them.
export function wayRound(c:Course,from:Spot,to:Spot,but:number):Spot[]{
 const out=[from,to],side=(a:Spot,b:Spot,p:Spot)=>(b.x-a.x)*(p.z-a.z)-(b.z-a.z)*(p.x-a.x)
 for(let k=0,i=0;k<8&&i<out.length-1;k++){
  const a=out[i],b=out[i+1];let near=Infinity,round:Spot|undefined
  c.g.forEach((g,n)=>{
   if(!g.k||n===but)return
   const r=g.w/2+.75,e=[-1,1].map(s=>({x:g.p[0]+g.d[1]*r*s,z:-g.p[1]+g.d[0]*r*s}))
   if(side(a,b,e[0])*side(a,b,e[1])>=0||side(e[0],e[1],a)*side(e[0],e[1],b)>=0)return
   const t=abs(side(e[0],e[1],a))/(abs(side(e[0],e[1],a))+abs(side(e[0],e[1],b)));if(t>=near)return
   const q=e.map(p=>hypot(p.x-a.x,p.z-a.z)+hypot(b.x-p.x,b.z-p.z)),s=q[0]<q[1]?-1:1,o=r+.45;near=t;round={x:g.p[0]+g.d[1]*o*s,z:-g.p[1]+g.d[0]*o*s}
  })
  if(round)out.splice(i+1,0,round);else i++
 }
 return out
}
// `over` says how long ago the round ended, less than nothing while it lasts, `down` which fences lie
// on the ground, and `pair` how far down towards the gate and the lane the horse is.
export type Round={over:number,down:(i:number)=>boolean,pair:number}
export function ringCrew(c:Course|undefined,round:Round,things?:readonly {x:number,z:number,r:number}[]):Guest[]{
 if(!c?.circuit||c.home||c.mode!==0&&c.mode!==3||!c.route.length)return []
 const site=c.circuit.site,posts=crewPosts(site,starsAt(c,things as {x:number,z:number,r:number}[]),floorOf(c),c),out:Guest[]=[]
 let asked='',ways=new Map<number,{line:Spot[],long:number,face:number}>()
 const plan=()=>{
  const down=c.g.flatMap((g,i)=>g.k&&round.down(i)?[i]:[]).slice(0,posts.length),key=down.join();if(key===asked)return
  asked=key;ways=new Map();const used=new Set<number>()
  for(const i of down){
   const g=c.g[i];let best=-1,near=Infinity;posts.forEach((p,k)=>{const d=hypot(p.x-g.p[0],p.z+g.p[1]);if(!used.has(k)&&d<near){near=d;best=k}});used.add(best)
   // Each takes the end that is nearer, and they stand on the side they come from.
   const back=sign((posts[best].x-g.p[0])*g.d[0]-(posts[best].z+g.p[1])*g.d[1])||1,at=(s:number)=>({x:g.p[0]+g.d[1]*s*(g.w/2-.42)+g.d[0]*back*.95,z:-g.p[1]+g.d[0]*s*(g.w/2-.42)-g.d[1]*back*.95}),ends=[at(-1),at(1)]
   const home=[0,1].map(e=>({x:posts[best].x,z:posts[best].z+e*posts[best].step})),d=(e:number,k:number)=>hypot(home[e].x-ends[k].x,home[e].z-ends[k].z),swap=d(0,1)+d(1,0)<d(0,0)+d(1,1)
   for(const e of [0,1]){const line=wayRound(c,home[e],ends[swap?1-e:e],i),long=line.slice(1).reduce((n,p,k)=>n+hypot(p.x-line[k].x,p.z-line[k].z),0);ways.set(2*best+e,{line,long,face:atan2(-g.d[0]*back,g.d[1]*back)})}
  }
 }
 posts.forEach((p,k)=>{for(const e of [0,1]){
  const n=2*k+e,x=p.x,z=p.z+e*p.step,face=(p.x<0?PI/2:-PI/2)+(e?p.turn:-p.turn)*(p.x<0?1:-1),look=uniform(site,n+site)
  const g:Guest={x,y:0,z,yaw:face,size:.97+.05*sin(n*3+site),phase:n*1.37+site*.7,shade:1,stand:true,who:27+(n+site)%2,follow:1,sheet:'standing',mirror:false,tilt:0,packed:0,sky:1,job:'hand',brisk:true,...look,going:0,step:0,bends:0}
  g.walk=()=>{
   const after=round.over-.5-.45*e;if(after>0)plan();const w=after>0?ways.get(n):undefined
   if(!w){g.x=x;g.z=z;g.yaw=face;g.going=g.bends=0;return}
   const all=w.long/pace,d=min(w.long,after*pace);let left=d,i=0;while(i<w.line.length-2&&left>hypot(w.line[i+1].x-w.line[i].x,w.line[i+1].z-w.line[i].z)){left-=hypot(w.line[i+1].x-w.line[i].x,w.line[i+1].z-w.line[i].z);i++}
   const a=w.line[i],b=w.line[i+1],l=hypot(b.x-a.x,b.z-a.z)||1,to=atan2(b.x-a.x,b.z-a.z),turn=(from:number,to_:number,q:number)=>from+atan2(sin(to_-from),cos(to_-from))*ease(q)
   g.x=a.x+(b.x-a.x)*left/l;g.z=a.z+(b.z-a.z)*left/l
   // Round a corner, and at the fence, nobody turns on the spot.
   const next=w.line[i+2];let way=to;if(next&&l-left<.5)way=turn(to,atan2(next.x-b.x,next.z-b.z),.5-(l-left));else if(i&&left<.5)way=turn(atan2(a.x-w.line[i-1].x,a.z-w.line[i-1].z),to,.5+left)
   // The first corner may come before he has turned out of his place: then he turns into both at once.
   g.yaw=turn(face,way,after/.8)
   g.yaw=turn(g.yaw,w.face,(after-all+.35)/.6)
   g.going=ease(after/.45)*ease((all-after)/.4);g.step=d/(twoSteps(g.phase,true)*g.size)*2*PI+n;g.bends=ease((after-all-.25-.2*e)/.7)*(1-ease((after-all-4.2-.6*e)/.9))
  };g.walk(0);out.push(g)
 }})
 return out
}
// Two more of them for the pictures of television, web/show/foreground.ts says where.
export const crewShown=(c:Course|undefined):Guest[]=>!c?.circuit||c.home||c.mode!==0&&c.mode!==3?[]:[0,1].map(i=>{
 const site=c.circuit!.site,n=i+site
 return {x:0,y:-9,z:0,yaw:0,size:.98+.05*i,phase:2.3*i+site,shade:1,stand:true,who:27+n%2,follow:.6,sheet:'standing',mirror:false,tilt:0,packed:0,sky:1,job:'hand',brisk:true,...uniform(site,n),going:0,step:0,bends:0}
})
