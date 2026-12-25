// The way back to a fence after a stop. In front of it a horse has no room, so
// he is turned away, taken back far enough to find a canter and ridden at it
// again: a few steps back, a tight turn away in front of it, a stretch back and
// half a circle on to the line.
import type {P} from '../../content/courses'
type Fence={readonly p:P,readonly d:P,readonly num?:number}
export const roomToTurn=3.2 // metres from the rail
// Across the country, `field` is every fence there is: a galloping horse needs a wider bend and a
// longer way to a narrow one, but not over the fence that comes before it. `moving`: he ran past
// and is still cantering, so the first turn is no wheel on the spot.
export function roundAgain([x,y]:P,{p,d:[dx,dy],num}:Fence,field?:readonly Fence[],moving=false,yaw?:number):P[]{
 const ring=!field,behind=(field??[]).filter(o=>o.num!==num).map(o=>[(p[0]-o.p[0])*dx+(p[1]-o.p[1])*dy,Math.abs((o.p[0]-p[0])*dy-(o.p[1]-p[1])*dx)]).filter(([far,side])=>far>0&&side<22).map(([far])=>far-13)
 const long=ring?17:Math.max(13,Math.min(27,...behind))
 const beside=(x-p[0])*dy-(y-p[1])*dx,side=ring?(p[0]*dy-p[1]*dx)>0?-1:1:beside<0?-1:1,nx=dy*side,ny=-dx*side,aside=ring?11:14,r=moving?8:1.9,path:P[]=[[x,y]]
 const hold=(v:number,most:number)=>Math.min(most,Math.max(-most,v))
 // Inside the boards of the ring. In the country there is room everywhere.
 const fit=([a,b]:P):P=>ring?[hold(a,41),hold(b,56)]:[a,b]
 const back=(x-p[0])*dx+(y-p[1])*dy,run=Math.max(2,long+back)
 // `f` metres on towards the fence, `n` to the side.
 const add=(f:number,n:number)=>path.push(fit([x+f*dx+n*nx,y+f*dy+n*ny]))
 // Far from the fence, or beside it already, he rides straight to where he turns in, unless he still
 // goes away from it (yaw): then the turn comes first.
 const room=moving?Math.max(0,2*r-Math.abs(beside)):aside,off=moving&&Math.hypot(x-p[0],y-p[1])>24&&!(yaw!==undefined&&Math.sin(yaw)*dx+Math.cos(yaw)*dy>.2)
 if(!off){
  for(let i=1;i<=6;i++){const t=Math.PI*i/12;add(r*Math.sin(t),r*(1-Math.cos(t)))}
  if(!moving)for(let i=1;i<=14;i++)add(r,r+(aside-2*r)*i/14)
  for(let i=1;i<=6;i++){const t=Math.PI*i/12;add(r*Math.cos(t),(moving?r:aside-r)+r*Math.sin(t))}
 }
 const out=off?room:moving?2*r:aside,lane:P=[x+out*nx,y+out*ny],turn:P=[lane[0]-dx*run,lane[1]-dy*run]
 for(let i=1;i<=24;i++)path.push(fit([lane[0]-dx*run*i/24,lane[1]-dy*run*i/24]))
 const from:P=[p[0]-dx*(run-back),p[1]-dy*(run-back)],m:P=[(turn[0]+from[0])/2,(turn[1]+from[1])/2]
 const e:P=[turn[0]-m[0],turn[1]-m[1]],wide=Math.hypot(...e)
 for(let i=1;i<=24;i++){
  const t=Math.PI*i/24,c=Math.cos(t),s=wide*Math.sin(t)
  path.push(fit([m[0]+e[0]*c-dx*s,m[1]+e[1]*c-dy*s]))
 }
 const [u,v]=path.at(-1)!,goal:P=[p[0]+4*dx,p[1]+4*dy],n=Math.ceil(Math.hypot(goal[0]-u,goal[1]-v)/.5)
 for(let i=1;i<=n;i++)path.push([u+(goal[0]-u)*i/n,v+(goal[1]-v)*i/n])
 return path
}
