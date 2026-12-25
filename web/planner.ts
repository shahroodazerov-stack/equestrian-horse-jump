import {Course,len,type P} from '../content/courses'
import {floorAt} from '../content/small'
import {stands} from './interface/course-map'
import {clip} from './mesh'

// The advisory envelope follows the yaw-rate cap in sim/ride.cpp. A sampled
// circumcircle estimates bend radius without penalizing individual line segments.
export function radii(path:P[],speed:number,horse:number){
 const radius=speed/Math.min(1.21,(horse===1?5.2:5.95)/speed)
 const tight=path.map((_,j)=>bend(path,j)<radius)
 return {radius,tight}
}
// The radius of the line at one point, over about ten metres of it.
export function bend(path:P[],j:number){
 const b=path[j],a=path[Math.max(0,j-8)],c=path[Math.min(path.length-1,j+8)]
 const twice=Math.abs((a[0]-b[0])*(c[1]-b[1])-(a[1]-b[1])*(c[0]-b[0]))
 return twice>.002?len(a,b)*len(a,c)*len(b,c)/(2*twice):Infinity
}
// How far each point of the line is from the next fence: near one it cannot be moved.
export const room=(c:Course,path:P[])=>path.map(p=>Math.min(...c.g.map(g=>len(g.p,p))))
export const free=(distance:number)=>distance>4.5
// The line moved sideways at one point, by so many metres to its left or right as
// `prior` has it, and with it a few strides before and after, but never at a fence.
export function moved(prior:P[],lock:number[],at:number,by:number,f=floorAt()){
 const path=prior.slice(),a=prior[at-1],b=prior[at+1],dist=a&&b?len(a,b):0
 if(dist<.02)return path
 const dx=(b[1]-a[1])/dist,dy=(a[0]-b[0])/dist,offset=clip(by,-6,6)
 for(let i=Math.max(0,at-34);i<=Math.min(path.length-1,at+34);i++){
  const t=clip((lock[i]-4.5)/6),weight=t*t*(3-2*t)*(.5+.5*Math.cos(Math.PI*(i-at)/34))
  path[i]=[clip(prior[i][0]+dx*offset*weight,1-f.half,f.half-1),clip(prior[i][1]+dy*offset*weight,1-f.south,f.north-1)]
 }
 return path
}
// How far a point lies to the right of the line at one place.
export function beside(path:P[],at:number,p:P,from:P=path[at]){
 const a=path[at-1],b=path[at+1],dist=a&&b?len(a,b):0
 return dist<.02?0:((p[0]-from[0])*(b[1]-a[1])+(p[1]-from[1])*(a[0]-b[0]))/dist
}
// The turns of a course: between two fences the line changes its direction. `at` is
// the point where it bends most and can still be moved.
export type Turn={gate:number,from:number,to:number,at:number,right:boolean}
export function turns(c:Course,path:P[],lock:number[]):Turn[]{
 const at=stands(c,path),out:Turn[]=[],way=(i:number)=>{const a=path[Math.max(0,i-2)],b=path[Math.min(path.length-1,i+2)];return Math.atan2(b[0]-a[0],b[1]-a[1])}
 for(let k=1;k<c.g.length;k++){
  const from=at[k-1],to=at[k];let sum=0,most=0,place=-1,sharp=Infinity
  for(let i=from+2;i<=to;i+=2){const d=way(i)-way(i-2);sum+=Math.atan2(Math.sin(d),Math.cos(d));most=Math.abs(sum)>Math.abs(most)?sum:most}
  if(Math.abs(most)<.42)continue
  for(let i=from;i<=to;i++)if(lock[i]>8){const r=bend(path,i);if(r<sharp){sharp=r;place=i}}
  if(place>=0)out.push({gate:k,from,to,at:place,right:most>0})
 }
 return out
}
export const tightest=(path:P[],t:Turn)=>{let least=Infinity;for(let i=t.from+4;i<=t.to-4;i++)least=Math.min(least,bend(path,i));return least}
