// The way back to a fence after a stop. In front of it a horse has no room, so
// he is turned away, taken back far enough to find a canter and ridden at it
// again: a few steps back, a tight turn away in front of it, a stretch back and
// half a circle on to the line.
import type {P} from '../../content/courses'
import {inside,type Floor} from '../../content/small'
type Fence={readonly p:P,readonly d:P,readonly num?:number,readonly k?:number,readonly w?:number}
export const roomToTurn=3.2 // metres from the rail
// Across the country, `field` is every fence there is: a galloping horse needs a wider bend and a
// longer way to a narrow one, but not over the fence that comes before it. `moving`: he ran past
// and is still cantering, so the first turn is no wheel on the spot. `sand`: every
// fence of the ring, for the one that stands before it on the same line, and that he has jumped.
// `bend`: the radius that he can turn in at his pace, in the ring. `free`: he goes to where he turns
// in without a turn before it, because he has just made one.
// `ring`: every fence of the ring, for a horse that stands in front of his own after a stop.
// `hall`: the boards of a ring that is as small as the real one. There the usual way ends in the seats.
export function roundAgain(from:P,to:Fence,field?:readonly Fence[],moving=false,yaw?:number,sand?:readonly Fence[],bend=8,free=false,ring?:readonly Fence[],hall?:Floor):P[]{
 let bill=Infinity
 if(hall)return within(from,to,ring??field??[],moving,yaw,sand,bend,free,hall)
 if(!field){
  // In the ring the usual way led over another fence from more than a third of the places, and he stopped there
  // once more. Then he goes the other way round, wider or closer, or turns in sooner or later.
  const usual=way(from,to,field,moving,yaw,sand,bend,free,1,11);if(!ring)return usual
  const near=ring.filter(o=>o.p[0]!==to.p[0]||o.p[1]!==to.p[1])
  let best=usual,least=crosses(usual,to,near)
  if(least)for(const straight of [0,14,20,11,24,9])for(const broad of [11,8,14,18,6,22,27])for(const side of [1,-1] as const){
   const path=way(from,to,field,moving,yaw,sand,bend,free,side,broad,1,straight)
   const cost=10*crosses(path,to,near)+squeezed(path)+.3*Math.max(0,8-broad)+(straight?.2*Math.abs(17-straight):0)+(side<0?.5:0)
   if(cost<least*10-.01&&(best===usual||cost<bill)){best=path;bill=cost}
  }
  return best
 }
 // Another fence may stand in his way, most often the other choice at the same number, and a stop there
 // counts like any other. Then he goes round on the other side, or wider, or turns sooner. And the narrower
 // the fence, the longer he needs straight in front of it to find its middle, out of a bend he can ride.
 const wish=(to.w??4)<2.5?40:27
 const near=field.filter(o=>Math.hypot(o.p[0]-to.p[0],o.p[1]-to.p[1])<120)
 let best:P[]|undefined,least=Infinity
 for(const straight of [wish,30,22,16,12])for(const on of [1,.35])for(const r of [14,10,18,24])for(const side of [1,-1] as const){
  const path=way(from,to,field,moving,yaw,sand,bend,free,side,r,on,straight)
  const wide=Math.max(...path.slice(12).map(([u,v])=>Math.abs((u-to.p[0])*to.d[1]-(v-to.p[1])*to.d[0])))/2
  // Metres in front of another fence weigh most, then a short way in and a tight bend. The usual way wins a tie.
  const cost=10*meets(path,to,near)+.4*Math.max(0,wish-straight)+2*Math.max(0,12-wide)+.02*path.length*(moving?1:0)
  if(cost<least-.01){best=path;least=cost}
 }
 return best!
}
// The same between boards that are close and among fences that stand everywhere: he tries every way round and
// takes the one with the fewest things in it.
function within(from:P,to:Fence,ring:readonly Fence[],moving:boolean,yaw:number|undefined,sand:readonly Fence[]|undefined,bend:number,free:boolean,hall:Floor):P[]{
 const near=ring.filter(o=>o.p[0]!==to.p[0]||o.p[1]!==to.p[1]);let best:P[]|undefined,least=Infinity
 for(const r of moving?[bend,6.5,5.2]:[bend])for(const straight of [0,14,11,17,9,20,7.5])for(const broad of moving&&!free?[11]:[11,9.5,8,12.5,14,16,18,6.5,20,22])for(const side of [1,-1] as const){
  const path=way(from,to,undefined,moving,yaw,sand,r,free,side,broad,1,straight,hall),cost=10*crosses(path,to,near)+squeezed(path)+stands(path,hall)+.3*Math.max(0,8-broad)+.6*Math.max(0,7-r)+(straight?.2*Math.abs(14-straight):0)+(side<0?.5:0)+.01*path.length
  if(cost<least-.01){best=path;least=cost}
  if(least<3)return best!
 }
 // What is still in it he rides round.
 if(crosses(best!,to,near)>.7){const past=skirt(best!,to,ring).map(p=>kept(hall,p));if(crosses(past,to,near)<crosses(best!,to,near))best=past}
 return best!
}
// Metres through what stands in the ring all day.
const stands=(path:readonly P[],hall:Floor)=>{let n=0;for(const [x,z,r] of hall.stands??[])for(let i=1;i<path.length;i++)if(Math.hypot(path[i]![0]-x,path[i]![1]+z)<r+1)n+=2*Math.hypot(path[i]![0]-path[i-1]![0],path[i]![1]-path[i-1]![1]);return n}
// Two metres inside the boards, straight back from where the point lies.
const kept=(f:Floor,[x,y]:P):P=>{
 for(let k=0;k<6;k++){
  const d=inside(f,x,-y);if(d>=1.95)break
  const e=.4,gx=inside(f,x+e,-y)-inside(f,x-e,-y),gy=inside(f,x,-y-e)-inside(f,x,-y+e),g=Math.hypot(gx,gy)||1
  x+=gx/g*(2-d);y+=gy/g*(2-d)
 }
 return [x,y]
}
// How much stands in his way: metres across a fence that is not the one he goes to, ten times, and
// metres on which he comes near one from the front.
const meets=(path:readonly P[],to:Fence,field:readonly Fence[])=>{
 let n=0
 for(const o of field){
  if(o.k===0)continue
  // His own fence only stands in his way as long as he still rides away from it.
  let last=path.length
  if(o.p[0]===to.p[0]&&o.p[1]===to.p[1]){
   let far=Infinity
   for(const [i,[u,v]] of path.entries()){const on=(u-o.p[0])*o.d[0]+(v-o.p[1])*o.d[1];if(on<far){far=on;last=i}}
  }
  for(let i=1;i<last;i++){
   const [a,b]=path[i-1]!,[c,e]=path[i]!,far=Math.hypot(c-a,e-b),parts=Math.ceil(far) // the way has points two metres apart
   // The first part of the same combination is jumped again on the way in.
   const again=o.num===to.num&&(c-a)*o.d[0]+(e-b)*o.d[1]>.9*far,free=(o.w??4)/2
   if(Math.hypot(a-o.p[0],b-o.p[1])>22)continue
   for(let q=1;q<=parts;q++){
    const u=a+(c-a)*q/parts-o.p[0],v=b+(e-b)*q/parts-o.p[1]
    const beside=Math.abs(u*o.d[1]-v*o.d[0])
    const past=u*o.d[0]+v*o.d[1],toward=((c-a)*o.d[0]+(e-b)*o.d[1])/(far||1)
    // A horse that comes at a fence takes it for the next one from nine metres away, also when he only wants to go by.
    if(again&&beside<free-.3)continue
    if(Math.abs(past)<2.5&&beside<free+1.2)n+=10
    else if(past<0&&past>-9&&toward>.35&&beside<free+5)n++
   }
  }
 }
 return n
}
// How many fences of the ring stand in his way. Coming at one or passing it closely counts for a part.
// A horse rides up to three metres beside the way that he is shown.
const room=3.5
const crosses=(path:readonly P[],to:Fence,fences:readonly Fence[])=>{
 let n=0
 for(const o of fences){
  if(o.k===0)continue
  const free=(o.w??4)/2;let met=0,at=0
  for(let i=1;i<path.length;i++){
   const [a,b]=path[i-1]!,[c,e]=path[i]!,A=(a-o.p[0])*o.d[0]+(b-o.p[1])*o.d[1],B=(c-o.p[0])*o.d[0]+(e-o.p[1])*o.d[1]
   // A horse that comes at a fence takes it for the next one from nine metres away, also when he only wants to go by.
   const far=Math.hypot(c-a,e-b)
   if(o.num!==to.num&&B<0&&B>-9&&B-A>.35*far&&Math.abs((c-o.p[0])*o.d[1]-(e-o.p[1])*o.d[0])<free+room-1)at+=far
   // The first part of the same combination is jumped again on the way in.
   if(A*B>0||A===B||o.num===to.num&&B>A)continue
   const t=A/(A-B),beside=Math.abs((a+(c-a)*t-o.p[0])*o.d[1]-(b+(e-b)*t-o.p[1])*o.d[0])
   met=Math.max(met,beside<free+.6?1:Math.max(0,.7*(free+room-beside)/room))
  }
  n+=Math.max(met,Math.min(1,at/9))
 }
 return n
}
// Where the boards take the bend out of a way it has points close together or a corner in it.
const squeezed=(path:readonly P[])=>{let n=0;for(let i=2;i<path.length;i++){const [a,b]=path[i-2]!,[c,e]=path[i-1]!,[u,v]=path[i]!,p=Math.hypot(c-a,e-b),q=Math.hypot(u-c,v-e);if(p>.05&&q>.05){const turn=Math.acos(Math.max(-1,Math.min(1,((c-a)*(u-c)+(e-b)*(v-e))/p/q)))/((p+q)/2);if(i>12&&turn>.22)n+=.4}}return n}
function way([x,y]:P,{p,d:[dx,dy],num}:Fence,field:readonly Fence[]|undefined,moving:boolean,yaw:number|undefined,sand:readonly Fence[]|undefined,bend:number,free:boolean,turn:1|-1,broad:number,on=1,straight=0,hall?:Floor):P[]{
 const ring=!field,behind=(field??sand??[]).filter(o=>ring?sand&&o.k!==0:o.num!==num).map(o=>[(p[0]-o.p[0])*dx+(p[1]-o.p[1])*dy,Math.abs((o.p[0]-p[0])*dy-(o.p[1]-p[1])*dx)]).filter(([far,side])=>far>0&&side<(ring?4:22)).map(([far])=>ring?far:far-13)
 // In the ring there is seldom room for a turn between two fences of one line. Then he starts
 // behind the other one, goes past it at `gap` metres and takes this one a little from the side.
 const other=ring?Math.min(...behind):Infinity,past=other<27,gap=3.8
 const long=!ring?straight||Math.max(13,Math.min(27,...behind)):straight||(past?other+4:17)
 const beside=(x-p[0])*dy-(y-p[1])*dx,side=ring?((p[0]*dy-p[1]*dx)>0?-1:1)*turn:(beside<0?-1:1)*turn,nx=dy*side,ny=-dx*side,aside=broad,r=!moving?1.9:ring?bend:broad,path:P[]=[[x,y]]
 const hold=(v:number,most:number)=>Math.min(most,Math.max(-most,v))
 // Inside the boards of the ring. In the country there is room everywhere.
 const fit=([a,b]:P):P=>hall?kept(hall,[a,b]):ring?[hold(a,41),hold(b,56)]:[a,b]
 const back=(x-p[0])*dx+(y-p[1])*dy,run=Math.max(2,long+back)
 // `f` metres on towards the fence, `n` to the side. A narrow fence needs a longer straight way to it.
 const add=(f:number,n:number)=>path.push(fit([x+on*f*dx+n*nx,y+on*f*dy+n*ny]))
 // Far from the fence, or beside it already, he rides straight to where he turns in, unless he still
 // goes away from it (yaw): then the turn comes first.
 const room=moving?Math.max(0,2*r-(turn<0?-1:1)*Math.abs(beside)):aside,off=free||moving&&Math.hypot(x-p[0],y-p[1])>24&&!(yaw!==undefined&&Math.sin(yaw)*dx+Math.cos(yaw)*dy>.2)
 if(!off){
  for(let i=1;i<=6;i++){const t=Math.PI*i/12;add(r*Math.sin(t),r*(1-Math.cos(t)))}
  if(!moving)for(let i=1;i<=14;i++)add(r,r+(aside-2*r)*i/14)
  for(let i=1;i<=6;i++){const t=Math.PI*i/12;add(r*Math.cos(t),(moving?r:aside-r)+r*Math.sin(t))}
 }
 const out=off?room:moving?2*r:aside,lane:P=[x+out*nx,y+out*ny],bent:P=[lane[0]-dx*run,lane[1]-dy*run]
 for(let i=1;i<=24;i++)path.push(fit([lane[0]-dx*run*i/24,lane[1]-dy*run*i/24]))
 const slant=past&&!straight?gap*long/other:0,from:P=[p[0]-dx*(run-back)+slant*nx,p[1]-dy*(run-back)+slant*ny],m:P=[(bent[0]+from[0])/2,(bent[1]+from[1])/2]
 const e:P=[bent[0]-m[0],bent[1]-m[1]],wide=Math.hypot(...e)
 for(let i=1;i<=24;i++){
  const t=Math.PI*i/24,c=Math.cos(t),s=wide*Math.sin(t)
  path.push(fit([m[0]+e[0]*c-dx*s,m[1]+e[1]*c-dy*s]))
 }
 const [u,v]=path.at(-1)!,goal:P=[p[0]+4*dx-4*slant/long*nx,p[1]+4*dy-4*slant/long*ny],n=Math.ceil(Math.hypot(goal[0]-u,goal[1]-v)/.5)
 for(let i=1;i<=n;i++)path.push([u+(goal[0]-u)*i/n,v+(goal[1]-v)*i/n])
 return path
}
// He stands in front of a fence, `at`, that is not his next one, and that one is somewhere else. First
// he wheels round on the spot and goes a few steps back the way he came. If he stands at a slant he
// turns on to the side that he looks to already, because the other way leads across the front of the
// fence, and otherwise to where his own fence is. From there it is the way back to a fence like any
// other, but round every fence of the ring (`sand`) that stands in it.
export function wheelAway([x,y]:P,yaw:number,at:Fence,g:Fence,field?:readonly Fence[],sand:readonly Fence[]=[],hall?:Floor):P[]{
 const hx=Math.sin(yaw),hy=Math.cos(yaw),slant=(hx*at.d[1]-hy*at.d[0])*(hx*at.d[0]+hy*at.d[1]<0?-1:1),there=(g.p[0]-x)*hy-(g.p[1]-y)*hx
 const side=(Math.abs(slant)>.17?slant:there)<0?-1:1,nx=hy*side,ny=-hx*side,r=1.9,path:P[]=[[x,y]]
 for(let i=1;i<=12;i++){const t=Math.PI*i/12,f=r*Math.sin(t),n=r*(1-Math.cos(t));path.push([x+f*hx+n*nx,y+f*hy+n*ny])}
 const [a,b]=path.at(-1)!;for(let i=1;i<=10;i++)path.push([a-hx*i/2,b-hy*i/2])
 const home=roundAgain(path.at(-1)!,g,field,true,yaw+Math.PI,sand,8,true,hall?sand:undefined,hall).slice(1)
 return [...path,...field||hall?home:skirt(home,g,sand)]
}
// The same way, led past the wings of the fences that it would go through. It leaves the straight
// nine metres before such a fence and is back on it nine metres after it.
const reach=9,clear=2.4
export function skirt(road:readonly P[],g:Fence,fences:readonly Fence[]):P[]{
 const path=road.map(([a,b]):P=>[a,b])
 for(let round=0;round<3;round++){
  let bent=false
  for(const o of fences){
   if(o===g||o.num===g.num||o.k===0)continue // between the posts of start and finish he may ride
   const [dx,dy]=o.d,wide=(o.w??4)/2,off=([a,b]:P)=>(a-o.p[0])*dx+(b-o.p[1])*dy,beside=([a,b]:P)=>(a-o.p[0])*dy-(b-o.p[1])*dx
   for(let i=1;i<path.length;i++){
    const u=off(path[i-1]!),v=off(path[i]!);if(u*v>0||u===v)continue
    const lies=beside(path[i-1]!)+(beside(path[i]!)-beside(path[i-1]!))*u/(u-v);if(Math.abs(lies)>wide+clear-.6)continue
    // Metres along the way, from here to both sides.
    const push=(lies<0?-1:1)*(wide+clear)-lies
    for(const step of [-1,1]){
     let far=0
     for(let k=step<0?i-1:i;k>=0&&k<path.length&&far<reach;k+=step){
      const [a,b]=path[k]!,next=road[k+step]??road[k]!,now=road[k]!,much=push*(.5+.5*Math.cos(Math.PI*far/reach));path[k]=[a+much*dy,b-much*dx];far+=Math.hypot(next[0]-now[0],next[1]-now[1])
     }
    }
    bent=true;break
   }
  }
  if(!bent)break
 }
 return path
}
