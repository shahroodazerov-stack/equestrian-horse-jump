// What a rider knows after walking the course: how far each fence is from the
// one before, whether the way there is straight, and what kind of fence waits.
import {len,suggested,type Course,type Gate,type P} from '../../content/courses'
export type Stop={
 i:number,g:Gate
 j:number          // place on the line, as an index into the path
 at:number         // and in metres from the start
 gap:number        // metres of ground from the back rail before to this front rail
 straight:number   // metres without a bend before the front rail
 bend:number       // degrees turned since the fence before
 hand:number       // to which side the last bend goes: -1 left, 1 right
}
export type Walk={path:P[],at:Float64Array,stops:Stop[],turn:Float32Array}
const walks=new WeakMap<Course,Walk>()
const angle=(x:number)=>Math.atan2(Math.sin(x),Math.cos(x))
export function walk(c:Course):Walk{
 const known=walks.get(c);if(known)return known
 const path=suggested(c,false),at=new Float64Array(path.length),turn=new Float32Array(path.length)
 for(let j=1;j<path.length;j++)at[j]=at[j-1]+len(path[j-1],path[j])
 const way=(j:number)=>{const a=path[Math.max(0,j-1)],b=path[Math.min(path.length-1,j+1)];return Math.atan2(b[0]-a[0],b[1]-a[1])}
 // Bend of the line in radians a metre, over three metres so that the joints of the path don't show.
 for(let j=0;j<path.length;j++){
  let a=j,b=j;while(a>0&&at[j]-at[a]<1.5)a--;while(b<path.length-1&&at[b]-at[j]<1.5)b++
  turn[j]=angle(way(b)-way(a))/Math.max(1,at[b]-at[a])
 }
 const stops:Stop[]=[]
 let from=0
 c.g.forEach((g,i)=>{
  let j=from,best=Infinity
  for(let k=from;k<path.length;k++){const d=len(path[k],g.p);if(d<best){best=d;j=k}else if(best<1.5&&d>best+6)break}
  from=j
  const before=stops.at(-1),back=before?before.at+before.g.l:0
  let k=j;while(k>0&&at[k]>back&&Math.abs(turn[k])<.03)k--
  let sum=0,hand=0
  if(before)for(let q=before.j+1;q<=j;q++)sum+=Math.abs(angle(way(q)-way(q-1)))
  for(let q=j;q>0&&!hand;q--)if(Math.abs(turn[q])>.045)hand=Math.sign(turn[q])
  stops.push({i,g,j,at:at[j],gap:at[j]-back,straight:at[j]-Math.max(at[k],back),bend:sum*180/Math.PI,hand})
 })
 const out={path,at,stops,turn};walks.set(c,out)
 return out
}
export const named=(g:Gate)=>g.k===2?'water':g.k===0?'line':g.l?'oxer':'upright'
export const title=(g:Gate)=>g.num+(['','A','B','C'][g.part]||'')
