// The spare rein as he sees it himself: a strap thirty centimetres long that hangs from both fists and lies on the neck.
// web/bight.ts lays a parabola over the crest, which is right from outside and near enough. Under his own eyes it went
// into the neck in a tight turn and stood up the crest between two plaits. Here it is a chain of sixteen pieces that
// keeps its length, falls, slides down the slope of the neck and is held up by the skin itself and by the plaits.
// Every tick begins anew from the same bow between the two fists, so the same tick is always the same rein.
import {Vector3} from 'three'
import type {BufferAttribute,Mesh,Object3D,SkinnedMesh} from 'three'
import {V,clip} from '../mesh'
const {sin,cos,exp,max,min,abs,hypot,sqrt,atan2,round,floor,PI}=Math
const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}
// ---- The neck as it lies under the rein ----------------------------------------------------
// A net over the crest, every 25 mm along it and every 14 degrees round a line ten centimetres under it. Each knot is a
// place on the skin, plus what a plait stands over it there, and it is carried by the bones of that place.
const ACROSS=17,ALONG=37,STEP=.025,FIRST=-.29,TURN=14*PI/180,SLOPE=atan2(.63,1),TX=cos(SLOPE),TY=sin(SLOPE),CX=.60+.10*TY,CY=1.845-.10*TX
type Net={at:Float32Array,bones:Uint16Array,weights:Float32Array}
const known=[new WeakMap<object,Net>(),new WeakMap<object,Net>()] // with a loose mane, with plaits
function netOf(horse:SkinnedMesh,mane:Object3D|undefined):Net{
 const plaits=mane?.getObjectByName('Button plaits') as Mesh|undefined,g=horse.geometry,kept=known[plaits?1:0],had=kept.get(g);if(had)return had
 const N=ALONG*ACROSS,far=new Float32Array(N),count=new Float32Array(N),hair=new Float32Array(N),carried=Array.from({length:N},()=>new Map<number,number>()),{position:p,skinIndex:sk,skinWeight:sw}=g.attributes,ix=g.index!.array
 // Which knot a place belongs to, and how far from the line in the neck it is.
 const spot=(x:number,y:number,z:number)=>{const u=(x-CX)*TX+(y-CY)*TY,h=-(x-CX)*TY+(y-CY)*TX;return [(u-FIRST)/STEP,atan2(z,h)/TURN+(ACROSS-1)/2,hypot(h,z)] as const}
 const near=(x:number,y:number,z:number)=>{if(x<.1||x>1.4||y<1.3)return false;const [i,j]=spot(x,y,z);return i>-3&&i<ALONG+2&&j>-3&&j<ACROSS+2&&hypot(z)<.24}
 for(let t=0;t<ix.length;t+=3){
  const [a,b,c]=[ix[t],ix[t+1],ix[t+2]];if(!near(p.getX(a),p.getY(a),p.getZ(a)))continue
  const long=max(hypot(p.getX(a)-p.getX(b),p.getY(a)-p.getY(b),p.getZ(a)-p.getZ(b)),hypot(p.getX(a)-p.getX(c),p.getY(a)-p.getY(c),p.getZ(a)-p.getZ(c))),m=min(14,max(1,Math.ceil(long/.007)))
  // The middle of a small triangle is enough.
  for(let u=0;u<=m;u++)for(let v=0;u+v<=m;v++){
   if(m<3&&u+v)break
   const s=m<3?1/3:u/m,q=m<3?1/3:v/m,r=1-s-q,[i,j,d]=spot(r*p.getX(a)+s*p.getX(b)+q*p.getX(c),r*p.getY(a)+s*p.getY(b)+q*p.getY(c),r*p.getZ(a)+s*p.getZ(b)+q*p.getZ(c)),I=round(i),J=round(j);if(I<0||J<0||I>=ALONG||J>=ACROSS)continue
   const w=m<3?1:1/(m*m),k=I*ACROSS+J;far[k]+=w*d;count[k]+=w
   for(const [o,part] of [[a,r],[b,s],[c,q]])for(let n=0;n<4;n++){const f=part*w*sw.getComponent(o,n);if(f>0){const e=sk.getComponent(o,n);carried[k].set(e,(carried[k].get(e)??0)+f)}}
  }
 }
 for(let k=0;k<N;k++)if(count[k])far[k]/=count[k]
 // Plaits, or the loose mane that falls to the off side: how far it stands over the skin.
 if(plaits){const q=plaits.geometry.attributes.position as BufferAttribute;for(let v=0;v<q.count;v++){const [i,j,d]=spot(q.getX(v),q.getY(v),q.getZ(v)),I=round(i),J=round(j);if(I<0||J<0||I>=ALONG||J>=ACROSS)continue;const k=I*ACROSS+J;if(count[k])hair[k]=max(hair[k],min(.034,d-far[k]))}}
 else for(let i=0;i<ALONG;i++)for(let j=0;j<ACROSS;j++)hair[i*ACROSS+j]=[0,.004,.016,.022,.020,.012,.004][j-(ACROSS-1)/2+1]??0
 // A strap two centimetres wide goes from plait to plait and not down between them.
 const top=new Float32Array(N),high=new Float32Array(N);for(let i=0;i<ALONG;i++)for(let j=0;j<ACROSS;j++){let m=0;for(let a=-1;a<=1;a++)m=max(m,hair[clip(i+a,0,ALONG-1)*ACROSS+j]);top[i*ACROSS+j]=m}
 for(let i=0;i<ALONG;i++)for(let j=0;j<ACROSS;j++){let s=0;for(let a=-3;a<=3;a++)s+=top[clip(i+a,0,ALONG-1)*ACROSS+j]/7;high[i*ACROSS+j]=s}
 const at=new Float32Array(3*N),bones=new Uint16Array(4*N),weights=new Float32Array(4*N)
 for(let i=0;i<ALONG;i++)for(let j=0;j<ACROSS;j++){
  const k=i*ACROSS+j;let r=far[k],src=k
  // Where no skin was found, under the throat and past the withers, that of the nearest knot goes on.
  if(!count[k]){let best=1e9;for(let e=0;e<N;e++)if(count[e]){const d=hypot(floor(e/ACROSS)-i,1.4*(e%ACROSS-j));if(d<best){best=d;src=e}}r=far[src]}
  const over=[1,3,5.2,3,1].reduce((q,w,n)=>q+w/11*high[i*ACROSS+clip(j+n-2,0,ACROSS-1)],0),a=(j-(ACROSS-1)/2)*TURN,u=FIRST+i*STEP,h=(r+over)*cos(a)
  at.set([CX+u*TX-h*TY,CY+u*TY+h*TX,(r+over)*sin(a)],3*k)
  const list=[...carried[src]].sort((x,y)=>y[1]-x[1]).slice(0,4),sum=list.reduce((s,q)=>s+q[1],0)||1;list.forEach(([b,w],n)=>{bones[4*k+n]=b;weights[4*k+n]=w/sum})
 }
 const out={at,bones,weights};kept.set(g,out);return out
}
export type Spare=ReturnType<typeof spareRein>
const PIECES=16,LONG=.38,THICK=.0035,TURNS=64,LAST=16,KEEP=.5,RUB=.2 // metres of leather between the two fists when they are wide apart, a hand's breadth less when they are together, and from the skin to the middle of the strap. How often it is let fall, the mean of how many of the last, how much of its way it goes on, and how it rubs
// hop: how far the middle of it is off the neck, metres. light: how little it weighs, 1 in the air. tilt: which way is down.
export type Says={hop:number,light:number,aside:number}
export function spareRein(horse:SkinnedMesh,mane?:Object3D){
 const net=netOf(horse,mane),N=ALONG*ACROSS,skin=new Float32Array(3*N),face=new Float32Array(3*N),p=new Float64Array(3*(PIECES+1)),old=new Float64Array(3*(PIECES+1)),mean=new Float64Array(3*(PIECES+1)),cell=new Int16Array(2*(PIECES+1)),hit=new Float64Array(4)
 const say:Says={hop:0,light:0,aside:0},normals=Array.from({length:65},()=>V())
 // The skin as it stands now.
 function fit(){
  const {at,bones,weights}=net,all=horse.skeleton.bones
  for(let k=0;k<N;k++){
   const x=at[3*k],y=at[3*k+1],z=at[3*k+2];let a=0,b=0,c=0
   for(let n=0;n<4;n++){const w=weights[4*k+n];if(!w)continue;const e=all[bones[4*k+n]].matrix.elements;a+=w*(e[0]*x+e[4]*y+e[8]*z+e[12]);b+=w*(e[1]*x+e[5]*y+e[9]*z+e[13]);c+=w*(e[2]*x+e[6]*y+e[10]*z+e[14])}
   skin[3*k]=a;skin[3*k+1]=b;skin[3*k+2]=c
  }
  for(let i=0;i<ALONG;i++)for(let j=0;j<ACROSS;j++){
   const k=3*(i*ACROSS+j),a=3*(min(ALONG-1,i+1)*ACROSS+j),b=3*(max(0,i-1)*ACROSS+j),c=3*(i*ACROSS+min(ACROSS-1,j+1)),d=3*(i*ACROSS+max(0,j-1))
   const ux=skin[a]-skin[b],uy=skin[a+1]-skin[b+1],uz=skin[a+2]-skin[b+2],vx=skin[c]-skin[d],vy=skin[c+1]-skin[d+1],vz=skin[c+2]-skin[d+2]
   const nx=vy*uz-vz*uy,ny=vz*ux-vx*uz,nz=vx*uy-vy*ux,s=1/(hypot(nx,ny,nz)||1);face[k]=nx*s;face[k+1]=ny*s;face[k+2]=nz*s
  }
 }
 // How far a place is over the skin, and which way out of it leads. m: whose knot is looked for from where it was last.
 function over(x:number,y:number,z:number,m:number){
  let i=cell[2*m],j=cell[2*m+1],best=1e9
  for(let go=0;go<40;go++){
   let I=i,J=j;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const e=i+a,f=j+b;if(e<0||f<0||e>=ALONG||f>=ACROSS)continue;const k=3*(e*ACROSS+f),d=(x-skin[k])**2+(y-skin[k+1])**2+(z-skin[k+2])**2;if(d<best){best=d;I=e;J=f}}
   if(I===i&&J===j)break;i=I;j=J
  }
  cell[2*m]=i;cell[2*m+1]=j
  // Between the knots the skin goes on evenly: the place and the way out from the four round it.
  const k=3*(i*ACROSS+j),dx=x-skin[k],dy=y-skin[k+1],dz=z-skin[k+2],step=(e:number,f:number)=>{const q=3*(e*ACROSS+f),ax=skin[q]-skin[k],ay=skin[q+1]-skin[k+1],az=skin[q+2]-skin[k+2];return (dx*ax+dy*ay+dz*az)/(ax*ax+ay*ay+az*az||1)}
  let I=i<ALONG-1?i+1:i-1,J=j<ACROSS-1?j+1:j-1,s=step(I,j),t=step(i,J)
  if(i>0&&i<ALONG-1){const b=step(i-1,j);if(b>s){s=b;I=i-1}}
  if(j>0&&j<ACROSS-1){const b=step(i,j-1);if(b>t){t=b;J=j-1}}
  s=clip(s);t=clip(t);const A=(1-s)*(1-t),B=s*(1-t),C=(1-s)*t,D=s*t,b=3*(I*ACROSS+j),c=3*(i*ACROSS+J),d=3*(I*ACROSS+J)
  const mixed=(f:Float32Array,n:number)=>A*f[k+n]+B*f[b+n]+C*f[c+n]+D*f[d+n]
  let nx=mixed(face,0),ny=mixed(face,1),nz=mixed(face,2);const l=1/(hypot(nx,ny,nz)||1);nx*=l;ny*=l;nz*=l
  where[0]=i+(I-i)*s;where[1]=j+(J-j)*t;hit[0]=(x-mixed(skin,0))*nx+(y-mixed(skin,1))*ny+(z-mixed(skin,2))*nz;hit[1]=nx;hit[2]=ny;hit[3]=nz
 }
 // A place on the net, h metres over the skin, written into p.
 const where=[0,0],span=V()
 function on(u:number,v:number,h:number,to:number,m:number){
  u=clip(u,0,ALONG-1.001);v=clip(v,0,ACROSS-1.001);const i=floor(u),j=floor(v),s=u-i,t=v-j,k=3*(i*ACROSS+j),b=k+3*ACROSS
  for(let c=0;c<3;c++){const f=(q:Float32Array)=>(1-t)*((1-s)*q[k+c]+s*q[b+c])+t*((1-s)*q[k+3+c]+s*q[b+3+c]);p[to+c]=f(skin)+h*f(face)}
  cell[2*m]=round(u);cell[2*m+1]=round(v)
 }
 // a and b: where it leaves each fist. The points between them are written from one to the other.
 function lay(a:Vector3,b:Vector3,points:readonly Vector3[],from:number,until:number){
  fit();span.subVectors(b,a);const d=span.length(),long=max(min(LONG,.195+.72*d),1.03*d),piece=long/PIECES
  // It begins as a way over the crest, from the side where the one hand is to that of the other and never through the neck,
  // and what is left of its length is a bow back towards him.
  const side=(q:Vector3,j:number)=>{cell[0]=floor(ALONG/2);cell[1]=j;over(q.x,q.y,q.z,0);return [where[0],where[1],hit[0]] as const},A=side(a,(ACROSS-1)/2-3),B=side(b,(ACROSS-1)/2+3)
  const draw=(back:number)=>{
   let l=0;for(let m=0;m<=PIECES;m++){const t=m/PIECES,w=4*t*(1-t),k=3*m;on(A[0]+(B[0]-A[0])*t-w*back/STEP,A[1]+(B[1]-A[1])*t,max(.012*min(1,3*w),A[2]+(B[2]-A[2])*t),k,m);if(m)l+=hypot(p[k]-p[k-3],p[k+1]-p[k-2],p[k+2]-p[k-1])}
   return l
  }
  const way=draw(0);draw(sqrt(3/8*max(0,long*long-way*way))*.9)
  p[0]=a.x;p[1]=a.y;p[2]=a.z;p[3*PIECES]=b.x;p[3*PIECES+1]=b.y;p[3*PIECES+2]=b.z;old.set(p)
  mean.fill(0);const fall=.0011*(1-.55*say.light)
  for(let r=0;r<TURNS;r++){
   const g=fall*(1-.75*r/TURNS)
   for(let k=3;k<3*PIECES;k+=3){for(let c=0;c<3;c++){const v=p[k+c]-old[k+c];old[k+c]=p[k+c];p[k+c]+=KEEP*v}p[k+1]-=g;p[k+2]+=g*say.aside}
   for(let e=0;e<4;e++){
    // It keeps its length, and it does not fold sharper than leather does.
    const back=e&1;for(let q=0;q<PIECES;q++){const m=back?PIECES-1-q:q,i=3*m,j=i+3,x=p[j]-p[i],y=p[j+1]-p[i+1],z=p[j+2]-p[i+2],l=hypot(x,y,z)||1e-9,wa=m?1:0,wb=m<PIECES-1?1:0,s=(l-piece)/l/(wa+wb);p[i]+=wa*s*x;p[i+1]+=wa*s*y;p[i+2]+=wa*s*z;p[j]-=wb*s*x;p[j+1]-=wb*s*y;p[j+2]-=wb*s*z}
    for(let m=1;m<PIECES;m++){const i=3*m-3,k=3*m,j=3*m+3,x=p[j]-p[i],y=p[j+1]-p[i+1],z=p[j+2]-p[i+2],l=hypot(x,y,z)||1e-9,lack=1.915*piece-l;if(lack>0){const s=.25*lack/l,wa=m>1?1:0,wb=m<PIECES-1?1:0;p[i]-=wa*s*x;p[i+1]-=wa*s*y;p[i+2]-=wa*s*z;p[j]+=wb*s*x;p[j+1]+=wb*s*y;p[j+2]+=wb*s*z}}
   }
   for(let m=1;m<PIECES;m++){
    const k=3*m;over(p[k],p[k+1],p[k+2],m);const lack=THICK-hit[0]
    // On the coat it does not slip as if on ice: less than so much of what presses it down moves nothing.
    if(lack>0){
     p[k]+=lack*hit[1];p[k+1]+=lack*hit[2];p[k+2]+=lack*hit[3];const x=p[k]-old[k],y=p[k+1]-old[k+1],z=p[k+2]-old[k+2],n=x*hit[1]+y*hit[2]+z*hit[3],a=x-n*hit[1],b=y-n*hit[2],c=z-n*hit[3],l=hypot(a,b,c)||1e-9,f=RUB*lack/l,s=f<1?f:1
     p[k]-=s*a;p[k+1]-=s*b;p[k+2]-=s*c
    }
   }
   if(r>=TURNS-LAST)for(let k=0;k<3*PIECES+3;k++)mean[k]+=p[k]/LAST
  }
  p.set(mean)
  // As many points as the leather is drawn with, on a round line through the pieces.
  const n=until-from
  for(let i=1;i<n;i++){
   const u=i/n*PIECES,m=min(PIECES-1,floor(u)),t=u-m,q=points[from+i],k0=3*max(0,m-1),k1=3*m,k2=3*m+3,k3=3*min(PIECES,m+2),A=t*t,B=A*t
   const c=(e:number)=>.5*(2*p[k1+e]+(p[k2+e]-p[k0+e])*t+(2*p[k0+e]-5*p[k1+e]+4*p[k2+e]-p[k3+e])*A+(3*p[k1+e]-p[k0+e]-3*p[k2+e]+p[k3+e])*B)
   q.set(c(0),c(1),c(2))
  }
 }
 // The last word: never in the skin. And in the first stride after a fence it is thrown up once and falls back.
 function rest(points:readonly Vector3[],from:number,until:number){
  for(let i=from;i<until;i++){
   const t=(i-from+1)/(until-from+1),q=points[i],m=min(PIECES,round(t*PIECES));over(q.x,q.y,q.z,m)
   const lack=THICK-hit[0],soft=.5*(lack+sqrt(lack*lack+4e-7)),w=4*t*(1-t)
   q.x+=soft*hit[1];q.y+=soft*hit[2]+say.hop*w;q.z+=soft*hit[3];normals[i].set(hit[1],hit[2],hit[3])
  }
  return normals
 }
 return {lay,rest,say,over:(q:Vector3)=>{cell[0]=floor(ALONG/2);cell[1]=(ACROSS-1)/2;over(q.x,q.y,q.z,0);return hit[0]}}
}
// What the ride does to it. In the air it weighs nothing and comes off the neck a little, at the landing it is thrown up
// once and falls back, and in every stride of the canter it lifts by the width of a pencil in the moment without a foot on the ground.
export function looseIn(air:boolean,arc:number,since:number,phase:number,canter:number):Says{
 const aloft=air?smooth(arc/.25):0,after=since-.07,bounce=!air&&after>0&&after<.34?sin(PI*(after/.34)**.8):0
 return {hop:.012*aloft*(1-.4*arc)+.026*bounce+(air?0:.004*canter*(.5+.5*cos(phase-5.2)))+(air?0:.0072*exp(-max(0,since)/.03)),light:aloft,aside:0}
}
