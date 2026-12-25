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
// Seen from the side, a point every centimetre: how far out the skin is there.
const FINE=.01,ACROSS=132,HIGH=118,ALL=ACROSS*HIGH,SOFT=3
export function sides(horse:SkinnedMesh){
 const {at,bones,weights,there}=netOf(horse),now=new Float32Array(3*N),seen=new Float32Array(2*ALL),p=new Vector3(),q=new Vector3()
 // The skin as it stands now, and what one sees of it from both sides: the outermost.
 function fit(){
  const all=horse.skeleton.bones;seen.fill(NaN)
  for(let k=0;k<N;k++)if(there[k]){
   q.set(0,0,0);for(let n=0;n<4;n++){const w=weights[4*k+n];if(w)q.addScaledVector(p.set(at[3*k],at[3*k+1],at[3*k+2]).applyMatrix4(all[bones[4*k+n]].matrix),w)}
   now[3*k]=(q.x-X+.1)/FINE;now[3*k+1]=(q.y-Y+.1)/FINE;now[3*k+2]=k<ONE?-q.z:q.z
  }
  for(let k=0;k<N;k++){
   if(k%TALL===TALL-1||k%ONE>=ONE-TALL||!there[k]||!there[k+1]||!there[k+TALL]||!there[k+TALL+1])continue
   const table=k<ONE?0:ALL,a=3*k,b=a+3,c=a+3*TALL,d=c+3
   for(let half=0;half<2;half++){
    const l=half?d:a,m=half?c:b,n=half?b:c,ax=now[l],ay=now[l+1],bx=now[m],by=now[m+1],cx=now[n],cy=now[n+1],size=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);if(abs(size)<1e-6)continue
    for(let i=max(0,ceil(min(ax,bx,cx)));i<=min(ACROSS-1,floor(max(ax,bx,cx)));i++)for(let j=max(0,ceil(min(ay,by,cy)));j<=min(HIGH-1,floor(max(ay,by,cy)));j++){
     const v=((i-ax)*(cy-ay)-(j-ay)*(cx-ax))/size,w=((bx-ax)*(j-ay)-(by-ay)*(i-ax))/size,u=1-v-w;if(u<-1e-4||v<-1e-4||w<-1e-4)continue
     const z=u*now[l+2]+v*now[m+2]+w*now[n+2],o=table+i*HIGH+j;if(!(seen[o]>=z))seen[o]=z
    }
   }
  }
 }
 // How far out the skin of that side lies at this length and height, softly over three centimetres round it, and how much
 // skin there is: at the crest and at the throat it comes to an end little by little, and nothing that lies on it leaps.
 function wide(x:number,y:number,side:number):[out:number,much:number]{
  const u=(x-X+.1)/FINE,v=(y-Y+.1)/FINE,table=side>0?ALL:0;let sum=0,skin=0,out=0
  for(let i=ceil(u-SOFT);i<=u+SOFT;i++)for(let j=ceil(v-SOFT);j<=v+SOFT;j++){
   const w=(1-abs(i-u)/SOFT)*(1-abs(j-v)/SOFT);sum+=w;if(i<0||j<0||i>=ACROSS||j>=HIGH)continue
   const z=seen[table+i*HIGH+j];if(z===z){skin+=w;out+=w*z}
  }
  return skin?[out/skin,skin/sum]:[0,0]
 }
 return {fit,wide}
}
