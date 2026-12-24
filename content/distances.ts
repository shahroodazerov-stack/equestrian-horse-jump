// Distances that ride. A horse at a working canter lands, takes a whole number
// of strides and leaves the ground again, so between the back rail of one fence
// and the front rail of the next lie 7.6 m for one stride, 11 for two, 14.5 for
// three and so on. Halfway between two of them nobody can do it well. A course
// builder measures that before he puts a fence down, and here it is done for
// every line of the big courses: each fence moves as little as possible until
// the distance can be ridden. What is left over is the question, and it is the
// smaller the shorter the line is, because there are fewer strides to change.
// Measured with tools/riding/unfair.ts on version 23.
const whole=[7.6,10.95,14.55,17.95,21.5,25.1,28.6]
const give=[.2,.3,.45,.7,.9,1.2,1.5]
const step=.1,most=22 // tenths of a metre that one fence may move
// How far a gap is beyond what can be ridden, in metres. Lines longer than that
// leave time to change the canter, whatever they measure.
export function off(gap:number){
 if(gap>29.6)return 0
 let least=Infinity
 for(const [i,w] of whole.entries())least=Math.min(least,Math.abs(gap-w)-give[i])
 return Math.max(0,least)
}
// `row` are the front rails in metres along one line, `deep` how wide each fence
// is. `inside` says whether fence k and the one before it are a combination, and
// how many strides belong in there stays as it was: 9 m becomes one, 12 two.
// Whether the way passes this place only once, with room for a fence.
export function once(route:readonly (readonly [number,number])[],[x,y]:readonly [number,number]){
 let near=false,passes=0
 for(const q of route){const here=Math.hypot(q[0]-x,q[1]-y)<6.05;if(here&&!near)passes++;near=here}
 return passes===1
}
export function rideable(row:readonly number[],deep:readonly number[],inside:readonly boolean[],free:(x:number)=>boolean=()=>true):number[]{
 if(!row.length)return []
 const at=(k:number,i:number)=>row[k]+(i-most)*step,n=2*most+1
 // Where the way comes by twice nothing may stand, except what stood there before.
 const open=(k:number,i:number)=>i!==most&&!free(at(k,i))
 let cost=Array.from({length:n},(_,i)=>at(0,i)<Math.min(10.8,row[0])||open(0,i)?Infinity:((i-most)*step)**2)
 const from:number[][]=[]
 for(let k=1;k<row.length;k++){
  const next=Array(n).fill(Infinity),back=Array(n).fill(0)
  for(let i=0;i<n;i++){
   if(open(k,i))continue
   for(let j=0;j<n;j++){
    if(cost[j]===Infinity)continue
    const gap=at(k,i)-at(k-1,j)-deep[k-1]
    if(gap<7||inside[k]&&gap>11.5)continue
    // A distance that cannot be ridden costs more than any move.
    const c=cost[j]+((i-most)*step)**2+400*off(gap)
    if(c<next[i]){next[i]=c;back[i]=j}
   }
  }
  from.push(back);cost=next
 }
 let i=cost.indexOf(Math.min(...cost));if(cost[i]===Infinity)return [...row]
 const out=[i];for(const back of from.reverse())out.unshift(i=back[i])
 return out.map((i,k)=>Math.round(at(k,i)*100)/100)
}
