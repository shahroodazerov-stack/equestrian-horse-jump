// The whole course as a plan, for the page before a ride: the line, every fence with its number,
// and where one starts. The gate is below, as on the map during the ride. A course crosses itself
// many times, so each number looks for the place beside its fence where the line leaves it most room.
import {tr} from '../../content/text'
import type {Course,P} from '../../content/courses'
import {ridden} from './ahead'
const {hypot,min,max,sin,cos,PI}=Math
const size=15,wide=300,high=262
export function planHtml(c:Course,route:readonly P[],wideWay:boolean){
 const gates=c.g.map((g,i)=>({g,i})).filter(({g,i})=>g.k&&ridden(c,i,wideWay)),ends=[...route,c.spawn as P],xs=ends.map(p=>p[0]),ys=ends.map(p=>p[1]),l=min(...xs),b=min(...ys),w=max(...xs)-l||1,h=max(...ys)-b||1
 const k=min(wide/w,high/h),edge=26,W=w*k+2*edge,H=h*k+2*edge,px=(p:readonly number[]):P=>[edge+(p[0]-l)*k,H-edge-(p[1]-b)*k]
 const line=route.filter((_,i)=>!(i%2)||i===route.length-1).map(px),d=line.map(([x,y],i)=>(i?'L':'M')+x.toFixed(1)+' '+y.toFixed(1)).join('')
 const half=6.2,bars=gates.map(({g})=>{const [x,y]=px([g.p[0]+g.d[0]*g.l/2,g.p[1]+g.d[1]*g.l/2]);return {x,y,d:`M${(x-g.d[1]*half).toFixed(1)} ${(y-g.d[0]*half).toFixed(1)}L${(x+g.d[1]*half).toFixed(1)} ${(y+g.d[0]*half).toFixed(1)}`}})
 const put:P[]=[],start=px(c.spawn)
 // Metres of the paper that are free round a number standing there.
 const free=(q:P,broad:number)=>{
  if(q[0]<broad||q[0]>W-broad||q[1]<8||q[1]>H-8)return -1
  const off=(p:readonly number[],x=broad*.8)=>hypot((p[0]-q[0])/x*9,p[1]-q[1])
  return min(24,...line.map(p=>off(p)),...bars.map(p=>off([p.x,p.y])),...put.map(p=>off(p,broad*1.5)),off(start))
 }
 const spot=(x:number,y:number,broad:number)=>{
  let best:P=[x,y-16],most=-9
  for(const r of [15,18.5,23])for(let a=0;a<24;a++){const q:P=[x+(r+broad-7)*sin(a*PI/12),y-r*cos(a*PI/12)],v=free(q,broad)-.35*(r-15);if(v>most+.2){most=v;best=q}}
  put.push(best);return best
 }
 // A double or a treble has one number, at its first part.
 const text=(t:string,[x,y]:P)=>`<text x="${x.toFixed(1)}" y="${y.toFixed(1)}">${t}</text>`
 const named=gates.map((q,i)=>({...q,...bars[i]})).filter(({g},i)=>!i||gates[i-1].g.num!==g.num),numbers=named.map(({g,x,y})=>text(String(g.num),spot(x,y,g.num>9?10:6.5))).join('')
 const first=spot(start[0],start[1],17)
 return `<svg class="plan" viewBox="0 0 ${W.toFixed(0)} ${H.toFixed(0)}" style="--w:${(W/size).toFixed(2)};--h:${(H/size).toFixed(2)}" role="img" aria-label="${tr`Course map`}"><path class="way" d="${d}"/>${bars.map(q=>`<path class="bar" d="${q.d}"/>`).join('')}<circle cx="${start[0].toFixed(1)}" cy="${start[1].toFixed(1)}" r="5.4"/>${numbers}${text(tr`Start`,first)}</svg>`
}
