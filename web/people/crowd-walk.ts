// How people walk: nine real walkers, each with his own step (tools/assets/people/walk.py). Whoever goes to his seat or across the
// ring goes like one of them, and comes as far with two steps as that one does, so that no foot slides.
import {data,far,joints,usual,waves} from './crowd-walks'
export {joints}
let kept:Float32Array|undefined
const read=()=>{const s=atob(data),v=new Int16Array(Uint8Array.from(s,c=>c.charCodeAt(0)).buffer);return Float32Array.from(v,q=>q/8192)}
export type Pace=boolean|'counts'
// Whoever is in a hurry takes long steps, as three of them do.
const long=far.slice(0,usual).map((v,i)=>[v,i]).sort((a,b)=>b[0]-a[0]).slice(0,3).map(q=>q[1])
const walker=(seed:number,brisk:Pace=false)=>{const n=Math.floor(Math.abs(seed)*7.31);return brisk==='counts'?usual+n%(far.length-usual):brisk?long[n%3]:n%usual}
// Whoever walks a course counts: four steps of his are one of the horse. They are as long as he can take them, and that is learned.
// Thigh and shin of the one that the walkers are fitted to. Longer legs take longer steps, and fewer of them.
export const legs=.738
// Metres in two steps with these legs.
export const twoSteps=(seed:number,brisk:Pace=false)=>far[walker(seed,brisk)]
// Where each joint is, with the left heel coming down at 0 and the right one at half a turn or so.
export function walk(to:Float32Array,at:number,seed:number,brisk:Pace=false){
 kept??=read();const n=1+2*waves,c=Math.cos(at),s=Math.sin(at);let p=walker(seed,brisk)*joints*n
 for(let j=0;j<joints;j++,p+=n){let v=kept[p],a=c,b=s;for(let k=0;k<waves;k++){v+=kept[p+1+2*k]*a+kept[p+2+2*k]*b;const a_=a*c-b*s;b=a*s+b*c;a=a_}to[j]=v}
}
// On stairs, with a foot to each tread. `rise` is how much it goes up for each metre ahead, less than nothing on the way down, `row` how far
// ahead two treads lie, both for the legs above. The recordings are from flat ground: the steps get as long as the treads want them, the
// foot goes to the height of its tread and clears the edge on the way there, and the knee takes what is left.
const thigh=.346,shin=.392,sole=.075,most=(thigh+shin)*.996,bent=most*.93
export const landed=.27 // of two steps: then the left foot stands under him
// Where the feet are from the hips, of the legs as they are in `to`: how far ahead each ankle, and how high the lowest of its sole.
const feet=(to:Float32Array,x:number[],low:number[])=>{
 for(let j=0;j<2;j++){const t=to[j*5],n=Math.max(.02,to[j*5+1]),p=to[j*5+2];x[j]=thigh*Math.sin(t)+shin*Math.sin(t-n);low[j]=-thigh*Math.cos(t)-shin*Math.cos(t-n)+Math.min(-.05*Math.sin(p),.13*Math.sin(p))-sole*Math.cos(p)}
}
// Nobody takes his left and his right step alike, but the treads are. How far each foot has to be moved to come down on its own, in parts of two steps.
const moved:number[][]=[],x_=[0,0],low_=[0,0]
function toTreads(seed:number){
 const w=walker(seed);if(moved[w])return moved[w]
 const g=new Float32Array(joints),sum=[0,0],many=[0,0],n=64
 for(let i=0;i<2*n;i++){walk(g,i/n*2*Math.PI,seed);feet(g,x_,low_);const j=low_[0]<low_[1]?0:1;let v=x_[j]/far[w]+i/n-landed-.5*j;v-=Math.round(v);sum[j]+=v;many[j]++}
 return moved[w]=[-sum[0]/many[0],-sum[1]/many[1]]
}
export function climb(to:Float32Array,at:number,seed:number,rise:number,row:number){
 walk(to,at,seed);feet(to,x_,low_);const k=row/twoSteps(seed),own=toTreads(seed),drop=rise>0?.060:.052,least=Math.min(low_[0],low_[1])
 for(let j=0;j<2;j++){
  const o=j*5,x=x_[j]*k+own[j]*row-.04,up=Math.min(1,(low_[j]-least)/.03),clear=up*up*(3-2*up)*(rise>0?.075:.045)
  // Flatter than on the ground, and what touches first still touches.
  const p=to[o+2]*=.5,ankle=sole*Math.cos(p)-Math.min(-.05*Math.sin(p),.13*Math.sin(p))
  let y=Math.min(-.36,low_[j]+ankle+rise*(x+.04)+clear+drop);const reach=Math.hypot(x,y)
  // The leg that is left behind on the way up does not reach down to its tread: he goes up on his toes.
  const long=reach<bent?reach:bent+(most-bent)*Math.tanh((reach-bent)/(most-bent))
  if(reach>bent){const y_=-Math.sqrt(long*long-x*x),e=y_-y;y=y_;to[o+2]=-Math.asin(Math.min(.9,Math.sin(Math.max(0,-p))+e/.13))}
  const r=long,bend=Math.PI-Math.acos((thigh*thigh+shin*shin-r*r)/(2*thigh*shin))
  to[o]=Math.atan2(x,-y)+Math.atan2(shin*Math.sin(bend),thigh+shin*Math.cos(bend));to[o+1]=bend;to[o+3]*=.6
 }
 to[joints-1]-=drop
}
