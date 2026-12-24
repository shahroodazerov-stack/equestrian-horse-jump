// Somebody comes to ride. Five or six fences in the ring at home, once against the clock:
// a line to get going, a tight turn, one fence that can be met early or late, and a last
// one that is ridden at. Each drawing also exists the other way round.
//
//   duelRide(plan,turned,tall)      the course
//   duelCourse(id)                  the same out of a saved ride
import {tr} from './text'
import {homeRing} from './home-ring'
import {gate,len,length,line,type Course,type Gate,type P} from './courses'

export const isDuel=(c:Pick<Course,'id'>)=>c.id.startsWith('duel-')
// Corners of the way with the radius of each turn, and the fences: on which leg, how many
// metres from its beginning, what it is less than the highest one, and whether it is a
// spread. `part` 1 is the first element of a double.
type Post=[leg:number,at:number,less:number,wide?:1,part?:number]
type Plan={way:[number,number,number][],posts:Post[]}
const plans:Plan[]=[
 // Up the side, back over the diagonal, and round the end to the last two.
 {way:[[-24,-34,0],[-24,27,10],[-2,27,10],[4,-30,10],[26,-30,10],[26,31,0]],posts:[[0,15,10],[0,37.5,5,1],[2,16,5],[4,18,0,1],[4,40.5,0]]},
 // A roll back to the left after the first line, a double across, and home along the side.
 {way:[[2,-36,0],[2,20,8.5],[-19,20,8.5],[-23,-27,9.5],[25,-31,11],[25,20,0]],posts:[[0,16,10],[0,38.2,5],[2,15,5,1],[3,15.5,10,,1],[3,26.5,10,,2],[4,22,0,1]]},
 // Down the middle, a circle to the right and the same end again.
 {way:[[0,34,0],[0,-24,9.5],[23,-24,9.5],[23,26,9],[-22,30,10],[-22,-30,0]],posts:[[0,16,10,1],[0,35,5],[2,20,5],[3,18,0,1],[4,20,5],[4,38.8,0]]},
 // Short and all turns.
 {way:[[-28,-32,0],[-28,22,8.5],[-9,22,8.5],[3,-24,9],[24,-24,9],[24,34,0]],posts:[[0,14,10],[0,32.2,5],[2,16,5,1],[4,16,0],[4,38.4,0,1]]}]
export const duels=plans.length

const unit=(a:P,b:P):P=>{const l=len(a,b);return [(b[0]-a[0])/l,(b[1]-a[1])/l]}
const built=new Map<string,Course|undefined>()
export const duelRide=(plan:number,turned:boolean,tall:number)=>duelCourse(`duel-${plan}${turned?'x':''}-${tall}`)!
export function duelCourse(id:string):Course|undefined{
 if(built.has(id))return built.get(id)
 const m=/^duel-(\d)(x?)-(\d{2,3})$/.exec(id),q=m&&plans[+m[1]],tall=m?+m[3]:0,c=q&&tall>=80&&tall<=150?make(id,q,!!m![2],tall):undefined
 built.set(id,c);return c
}
function make(id:string,{way,posts}:Plan,turned:boolean,tall:number):Course{
 const s=turned?-1:1,at=way.map(([x,y]):P=>[x*s,y]),from:P[]=[at[0]],on:P[]=[],route:P[]=[at[0]]
 // The legs with the corners taken off them.
 for(let i=1;i<at.length-1;i++){
  const a=unit(at[i-1],at[i]),b=unit(at[i],at[i+1]),dot=a[0]*b[0]+a[1]*b[1],r=way[i][2],bend=Math.acos(Math.max(-1,Math.min(1,dot))),cut=r*Math.tan(bend/2),p:P=[at[i][0]-a[0]*cut,at[i][1]-a[1]*cut],to:P=[at[i][0]+b[0]*cut,at[i][1]+b[1]*cut]
  on.push(a);line(route,p)
  const side=Math.sign(a[0]*b[1]-a[1]*b[0]),mid:P=[p[0]-a[1]*side*r,p[1]+a[0]*side*r],n=Math.ceil(bend*r/.45)
  for(let k=1;k<=n;k++){const w=side*bend*k/n,x=p[0]-mid[0],y=p[1]-mid[1];route.push([mid[0]+x*Math.cos(w)-y*Math.sin(w),mid[1]+x*Math.sin(w)+y*Math.cos(w)])}
  from.push(to)
 }
 on.push(unit(at.at(-2)!,at.at(-1)!));line(route,at.at(-1)!)
 const g:Gate[]=[gate(at[0],on[0])];let num=0
 posts.forEach(([leg,far,less,wide,part=0],i)=>{
  // Metres are counted from where the straight begins, not from the corner.
  const p:P=[from[leg][0]+on[leg][0]*(far-(leg?corner:0)),from[leg][1]+on[leg][1]*(far-(leg?corner:0))],h=Math.max(70,tall-less)/100;if(part<2)num++
  g.push(gate(p,on[leg],num,h,wide?Math.round((.55+.55*Math.max(0,h-.7))*100)/100:0,[1,3,5,2,4,6][i],part))
 })
 g.push(gate(at.at(-1)!,on.at(-1)!,num+1))
 const l=length(route),d=on[0]
 return {id,name:tr`At home, against the clock`,question:'',mode:0,...homeRing,route,g,spawn:[at[0][0]-7*d[0],at[0][1]-7*d[1]],yaw:Math.atan2(d[0],d[1]),len:l,limit:Math.ceil(l/3.9)}
}
const corner=2
