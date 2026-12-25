// Where the rider looks and what follows from it. The head goes to the next fence first, the
// shoulders open into the turn a quarter of a second later, then the hips, then the horse.
// run.ts keeps these few numbers for every tick beside the sight of web/sight.ts, which
// steers the lens in the saddle and the old rides and stays as it is. Right is above nought.
import type {Course,P} from '../../content/courses'
import {clip} from '../mesh'
import {nearest} from '../sim'
import {aidsLength,aidsOf,trackAids,type Aids} from './ride-aids'
const {sin,cos,atan2,hypot,tanh,abs,max,min,sign}=Math
const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)},ramp=(x:number,a:number,b:number)=>smooth((x-a)/(b-a))
// The farthest that a head goes on a horse at speed: beyond it he is an owl.
export const FARTHEST=.87
// Two stages each for head, shoulders and hips, the three of the tick before, and where on the
// way he is. The way is always that of the course, so that a replay looks where the ride did.
// Behind them lie the springs of ride-aids.ts: what his body does with leg, seat and reins.
export type Regard=number[]
export const newRegard=():Regard=>Array(aidsLength).fill(0)
export function regard(a:Regard,c:Course,s:Float32Array,path:readonly P[],said?:readonly number[]){
 if(c.mode!==1&&path.length>2)a[9]=nearest(path as P[],s[1],s[2],a[9])
 trackRegard(a,regardAim(c,s,path,a[9]));trackAids(a,s,said)
}
const relative=(s:Float32Array,p:readonly number[])=>{
 const dx=p[0]-s[1],dv=p[1]-s[2],front=dx*sin(s[3])+dv*cos(s[3]),side=dx*cos(s[3])-dv*sin(s[3])
 return {front,side,far:hypot(front,side)}
}
// The point of the way that lies so many metres on from its j-th.
function along(path:readonly P[],j:number,metres:number){
 let i=clip(j,0,path.length-1),left=metres
 while(i<path.length-1){const d=hypot(path[i+1][0]-path[i][0],path[i+1][1]-path[i][1]);if(d>=left){const u=left/max(d,1e-6);return [path[i][0]+(path[i+1][0]-path[i][0])*u,path[i][1]+(path[i+1][1]-path[i][1])*u]}left-=d;i++}
 return path[path.length-1]
}
export function regardAim(c:Course,s:Float32Array,path:readonly P[]|undefined,j:number){
 if(c.mode===1||s[29]||s[4]<.5)return {head:0,chest:0}
 const v=s[4],air=s[19]>=0,brisk=smooth((v-.6)/2.6)
 // Over a fence he has done with it as soon as the horse is up. s[24] counts on over the top.
 const over=air&&(!s[46]||s[46]!==s[24]-1),next=over?s[24]+1:s[24],g=c.g[next],done=air?ramp(s[19],.12,.40):1
 // How the horse turns now, and how the way bends in the next second and a bit.
 const now=tanh(2.1*s[32]*clip(v/4))
 let coming=0,way=0,on=0
 if(path&&path.length>2){
  const i=min(max(0,j),path.length-1),off=hypot(path[i][0]-s[1],path[i][1]-s[2])
  on=1-ramp(off,3,7)
  if(on){
   const near=relative(s,along(path,i,max(5,v*.5))),far=relative(s,along(path,i,max(9,v*2)))
   way=atan2(far.side,max(1.5,far.front));let turn=atan2(far.side-near.side,far.front-near.front);if(abs(turn)>2.4)turn=2.4*sign(turn)
   coming=on*tanh(1.5*turn);way*=on
  }
 }
 // Along the way as long as the fence is far off or behind the shoulder.
 let head=FARTHEST*tanh(1.25*way),chest=head,near=1
 const turning=abs(now)>abs(coming)?now:coming
 if(!on)head=chest=FARTHEST*.55*now
 if(g){
  const {front,side,far}=relative(s,g.p),to=atan2(side,max(2.4,front)),seen=smooth((front/max(.01,far)+.72)/.85)*(1-ramp(far,34,60))
  // Straight on he only glances over. Before the turn the head goes there and stays.
  const same=to*turning>0?abs(turning):0,much=air?1:.32+.68*ramp(same,.04,.36)
  head=head*(1-seen)+FARTHEST*tanh(1.2*to)*much*seen
  chest=head
  near=far;head*=air?1:ramp(far,3.5,10);chest*=air?1:ramp(far,7,15)
 }else if(!air&&c.mode!==2)head*=.5
 // Two strides before the fence everything is square.
 return {head:clip(head,-FARTHEST,FARTHEST)*brisk*done,chest:clip(chest,-FARTHEST,FARTHEST)*brisk*done*(air?.6:1)*(near>7||air?1:0)}
}
export function trackRegard(a:Regard,{head,chest}:{head:number,chest:number}){
 a[6]=a[1];a[7]=a[3];a[8]=a[5]
 // A head turns in under half a second and never faster than it can.
 const go=(i:number,to:number,k:number,most:number)=>{a[i]+=clip((to-a[i])*k,-most,most)}
 go(0,head,.075,.020);go(1,a[0],.090,.016)
 // Shoulders and hips go by their own aim, which is square earlier, and wait for the head.
 const lead=abs(a[1])<abs(chest)&&a[1]*chest>0?a[1]:chest*a[1]>0?chest:0
 go(2,.33*lead,.045,.0042);go(3,a[2],.060,.0038);go(4,.42*a[3],.05,.002);go(5,a[4],.06,.002)
}
export const regardOf=(a:Regard,lag=0)=>({head:a[1]+lag*(a[6]-a[1]),chest:a[3]+lag*(a[7]-a[3]),hips:a[5]+lag*(a[8]-a[5]),aids:aidsOf(a,lag)})
export type Looking={head:number,chest:number,hips:number,aids?:Aids}
