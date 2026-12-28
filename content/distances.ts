// Distances that ride. A horse at a working canter lands, takes a whole number
// of strides and leaves the ground again, so between the back rail of one fence
// and the front rail of the next lie 7.6 m for one stride, 11 for two, 14.5 for
// three and so on. Halfway between two of them nobody can do it well. A course
// builder measures that before he puts a fence down, and here it is done for
// every line of the big courses: each fence moves as little as possible until
// the distance can be ridden. What is left over is the question, and it is the
// smaller the shorter the line is, because there are fewer strides to change.
// Measured with tools/riding/unfair.ts on version 23.
import type {Course,Gate} from './courses'
export const whole=[7.6,10.95,14.55,17.95,21.5,25.1,28.6]
const give=[.2,.3,.45,.7,.9,1.2,1.5]
const step=.1,most=22 // tenths of a metre that one fence may move
// How far a gap is beyond what can be ridden, in metres. Lines longer than that
// leave time to change the canter, whatever they measure.
export function off(gap:number){
 if(gap>29.6)return 0
 let least=Infinity
 for(let i=0;i<whole.length;i++)least=Math.min(least,Math.abs(gap-whole[i])-give[i])
 return Math.max(0,least)
}
// `row` are the front rails in metres along one line, `deep` how wide each fence
// is. `inside` says whether fence k and the one before it are a combination, and
// how many strides belong in there stays as it was: 9 m becomes one, 12 two.
// Whether the way passes this place only once, with room for a fence.
export function once(route:readonly (readonly [number,number])[],[x,y]:readonly [number,number]){
 let near=false,passes=0
 // Asked half a million times before the menu appears. So pieces of sixteen points that lie farther
 // away as a whole are passed over, and the exact distance is only taken right at the edge. The answer is the same.
 const box=piecesOf(route)
 for(let k=0,i=0;i<route.length;k+=4){
  const end=Math.min(route.length,i+16)
  if(x<box[k]||x>box[k+1]||y<box[k+2]||y>box[k+3]){near=false;i=end;continue}
  for(;i<end;i++){
   const q=route[i],a=q[0]-x,b=q[1]-y,far=a*a+b*b,here=far<36.602||far<36.603&&Math.hypot(a,b)<6.05
   if(here&&!near)passes++
   near=here
  }
 }
 return passes===1
}
// Where each piece of a way lies, with the reach of once() round it.
const pieces=new WeakMap<object,Float64Array>()
function piecesOf(route:readonly (readonly [number,number])[]){
 const n=4*Math.ceil(route.length/16);let box=pieces.get(route)
 if(box?.length===n)return box
 box=new Float64Array(n)
 for(let k=0;k<n;k+=4){
  let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity
  for(let i=4*k,end=Math.min(route.length,i+16);i<end;i++){const [x,y]=route[i];x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  box[k]=x0-6.1;box[k+1]=x1+6.1;box[k+2]=y0-6.1;box[k+3]=y1+6.1
 }
 pieces.set(route,box);return box
}
export function rideable(row:readonly number[],deep:readonly number[],inside:readonly boolean[],free:(x:number)=>boolean=()=>true):number[]{
 if(!row.length)return []
 const at=(k:number,i:number)=>row[k]+(i-most)*step,n=2*most+1
 // Where the way comes by twice nothing may stand, except what stood there before.
 const open=(k:number,i:number)=>i!==most&&!free(at(k,i))
 let cost=Array.from({length:n},(_,i)=>at(0,i)<Math.min(10.8,row[0])||open(0,i)?Infinity:((i-most)*step)**2)
 const from:number[][]=[],move=Array.from({length:n},(_,i)=>((i-most)*step)**2)
 let last=move.map((_,j)=>at(0,j))
 for(let k=1;k<row.length;k++){
  const next=Array(n).fill(Infinity),back=Array(n).fill(0),here=move.map((_,i)=>at(k,i))
  for(let i=0;i<n;i++){
   if(open(k,i))continue
   for(let j=0;j<n;j++){
    if(cost[j]===Infinity)continue
    const gap=here[i]-last[j]-deep[k-1]
    if(gap<7||inside[k]&&gap>11.5)continue
    // A distance that cannot be ridden costs more than any move.
    const least=cost[j]+move[i];if(least>=next[i])continue
    const c=least+400*off(gap)
    if(c<next[i]){next[i]=c;back[i]=j}
   }
  }
  from.push(back);cost=next;last=here
 }
 let i=cost.indexOf(Math.min(...cost));if(cost[i]===Infinity)return [...row]
 const out=[i];for(const back of from.reverse())out.unshift(i=back[i])
 return out.map((i,k)=>Math.round(at(k,i)*100)/100)
}

// The same for a course that is there already: its fences in rows, each row on one
// straight piece of the way.
export function respaced<C extends Course>(c:C):C{
 const g=[...c.g],way=c.route
 const on=(q:Gate,[x,y]:readonly [number,number])=>{const a=x-q.p[0],b=y-q.p[1];return {along:a*q.d[0]+b*q.d[1],beside:Math.abs(a*q.d[1]-b*q.d[0])}}
 for(let i=1;i<g.length-1;){
  const first=g[i];let end=i+1
  while(end<g.length-1&&g[end].d[0]*first.d[0]+g[end].d[1]*first.d[1]>.9995&&on(first,g[end].p).beside<.12&&on(first,g[end].p).along>0&&!g[end].alt)end++
  if(first.alt){i=end;continue}
  // Where the straight piece begins and ends, as metres from its first fence.
  let j=0,best=Infinity;way.forEach((p,k)=>{const d=Math.hypot(p[0]-first.p[0],p[1]-first.p[1]);if(d<best){best=d;j=k}})
  let a=j,b=j;while(a>0&&on(first,way[a-1]).beside<.12)a--
  while(b<way.length-1&&on(first,way[b+1]).beside<.12)b++
  const from=on(first,way[a]).along,to=on(first,way[b]).along,row=g.slice(i,end).map(q=>on(first,q.p).along-from)
  const at=(x:number):[number,number]=>[first.p[0]+(x+from)*first.d[0],first.p[1]+(x+from)*first.d[1]]
  const placed=rideable(row,g.slice(i,end).map(q=>q.l),g.slice(i,end).map(q=>q.part>1),x=>x+from<to-5&&once(way,at(x)))
  placed.forEach((x,k)=>{if(Math.abs(x-row[k])>1e-9)g[i+k]={...g[i+k],p:at(x)}})
  i=end
 }
 return {...c,g}
}
