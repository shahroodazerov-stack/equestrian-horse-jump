// How the bones of a near figure lie: its poses blended, and on them all that this one person does at this moment, from the shoulders that follow
// the horse to the heel that lifts. The figures of a picture are asked for one after the other and worked out together, in C++ if the engine is
// there (engine/anim/crowd.h) and otherwise here. Both do the same, step by step.
import {engine,type Block,type Engine,type Exports,type Looks} from '../engine/engine'
import {carrier} from './crowd-pack'
const {sin,cos,atan2,sqrt,hypot,min,max,PI}=Math
// What is asked, in the order in which it lies there. 12 and on from 0: where the joints and the poses are, for the engine alone.
export const ask={weight:12,forth:22,up:23,over:24,swing:25,lean:26,sway:27,legs:28,bend:29,heel:30,rock:31,idles:32,leg:33,shoulders:34,turned:35,breath:36,lift:37,arm:38,close:40,aim:42,pull:43,eager:44,look:45,looks:46,tied:47,still:48,gap:49,y:50,size:51,free:52,pitch:53,wrapped:54,low:55,sunk:56,goes:57,tip:58,walk:59,hold:69,step:97} as const
// Hands and feet that go to a place: 14 numbers for each hand, where the grip is, how much of it, how the thing lies towards the thumb, how far the hand
// is closed, where the elbow points and where the fingers would like to; 7 for each foot, where the ankle is, how much, turned to the right, toe down and knee outwards.
export const HOLD=14,STEP=7
export const ASKS=111,MOST=10,LAID=26*8,WHERE=26*3 // numbers of one question, poses in one figure, then what comes back: two quaternions for each bone, and the place of each joint
// Three and four numbers, for the script's side of it.
export const dot=(a:number[],b:number[])=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],long=(a:number[])=>sqrt(dot(a,a)),less=(a:number[],b:number[])=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],plus=(a:number[],b:number[],k:number)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],unit3=(a:number[])=>{const l=1/sqrt(max(1e-12,dot(a,a)));return [a[0]*l,a[1]*l,a[2]*l]}
export const cross=(a:number[],b:number[])=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],times=(a:number[],b:number[])=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-dot(a,b)]
export const turn3=(q:number[],v:number[])=>{const c=cross(q,v).map(x=>2*x),d=cross(q,c);return [v[0]+q[3]*c[0]+d[0],v[1]+q[3]*c[1]+d[1],v[2]+q[3]*c[2]+d[2]]},about=(u:number[],a:number)=>{const s=sin(a/2);return [u[0]*s,u[1]*s,u[2]*s,cos(a/2)]}
export const swung=(q:number[],from:number[],to:number[])=>{const a=unit3(from),b=unit3(to),c=cross(a,b),w=1+dot(a,b);if(w<1e-4)return q;const l=1/sqrt(dot(c,c)+w*w);return times([c[0]*l,c[1]*l,c[2]*l,w*l],q)}
const toward=(a:number[],b:number[],k:number)=>{const s=dot(a,b)+a[3]*b[3]<0?-k:k,m=a.map((v,i)=>v*(1-k)+b[i]*s),l=1/sqrt(dot(m,m)+m[3]*m[3]);return m.map(v=>v*l)}
export const onto=(x0:number[],y0:number[],x:number[],y:number[])=>{const q=swung([0,0,0,1],x0,x),a=turn3(q,y0);return times(about(x,atan2(dot(cross(a,y),x),dot(a,y))),q)}
export const middle=(from:number[],to:number[],upper:number,lower:number,pole:number[])=>{
 const way=less(to,from),far=sqrt(max(1e-8,dot(way,way))),most=(upper+lower)*.995,start=most-.04,d=far<start?max(far,Math.abs(upper-lower)+.02):most-.04*Math.exp((start-far)/.04),u=way.map(v=>v/far)
 for(let c=0;c<3;c++)to[c]=from[c]+u[c]*d;const s=(upper*upper-lower*lower+d*d)/(2*d);return plus(plus(from,u,s),unit3(plus(pole,u,-dot(pole,u))),sqrt(max(0,upper*upper-s*s)))
}
export interface Bodies{
 rows:Float32Array // what is asked
 poses(i:number,joints:Float32Array,turns:readonly Float32Array[],from:ArrayLike<number>,count:number):void
 lay(n:number):void
 laid:Float32Array;where:Float32Array // of each figure, one after the other
}
interface Crowds{eq_crowd_make(most:number):number,eq_crowd_free(c:number):void,eq_crowd_part(c:number,part:number):number,eq_crowd_lay(c:number,n:number):void}
class Compiled implements Bodies,Looks{
 rows!:Float32Array;laid!:Float32Array;where!:Float32Array;private at!:Uint32Array;private x:Exports&Crowds
 constructor(private e:Engine,private c:number,private most:number,private held:Map<Float32Array,Block>){this.x=e.x as Exports&Crowds}
 look(){const f=(i:number,n:number)=>this.e.f32(this.x.eq_crowd_part(this.c,i),n*this.most);this.rows=f(0,ASKS);this.laid=f(1,LAID);this.where=f(2,WHERE);this.at=this.e.u32(this.x.eq_crowd_part(this.c,0),ASKS*this.most)}
 // Poses do not change. Each list goes over once.
 private over(list:Float32Array){let b=this.held.get(list);if(!b){b=this.e.alloc(list.byteLength,'anim');b.f32.set(list);this.held.set(list,b)}return b.at}
 poses(i:number,joints:Float32Array,turns:readonly Float32Array[],from:ArrayLike<number>,count:number){
  // First all of them, because what goes over may move the arrays.
  const bones=this.over(joints);for(let j=0;j<count;j++)this.over(turns[j])
  const r=i*ASKS;this.at[r]=bones;this.at[r+1]=count;for(let j=0;j<count;j++)this.at[r+2+j]=this.over(turns[j])+4*from[j]
 }
 lay(n:number){if(n)this.x.eq_crowd_lay(this.c,n)}
}
export function compiled(most:number){
 const e=engine();if(!e)return
 const held=new Map<Float32Array,Block>(),c=e.run(x=>(x as Exports&Crowds).eq_crowd_make(most))
 return e.keep(new Compiled(e,c,most,held),x=>{for(const b of held.values())b.free();(x as Exports&Crowds).eq_crowd_free(c)})
}
export function scripted(most:number):Bodies{
 const rows=new Float32Array(ASKS*most),laid=new Float32Array(LAID*most),where=new Float32Array(WHERE*most),joints:Float32Array[]=[],turns:Float32Array[]=[],from=new Int32Array(MOST*most),counts=new Int32Array(most)
 const Q=new Float32Array(26*4),A=new Float32Array(26*3)
 // Turn what hangs on a bone by an angle about one axis of the whole body.
 const twist=(b:number,axis:0|1|2,angle:number)=>{
  if(!angle)return;const h=angle/2,s=sin(h),c=cos(h),i=b*4,x=Q[i],y=Q[i+1],z=Q[i+2],w=Q[i+3]
  if(axis===0){Q[i]=c*x+s*w;Q[i+1]=c*y-s*z;Q[i+2]=c*z+s*y;Q[i+3]=c*w-s*x}
  else if(axis===1){Q[i]=c*x+s*z;Q[i+1]=c*y+s*w;Q[i+2]=c*z-s*x;Q[i+3]=c*w-s*y}
  else{Q[i]=c*x-s*y;Q[i+1]=c*y+s*x;Q[i+2]=c*z+s*w;Q[i+3]=c*w-s*z}
 }
 // A walk: thigh, knee, foot, upper arm and elbow on the left and then on the right, as crowd-walk.ts says.
 const stride=(b:number,w:number,q:Float32Array)=>{
  const u=ask.walk+(b&1)*5
  if(b<12)twist(b,2,q[u+(b<10?3:4)]*w);else if(b<22)twist(b,2,q[u]*w);else if(b<24)twist(b,2,-q[u+1]*w);else twist(b,2,(q[u+2]-q[u]+q[u+1])*w)
 }
 // As reach() and what follows it in engine/anim/src/crowd.cpp, where the reasons stand.
 const arm=[0,1].map(()=>({elbow:[0,0,0],wrist:[0,0,0],hand:[0,0,0,1],palm:[0,0,0],along:[0,0,0]})),leg=[0,1].map(()=>({knee:[0,0,0],ankle:[0,0,0]}))
 const turnTo=(b:number,to:number[],k:number)=>{const q=toward([Q[b*4],Q[b*4+1],Q[b*4+2],Q[b*4+3]],to,k);for(let c=0;c<4;c++)Q[b*4+c]=q[c]},is_=(b:number)=>[Q[b*4],Q[b*4+1],Q[b*4+2],Q[b*4+3]],joint_=(b:number)=>[A[b*3],A[b*3+1],A[b*3+2]]
 const holds=(b:number,J:Float32Array,q:Float32Array)=>{
  const i=b&1,h=ask.hold+i*HOLD,k=q[h+3],a=arm[i],rest=(n:number)=>[J[(n+i)*3],J[(n+i)*3+1],J[(n+i)*3+2]],curl=q[h+7]
  if(b<10){
   const grip=[q[h],q[h+1],q[h+2]],stick=unit3([q[h+4],q[h+5],q[h+6]]),pole=[q[h+8],q[h+9],q[h+10]],fingers=less(rest(14),rest(12)),a0=unit3(fingers),side=less(rest(18),rest(12)),t0=unit3(plus(side,a0,-dot(side,a0))),S=joint_(b)
   const upper=long(less(rest(10),rest(8))),lower=long(less(rest(12),rest(10))),far=long(fingers)*(.95-.25*curl);a.wrist=grip.slice()
   for(let n=0;n<3;n++){
    a.elbow=middle(S,a.wrist,upper,lower,pole);const f=plus(unit3(less(grip,a.elbow)),[q[h+11],q[h+12],q[h+13]],1),flat=plus(f,stick,-dot(f,stick)),u=unit3(plus(flat,pole,-.15*max(0,1-4*dot(flat,flat))))
    a.along=unit3(plus(u,stick,-dot(u,stick)));a.palm=cross(a.along,stick).map(v=>i?-v:v);a.wrist=plus(plus(grip,a.along,-far),a.palm,-.034*curl)
   }
   a.elbow=middle(S,a.wrist,upper,lower,pole);a.hand=onto(a0,t0,a.along,stick);turnTo(b,swung(is_(b),turn3(is_(b),less(rest(10),rest(8))),less(a.elbow,S)),k)
  }else if(b<12){
   const f=less(a.wrist,a.elbow),straight=swung(is_(b),turn3(is_(b),less(rest(12),rest(10))),f),r=times(a.hand,[-straight[0],-straight[1],-straight[2],straight[3]]),u=unit3(f),roll=atan2(dot(r,u),r[3]);turnTo(b,times(about(u,roll-(roll>PI/2?PI:roll<-PI/2?-PI:0)),straight),k)
  }else if(b<14)turnTo(b,a.hand,k)
  else turnTo(b,times(b<18?about(cross(a.along,a.palm),curl*(b<16?1.25:2.6)):about(a.along,(i?1:-1)*.75*curl),a.hand),k)
 }
 const steps=(b:number,J:Float32Array,q:Float32Array)=>{
  const i=b&1,h=ask.step+i*STEP,k=q[h+3],l=leg[i],rest=(n:number)=>[J[(n+i)*3],J[(n+i)*3+1],J[(n+i)*3+2]],yaw=q[h+4]
  if(b<22){const thigh=less(rest(22),rest(20));l.ankle=[q[h],q[h+1],q[h+2]];l.knee=middle(joint_(b),l.ankle,long(thigh),long(less(rest(24),rest(22))),[cos(yaw),0,sin(yaw)+(i?1:-1)*q[h+6]]);turnTo(b,swung(is_(b),turn3(is_(b),thigh),less(l.knee,joint_(b))),k)}
  else if(b<24)turnTo(b,swung(is_(b),turn3(is_(b),less(rest(24),rest(22))),less(l.ankle,l.knee)),k)
  else turnTo(b,times(about([0,1,0],-yaw),about([0,0,1],-q[h+5])),k)
 }
 const figure=(n:number)=>{
  const q=rows.subarray(n*ASKS,(n+1)*ASKS),D=laid.subarray(n*LAID,(n+1)*LAID),J=joints[n],count=counts[n],first=n*MOST,T0=turns[first],over=q[ask.over],legs=q[ask.legs],bend=q[ask.bend],heel=q[ask.heel],rock=q[ask.rock],lift=q[ask.lift],goes=q[ask.goes]
  for(let b=0;b<26;b++){
   let x=0,y=0,z=0,w=0;const r0=from[first]+b*4
   for(let j=0;j<count;j++){const r=from[first+j]+b*4,t=turns[first+j],g=q[ask.weight+j]*(t[r]*T0[r0]+t[r+1]*T0[r0+1]+t[r+2]*T0[r0+2]+t[r+3]*T0[r0+3]<0?-1:1);x+=t[r]*g;y+=t[r+1]*g;z+=t[r+2]*g;w+=t[r+3]*g}
   const l=1/sqrt(x*x+y*y+z*z+w*w);x*=l;y*=l;z*=l;w*=l
   const u=carrier[b],i4=b*4,i3=b*3
   if(u<0){Q[i4]=x;Q[i4+1]=y;Q[i4+2]=z;Q[i4+3]=w;A[0]=J[0]+q[ask.forth];A[1]=J[1]+q[ask.up];A[2]=J[2]+over}
   else{
    const a=u*4,ax=Q[a],ay=Q[a+1],az=Q[a+2],aw=Q[a+3];let X=aw*x+ax*w+ay*z-az*y,Y=aw*y-ax*z+ay*w+az*x,Z=aw*z+ax*y-ay*x+az*w,W=aw*w-ax*x-ay*y-az*z
    if(X*ax+Y*ay+Z*az+W*aw<0){X=-X;Y=-Y;Z=-Z;W=-W}Q[i4]=X;Q[i4+1]=Y;Q[i4+2]=Z;Q[i4+3]=W
    hang(b,u,1)
   }
   // Turning to the right means less than nothing about the axis upwards.
   if(b===0){twist(0,1,-q[ask.swing]);twist(0,2,q[ask.lean]*.2);twist(0,0,q[ask.sway]*.6)}
   else if(b>=20){if(legs>0&&(bend>0||heel>0||over||rock)){
    // Even bones are those of the left leg. The one without weight bends a little, on its toes.
    const free=over*(b&1?1:-1)<0?q[ask.idles]:0,tilt=over/q[ask.leg],back=rock/q[ask.leg]
    if(b<22){twist(b,2,bend+.9*free-back);twist(b,0,tilt)}else if(b<24)twist(b,2,-2*bend-1.8*free)
    else{twist(b,2,bend+.9*free+back-heel-.7*free);twist(b,0,-tilt)}
   }}
   else if(b<4){twist(b,1,-q[ask.shoulders]*(b===1?.3:.35));twist(b,2,q[ask.lean]*.27+(b===3?.010*q[ask.breath]+.030*lift:0));if(over)twist(b,0,b===1?-1.5*over:b===3?.8*over:0)}
   // One claps in front of the belt, the next before the face, and with arms in the air no two reach alike.
   else if(b===8||b===9){
    twist(b,2,q[ask.arm+b-8]);const close=q[ask.close+b-8]
    // Somebody stands close beside: what is up goes straight up.
    if(close>0){const k=(b+2)*3,x=J[k]-J[i3],y=J[k+1]-J[i3+1],z=J[k+2]-J[i3+2],up=2*(Q[i4]*Q[i4+1]+Q[i4+3]*Q[i4+2])*x+(1-2*(Q[i4]*Q[i4]+Q[i4+2]*Q[i4+2]))*y+2*(Q[i4+1]*Q[i4+2]-Q[i4+3]*Q[i4])*z;twist(b,0,(b===8?1:-1)*.30*max(0,up/hypot(x,y,z))*close)}
   }
   else if(b===6||b===7)twist(b,0,(.012*q[ask.breath]+.05*max(0,lift)-.045*max(0,-lift))*(b===6?1:-1))
   else if(b===5){
    // The head looks where the card looks, or at a friend, and also down into the ring.
    const turned=q[ask.turned],aim=q[ask.aim],k=q[ask.pull],look=q[ask.look],is=atan2(2*(Q[20]*Q[22]-Q[23]*Q[21]),1-2*(Q[21]*Q[21]+Q[22]*Q[22]))-q[ask.swing],base=turned+min(1.02,max(-1.02,is-turned)*(1-k)+(aim-turned)*k)
    // What the eyes leave over the head takes on: nobody watches a horse out of the corner of an eye.
    const left=aim-base,most_=base+(left-max(-.28,min(.28,left)))*q[ask.eager],want=max(-1.35,min(1.35,most_*(1-look)+q[ask.looks]*look)),turn=max(-1.15,min(1.15,want-is))*(1-.88*q[ask.tied])
    const down=max(-.42,min(.12,atan2(1.55-(q[ask.y]+A[16]*q[ask.size]),q[ask.gap])))*.85,nod_=((down*(1-look)+q[ask.pitch])*q[ask.free]+.05*max(0,lift))*q[ask.still],nod=q[ask.wrapped]?max(-.13,nod_):nod_
    // A third of it in the neck. Nobody gets the chin down through a thick scarf.
    // The bodies stand like soldiers, with a long neck. Nobody sits like that: the neck goes forward and the head sinks between the shoulders,
    // with one more than with the other.
    twist(4,1,-turn*.4);twist(4,2,nod*.35-q[ask.low]);hang(5,4,q[ask.sunk])
    twist(5,0,q[ask.tip]);twist(5,1,-turn);const g=atan2(2*(Q[20]*Q[22]-Q[23]*Q[21]),1-2*(Q[21]*Q[21]+Q[22]*Q[22])),h=nod/2,sh=sin(h),X0=-sin(g)*sh,Z0=cos(g)*sh,C=cos(h),x=Q[20],y=Q[21],z=Q[22],w=Q[23]
    Q[20]=C*x+X0*w-Z0*y;Q[21]=C*y+Z0*x-X0*z;Q[22]=C*z+Z0*w+X0*y;Q[23]=C*w-X0*x-Z0*z
    write(4)
   }
   if(goes>0&&(b>=20||b>=8&&b<12))stride(b,goes,q)
   if(b>=8&&b<20&&q[ask.hold+(b&1)*HOLD+3]>0)holds(b,J,q);else if(b>=20&&q[ask.step+(b&1)*STEP+3]>0)steps(b,J,q)
   if(b!==4)write(b)
  }
  where.set(A,n*WHERE)
  // A joint at its place on the bone that carries it, or a little nearer.
  function hang(b:number,u:number,much:number){
   const a=u*4,i3=b*3,u3=u*3,ax=Q[a],ay=Q[a+1],az=Q[a+2],aw=Q[a+3],vx=(J[i3]-J[u3])*much,vy=(J[i3+1]-J[u3+1])*much,vz=(J[i3+2]-J[u3+2])*much,cx=2*(ay*vz-az*vy),cy=2*(az*vx-ax*vz),cz=2*(ax*vy-ay*vx)
   A[i3]=A[u3]+vx+aw*cx+ay*cz-az*cy;A[i3+1]=A[u3+1]+vy+aw*cy+az*cx-ax*cz;A[i3+2]=A[u3+2]+vz+aw*cz+ax*cy-ay*cx
  }
  function write(b:number){
   const i4=b*4,i3=b*3,x=Q[i4],y=Q[i4+1],z=Q[i4+2],w=Q[i4+3],jx=J[i3],jy=J[i3+1],jz=J[i3+2],cx=2*(y*jz-z*jy),cy=2*(z*jx-x*jz),cz=2*(x*jy-y*jx),tx=A[i3]-(jx+w*cx+y*cz-z*cy),ty=A[i3+1]-(jy+w*cy+z*cx-x*cz),tz=A[i3+2]-(jz+w*cz+x*cy-y*cx),r=b*8
   D[r]=x;D[r+1]=y;D[r+2]=z;D[r+3]=w;D[r+4]=.5*(tx*w+ty*z-tz*y);D[r+5]=.5*(ty*w+tz*x-tx*z);D[r+6]=.5*(tz*w+tx*y-ty*x);D[r+7]=-.5*(tx*x+ty*y+tz*z)
  }
 }
 return {rows,laid,where,poses(i,j,t,f,count){joints[i]=j;counts[i]=count;for(let k=0;k<count;k++){turns[i*MOST+k]=t[k];from[i*MOST+k]=f[k]}},lay(n){for(let i=0;i<n;i++)figure(i)}}
}
