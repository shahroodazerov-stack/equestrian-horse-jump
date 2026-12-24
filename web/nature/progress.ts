// How far the rider has come, in metres along the course. The land answers to
// this and not to a clock of its own, so a replay, a jump in time and the ride
// itself show the same: whoever is at this place has made the mares run this far.
import type {Relief} from '../wild-relief'

export type Way={
 at:number                                          // metres along the course that he has come, never less than before
 speed:number                                       // metres a second in which it grows just now
 metres:Float32Array                                // way to each point of the course
 follow:(s:Float32Array)=>void
 nearest:(x:number,v:number)=>number                // metres along the course of the place closest to this one
 point:(m:number,off:number,out:[number,number,number])=>void   // a place beside the course and the way it leads there
}
const ways=new WeakMap<Relief,Way>()
export function wayOf(r:Relief):Way{
 const made=ways.get(r);if(made)return made
 const R=r.c.route,n=R.length,metres=new Float32Array(n);for(let i=1;i<n;i++)metres[i]=metres[i-1]+Math.hypot(R[i][0]-R[i-1][0],R[i][1]-R[i-1][1])
 let last=0,tick=Infinity
 // Where the course crosses itself, the way that he faces decides.
 const search=(x:number,v:number,h:number,from:number,to:number)=>{
  let best=1e9,k=from;const sx=Math.sin(h),sv=Math.cos(h)
  for(let i=Math.max(0,from);i<Math.min(n-1,to);i++){const ex=x-R[i][0],ev=v-R[i][1],d=ex*ex+ev*ev;if(d>best)continue
   const j=Math.min(n-1,i+3),a=Math.max(0,i-3),dx=R[j][0]-R[a][0],dv=R[j][1]-R[a][1],w=d+90*(1-(dx*sx+dv*sv)/(Math.hypot(dx,dv)||1));if(w<best){best=w;k=i}}
  return [k,best]
 }
 const way:Way={at:0,speed:0,metres,
  follow(s){
   const gone=s[0]-tick,x=s[1],v=s[2];tick=s[0]
   let k=last,off=1e9;const cut=!(gone>=0&&gone<=120);if(!cut)[k,off]=search(x,v,s[3],last-40,last+60);if(cut||off>420)[k]=search(x,v,s[3],0,n-1)
   last=k
   // Between two points of the course as well, or everything would go in steps of half a metre.
   const j=Math.min(n-1,k+1),a=Math.max(0,k-1),dx=R[j][0]-R[a][0],dv=R[j][1]-R[a][1],l=Math.hypot(dx,dv)||1,here=metres[k]+Math.max(-1,Math.min(1,((x-R[k][0])*dx+(v-R[k][1])*dv)/l)),ahead=(dx*Math.sin(s[3])+dv*Math.cos(s[3]))/l
   // Whoever turns back to try a fence again does not send them back as well.
   if(cut)way.at=here;const behind=way.at-here;way.at=Math.max(way.at,here)
   const u=Math.max(0,Math.min(1,1-behind/2));way.speed=Math.max(0,s[4]*ahead)*u
  },
  nearest(x,v){let b=1e9,k=0;for(let i=0;i<n;i++){const d=(R[i][0]-x)**2+(R[i][1]-v)**2;if(d<b){b=d;k=i}}return metres[k]},
  point(m,off,out){
   let a=0,b=n-1;while(b-a>1){const c=a+b>>1;if(metres[c]<=m)a=c;else b=c}
   const i=Math.max(6,Math.min(n-8,a)),f=Math.max(0,Math.min(1,(m-metres[a])/((metres[b]-metres[a])||1))),over=m-Math.max(metres[0],Math.min(metres[n-1],m))
   // A wide look to both sides: they run in long curves, not in the small bends of the ride.
   const dx=(R[i+6][0]-R[i-6][0])*(1-f)+(R[i+7][0]-R[i-5][0])*f,dv=(R[i+6][1]-R[i-6][1])*(1-f)+(R[i+7][1]-R[i-5][1])*f,l=Math.hypot(dx,dv)||1
   out[0]=R[a][0]+(R[b][0]-R[a][0])*f+dv/l*off+over*dx/l;out[1]=R[a][1]+(R[b][1]-R[a][1])*f-dx/l*off+over*dv/l;out[2]=Math.atan2(dv,dx)
  }}
 ways.set(r,way);return way
}
