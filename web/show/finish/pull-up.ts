// Where a horse goes behind the finish of the country, until he walks. The public asks here too,
// because it waits for him beside that way (web/people/crowd-field.ts).
import type {Course,P} from '../../../content/courses'
import {step} from '../plan'
const {sin,cos,hypot,min,max,abs,atan2}=Math
export type Ground={height:(x:number,v:number)=>number,near:(x:number,v:number)=>number}
// Mown ground goes ten metres to each side of the track, and no tree stands on it.
export const mown=9.4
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
// A place beside that way, between two of its steps too.
export function beside(way:readonly P[],at:number,side:number,out:number):P{
 const i=min(way.length-4,Math.floor(at)),q=at-i,on=(a:0|1,o:number)=>way[i+o][a]*(1-q)+way[i+o+1][a]*q,x=on(0,0),v=on(1,0),dx=on(0,2)-x,dv=on(1,2)-v,l=hypot(dx,dv)||1
 return [x+side*dv/l*out,v-side*dx/l*out]
}
// Two of his own come in to him there: metres behind the line at which they wait and how far
// they go along, and how far from his way the first of them stands before and after. On which
// side they are the crowd decides. No lens is set up behind either place.
export const friends={from:44,to:57,out:6.8,near:2.3}
export const waiting=(way:readonly P[])=>[1,-1].flatMap(s=>[0,1].map(j=>beside(way,friends.from/step-2*j,s,friends.out+.5*j)))
