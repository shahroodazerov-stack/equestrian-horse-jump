// What a horse looks at on his way round the ring, and why just now. There are the flags and flowers of
// every fence he is not ridden to, the gate through which he came in and would like to go out again, and
// people at the boards: somebody gets up, somebody waves a flag, a child runs along. Each of these places
// stirs in its own time. Whether it catches his eye depends on who he is, on how far it is and on
// which side, so the neck comes round to a thing that is there, stays with it while he passes, and lets it go
// behind him. Everything follows from the clock and the place where he is: a seek finds the same look.
import type {Course} from '../../content/courses'
import {St} from '../../content/ride-events'
import {floorOf} from '../../content/small'
import {entryOf} from '../arena/entry'
import {clip} from '../mesh'

const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}
const die=(a:number,b:number)=>{const x=Math.sin(a*12.9898+b*78.233+6.3)*43758.5453;return x-Math.floor(x)}
// far: from how many metres on it is worth a look. every: seconds from one stir to the next, long: how long it takes.
export type Sight={x:number,v:number,kind:'fence'|'gate'|'people',of:number,far:number,every:number,long:number}
const made=new WeakMap<Course,readonly Sight[]>()
export function sightsOf(c:Course):readonly Sight[]{
 if(c.mode!==0&&c.mode!==3||c.home)return []
 let list=made.get(c);if(list)return list
 const all:Sight[]=[];c.g.forEach((g,i)=>{if(g.k)for(const side of [-1,1]){const w=g.w/2+.4;all.push({x:g.p[0]+side*w*g.d[1],v:g.p[1]-side*w*g.d[0],kind:'fence',of:i,far:13,every:6.3,long:2.6})}})
 // The boards stand where this place has them: the ring under the glass of Paris is hardly half as wide as others.
 const {half,north,south}=floorOf(c),a=half+1,up=north+1,down=-south-1
 if(c.circuit)all.push({x:entryOf(c),v:down-2,kind:'gate',of:-1,far:34,every:9.7,long:4.2})
 for(let x=-a+5;x<a;x+=7.5)for(const v of [down,up])all.push({x,v,kind:'people',of:-1,far:21,every:8.3,long:3})
 for(let v=down+6;v<up;v+=7.5)for(const x of [-a,a])all.push({x,v,kind:'people',of:-1,far:21,every:8.3,long:3})
 made.set(c,list=all);return list
}
// How hard he looks, 0 to 1, and where to: radians from straight ahead, left above nought.
export type Seen={on:number,to:number,far:number}
const nothing:Seen={on:0,to:0,far:0}
// how is Style.look, still is 1 where he stands: then he looks farther and longer.
export function sight(c:Course,s:Float32Array,t:number,seed:number,how:number,still=0):Seen{
 const list=sightsOf(c);if(!list.length)return nothing
 const next=s[24],dx=Math.sin(s[3]),dv=Math.cos(s[3]),held=s.length>St.LookHow&&s[St.LookHow]>.05?s[St.LookAt]:-1
 let sum=0,on=0,left_=0,ahead_=0,far=0
 for(let i=0;i<list.length;i++){
  const q=list[i];if(q.of>=0&&(q.of===next||q.of===held))continue
  const x=q.x-s[1],v=q.v-s[2],d=Math.hypot(x,v),reach=q.far*(1+.6*still);if(d>reach||d<1.2)continue
  const u=t/q.every+die(i,3.1),n=Math.floor(u);if(die(i+seed*7.3+.7,n)>.10+.42*how)continue
  // It stirs, he sees it at once, and he goes on looking for a moment after it is quiet again.
  const age=(u-n)*q.every-die(i+.4,n)*(q.every-q.long-.6),stirs=smooth(age/.40)*(1-smooth((age-q.long+.5)/1.1));if(stirs<=0)continue
  const ahead=(x*dx+v*dv)/d,left=(v*dx-x*dv)/d,a=Math.atan2(left,ahead),side=Math.abs(a)
  const w=stirs*(1-smooth((d-.45*reach)/(.55*reach)))*smooth((side-.16)/.30)*(1-smooth((side-1.55)/.65))*smooth((d-1.2)/1.2);if(w<=0)continue
  // The strongest has him nearly alone.
  const k=w*w*w;sum+=k;on+=k*w;left_+=k*left;ahead_+=k*ahead;far+=k*d
 }
 if(sum<=0)return nothing
 // Two that pull him to different sides at once leave him looking straight ahead: how far they agree.
 const agree=Math.hypot(left_,ahead_)/sum;return {on:clip(on/sum*agree*agree),to:Math.atan2(left_,ahead_),far:far/sum}
}
