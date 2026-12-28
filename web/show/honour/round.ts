// Once round the ring beside the boards, with its middle on the left hand: the lap of honour.
// It keeps off the rail in the wide corners and goes round whatever stands in its way. Pure
// geometry, tried on every course. How large the ring is, the map of the free ground knows.
import type {Course,P} from '../../../content/courses'
import {floorOf,inside,type Floor} from '../../../content/small'
import {free} from '../ground'
import {step,type Free,type Lane,type Side} from '../plan'
const {sin,cos,min,max,abs,hypot,round,floor,PI}=Math
// Metres from the boards to the way, how round a corner is, better wide than narrow, and
// how far the way may go in.
const inset=2.9,corners=[17,13],fine=.25,wide=24
// Metres between two places at which it may go another way.
const every=2
// Half the width and half the length of the sand, and where its middle lies.
export function extent(free:Free){
 let x0=9,x1=-9,v0=9,v1=-9
 for(let v=-60;v<=60;v+=2)for(let x=-46;x<=46;x+=.5)if(free(x,v)>0){x0=min(x0,x);x1=max(x1,x)}
 for(let x=-46;x<=46;x+=2)for(let v=-61;v<=61;v+=.5)if(free(x,v)>0){v0=min(v0,v);v1=max(v1,v)}
 return {mid:[(x0+x1)/2,(v0+v1)/2] as P,half:[(x1-x0)/2,(v1-v0)/2] as P}
}
// A point of the plain way after `d` metres and the direction to the middle, from the
// beginning of the long side `side` on.
function plain(free:Free,side:Side,corner:number){
 const {mid,half}=extent(free),a=half[0]-inset,b=half[1]-inset,r=min(corner,a-1,b-1),long=2*(b-r),short=2*(a-r),bow=r*PI/2,whole=2*(long+short)+4*bow
 const at=(d:number)=>{
  d=((d%whole)+whole)%whole;let flip=1
  if(d>=whole/2){d-=whole/2;flip=-1}
  let x:number,v:number,yaw:number
  if(d<long){x=a;v=-long/2+d;yaw=0}
  else if(d<long+bow){const w=(d-long)/r;x=a-r+r*cos(w);v=b-r+r*sin(w);yaw=-w}
  else if(d<long+bow+short){x=a-r-(d-long-bow);v=b;yaw=-PI/2}
  else{const w=(d-long-bow-short)/r;x=-(a-r)-r*sin(w);v=b-r+r*cos(w);yaw=-PI/2-w}
  const s=side*flip
  // Seen from the other side everything lies turned by half a circle, so left stays left.
  return {p:[mid[0]+s*x,mid[1]+s*v] as P,left:[-s*cos(yaw),s*sin(yaw)] as P}
 }
 return {at,whole,bends:(d:number)=>{const q=((d%(whole/2))+whole/2)%(whole/2);return q>long-4&&q<long+bow+4||q>long+bow+short-4||q<4}}
}
// The same in a ring with a shape of its own: along its rail, and where the rail turns round a corner of the size asked for.
function rim(f:Floor,side:Side,r:number){
 const around=360,mid:P=[0,(f.north-f.south)/2],deep=(x:number,v:number)=>inside(f,x,-v)
 // First everywhere so far in that a whole corner lies between him and his way, then out again by the corner.
 const inner:P[]=Array.from({length:around},(_,k)=>{const a=2*PI*k/around,u=cos(a),w=sin(a);let lo=0,hi=140;for(let n=0;n<14;n++){const t=(lo+hi)/2;if(deep(mid[0]+u*t,mid[1]+w*t)>inset+r)lo=t;else hi=t}return [mid[0]+u*lo,mid[1]+w*lo]})
 const off=(x:number,v:number,k:number)=>{let near=99;for(let i=k-60;i<=k+60;i++){const [a,b]=inner[(i+around)%around],[c,d]=inner[(i+1+around)%around],e=c-a,g=d-b,t=min(1,max(0,((x-a)*e+(v-b)*g)/(e*e+g*g||1)));near=min(near,hypot(x-a-t*e,v-b-t*g))}return near}
 const outer:P[]=inner.map(([x,v],k)=>{const a=2*PI*k/around,u=cos(a),w=sin(a);let lo=0,hi=3*r;for(let n=0;n<11;n++){const t=(lo+hi)/2;if(off(x+u*t,v+w*t,k)<r)lo=t;else hi=t}return [x+u*lo,v+w*lo]})
 const far=[0];for(let k=0;k<around;k++){const a=outer[k],b=outer[(k+1)%around];far.push(far[k]+hypot(b[0]-a[0],b[1]-a[1]))}
 const whole=far[around]
 // He sets out where the long side begins, a corner away from its end.
 const spot=(d:number):P=>{d=((d%whole)+whole)%whole;let lo=0,hi=around;while(hi-lo>1){const m=(lo+hi)>>1;if(far[m]<=d)lo=m;else hi=m}const a=outer[lo],b=outer[(lo+1)%around],q=(d-far[lo])/(far[lo+1]-far[lo]||1);return [a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q]}
 const from=mid[1]-side*((f.north+f.south)/2-inset-r);let first=0,least=99;for(let k=0;k<around;k++){const [x,v]=outer[k];if(x*side>0&&abs(v-from)<least){least=abs(v-from);first=far[k]}}
 const head=(d:number)=>{const a=spot(d-1.5),b=spot(d+1.5),l=hypot(b[0]-a[0],b[1]-a[1])||1;return [(b[0]-a[0])/l,(b[1]-a[1])/l] as P}
 const at=(d:number)=>{const [u,w]=head(d+first);return {p:spot(d+first),left:[-w,u] as P}}
 // A bow is where he turns by more than one part in forty.
 return {at,whole,bends:(d:number)=>{const a=head(d+first-5),b=head(d+first+5);return abs(Math.atan2(a[0]*b[1]-a[1]*b[0],a[0]*b[0]+a[1]*b[1]))>.25}}
}
export const rail=(c:Course,free:Free,side:Side,corner:number)=>{const f=floorOf(c);return f.outline?rim(f,side,corner):plain(free,side,corner)}
// How much farther in he may be after `every` metres, in steps of a hand's breadth, and by how
// many of them that may change from one place to the next.
const swing=7,turn=1,ways=2*swing+1
// `more` metres longer than once round, so that nobody rides to the end of it.
export function circle(c:Course,free:Free,side:Side,corner=corners[0],more=60):Lane{
 const along=rail(c,free,side,corner),m=round((along.whole+more)/every)+1,n=round(wide/fine)+1
 const spot=(i:number,j:number):P=>{const {p,left}=along.at(j*every);return [p[0]+left[0]*i*fine,p[1]+left[1]*i*fine]}
 const from=new Int8Array(n*ways*m);let was=new Float32Array(n*ways),now=new Float32Array(n*ways)
 for(let j=0;j<m;j++){
  const tight=along.bends(j*every);now.fill(1e9)
  for(let i=0;i<n;i++){
   const p=spot(i,j),space=min(3.4,free(p[0],p[1])),own=5*max(0,3-space)**2+500*max(0,1.7-space)**2+(tight?.02:.006)*(i*fine)**2+(tight?4*max(0,i*fine-4)**2:0)
   for(let k=0;k<ways;k++){
    const go=k-swing,q=i-go;if(q<0||q>=n)continue
    let best=j?1e9:0
    if(j)for(let d=-turn;d<=turn;d++){const o=k+d;if(o<0||o>=ways)continue;const w=was[q*ways+o]+.7*d*d;if(w<best){best=w;from[(j*n+i)*ways+k]=d}}
    now[i*ways+k]=min(1e9,best+own+.25*go*go)
   }
  }
  [was,now]=[now,was]
 }
 let at=0;for(let q=1;q<n*ways;q++)if(was[q]<was[at])at=q
 let line:number[]=[];for(let j=m-1,i=floor(at/ways),k=at%ways;j>=0;j--){line[j]=i;const d=from[(j*n+i)*ways+k];i-=k-swing;k+=d;if(i<0||i>=n){for(;j--;)line[j]=line[j+1];break}}
 line=line.map((_,j)=>{let s=0,w=0;for(let k=-1;k<=1;k++){const f=2-abs(k);s+=line[min(m-1,max(0,j+k))]*f;w+=f}return s/w})
 const raw:P[]=[];for(let j=0;j<m-1;j++)for(const f of [0,.5]){const {p,left}=along.at((j+f)*every),q=(line[j]+(line[j+1]-line[j])*f)*fine;raw.push([p[0]+left[0]*q,p[1]+left[1]*q])}
 const way:P[]=[raw[0]]
 // Every half metre one point, as on every other way.
 let rest=step
 for(let j=1;j<raw.length;j++){
  let [x,y]=raw[j-1];const [u,v]=raw[j];let far=hypot(u-x,v-y)
  while(far>=rest){const t=rest/far;x+=(u-x)*t;y+=(v-y)*t;way.push([x,y]);far-=rest;rest=step}
  rest-=far
 }
 return {way,side,room:min(...way.map(p=>free(p[0],p[1])))}
}
// The radius in metres of the bend at a point of a way, over three metres on both sides.
export function bendAt(way:readonly P[],i:number,n=6){
 const a=way[i-n],b=way[i],c=way[i+n];if(!a||!c)return 99
 const x=b[0]-a[0],y=b[1]-a[1],u=c[0]-b[0],v=c[1]-b[1]
 return n*step/max(abs(Math.atan2(x*v-y*u,x*u+y*v)),1e-3)
}
// Free ground on both sides without which three horses stay on the long side. In a bend, and
// for ten metres after it, they need more, because a horse goes wide: so much for each metre
// that it is tighter than ten.
// And a horse at the slowest canter comes round in seven metres and a half, over six metres on
// both sides. Where the fences ask for less the crew opens the track.
const least=1.35,sharp=5,swings=.16
const comes=7.5
export const narrow=(c:Course,way:readonly P[])=>way.filter((p,i)=>{const r=min(...[0,4,8,12,16,20].map(k=>bendAt(way,i-k)));return r<sharp||bendAt(way,i,12)<comes||free(c,p[0],p[1])<least+swings*max(0,10-r)})
export const clear=(c:Course,way:readonly P[])=>!narrow(c,way).length
// The way round on this course, or nothing where there is none. Looking for it takes longer
// than one picture may, so it is asked for while the ring is loaded, and kept.
let kept:{c:Course,of:Map<Side,Lane|undefined>}|undefined
export function about(c:Course,side:Side):Lane|undefined{
 if(kept?.c!==c)kept={c,of:new Map()}
 if(!kept.of.has(side))kept.of.set(side,corners.map(r=>()=>circle(c,(x,y)=>free(c,x,y),side,r)).reduce<Lane|undefined>((had,look)=>{if(had)return had;const l=look();return clear(c,l.way)?l:undefined},undefined))
 return kept.of.get(side)
}
