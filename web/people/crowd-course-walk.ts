// Riders who walk the course. In front of a fence one stops and looks at it, goes round the wing, puts the back to the rails, and if the next one
// stands close enough to be ridden on a number of strides, counts the way over: two steps for the landing, four for each stride of the horse,
// two before the take-off. Everywhere else one strolls and talks. All of it follows from the seconds alone, so whoever joins late sees
// what everybody sees.
import {legs,twoSteps,type Pace} from './crowd-walk'
import type {Does} from './crowd-tasks'
const {PI,sin,cos,min,max,hypot,atan2,round,abs}=Math
// A fence as it is ridden: where, which way over it (as a person's yaw), half its width with the wings, and the way before and behind it.
export type Stop={x:number,z:number,yaw:number,half:number,deep?:number}
export type Stand={x:number,z:number,yaw:number,going:number,step:number,two:number,brisk:Pace,does?:Does,count:number}
type Part={t:number,long:number,p?:number[],s?:Float32Array,len:number,pace:Pace,turns:number,yaw:[number,number],does?:Does,speed:number,strides:number}
// A yard, as every rider learns it: four of them are twelve feet, and twelve feet are a stride.
const yard=.915
const ease=(x:number)=>{const k=max(0,min(1,x));return k*k*(3-2*k)},part=(x:number)=>x-Math.floor(x),N=24
const near=(a:number,b:number)=>a+atan2(sin(b-a),cos(b-a))
const at=(p:number[],u:number):[number,number]=>{const v=1-u,a=v*v*v,b=3*v*v*u,c=3*v*u*u,d=u*u*u;return [a*p[0]+b*p[2]+c*p[4]+d*p[6],a*p[1]+b*p[3]+c*p[5]+d*p[7]]}
const heading=(p:number[],u:number)=>{const v=1-u,a=v*v,b=2*v*u,c=u*u;return atan2(a*(p[2]-p[0])+b*(p[4]-p[2])+c*(p[6]-p[4]),a*(p[3]-p[1])+b*(p[5]-p[3])+c*(p[7]-p[5]))}
// Up to eight strides are counted. What stands further off has nothing to do with it.
export const related=(a:Stop,b:Stop)=>{const d=hypot(b.x-a.x,b.z-a.z);return d<33.5&&abs(atan2(sin(atan2(b.x-a.x,b.z-a.z)-a.yaw),cos(atan2(b.x-a.x,b.z-a.z)-a.yaw)))<.6?max(0,round((d-(a.deep??0)-(b.deep??0)-3.66)/3.66)):0}
// `beside` is how far from the way he keeps who comes along: the trainer, always on the side away from the rails.
export function courseWalk(stops:readonly Stop[],who:{phase:number,size:number,beside?:number,own?:Does}){
 const parts:Part[]=[],k=.78/legs*who.size,q=(n:number)=>part(sin(n*12.9898+stops.length*4.1)*43758.5453),side=q(.7)<.5?-1:1;let t=0
 // Those who go together stand and walk for the same time, so the lengths of things come from the fence and never from the one who looks at it.
 const stand=(long:number,a:number,b:number,does?:Does)=>{parts.push({t,long,len:0,pace:false,turns:0,yaw:[a,near(a,b)],does,speed:0,strides:0});t+=long}
 const b=(who.beside??0)*side,bent=(x0:number,z0:number,a0:number,x1:number,z1:number,a1:number)=>{
  const d=hypot(x1-x0,z1-z0),h=d*.36,p=[x0,z0,x0+sin(a0)*h,z0+cos(a0)*h,x1-sin(a1)*h,z1-cos(a1)*h,x1,z1],s=new Float32Array(N+1);let [px,pz]=[x0,z0]
  for(let i=1;i<=N;i++){const [x,z]=at(p,i/N);s[i]=s[i-1]+hypot(x-px,z-pz);px=x;pz=z}
  return {p,s,len:s[N]}
 }
 const go=(x0:number,z0:number,a0:number,x1:number,z1:number,a1:number,pace:Pace,strides=0)=>{
  // The one who comes along has a way of his own, from beside the one place to beside the other, and the same time for it.
  const own=bent(x0,z0,a0,x1,z1,a1),{p,s,len}=b?bent(x0-cos(a0)*b,z0+sin(a0)*b,a0,x1-cos(a1)*b,z1+sin(a1)*b,a1):own,long=own.len/(pace==='counts'?1.42:1.12)+.9,speed=len/(long-.9),two=twoSteps(who.phase,pace)*k
  // The last step comes out where he stops: half a step more or less, over all of them.
  parts.push({t,long,p,s,len,pace,turns:max(1,round(pace==='counts'?len/yard:2*len/two))/2,yaw:[a0,a1],speed,strides,does:pace==='counts'?undefined:who.own});t+=long
 }
 stops.forEach((f,i)=>{
  const [s,c]=[sin(f.yaw),cos(f.yaw)],deep=f.deep??0,before=1.0+deep,behind=.35+deep,next=stops[i+1],on=next?atan2(next.x-f.x,next.z-f.z):f.yaw
  const look=q(i+.3),pose:Does|undefined=who.own??(look<.35?'hips':look<.6?'behind':undefined)
  // At the fence, and then a look over it at where one has to go.
  stand(2.2+3*q(i+.1),f.yaw,f.yaw+.0,pose);stand(1.4+2.2*q(i+.2),f.yaw,f.yaw+max(-.7,min(.7,near(f.yaw,on)-f.yaw)),pose)
  const w=f.half+.55,x=(a:number,b:number)=>f.x+s*a-c*side*b,z=(a:number,b:number)=>f.z+c*a+s*side*b,out=f.yaw-side*PI/2
  go(x(-before,0),z(-before,0),f.yaw,x(0,w),z(0,w),f.yaw,false)
  if(!next)return
  const n=related(f,next),nd=next.deep??0,[ns,nc]=[sin(next.yaw),cos(next.yaw)],ex=next.x-ns*(1+nd),ez=next.z-nc*(1+nd)
  if(n){
   // Heels against the rail of the ground line, a breath, and off.
   go(x(0,w),z(0,w),f.yaw,x(behind,0),z(behind,0),out+PI,false);stand(1.1,out+PI,on)
   go(x(behind,0),z(behind,0),on,ex,ez,next.yaw,'counts',n);stand(.5,next.yaw,next.yaw)
  }else go(x(0,w),z(0,w),f.yaw,ex,ez,next.yaw,false)
 })
 const all=t
 return {all,at(now:number,o:Stand):Stand{
  const t=max(0,min(all-1e-4,now));let i=0;while(i<parts.length-1&&parts[i+1].t<=t)i++
  const a=parts[i],u=t-a.t;o.does=a.does;o.brisk=a.pace;o.going=0;o.step=0;o.two=1;o.count=0
  if(!a.p){
   // Where the last way ended, or the next begins.
   const was=parts.slice(0,i).reverse().find(v=>v.p)?.p?.slice(6)??parts.find(v=>v.p)!.p!,next=parts[i+1]?.p??was,k=ease(u/a.long),d=hypot(next[0]-was[0],next[1]-was[1])
   o.x=was[0]+(next[0]-was[0])*k;o.z=was[1]+(next[1]-was[1])*k;o.yaw=a.yaw[0]+(a.yaw[1]-a.yaw[0])*ease(u/min(1.1,a.long));if(d>.2){o.going=ease(u/.3)*ease((a.long-u)/.3);o.step=2*PI*k;o.two=d}
  }else{
   // Off and to a stand within nine tenths of a second each.
   const r=.9,v=a.speed,gone=min(a.len,u<r?v*u*u/(2*r):u<a.long-r?v*(u-r/2):a.len-v*(a.long-u)**2/(2*r)),s=a.s!;let j=0;while(j<N-1&&s[j+1]<gone)j++
   const e=(j+min(1,(gone-s[j])/(s[j+1]-s[j]||1)))/N,[x,z]=at(a.p,e);o.x=x;o.z=z;const h=heading(a.p,e),from=parts[i-1]?.yaw[1]??h;o.yaw=from+(near(from,h)-from)*ease(u/.8);o.going=ease(u/.45)*ease((a.long-u)/.45);o.step=gone/a.len*a.turns*2*PI;o.two=a.len/a.turns
   if(a.strides){const steps=gone/a.len*a.turns*2;o.count=min(a.strides,max(0,(steps-2)/4))}
  }
  return o
 }}
}
