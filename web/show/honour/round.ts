// Once round the ring beside the boards, with its middle on the left hand: the lap of honour.
// It keeps off the rail in the wide corners and goes round whatever stands in its way. Pure
// geometry, tried on every course. How large the ring is, the map of the free ground knows.
import type {P} from '../../../content/courses'
import {step,type Free,type Lane,type Side} from '../plan'
const {sin,cos,min,max,abs,hypot,round,floor,PI}=Math
// Metres from the boards to the way, how round a corner is, and how far it may go in.
const inset=2.9,corner=13,fine=.25,wide=24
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
function plain(free:Free,side:Side){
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
// How much farther in he may be after `every` metres, in steps of a hand's breadth, and by how
// many of them that may change from one place to the next: no bend is tighter than eight metres.
const swing=7,turn=2,ways=2*swing+1
// `more` metres longer than once round, so that nobody rides to the end of it.
export function circle(free:Free,side:Side,more=60):Lane{
 const base=plain(free,side),m=round((base.whole+more)/every)+1,n=round(wide/fine)+1
 const spot=(i:number,j:number):P=>{const {p,left}=base.at(j*every);return [p[0]+left[0]*i*fine,p[1]+left[1]*i*fine]}
 const from=new Int8Array(n*ways*m);let was=new Float32Array(n*ways),now=new Float32Array(n*ways)
 for(let j=0;j<m;j++){
  const tight=base.bends(j*every);now.fill(1e9)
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
 const raw:P[]=[];for(let j=0;j<m-1;j++)for(const f of [0,.5]){const {p,left}=base.at((j+f)*every),q=(line[j]+(line[j+1]-line[j])*f)*fine;raw.push([p[0]+left[0]*q,p[1]+left[1]*q])}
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
