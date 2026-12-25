// The first picture after the finish: a long lens far down the ring has the rider from the
// front, from his knees to his helmet, while the horse canters on under him. What he thinks
// of his round is in his face and his shoulders. Pure geometry, tried on every course.
import type {Course,P} from '../../../content/courses'
import {free,open} from '../ground'
import {beside} from '../opening/sights'
import {step} from '../plan'
import {posted,sight,winged} from '../replay/shots'
import type {At} from '../replay/stock'
const {sin,cos,hypot,min,max,abs,PI,atan}=Math
export type Long={at:At,near:number}
// Metres after the finish between which this lens has him: from .9 to 3.6 seconds.
const span=[5,17] as const
// How tall the picture is where he is, in metres, and where its middle lies.
const tall=2.35,middle=1.93
// The way is looked for from the middle of the finish line, and he crosses it where he likes. So he may be a step to the left or to
// the right of it.
export const around=(way:readonly P[])=>way.flatMap((p,i)=>{const a=way[max(0,i-1)],b=way[min(way.length-1,i+1)],u=b[0]-a[0],v=b[1]-a[1],l=hypot(u,v)||1;return [0,1.8,-1.8].map((k):P=>[p[0]+k*v/l,p[1]-k*u/l])})
export function longLens(c:Course,path:readonly P[]):Long|undefined{
 const at=(m:number)=>path[min(path.length-1,Math.round(m/step))],way=[0,.25,.5,.75,1].map(t=>at(span[0]+(span[1]-span[0])*t)),mid=way[2],rides=around(Array.from({length:7},(_,i)=>at(span[0]+2*i))),mean=(l:number[])=>l.reduce((a,b)=>a+b,0)/l.length
 let best:Long|undefined,cost=1e9
 for(const up of [1.6,2.4,3.6,5.2])for(const far of [20,25,16,31,38,13])for(let k=0;k<36;k++){
  const a=k*PI/18,x=mid[0]+far*sin(a),v=mid[1]+far*cos(a);if(free(c,x,v)<.6)continue
  const near=min(...path.slice(0,40).map(p=>hypot(p[0]-x,p[1]-v)));if(near<7)continue
  // From the front, first straight and then a little from the side.
  const seen=(i:number)=>{const p=way[i],q=way[i+1],d=hypot(x-p[0],v-p[1]);return ((q[0]-p[0])*(x-p[0])+(q[1]-p[1])*(v-p[1]))/hypot(q[0]-p[0],q[1]-p[1])/d}
  const lens:At=[x,up,-v],first=seen(0),end=seen(3);if(first<.1||end<.1)continue
  const price=.3*(up-1.6)+abs(far-20)*.02+1.5*abs(first-.75)+1.2*abs(end-.65)+1.9*beside(c,lens,[way[3][0],1.9,-way[3][1]])
  if(price>=cost)continue
  // No flag goes through his picture, not of the finish and not of a fence that he only passes.
  const flags=price+3*mean(rides.map(p=>+(posted(c,lens,p[0],-p[1])||winged(c,lens,p[0],-p[1]))));if(flags>=cost||way.some(p=>[1.1,2.5].some(h=>{const to:At=[p[0],h,-p[1]];return sight(c,lens,to)<.05||open(c,lens,to)<.2})))continue
  cost=flags;best={at:lens,near}
 }
 return best
}
// What it sees: where to look, how wide, and how far away he is. A horse at a gallop is long and
// low, and puts its nose down to the knee: it gets a larger picture, from the ground up.
export function longPicture(l:Long,x:number,z:number,ground:number,slim:boolean,gallop=false){
 const to:At=[x,(gallop?1.46:middle)+ground,z],away=hypot(x-l.at[0],to[1]-l.at[1],z-l.at[2])
 return {at:l.at,to,away,fov:2*atan((gallop?2.9:tall)*(slim?1.35:1)/2/away)*180/PI,open:.05}
}
