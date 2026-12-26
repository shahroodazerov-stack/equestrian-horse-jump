// Where a line bends, from and to, in metres along it, and by how many radians. A gentle curve counts as one bend.
import type {P} from '../../content/courses'
export type Bend={at:number,to:number,way:-1|1,by:number}
export const metres=(route:readonly P[])=>{const far=[0];for(let i=1;i<route.length;i++)far.push(far[i-1]+Math.hypot(route[i][0]-route[i-1][0],route[i][1]-route[i-1][1]));return far}
export function bendsOf(route:readonly P[],far:readonly number[]){
 const all:Bend[]=[]
 for(let i=1;i<route.length-1;i++){
  const [a,b,d]=[route[i-1],route[i],route[i+1]],cross=(b[0]-a[0])*(d[1]-b[1])-(b[1]-a[1])*(d[0]-b[0]),size=Math.hypot(b[0]-a[0],b[1]-a[1])*Math.hypot(d[0]-b[0],d[1]-b[1])
  if(!size||Math.abs(cross)/size<.012)continue
  const way=cross<0?1:-1,by=Math.abs(Math.atan2(cross,(b[0]-a[0])*(d[0]-b[0])+(b[1]-a[1])*(d[1]-b[1]))),last=all.at(-1)
  if(last&&last.way===way&&far[i]-last.to<4){last.to=far[i];last.by+=by}else all.push({at:far[i],to:far[i],way,by})
 }
 return all
}
