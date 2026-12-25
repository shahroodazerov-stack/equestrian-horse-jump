// Both sides of the neck as they really are, from the crest down to the shoulder. With one hand over the withers for both
// reins each of them lies on the neck all the way and leaves it only at the cheek. The soft means that do for a rein in its own
// fist (web/costume/beside.ts) are up to three centimetres off there, and that is a rein that goes into the horse.
//
// A net seen from each side: every 25 millimetres how far out the skin lies, and which bones carry it. The two are no reflection
// of each other, because the shoulder of the near side goes with the near leg. It is worked out once for a horse, and bent only
// while somebody rides like that.
import {Vector3,type SkinnedMesh} from 'three'
const {max,min,ceil,floor,abs}=Math
const STEP=.025,X=.28,Y=1.0,LONG=46,TALL=40,ONE=LONG*TALL,N=2*ONE
type Net={at:Float32Array,bones:Uint16Array,weights:Float32Array,there:Uint8Array}
const known=new WeakMap<object,Net>()
// First the near side, then the off side.
function netOf({geometry:g}:SkinnedMesh):Net{
 const had=known.get(g);if(had)return had
 const {position:p,skinIndex:sk,skinWeight:sw}=g.attributes,ix=g.index!.array,out={at:new Float32Array(3*N),bones:new Uint16Array(4*N),weights:new Float32Array(4*N),there:new Uint8Array(N)}
 for(let t=0;t<ix.length;t+=3){
  const a=ix[t],x=p.getX(a),y=p.getY(a);if(x<X-.05||x>X+LONG*STEP||y<Y-.05||y>Y+TALL*STEP)continue
  const b=ix[t+1],c=ix[t+2],side=p.getZ(a)+p.getZ(b)+p.getZ(c)<0?-1:1,az=side*p.getZ(a),bz=side*p.getZ(b),cz=side*p.getZ(c)
  const ax=(p.getX(a)-X)/STEP,ay=(p.getY(a)-Y)/STEP,bx=(p.getX(b)-X)/STEP,by=(p.getY(b)-Y)/STEP,cx=(p.getX(c)-X)/STEP,cy=(p.getY(c)-Y)/STEP,all=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);if(abs(all)<1e-9)continue
  for(let i=max(0,ceil(min(ax,bx,cx)));i<=min(LONG-1,floor(max(ax,bx,cx)));i++)for(let j=max(0,ceil(min(ay,by,cy)));j<=min(TALL-1,floor(max(ay,by,cy)));j++){
   const v=((i-ax)*(cy-ay)-(j-ay)*(cx-ax))/all,w=((bx-ax)*(j-ay)-(by-ay)*(i-ax))/all,u=1-v-w;if(u<-1e-6||v<-1e-6||w<-1e-6)continue
   const k=(side>0?ONE:0)+i*TALL+j,z=u*az+v*bz+w*cz;if(z<=0||out.there[k]&&z<=side*out.at[3*k+2])continue
   out.there[k]=1;out.at.set([X+i*STEP,Y+j*STEP,side*z],3*k)
   const carried=new Map<number,number>();for(const [o,part] of [[a,u],[b,v],[c,w]])for(let n=0;n<4;n++){const f=part*sw.getComponent(o,n);if(f>0)carried.set(sk.getComponent(o,n),(carried.get(sk.getComponent(o,n))??0)+f)}
   const list=[...carried].sort((x,y)=>y[1]-x[1]).slice(0,4),sum=list.reduce((s,q)=>s+q[1],0)||1
   for(let n=0;n<4;n++){out.bones[4*k+n]=list[n]?.[0]??0;out.weights[4*k+n]=(list[n]?.[1]??0)/sum}
  }
 }
 known.set(g,out);return out
}
export type Sides=ReturnType<typeof sides>
export function sides(horse:SkinnedMesh){
 const {at,bones,weights,there}=netOf(horse),now=new Float32Array(3*N),p=new Vector3(),q=new Vector3()
 // The skin as it stands now.
 function fit(){
  const all=horse.skeleton.bones
  for(let k=0;k<N;k++)if(there[k]){
   q.set(0,0,0);for(let n=0;n<4;n++){const w=weights[4*k+n];if(w)q.addScaledVector(p.set(at[3*k],at[3*k+1],at[3*k+2]).applyMatrix4(all[bones[4*k+n]].matrix),w)}
   now[3*k]=q.x;now[3*k+1]=q.y;now[3*k+2]=q.z
  }
 }
 // How far out the skin of that side lies at this length and height, or nothing where there is none.
 function wide(x:number,y:number,side:number):number|undefined{
  const from=side>0?ONE:0;let far:number|undefined
  for(let i=0;i<LONG-1;i++)for(let j=0;j<TALL-1;j++){
   const k=from+i*TALL+j;if(!there[k]||!there[k+1]||!there[k+TALL]||!there[k+TALL+1])continue
   const a=3*k,c=a+3*TALL,xa=now[a],xc=now[c];if(xa<x-.09&&xc<x-.09||xa>x+.09&&xc>x+.09)continue
   const b=a+3,d=c+3;if(max(xa,now[b],xc,now[d])<x||min(xa,now[b],xc,now[d])>x||max(now[a+1],now[b+1],now[c+1],now[d+1])<y||min(now[a+1],now[b+1],now[c+1],now[d+1])>y)continue
   for(const [l,m,n] of [[a,b,c],[d,c,b]]){
    const ax=now[l]-x,ay=now[l+1]-y,bx=now[m]-x,by=now[m+1]-y,cx=now[n]-x,cy=now[n+1]-y,u=bx*cy-by*cx,v=cx*ay-cy*ax,w=ax*by-ay*bx,sum=u+v+w
    if(!sum||u/sum<-1e-6||v/sum<-1e-6||w/sum<-1e-6)continue
    const z=side*(u*now[l+2]+v*now[m+2]+w*now[n+2])/sum;if(far===undefined||z>far)far=z
   }
  }
  return far
 }
 return {fit,wide}
}
