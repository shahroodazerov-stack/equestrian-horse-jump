#include "locks.h"
#include "../base/room.h"
namespace eq::anim{
namespace{
enum{A,B,FALL,OPEN,SWAY,OUTER,PQ,PW,UNDER,R,NEAR,H,ROPED,CO,SI,NQ,NW,WAVES,TRAIL=29};
enum{LINE_ROPE,LINE_WAVE,WAVE,CLUMP,DIST,LAG,OF_LOCK};
enum{SLAP,AIR_S,AIR_C,SIDE_S,SIDE_C,DIST_,LAG_,OWN};
constexpr float HELD=.62f;
}
Locks*locksMake(LocksShape s,bool curves){
 Locks&l=*make<Locks>(1);l.shape=s;l.blocks=(s.count+3)/4;const int n=l.blocks*4*s.joints;
 l.given=make<float>(each*n);l.steps=make<int32_t>(3*n);l.lock=make<float>(OF_LOCK*4*l.blocks);
 l.place=make<F4>(each*l.blocks*s.joints);l.at=make<I4>(3*l.blocks*s.joints);l.own=make<F4>(OWN*l.blocks+2*l.blocks);
 // One float more than there is: places are read four floats at a time.
 l.spun=make<float>(3*(s.fine+1)*s.lines+4);l.middle=make<float>(3*(s.fine+1)+4);l.cross=make<float>(9*(s.fine+1)+4);
 l.position=make<float>(9*n+4);l.normal=make<float>(9*n+4);l.flow=make<float>(9*n+4);l.ends=make<float>(12*l.blocks);
 l.curves=curves?make<float>(8*n):nullptr;
 l.x=make<F4>(s.joints);l.y=make<F4>(s.joints);l.z=make<F4>(s.joints);l.slid=make<F4>(s.joints);
 return &l;
}
void locksReady(Locks&l){
 const int J=l.shape.joints;
 for(int b=0;b<l.blocks;b++){
  for(int k=0;k<4;k++){
   // A last block that is not full repeats the last lock.
   const int i=4*b+k<l.shape.count?4*b+k:l.shape.count-1;const float*o=l.lock+OF_LOCK*i;F4*w=l.own+OWN*b;
   for(int j=0;j<J;j++){
    for(int e=0;e<each;e++)l.place[each*(b*J+j)+e][k]=l.given[each*(i*J+j)+e];
    for(int e=0;e<3;e++)l.at[3*(b*J+j)+e][k]=l.steps[3*(i*J+j)+e];
   }
   w[SLAP][k]=.55f+sin1(o[WAVE]*6.4f);w[AIR_S][k]=sin1(o[CLUMP]);w[AIR_C][k]=cos1(o[CLUMP]);w[SIDE_S][k]=sin1(2.1f*o[CLUMP]);w[SIDE_C][k]=cos1(2.1f*o[CLUMP]);w[DIST_][k]=o[DIST];w[LAG_][k]=o[LAG];
   const int stretch=3*(l.shape.fine+1);((I4*)(l.own+OWN*l.blocks))[2*b][k]=stretch*(int)o[LINE_ROPE];((I4*)(l.own+OWN*l.blocks))[2*b+1][k]=stretch*(int)o[LINE_WAVE];
  }
 }
}
namespace{
struct Two{V34 a,b;};
// Two neighbours on a line for each lane.
ANIM_INLINE Two pairAt(const float*p,I4 at){const float*a=p+at[0],*b=p+at[1],*c=p+at[2],*d=p+at[3];return {gather(a,b,c,d),gather(a+3,b+3,c+3,d+3)};}
ANIM_INLINE V34 along(const float*p,I4 at,F4 t){const Two q=pairAt(p,at);return mix(q.a,q.b,t);}
ANIM_INLINE void put(float*to,int step,V34 v){for(int k=0;k<4;k++,to+=step){to[0]=v.x[k];to[1]=v.y[k];to[2]=v.z[k];}}
// How far a hock that comes up behind pushes the hair on its own side.
ANIM_INLINE F4 hock(F4 push,F4 x,F4 y,F4 r,F4 beside,const float*h){
 const F4 over=x-all(h[0])+all(.15f)+r;const I4 on=(over>all(0.f))&(beside>all(0.f));if(!any(on))return push;
 const F4 u=(y-all(h[1]))*all(1/.20f);
 return pick(on,max4(push,all(.17f)*tanh4(over*over/(over+all(.05f))*all(1/.17f))*beside*exp4(-(u*u))),push);
}
template<bool ropes>void lay(Locks&l){
 const LocksIn&in=l.in;const int J=l.shape.joints,n=J-1,row=8*J;
 F4*cx=l.x,*cy=l.y,*cz=l.z,*slid=l.slid;const float*W_=in.wave;
 const F4 one=all(1.f),nought=all(0.f);
 for(int b=0;b<l.blocks;b++){
  const F4*own=l.own+OWN*b;const I4 line=((const I4*)(l.own+OWN*l.blocks))[2*b+(ropes?0:1)];
  const F4 air=all(.004f*in.wind)*(all(in.airS)*own[AIR_C]+all(in.airC)*own[AIR_S]),drift=all(.006f*in.wind)*(all(in.sideS)*own[SIDE_C]+all(in.sideC)*own[SIDE_S]);
  const F4 slap=ropes?nought:own[SLAP],dist=own[DIST_],lag=own[LAG_];
  const F4*K=l.place+each*b*J;const I4*at=l.at+3*b*J;
  // Where the lock leaves the dock, and the end of the dock, from where the hair hangs free.
  const V34 leaves=along(l.middle,at[0],K[A])-along(l.spun,line+at[1],K[B]);
  slid[0]=nought;
  for(int j=0;j<=n;j++,K+=each,at+=3){
   const F4 fall=K[FALL]*(one-all(.86f*in.soaked)*K[ROPED]),open=K[OPEN],sway=K[SWAY],outer=K[OUTER],r=K[R];
   const float*c0=l.cross+at[2][0],*c1=l.cross+at[2][1],*c2=l.cross+at[2][2],*c3=l.cross+at[2][3];
   const V34 u=gather(c0,c1,c2,c3),v=gather(c0+3,c1+3,c2+3,c3+3);
   V34 a=along(l.spun,line+at[0],K[A]);
   if(!ropes){const V34 m=along(l.middle,at[0],K[A]);a=mix(m,a,lag*open);}
   if(any(fall!=nought))a=a+(along(l.spun,line+at[1],K[B])+leaves-a)*fall;
   // The bundles open in the wind and when the tail slaps down, each at its own moment. Single
   // locks at the edge flutter by themselves.
   F4 spread,burst=nought,moved=nought;
   if(ropes)spread=(one+all(in.open)*open+sway*all(in.gale))*(one-all(HELD)*K[ROPED])*(one-all(in.damp)*open)*(one-all(in.held)*open)*(one+all(in.puffs)*(one-K[ROPED]));
   else{const V34 more=gather(c0+6,c1+6,c2+6,c3+6);burst=more.z;moved=more.y;spread=one+all(in.open)*open+sway*(all(in.gale)+all(in.fans)*more.x+all(in.bursts)*burst);}
   const F4 stir=sway*all(in.stirs)*outer;const F4*W=K+WAVES;
   const F4 q=K[PQ]*spread+stir*(all(.034f)*(W[0]*all(W_[0])+W[1]*all(W_[1]))+all(.012f)*(W[2]*all(W_[2])+W[3]*all(W_[3])))+sway*air-all(1.75f)*burst*sway*outer*slap;
   const F4 w=K[PW]*spread+stir*(all(.026f)*(W[4]*all(W_[4])+W[5]*all(W_[5]))+all(.010f)*(W[6]*all(W_[6])+W[7]*all(W_[7])))+moved*dist+sway*drift;
   const F4 x=all(in.sx)+K[UNDER]+a.x+q*u.x+w*v.x,y=all(in.sy)+a.y+q*u.y+w*v.y,across=a.z+q*u.z+w*v.z;
   // The upper locks stay between the hocks as they trail behind. The fan is let go towards the ends.
   F4 z=all(in.dockZ)+across;
   if(!ropes&&in.trails!=0){const F4 trail=all(in.trails)*K[TRAIL];z=z+trail*(all(.03f)*tanh4(a.z*all(1/.03f))-a.z-all(.14f)*(across-a.z));}
   cx[j]=x;cy[j]=y;cz[j]=z;if(!j)continue;
   // Nothing goes into the quarters: the hair lies over them and slides.
   const F4 high=y-all(in.rise);F4 push=nought;const I4 up=high>all(.84f);
   if(any(up)){
    const F4 s=clamp4((high-all(.85f))*all(20.f),nought,all(14.999f));const I4 i=toI(s);const F4 lo{in.sits[i[0]],in.sits[i[1]],in.sits[i[2]],in.sits[i[3]]},hi{in.sits[i[0]+1],in.sits[i[1]+1],in.sits[i[2]+1],in.sits[i[3]+1]};
    const F4 over=x-all(in.back)-mix4(lo,hi,s-toF(i))-all(.030f)*K[NEAR]+all(.35f)*r,soft=over+all(.02f);
    push=pick(up&(over>all(-.02f)),pick(over>all(.02f),over,soft*soft*all(1/.08f))*ease4((high-all(.84f))*all(10.f)),nought);
   }
   push=hock(push,x,y,r,ease4((all(.01f)-z)*all(1/.07f)),in.hock);
   push=hock(push,x,y,r,ease4((all(.01f)+z)*all(1/.07f)),in.hock+2);
   slid[j]=push;
  }
  // What has been pushed back hangs down from there.
  K=l.place+each*b*J;const F4 keeps=all(in.keeps),step=all(in.step);
  for(int j=1;j<=n;j++)slid[j]=max4(slid[j],slid[j-1]*keeps);
  for(int j=n-1;j>0;j--)slid[j]=max4(slid[j],slid[j+1]-step*K[each*j+OPEN]);
  for(int j=0;j<=n;j++){const F4*k=K+each*j;cx[j]=cx[j]-slid[j];const I4 loose=k[H]>=all(.06f);if(any(loose))cz[j]=pick(loose,pass(in.bar,cx[j],cy[j],cz[j],k[R]),cz[j]);}
  at=l.at+3*b*J;
  for(int j=0;j<=n;j++,K+=each,at+=3){
   const float*c0=l.cross+at[2][0],*c1=l.cross+at[2][1],*c2=l.cross+at[2][2],*c3=l.cross+at[2][3];
   const V34 u=gather(c0,c1,c2,c3),v=gather(c0+3,c1+3,c2+3,c3+3),p{cx[j],cy[j],cz[j]};const F4 r=K[R];
   const int f=j?j-1:0,g=j<n?j+1:n;const V34 t=unit(V34{cx[g]-cx[f],cy[g]-cy[f],cz[g]-cz[f]});
   // The broad side of a lock lies along the surface of the tail, give or take.
   V34 a=u*K[CO]+v*K[SI];a=unit(a-t*dot(a,t));
   const V34 e=cross(t,a),m=u*K[NQ]+v*K[NW]+a*all(.55f);
   if(l.curves){
    float*to=l.curves+row*4*b+4*j;const V34 k=unit(m);const F4*W=K+WAVES+8;
    F4 X=p.x,Y=p.y,Z=p.z,D=r*(one-all(.45f*in.wet)*K[OPEN])*(one+all(in.frays)*K[SWAY]);turn(X,Y,Z,D);
    store(to,X);store(to+row,Y);store(to+2*row,Z);store(to+3*row,D);
    // What the air does to the strands that stand off, a wave that runs down the lock.
    X=k.x;Y=k.y;Z=k.z;D=all(in.air0)*(W[0]*all(W_[8])+W[1]*all(W_[9]))+all(in.air1)*(W[2]*all(W_[10])+W[3]*all(W_[11]));turn(X,Y,Z,D);to+=4*J;
    store(to,X);store(to+row,Y);store(to+2*row,Z);store(to+3*row,D);
   }
   if(j==n)put(l.ends+12*b,3,p);
   if(!in.whole&&(j&1)&&j<n)continue;
   const F4 thick=r*(one-all(.74f*in.wet)*K[OPEN]);const int o=9*(4*b*J+j),lock=9*J;
   for(int side=-1;side<2;side++){
    if(!side&&!in.whole)continue;
    const F4 out=side?all(-.13f)*thick:all(.26f)*thick,far=all((float)side)*thick;const int c=o+3*(side+1);
    put(l.normal+c,lock,unit(m+e*all(.55f*(float)side)));put(l.flow+c,lock,t);put(l.position+c,lock,p+e*far+a*out);
   }
  }
 }
}
}
void locksLay(Locks&l){if(l.in.ropes)lay<true>(l);else lay<false>(l);}
}
