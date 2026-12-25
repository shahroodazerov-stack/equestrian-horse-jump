// Who has the reins and rides past a fence, or on into the country, has an arrow at the edge of
// the picture and nothing that says which key brings him there. This sees that he is lost: the way
// to go lies well to one side, and for a while his hand has not asked for that side. From then on
// it leads him back until he looks along the line. No page in here.
import type {Course,Gate,P} from '../../content/courses'
import {ahead,angle} from '../sim'
type Track=Pick<Course,'g'>
export const astray={off:.9,wide:.5,home:.3,waits:1.8,line:6,room:14}
// The smallest circle at this pace, by its radius in metres, as in followLine of web/sim.ts.
const circle=(v:number)=>v/Math.min(1.21,5.95/Math.max(1,v))
// Where the line goes over each fence. It may cross itself, so each one is looked for after the last.
function crossings(course:Track,path:P[]):Map<Gate,number>{
 const out=new Map<Gate,number>();let from=0
 for(const g of course.g){
  let at=-1,best=16
  for(let i=from;i<path.length;i++){const q=path[i]!,d=(q[0]-g.p[0])**2+(q[1]-g.p[1])**2;if(d<best){best=d;at=i}else if(at>=0&&d>best+100)break}
  if(at>=0){out.set(g,at);from=at}
 }
 return out
}
export class Astray{
 private since=-1;private side=0;private last=0;private loop=0
 private of?:P[];private over=new Map<Gate,number>()
 // The place to ride to. Along the line while the fence is still in front. Who has passed it, or
 // stands too close beside it, rides a loop first: back past it with room to the side, and in again.
 goal(s:ArrayLike<number>,course:Track,path:P[],j:number):P|undefined{
  if(this.of!==path){this.of=path;this.over=crossings(course,path)}
  const here=path[j],g=course.g[s[24]!];if(!here)return
  const off=Math.hypot(here[0]-s[1]!,here[1]-s[2]!),v=s[4]!,r=circle(v),reach=Math.max(6,v*1.2,off*1.2)
  if(!g)return ahead(path,j,reach)
  const x=s[1]!-g.p[0],z=s[2]!-g.p[1],before=-(x*g.d[0]+z*g.d[1]),beside=x*g.d[1]-z*g.d[0],at=this.over.get(g)??-1
  const near=Math.hypot(x,z)<60
  if(near&&(at<0||j>=at||off>astray.line)){
   const room=astray.room+Math.min(1.5*r,Math.abs(beside))
   if(!this.loop&&before<room*.6&&Math.abs(beside)>Math.max(1,before*.45))this.loop=beside>0?1:-1
   if(this.loop&&before>room)this.loop=0
   const back=this.loop?-astray.room-2*r:-Math.max(5,before-Math.max(8,Math.abs(beside)*1.2)),out=this.loop*2*r
   return [g.p[0]+g.d[0]*back+g.d[1]*out,g.p[1]+g.d[1]*back-g.d[0]*out]
  }
  this.loop=0
  // The nearest place of the line can lie behind the fence already when he is far off.
  return ahead(path,at>=0&&j>=at?Math.max(0,at-12):j,reach)
 }
 // By how much that lies to the right of the horse's nose, in radians.
 aside(s:ArrayLike<number>,course:Track,path:P[],j:number):number{const p=this.goal(s,course,path,j);return p?angle(Math.atan2(p[0]-s[1]!,p[1]-s[2]!)-s[3]!):0}
 // The side to turn to, or 0. `hand` is what his hands ask for, to the right above nothing.
 look(s:ArrayLike<number>,course:Track,path:P[],j:number,hand:number):-1|0|1{
  const t=s[0]!/120
  if(t<this.last){this.side=0;this.loop=0}
  this.last=t
  const a=this.aside(s,course,path,j),here=path[j]
  if(!here||s[6]!<1||s[19]!>=0||s[29]){this.side=0;return 0}
  // The further he has left the line, the sooner it is no choice of his any more.
  const to=a>0?1:-1,told=!!this.side&&t-this.since>=astray.waits,far=Math.hypot(here[0]-s[1]!,here[1]-s[2]!)>astray.line
  // Whoever turns by himself, to either side, needs no word. Once he has been told, it stays until he faces the way.
  if(!told&&(hand*to>.08||hand*to<-.5)||Math.abs(a)<(this.side?astray.home:this.lost?.35:far?astray.wide:astray.off)){this.side=0;if(!far&&Math.abs(a)<astray.home)this.lost=false;return 0}
  if(this.side!==to){this.side=to;this.since=this.lost?t-astray.waits:t}
  if(t-this.since<astray.waits)return 0
  this.lost=true
  return to
 }
 // Between two turns of the same way back he is told at once.
 private lost=false
}
