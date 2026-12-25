// The neck as the loose end of the rein feels it under his own eyes. web/bight.ts lays the strap over the crest and down the
// off side, near enough for everybody who looks from outside. From the saddle a centimetre in the coat is a piece of
// leather that is not there, in a tight turn half of it. Here is the skin itself with the plaits on it, and the strap lies on that.
import type {BufferAttribute,Mesh,Object3D,SkinnedMesh,Vector3} from 'three'
import {V,clip,mix} from '../mesh'
const {sin,cos,max,min,hypot,sqrt,atan2,round,floor,PI}=Math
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
// The skin of the off side from the withers down to the shoulder: a point of it every two and a half centimetres, which way
// it looks, and what carries it.
type Guards={at:Float32Array,out:Float32Array,bones:Uint16Array,weights:Float32Array}
const guards=new WeakMap<object,Guards>()
function guardsOf({geometry:g}:SkinnedMesh):Guards{
 const had=guards.get(g);if(had)return had
 const {position:p,normal:n,skinIndex:sk,skinWeight:sw}=g.attributes,best=new Map<string,[number,number]>()
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i);if(x<.18||x>.72||y<1.34||y>1.9||z<.03||n.getZ(i)<.05)continue
  const c=[x,y,z].map(v=>round(v/.025)),d=hypot(x-c[0]*.025,y-c[1]*.025,z-c[2]*.025),key=c.join();if(d<(best.get(key)?.[1]??9))best.set(key,[i,d])
 }
 const all=[...best.values()].map(v=>v[0]),four=(f:(i:number,c:number)=>number,w:number)=>all.flatMap(i=>Array.from({length:w},(_,c)=>f(i,c)))
 const got={at:new Float32Array(four((i,c)=>p.getComponent(i,c),3)),out:new Float32Array(four((i,c)=>n.getComponent(i,c),3)),bones:new Uint16Array(four((i,c)=>sk.getComponent(i,c),4)),weights:new Float32Array(four((i,c)=>sw.getComponent(i,c),4))}
 guards.set(g,got);return got
}
export type Coated=ReturnType<typeof coated>
const smooth=(t:number)=>{t=clip(t);return t*t*(3-2*t)}
const SPAN=9 // so many rows up and down the neck
const LEATHER=.0055 // from the skin to the middle of the strap
export function coated(horse:SkinnedMesh,mane?:Object3D){
 const net=netOf(horse,mane),N=ALONG*ACROSS,skin=new Float32Array(3*N),face=new Float32Array(3*N),cell=[0,0],where=[0,0],hit=new Float64Array(4),shoulder=guardsOf(horse),guard=new Float32Array(shoulder.at.length*2)
 // The skin as it stands now.
 function fit(){
  const {at,bones,weights}=net,all=horse.skeleton.bones
  for(let k=0;k<N;k++){
   const x=at[3*k],y=at[3*k+1],z=at[3*k+2];let a=0,b=0,c=0
   for(let n=0;n<4;n++){const w=weights[4*k+n];if(!w)continue;const e=all[bones[4*k+n]].matrix.elements;a+=w*(e[0]*x+e[4]*y+e[8]*z+e[12]);b+=w*(e[1]*x+e[5]*y+e[9]*z+e[13]);c+=w*(e[2]*x+e[6]*y+e[10]*z+e[14])}
   skin[3*k]=a;skin[3*k+1]=b;skin[3*k+2]=c
  }
  for(let k=0,o=0,m=0;k<shoulder.at.length;k+=3,o+=6,m+=4){
   const [x,y,z]=[shoulder.at[k],shoulder.at[k+1],shoulder.at[k+2]],[a,b,c]=[shoulder.out[k],shoulder.out[k+1],shoulder.out[k+2]];for(let e=0;e<6;e++)guard[o+e]=0
   for(let n=0;n<4;n++){const w=shoulder.weights[m+n];if(!w)continue;const e=all[shoulder.bones[m+n]].matrix.elements;for(let r=0;r<3;r++){guard[o+r]+=w*(e[r]*x+e[4+r]*y+e[8+r]*z+e[12+r]);guard[o+3+r]+=w*(e[r]*a+e[4+r]*b+e[8+r]*c)}}
   const l=1/(hypot(guard[o+3],guard[o+4],guard[o+5])||1);guard[o+3]*=l;guard[o+4]*=l;guard[o+5]*=l
  }
  for(let i=0;i<ALONG;i++)for(let j=0;j<ACROSS;j++){
   const k=3*(i*ACROSS+j),a=3*(min(ALONG-1,i+1)*ACROSS+j),b=3*(max(0,i-1)*ACROSS+j),c=3*(i*ACROSS+min(ACROSS-1,j+1)),d=3*(i*ACROSS+max(0,j-1))
   const ux=skin[a]-skin[b],uy=skin[a+1]-skin[b+1],uz=skin[a+2]-skin[b+2],vx=skin[c]-skin[d],vy=skin[c+1]-skin[d+1],vz=skin[c+2]-skin[d+2]
   const nx=vy*uz-vz*uy,ny=vz*ux-vx*uz,nz=vx*uy-vy*ux,s=1/(hypot(nx,ny,nz)||1);face[k]=nx*s;face[k+1]=ny*s;face[k+2]=nz*s
  }
 }
 // How far a place is over the skin, and which way out of it leads. It looks from where it was last.
 function over(x:number,y:number,z:number,from=0,until=ACROSS-1){
  let i=cell[0],j=cell[1],best=1e9
  for(let go=0;go<40;go++){
   let I=i,J=j;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const e=i+a,f=j+b;if(e<0||f<from||e>=ALONG||f>until)continue;const k=3*(e*ACROSS+f),d=(x-skin[k])**2+(y-skin[k+1])**2+(z-skin[k+2])**2;if(d<best){best=d;I=e;J=f}}
   if(I===i&&J===j)break;i=I;j=J
  }
  cell[0]=i;cell[1]=j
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
 const spot=V(),way=V()
 // Where a place is on the net: along it, round it, and how far off the skin. j: on which side of the crest it is looked for.
 // A fist that stands over the crest still belongs to its own side.
 // Behind a steep neck two places of it can be as near to the fist, one at the withers and one a hand further up. With the
 // nearest of all the strap leapt from the one to the other, so all of them count, each the less the farther it is.
 const REACH=.030
 function at(q:Vector3,j:number):[number,number,number]{
  const from=j>0?(ACROSS-1)/2+1:0,until=j<0?(ACROSS-1)/2-1:ACROSS-1;let best=1e9
  for(let i=0;i<ALONG;i++)for(let k=3*(i*ACROSS+from),e=3*(i*ACROSS+until);k<=e;k+=3){const d=(q.x-skin[k])**2+(q.y-skin[k+1])**2+(q.z-skin[k+2])**2;if(d<best)best=d}
  // A fist far off the skin sees much of it nearly as near.
  const even=2*(REACH*REACH+.25*best)
  let sum=0,u=0,v=0
  for(let i=0;i<ALONG;i++)for(let f=from;f<=until;f++){const k=3*(i*ACROSS+f),d=(q.x-skin[k])**2+(q.y-skin[k+1])**2+(q.z-skin[k+2])**2-best;if(d>5*even)continue;const w=Math.exp(-d/even);sum+=w;u+=w*i;v+=w*f}
  u/=sum;v/=sum;on(u,v,0,spot);on(u,v,1,way);way.sub(spot);return [u,v,(q.x-spot.x)*way.x+(q.y-spot.y)*way.y+(q.z-spot.z)*way.z]
 }
 function on(u:number,v:number,h:number,out:Vector3){
  u=clip(u,0,ALONG-1.001);v=clip(v,0,ACROSS-1.001);const i=floor(u),j=floor(v),s=u-i,w=v-j,k=3*(i*ACROSS+j),d=k+3*ACROSS
  const f=(q:Float32Array,c:number)=>(1-w)*((1-s)*q[k+c]+s*q[d+c])+w*((1-s)*q[k+3+c]+s*q[d+3+c]);return out.set(f(skin,0)+h*f(face,0),f(skin,1)+h*f(face,1),f(skin,2)+h*f(face,2))
 }
 // Where the way between his two fists goes over the crest.
 function crest(a:Vector3,b:Vector3,out:Vector3){const A=at(a,-3),B=at(b,3),t=clip(((ACROSS-1)/2+.4-A[1])/max(.5,B[1]-A[1]),.15,.85);return on(mix(A[0],B[0],t),(ACROSS-1)/2+.4,.012,out)}
 // Before the shoulder the skin lies in a fold when the neck stands steep, and the net knows only one side of it. The points of
 // the skin itself know both: a place has to be in front of every one round it, the more the nearer that one is.
 function clear(q:Vector3){
  // Out of the one side of a fold it can come to lie in the other one.
  for(let go=0;go<3;go++){let moved=0
  for(let k=0;k<guard.length;k+=6){
   const x=q.x-guard[k],y=q.y-guard[k+1],z=q.z-guard[k+2],d=1-(x*x+y*y+z*z)/.0016;if(d<=0)continue
   const lack=LEATHER+.007-x*guard[k+3]-y*guard[k+4]-z*guard[k+5];if(lack<=0)continue
   const w=lack*min(1,2*d);moved+=w;q.x+=w*guard[k+3];q.y+=w*guard[k+4];q.z+=w*guard[k+5]
  }
  if(moved<.004)break}
 }
 // An even curve from the left hand over the crest, `drop` metres down the off side and up again to the right hand. In the
 // net it is a line, so it never leads through the horse. top is where it goes over the crest.
 const ends=[V(),V()],leg=[V(),V(),V()],apart=(a:number,b:number)=>hypot(skin[3*a]-skin[3*b],skin[3*a+1]-skin[3*b+1],skin[3*a+2]-skin[3*b+2])
 function drape(hands:readonly Vector3[],top:Vector3,drop:number,sway:number,raw:readonly Vector3[]){
  const n=raw.length-1,[a0,a1,b1,b0]=hands,A0=at(a0,-3),A1=at(a1,-3),C=at(top,0),B1=at(b1,3),B0=at(b0,3),mid=(ACROSS-1)/2
  // Leather falls straight down: on a steep neck that is back along it, on a level one round it.
  // How steep it is a strap learns over all of its length. Before the withers the neck folds up nearly upright for a hand's
  // breadth, and with that piece alone the loop fell now down the shoulder and now back along the crest.
  // Read between two rows of the net: with the nearer one alone it jumped by a hand's breadth where the next row was the nearer.
  const u0=clip(C[0],SPAN,ALONG-1.001-SPAN),i=floor(u0),part=u0-i,p=3*((i+SPAN)*ACROSS+mid),q=3*((i-SPAN)*ACROSS+mid),R=3*ACROSS,along=(c:number)=>mix(skin[p+c]-skin[q+c],skin[p+R+c]-skin[q+R+c],part)
  const steep=atan2(along(1),hypot(along(0),along(2))),back=max(0,sin(steep)),round_=cos(steep)
  const step=(j:number)=>mix(apart(i*ACROSS+j,i*ACROSS+j+1),apart((i+1)*ACROSS+j,(i+1)*ACROSS+j+1),part),fall=(d:number)=>{let v=C[1],left=d;while(v<ACROSS-2&&left>0){const s=step(floor(v));v+=min(1,left/s);left-=s}return v}
  // Out of the fist it goes a hand forward before it turns down: a strap that was laid down from there at once had a corner on the crest.
  const past=(d:number,on:number)=>[C[0]+on/STEP,fall(d),.009] as [number,number,number],down=(d:number,on:number)=>[max(1,C[0]+(on-back*d)/STEP),fall(round_*d),.009] as [number,number,number]
  const P=[A0,A1,[C[0]+.03/STEP,C[1],.010],past(.05,.02),down(.55*drop,-.046),down(drop+.04,sway),down(.55*drop,.052),B1,B0],m=P.length-1,K=(j:number)=>P[clip(j,0,m)]
  for(let i=0;i<=n;i++){
   const a=i/n*(m+2)-1,k=floor(a),t=a-k,w=[(1-t)**3/6,(3*t**3-6*t*t+4)/6,(-3*t**3+3*t*t+3*t+1)/6,t**3/6],c=(e:number)=>w[0]*K(k-1)[e]+w[1]*K(k)[e]+w[2]*K(k+1)[e]+w[3]*K(k+2)[e]
   const h=c(2)-LEATHER,u=c(0),v=c(1);on(u,v,LEATHER+.5*(h+sqrt(h*h+1e-6)),raw[i])
  }
  // In a tight turn to the off side the neck goes away from his right hand, and between the two is the fold before the shoulder.
  // There the strap hangs from the hand through the air: an even curve from its lowest place up to the fist.
  const air=smooth((B1[1]-10.8)/1.8)
  if(air){
   const low=round(6*n/(m+2)),left=n-low;leg[0].copy(raw[low]);leg[1].copy(raw[low]).sub(raw[low-1]).multiplyScalar(left);leg[2].copy(b0).sub(b1).setLength(.12)
   for(let i=low+1;i<=n;i++){const t=(i-low)/left,s=t*t*(3-2*t);spot.copy(leg[0]).lerp(b0,s).addScaledVector(leg[1],t*(1-t)**2).addScaledVector(leg[2],t*t*(t-1));raw[i].lerp(spot,air)}
  }
  for(let i=0;i<=n;i++){const a=i/n*(m+2)-1;if(a>1.5&&a<m-.5)clear(raw[i])}
  // The net knows the place of a hand above the neck only nearly. What is missing goes into the piece next to the hand.
  ends[0].copy(a0).sub(raw[0]);ends[1].copy(b0).sub(raw[n])
  for(let i=0;i<=n;i++){
   const a=i/n,l=clip(1-a/.22),r=clip(1-(1-a)/.22);if(l)raw[i].addScaledVector(ends[0],l*l*(3-2*l));if(!r)continue
   // Where his right hand is far back that leads through the shoulder once more.
   const w=r*r*(3-2*r);raw[i].addScaledVector(ends[1],w);if(w<.98){spot.copy(raw[i]);clear(spot);raw[i].lerp(spot,min(1,3*(1-w)))}
  }
 }
 // How far a place is over the coat and what is braided on it, and the way out of it. side: -1 the near side, 1 the off side.
 function off(q:Vector3,side:number,out:Vector3){cell[0]=floor(ALONG/2);cell[1]=(ACROSS-1)/2+3*side;over(q.x,q.y,q.z);out.set(hit[1],hit[2],hit[3]);return hit[0]}
 return {fit,crest,drape,off,clear}
}
