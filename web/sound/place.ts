import type {Course} from '../../content/courses'
import {stops} from '../../content/circuit'
import {people} from './answers'
// Who is there and what it sounds like to stand among them. The size comes from
// the stands, and a class below 1.30 m is ridden before the lunch break: three in
// ten have not come yet.
export type Place={size:number,hall:boolean,
 // How far single people stand out, and how much of it is one great mass.
 near:number,mass:number}
export const smooth=(a:number,b:number,x:number)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
const known=new WeakMap<Course,Place>()
export function placeOf(c:Course):Place{
 let p=known.get(c)
 if(!p){
  const top=c.g.reduce((n,g)=>g.k===1?Math.max(n,g.h):n,0),size=people(c)*(c.mode!==2&&c.mode!==1&&top<1.3?.7:1)
  const hall=c.mode!==2&&!stops[c.circuit?.site??0].sides
  known.set(c,p={size,hall,near:hall?0:1-smooth(.3,.72,size),mass:smooth(.4,.9,size)})
 }
 return p
}
// How much the stand talks at this tick, 0 for a hush to 1 for a break between two
// rounds. Only the state of the ride decides, so a seek finds the same mood.
export function talk(s:Float32Array,c:Course){
 if(c.mode===1)return .3
 const jumps=c.g.length>1,next=s[24]
 if(!jumps||c.mode===2)return .6
 // The last seconds before the first fence, wherever the start line is.
 if(!s[30]&&s[28]<1){
  const a=c.g[0].p,b=c.g[1].p,line=s[25]<0?Math.hypot(a[0]-s[1],a[1]-s[2])+Math.hypot(b[0]-a[0],b[1]-a[1]):Math.hypot(b[0]-s[1],b[1]-s[2])
  // They fall quiet over about two seconds, one side of the ring after the other.
  return .1+.9*smooth(1.7,4.1,line/Math.max(5,s[4]))
 }
 let down=0,fresh=0
 for(let i=0;i<c.g.length;i++){
  const t=s[64+i]
  if(!t)continue
  down++;fresh=Math.max(fresh,Math.exp(-Math.max(0,s[0]-Math.abs(t))/1100))
 }
 const faults=s[27],last=lastOf(c),done=s[30]/Math.max(1,c.g.length-2)
 if(next===last&&s[27]<=4)return faults?.3:0
 // They follow a clear round more closely the longer it lasts. After a rail they
 // sit back and tell each other about it.
 return Math.min(.95,.6-(faults?0:.2*smooth(.45,.9,done))+.07*Math.min(3,down)+.3*fresh+.1*Math.min(2,s[28]))
}
const lasts=new WeakMap<Course,number>()
function lastOf(c:Course){
 let i=lasts.get(c)
 if(i===undefined){i=c.g.length-1;while(i>0&&(!c.g[i].k||c.g[i].alt))i--;lasts.set(c,i)}
 return i
}
