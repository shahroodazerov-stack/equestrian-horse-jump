// Whoever sits at arm's length has round shoulders. The file keeps four thousand triangles for
// a figure, which is enough across the ring and shows as corners beside the lens. So the edges
// that ought to bend are halved here, and the new point is put where a curve through both ends
// would pass (the middle of a PN triangle). Nothing is downloaded for it.
import {kept} from '../engine/kept'
import type {Shape} from './crowd-pack'
const {abs,min,round,sign,sqrt}=Math,long=(x:number,y:number,z:number)=>sqrt(x*x+y*y+z*z)
// The slope of the bare triangles at each place of the surface, three numbers for each. The sheet of slopes holds what
// the clothes and the skin add to it (function of the same name in tools/assets/people/crowd_pack.py), so both have to agree.
const leans=new WeakMap<Shape,Float32Array>()
export function leaning(q:Shape):Float32Array{
 const old=leans.get(q);if(old)return old
 const {position:P,point,full}=q;let m=0;for(const p of point)if(p>=m)m=p+1
 const N=new Float64Array(m*3),out=new Float32Array(m*3)
 for(let t=0;t<full.length;t+=3){
  const a=full[t]*4,b=full[t+1]*4,c=full[t+2]*4,ex=P[b]-P[a],ey=P[b+1]-P[a+1],ez=P[b+2]-P[a+2],fx=P[c]-P[a],fy=P[c+1]-P[a+1],fz=P[c+2]-P[a+2],x=ey*fz-ez*fy,y=ez*fx-ex*fz,z=ex*fy-ey*fx
  for(let k=0;k<3;k++){const p=point[full[t+k]]*3;N[p]+=x;N[p+1]+=y;N[p+2]+=z}
 }
 for(let p=0;p<N.length;p+=3){const l=long(N[p],N[p+1],N[p+2]);if(l){out[p]=N[p]/l;out[p+1]=N[p+1]/l;out[p+2]=N[p+2]/l}else out[p+1]=1}
 leans.set(q,out);return out
}
// A direction in sixteen bits, for the fourth number of a place: folded onto a square, seen from above.
export function folded(x:number,y:number,z:number){
 const l=abs(x)+abs(y)+abs(z)||1;let u=x/l,v=z/l;if(y<0){const w=(1-abs(v))*(sign(u)||1);v=(1-abs(u))*(sign(v)||1);u=w}
 return round((u+1)*127.5)*256+round((v+1)*127.5)-32768
}
// `index` counts on behind the points of the shape: whoever is n or higher is one of the new ones.
export type Smooth={n:number,position:Int16Array,uv:Int16Array,skin:Uint8Array,face:Int8Array,index:Uint32Array}
const known=new WeakMap<Shape,Smooth>()
// A bend of a millimetre is one line of the picture at arm's length, and less nobody sees. The lengths are those of the
// file, 6000 to a metre.
export const least=6
// Which new point an edge has, found by its two ends: a hundred figures have half a million edges.
const room=1<<15,names=new Int32Array(room),points=new Int32Array(room)
// `name` says which of the figures it is: these are the same in every ring, and come packed.
export function smooth(q:Shape,name?:string):Smooth{
 let s=known.get(q);if(!s)known.set(q,s=name?kept('round '+name,()=>rounded(q)):rounded(q));return s
}
function rounded(q:Shape):Smooth{
 const {n,position:P,uv:U,skin:S,face:F,full,joints,point}=q,N=leaning(q),most=Math.min(full.length,room>>1)
 const position=new Int16Array(most*4),uv=new Int16Array(most*2),skin=new Uint8Array(most*8),face=new Int8Array(most*8),index=new Uint32Array(full.length*4),hold=new Float32Array(26),three=[0,0,0];let made=0,k_=0
 // Lids, lips and nostrils were made for a lens close by and stay as they are. So do hair, teeth and glasses.
 const hx=joints[15]*6000+120,hy=joints[16]*6000-120,still=(i:number)=>{const what=S[i*8+3];return what===2||what>3||what===1&&P[i*4+1]>hy&&P[i*4]>hx}
 names.fill(-1)
 const middle=(i:number,j:number)=>{
  // At a seam of the pictures one place has two corners. They bend together, or there is a gap: so the ends are always
  // taken in the same order.
  if(point[i]>point[j]){const t=i;i=j;j=t}
  const name=i*n+j;let slot=Math.imul(name,0x9e3779b1)>>>17;while(names[slot]!==-1){if(names[slot]===name)return points[slot];slot=slot+1&room-1}
  names[slot]=name;points[slot]=-1
  if(still(i)||still(j)||made>=most)return -1
  const A=point[i]*3,B=point[j]*3,ax=N[A],ay=N[A+1],az=N[A+2],bx=N[B],by=N[B+1],bz=N[B+2];if(ax*bx+ay*by+az*bz<.1)return -1
  const a=i*4,b=j*4,x=P[b]-P[a],y=P[b+1]-P[a+1],z=P[b+2]-P[a+2],s=(x*ax+y*ay+z*az)/8,t=-(x*bx+y*by+z*bz)/8,dx=-s*ax-t*bx,dy=-s*ay-t*by,dz=-s*az-t*bz,l=long(dx,dy,dz);if(l<least)return -1
  const k=min(1,.12*long(x,y,z)/l),m=made++,m4=m*4,m8=m*8
  position[m4]=round((P[a]+P[b])/2+dx*k);position[m4+1]=round((P[a+1]+P[b+1])/2+dy*k);position[m4+2]=round((P[a+2]+P[b+2])/2+dz*k);position[m4+3]=folded(ax+bx,ay+by,az+bz)
  uv[m*2]=round((U[i*2]+U[j*2])/2);uv[m*2+1]=round((U[i*2+1]+U[j*2+1])/2);for(let c=0;c<8;c++)face[m8+c]=round((F[i*8+c]+F[j*8+c])/2)
  // The three bones that hold most of both ends.
  for(let c=0;c<3;c++){hold[S[i*8+c]]+=S[i*8+4+c];hold[S[j*8+c]]+=S[j*8+4+c]}
  let sum=0;for(let c=0;c<3;c++){let best=0;for(let e=1;e<26;e++)if(hold[e]>hold[best])best=e;skin[m8+c]=best;sum+=three[c]=hold[best];hold[best]=0}
  for(let c=0;c<3;c++){hold[S[i*8+c]]=hold[S[j*8+c]]=0;skin[m8+4+c]=round(three[c]*255/sum)}
  skin[m8+3]=S[i*8+3];skin[m8+7]=S[i*8+7];return points[slot]=n+m
 }
 const put=(a:number,b:number,c:number)=>{index[k_++]=a;index[k_++]=b;index[k_++]=c},at=(v:number,c:number)=>v<n?P[v*4+c]:position[(v-n)*4+c],far=(a:number,b:number)=>long(at(a,0)-at(b,0),at(a,1)-at(b,1),at(a,2)-at(b,2))
 for(let t=0;t<full.length;t+=3){
  let a=full[t],b=full[t+1],c=full[t+2],x=middle(a,b),y=middle(b,c),z=middle(c,a);const cut=+(x>=0)+ +(y>=0)+ +(z>=0)
  if(!cut){put(a,b,c);continue}
  if(cut===3){put(a,x,z);put(x,b,y);put(z,y,c);put(x,y,z);continue}
  // Turned so that the first edge is the one that is halved alone, or the last the one that is not.
  while(cut===1?x<0:z>=0){const s=a;a=b;b=c;c=s;const u=x;x=y;y=z;z=u}
  if(cut===1){put(a,x,c);put(x,b,c)}
  else{put(x,b,y);if(far(a,y)<far(x,c)){put(a,x,y);put(a,y,c)}else{put(a,x,c);put(x,y,c)}}
 }
 return {n:made,position:position.slice(0,made*4),uv:uv.slice(0,made*2),skin:skin.slice(0,made*8),face:face.slice(0,made*8),index:index.slice(0,k_)}
}
