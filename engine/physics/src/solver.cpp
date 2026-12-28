#include "physics/src/solver.h"
namespace eq::phys{
// ---- Joints -------------------------------------------------------------------------------------
// A joint that has come apart by a metre is drawn together at a walk. Without a limit it would throw both sides away.
EQ_INLINE V3 atMost(V3 v,f32 top){const f32 l=size2(v);return l>top*top?v*(top/root(l)):v;}
static M3 pointMass(const Live&a,V3 ra,const Live&b,V3 rb){
 // The three by three that tells how a push at the joint moves both sides against each other.
 M3 k=diagonal({a.im+b.im,a.im+b.im,a.im+b.im});
 const auto arm=[&](const Live&q,V3 r){if(q.im==0)return;const M3 s=skew(r);const M3 m=s*q.ii*s;k=k+m*-1.f;};
 arm(a,ra);arm(b,rb);return inverse(k);
}
static void frames(const Joint&j,JointRow&r,const Live&a,const Live&b){
 const V3 ra=turn(a.dq,r.ra);r.rb1=turn(b.dq,r.rb);const Quat qa=a.dq*r.qa,qb=b.dq*r.qb;const M3 m=matrix(qa);r.x[0]=m.a;r.x[1]=m.b;r.x[2]=m.c;
 const V3 d=r.way+(b.dp-a.dp)+r.rb1-ra;r.off=under(m,d);
 // Both are pushed in one place, as nature does, so that nothing turns by itself. A pair that was put together far apart
 // is the exception: there the place would be nowhere near the first one.
 r.arm=ra+atMost(d,.05f+(j.along[0]==Way::Held&&j.along[1]==Way::Held&&j.along[2]==Way::Held?0.f:1e9f));
 // The turn of b as a sees it: first about its own x, then the swing.
 Quat q=back(qa)*qb;if(q.w<0)q={-q.x,-q.y,-q.z,-q.w};
 const f32 l=root(q.x*q.x+q.w*q.w);const Quat t=l>1e-6f?Quat{q.x/l,0,0,q.w/l}:still;const V3 swing=asVector(q*back(t));
 r.angle={2*arctan(t.x,t.w),swing.y,swing.z};if(r.angle.x>pi)r.angle.x-=tau;
 r.twistAxis=turn(qb,{1,0,0});if(j.about[0]==Way::Held)r.twistAxis=r.x[0];
 if(j.length>=0||j.longest>=0){r.line=unit(d,r.far);}
}
// What a push does, with the arms as they are now. A small thing on a long arm turns so far within one slice that the
// numbers of the last one would throw it further out instead of catching it.
static void weights(const Joint&j,JointRow&r,const Live&a,const Live&b){
 r.mPoint=pointMass(a,r.arm,b,r.rb1);
 const M3 ii=(a.im>0?a.ii:M3{})+(b.im>0?b.ii:M3{});r.mTurn=inverse(ii);
 for(i32 k=0;k<3;k++){
  const f32 m=yields(a,r.arm,r.x[k])+yields(b,r.rb1,r.x[k]);r.mAlong[k]=m>0?1/m:0;
  const V3 x=k?r.x[k]:r.twistAxis;const f32 q=dot(x,ii*x);r.mAbout[k]=q>0?1/q:0;
 }
 if(j.length>=0||j.longest>=0){const f32 m=yields(a,r.arm,r.line)+yields(b,r.rb1,r.line);r.mLine=m>0?1/m:0;}
}
void ready(Joint&j,const World&w,JointRow&r,Live*live,f32 h){
 const Body&A=w.body[j.a];const Body&B=w.body[j.b];const Live&a=live[r.a];const Live&b=live[r.b];
 r.ra=turn(A.at.q,j.onA.p-A.middle);r.rb=turn(B.at.q,j.onB.p-B.middle);r.qa=A.at.q*j.onA.q;r.qb=B.at.q*j.onB.q;
 const Rules&u=w.h->rules;r.pace=j.hertz>0?u.topSpeed:u.jointFastest;r.way=B.c-A.c;r.hard=j.hertz>0?softOf(j.hertz,j.damping,h):softOf(least(u.jointHertz,.25f/h),u.jointDamping,h);
 frames(j,r,a,b);
 weights(j,r,a,b);
}
EQ_INLINE void kickBoth(JointRow&r,Live&a,Live&b,V3 p){kick(a,r.arm,-p);kick(b,r.rb1,p);}
EQ_INLINE void turnBoth(Live&a,Live&b,V3 p){if(a.im>0)a.w-=a.ii*p;if(b.im>0)b.w+=b.ii*p;}
void warm(Joint&j,JointRow&r,Live*live){
 Live&a=live[r.a];Live&b=live[r.b];V3 p{0,0,0},t=j.jRub;
 for(i32 k=0;k<3;k++){p+=r.x[k]*(j.jAlong[k]+j.jMove[k]+j.jLowA[k]-j.jHighA[k]);t+=(k?r.x[k]:r.twistAxis)*(j.jAbout[k]+j.jTurn[k]+j.jLowB[k]-j.jHighB[k]);}
 if(j.length>=0||j.longest>=0)p+=r.line*(j.jLine-j.jLineHigh);
 kickBoth(r,a,b,p);turnBoth(a,b,t);
}
void solve(Joint&j,JointRow&r,Live*live,f32 h,bool pushes){
 // A joint that is meant to give is a spring, and its push is no error that would have to be taken out again.
 if(!pushes&&j.hertz>0)return;
 Live&a=live[r.a];Live&b=live[r.b];if(pushes){frames(j,r,a,b);weights(j,r,a,b);}
 const Soft s=pushes?r.hard:Soft{0,1,0};const f32 rate=1/h,pace=r.pace,whirl=2*r.pace;
 const auto along=[&](V3 u){return dot(speed(b,r.rb1)-speed(a,r.arm),u);};
 const auto about=[&](V3 u){return dot(b.w-a.w,u);};
 // Muscles first, so that what is held has the last word.
 for(i32 k=0;k<3;k++){
  const Drive&d=j.turn[k];if(d.strength>0){
   const V3 x=k?r.x[k]:r.twistAxis;const Soft q=softOf(d.hertz,d.damping,h);const f32 miss=d.hertz>0?q.bias*(r.angle[k]-d.goal):0,cap=d.strength*h,had=j.jTurn[k];
   j.jTurn[k]=within(had-r.mAbout[k]*q.scale*(about(x)-d.speed+miss)-q.ease*had,-cap,cap);turnBoth(a,b,x*(j.jTurn[k]-had));
  }
  const Drive&m=j.move[k];if(m.strength>0){
   const Soft q=softOf(m.hertz,m.damping,h);const f32 miss=m.hertz>0?q.bias*(r.off[k]-m.goal):0,cap=m.strength*h,had=j.jMove[k];
   j.jMove[k]=within(had-r.mAlong[k]*q.scale*(along(r.x[k])-m.speed+miss)-q.ease*had,-cap,cap);kickBoth(r,a,b,r.x[k]*(j.jMove[k]-had));
  }
 }
 if(j.friction>0){
  const V3 had=j.jRub;V3 p=had-r.mTurn*(b.w-a.w);const f32 l=size(p),cap=j.friction*h;if(l>cap)p=p*(cap/l);j.jRub=p;turnBoth(a,b,p-had);
 }
 // One end each, as a touch: it can only push away from the end.
 const auto end=[&](f32 room,f32&had_,f32 mass,f32 v){
  f32 bias=0,scale=1,ease=0;if(room>0)bias=room*rate;else if(pushes){bias=most(r.hard.bias*room,-pace);scale=r.hard.scale;ease=r.hard.ease;}
  const f32 had=had_;had_=most(0.f,had-mass*scale*(v+bias)-ease*had);return had_-had;
 };
 if(j.length>=0||j.longest>=0){
  const f32 v=along(r.line);
  if(j.length>=0&&j.length==j.longest){const f32 had=j.jLine;j.jLine=had-r.mLine*s.scale*(v+within(s.bias*(r.far-j.length),-pace,pace))-s.ease*had;kickBoth(r,a,b,r.line*(j.jLine-had));}
  else{
   if(j.length>0)kickBoth(r,a,b,r.line*end(r.far-j.length,j.jLine,r.mLine,v));
   if(j.longest>=0)kickBoth(r,a,b,r.line*-end(j.longest-r.far,j.jLineHigh,r.mLine,-along(r.line)));
  }
 }
 const bool allTurn=j.about[0]==Way::Held&&j.about[1]==Way::Held&&j.about[2]==Way::Held;
 if(allTurn){
  const M3 f{r.x[0],r.x[1],r.x[2]};const V3 had=f*j.jAbout,err=f*r.angle;V3 p=had-(r.mTurn*((b.w-a.w)+atMost(err*s.bias,whirl)))*s.scale-had*s.ease;j.jAbout=under(f,p);turnBoth(a,b,p-had);
 }else for(i32 k=0;k<3;k++){
  const V3 x=k?r.x[k]:r.twistAxis;
  if(j.about[k]==Way::Held){const f32 had=j.jAbout[k];j.jAbout[k]=had-r.mAbout[k]*s.scale*(about(x)+within(s.bias*r.angle[k],-whirl,whirl))-s.ease*had;turnBoth(a,b,x*(j.jAbout[k]-had));}
  else if(j.about[k]==Way::Ends){
   turnBoth(a,b,x*end(r.angle[k]-j.lowAbout[k],j.jLowB[k],r.mAbout[k],about(x)));
   turnBoth(a,b,x*-end(j.highAbout[k]-r.angle[k],j.jHighB[k],r.mAbout[k],-about(x)));
  }
 }
 const bool all=j.along[0]==Way::Held&&j.along[1]==Way::Held&&j.along[2]==Way::Held;
 if(all){
  const M3 f{r.x[0],r.x[1],r.x[2]};const V3 had=f*j.jAlong,err=f*r.off;const V3 v=speed(b,r.rb1)-speed(a,r.arm);
  const V3 p=had-(r.mPoint*(v+atMost(err*s.bias,pace)))*s.scale-had*s.ease;j.jAlong=under(f,p);kickBoth(r,a,b,p-had);
 }else for(i32 k=0;k<3;k++){
  if(j.along[k]==Way::Held){const f32 had=j.jAlong[k];j.jAlong[k]=had-r.mAlong[k]*s.scale*(along(r.x[k])+within(s.bias*r.off[k],-pace,pace))-s.ease*had;kickBoth(r,a,b,r.x[k]*(j.jAlong[k]-had));}
  else if(j.along[k]==Way::Ends){
   kickBoth(r,a,b,r.x[k]*end(r.off[k]-j.lowAlong[k],j.jLowA[k],r.mAlong[k],along(r.x[k])));
   kickBoth(r,a,b,r.x[k]*-end(j.highAlong[k]-r.off[k],j.jHighA[k],r.mAlong[k],-along(r.x[k])));
  }
 }
}

// ---- Touches ------------------------------------------------------------------------------------
EQ_INLINE V3x4 operator*(const S3x4&m,V3x4 v){return {m.xx*v.x+m.xy*v.y+m.xz*v.z,m.xy*v.x+m.yy*v.y+m.yz*v.z,m.xz*v.x+m.yz*v.y+m.zz*v.z};}
EQ_INLINE F4 oneOver(F4 k){return select(k>F4::zero(),F4(1.f)/k,F4::zero());}
static S3x4 inverse(const S3x4&m){
 const F4 a=m.yy*m.zz-m.yz*m.yz,b=m.xz*m.yz-m.xy*m.zz,c=m.xy*m.yz-m.xz*m.yy,d=m.xx*a+m.xy*b+m.xz*c,k=select(abs(d)>F4(1e-30f),F4(1.f)/d,F4::zero());
 return {a*k,(m.xx*m.zz-m.xz*m.xz)*k,(m.xx*m.yy-m.xy*m.xy)*k,b*k,c*k,(m.xy*m.xz-m.xx*m.yz)*k};
}
EQ_INLINE V3x4 turn(const V3x4&q,F4 w,V3x4 v){const V3x4 t=cross(q,v)*F4(2.f);return v+t*w+cross(q,t);}
// The speeds of four bodies, one below the other, and back again. Nobody writes to what does not move, for others read it.
struct Pace4{V3x4 v,w;F4 a,b;
 EQ_INLINE void take(const Live*l,const i32*i){
  F4 p=F4::load(&l[i[0]].v.x),q=F4::load(&l[i[1]].v.x),r=F4::load(&l[i[2]].v.x),s=F4::load(&l[i[3]].v.x);transpose(p,q,r,s);v={p,q,r};a=s;
  p=F4::load(&l[i[0]].w.x);q=F4::load(&l[i[1]].w.x);r=F4::load(&l[i[2]].w.x);s=F4::load(&l[i[3]].w.x);transpose(p,q,r,s);w={p,q,r};b=s;}
 EQ_INLINE void give(Live*l,const i32*i)const{
  F4 p=v.x,q=v.y,r=v.z,s=a;transpose(p,q,r,s);F4 e=w.x,f=w.y,g=w.z,h=b;transpose(e,f,g,h);
  if(l[i[0]].im>0){p.store(&l[i[0]].v.x);e.store(&l[i[0]].w.x);}if(l[i[1]].im>0){q.store(&l[i[1]].v.x);f.store(&l[i[1]].w.x);}
  if(l[i[2]].im>0){r.store(&l[i[2]].v.x);g.store(&l[i[2]].w.x);}if(l[i[3]].im>0){s.store(&l[i[3]].v.x);h.store(&l[i[3]].w.x);}}
};
static S3x4 heavy(const Live*l,const i32*i){S3x4 m;const auto four=[&](auto f){return F4(f(l[i[0]].ii),f(l[i[1]].ii),f(l[i[2]].ii),f(l[i[3]].ii));};
 m.xx=four([](const M3&k){return k.a.x;});m.yy=four([](const M3&k){return k.b.y;});m.zz=four([](const M3&k){return k.c.z;});m.xy=four([](const M3&k){return k.b.x;});m.xz=four([](const M3&k){return k.c.x;});m.yz=four([](const M3&k){return k.c.y;});return m;}
static void begin(Row4&r,const Touching*touch,const Live*live,const Rules&u,f32 h){
 // Lanes that are empty weigh nothing and touch nowhere.
 static const Touching nobody{};const Touching*t[4];f32 x[4],y[4],z[4];i32 count=0;for(i32 k=0;k<4;k++){t[k]=k<r.lanes?&touch[r.touch[k]]:&nobody;if(k>=r.lanes)r.a[k]=r.b[k]=0;else count=most(count,t[k]->count);}r.count=count;
 const auto four=[&](auto f){return F4(f(*t[0]),f(*t[1]),f(*t[2]),f(*t[3]));};const auto vec=[&](auto f){for(i32 k=0;k<4;k++){const V3 v=f(*t[k]);x[k]=v.x;y[k]=v.y;z[k]=v.z;}return V3x4{F4::load(x),F4::load(y),F4::load(z)};};
 Pace4 A,B;A.take(live,r.a);B.take(live,r.b);r.ima=A.a;r.imb=B.a;r.iia=heavy(live,r.a);r.iib=heavy(live,r.b);
 {V3 e[4],f[4];for(i32 k=0;k<4;k++){if(k<r.lanes)beside(t[k]->n,e[k],f[k]);else e[k]=f[k]={0,0,0};}r.t=wide(e[0],e[1],e[2],e[3]);r.s=wide(f[0],f[1],f[2],f[3]);}
 r.n=vec([](const Touching&q){return q.n;});r.rub=four([](const Touching&q){return q.rub;});r.bounce=four([](const Touching&q){return q.bounce;});r.roll=four([](const Touching&q){return q.roll;});r.twist=four([](const Touching&q){return q.twist;});
 r.drift=vec([](const Touching&q){return q.drift;});r.rolling=vec([](const Touching&q){return q.rolling;});r.twisting=four([](const Touching&q){return q.twisting;});
 const F4 none_=F4::zero();r.rolls=any(r.roll>none_);r.rubs=any(r.rub>none_);r.twists=r.rubs||any(r.twist>none_);r.bounces=any(r.bounce>none_);
 // What stands on something fixed may be pushed out of it harder than out of another free thing.
 {f32 e[4],f[4],g[4];for(i32 k=0;k<4;k++){const f32 soft=t[k]->soft,hz=soft>0?soft:least((live[r.a[k]].im==0||live[r.b[k]].im==0?2:1)*u.hertz,.25f/h);const Soft s=softOf(least(hz,.25f/h),soft>0?1:u.damping,h);e[k]=s.bias;f[k]=s.scale;g[k]=s.ease;}r.bias=F4::load(e);r.scale=F4::load(f);r.ease=F4::load(g);}
 const F4 im=r.ima+r.imb;F4 all_=none_;r.ma=r.mb=V3x4::zero();V3x4 pa[4],pb[4];
 for(i32 i=0;i<count;i++){
  Row4::One&o=r.at[i];const F4 there=select(four([&](const Touching&q){return q.count>i?1.f:0.f;})>none_,F4(1.f),none_);const V3x4 a=pa[i]=vec([&](const Touching&q){return q.at[i].a;}),b=pb[i]=vec([&](const Touching&q){return q.at[i].b;});
  // A round thing that rolls does not turn the place away under it: its axis moves, and the place stays below.
  o.ca=a-r.n*four([&](const Touching&q){return q.at[i].ra;});o.cb=b+r.n*four([&](const Touching&q){return q.at[i].rb;});const F4 gap=four([&](const Touching&q){return q.at[i].gap;});o.now=gap;o.gap=gap-dot(o.cb-o.ca,r.n);
  o.a=cross(a,r.n);o.b=cross(b,r.n);o.ia=r.iia*o.a;o.ib=r.iib*o.b;o.mn=oneOver(im+dot(o.a,o.ia)+dot(o.b,o.ib))*there;
  o.jn=four([&](const Touching&q){return q.at[i].jn;})*there;o.top=none_;o.came=dot(B.v-A.v,r.n)+dot(o.b,B.w)-dot(o.a,A.w);
  // The middle of what they carried in the last step, or of all places if they are new. While they are still apart both
  // are pushed in one place halfway, or their pushes would turn the pair as a whole.
  const F4 k=(o.jn+F4(1e-6f))*there;all_+=k;const V3x4 off=r.n*select(gap>F4(.004f),gap*F4(.5f),none_);r.ma+=(a+off)*k;r.mb+=(b-off)*k;
 }
 const F4 one=oneOver(all_);r.ma=r.ma*one;r.mb=r.mb*one;for(i32 i=0;i<count;i++)r.at[i].arm=length(pa[i]-r.ma);
 r.ta=cross(r.ma,r.t);r.tb=cross(r.mb,r.t);r.sa=cross(r.ma,r.s);r.sb=cross(r.mb,r.s);r.ita=r.iia*r.ta;r.itb=r.iib*r.tb;r.isa=r.iia*r.sa;r.isb=r.iib*r.sb;
 r.mt=oneOver(im+dot(r.ta,r.ita)+dot(r.tb,r.itb));r.ms=oneOver(im+dot(r.sa,r.isa)+dot(r.sb,r.isb));
 {const V3x4 j=vec([](const Touching&q){return q.rubbing;});r.jt=dot(j,r.t);r.js=dot(j,r.s);}
 r.ina=r.iia*r.n;r.inb=r.iib*r.n;r.mTwist=oneOver(dot(r.n,r.ina+r.inb));r.gn=r.gt=r.gs=none_;
 if(r.rolls)r.mRoll=inverse({r.iia.xx+r.iib.xx,r.iia.yy+r.iib.yy,r.iia.zz+r.iib.zz,r.iia.xy+r.iib.xy,r.iia.xz+r.iib.xz,r.iia.yz+r.iib.yz});
}
EQ_INLINE void rubBoth(const Row4&r,Pace4&A,Pace4&B,F4 x,F4 y){const V3x4 p=r.t*x+r.s*y;A.v-=p*r.ima;B.v+=p*r.imb;A.w-=r.ita*x+r.isa*y;B.w+=r.itb*x+r.isb*y;}
EQ_INLINE void pushBoth(const Row4&r,const Row4::One&o,Pace4&A,Pace4&B,F4 j){A.v-=r.n*(j*r.ima);B.v+=r.n*(j*r.imb);A.w-=o.ia*j;B.w+=o.ib*j;}
static void warm(const Row4&r,Live*live){
 Pace4 A,B;A.take(live,r.a);B.take(live,r.b);
 for(i32 i=0;i<r.count;i++)pushBoth(r,r.at[i],A,B,r.at[i].jn);
 if(r.rubs)rubBoth(r,A,B,r.jt,r.js);
 if(r.twists){A.w-=r.ina*r.twisting;B.w+=r.inb*r.twisting;}if(r.rolls){A.w-=r.iia*r.rolling;B.w+=r.iib*r.rolling;}
 A.give(live,r.a);B.give(live,r.b);
}
template<bool pushes>static void solve(Row4&r,Live*live,f32 rate_,const Rules&u,bool turned){
 Pace4 A,B;A.take(live,r.a);B.take(live,r.b);const F4 none_=F4::zero(),rate(rate_);F4 load=none_;
 if(!pushes){
  // How far apart the places are by now. The next slice begins with that, too.
  V3x4 dp,qa,qb;F4 wa,wb,s;
  {F4 p=F4::load(&live[r.b[0]].dp.x)-F4::load(&live[r.a[0]].dp.x),q=F4::load(&live[r.b[1]].dp.x)-F4::load(&live[r.a[1]].dp.x),e=F4::load(&live[r.b[2]].dp.x)-F4::load(&live[r.a[2]].dp.x);s=F4::load(&live[r.b[3]].dp.x)-F4::load(&live[r.a[3]].dp.x);transpose(p,q,e,s);dp={p,q,e};}
  const auto four=[&](const i32*i,V3x4&q_,F4&w){F4 p=F4::load(&live[i[0]].dq.x),q=F4::load(&live[i[1]].dq.x),e=F4::load(&live[i[2]].dq.x),f=F4::load(&live[i[3]].dq.x);transpose(p,q,e,f);q_={p,q,e};w=f;};four(r.a,qa,wa);four(r.b,qb,wb);
  for(i32 i=0;i<r.count;i++){Row4::One&o=r.at[i];o.now=o.gap+dot(dp+turn(qb,wb,o.cb)-turn(qa,wa,o.ca),r.n);}
 }
 // The corners from both ends in turn as well, or a tower leans to where it is always asked first.
 for(i32 e=0;e<r.count;e++){
  Row4::One&o=r.at[turned?r.count-1-e:e];const B4 apart_=o.now>none_;const F4 v=dot(B.v-A.v,r.n)+dot(o.b,B.w)-dot(o.a,A.w),had=o.jn;
  if(pushes){
   const F4 bias=select(apart_,o.now*rate,max(r.bias*min(none_,o.now+F4(u.slop)),F4(-u.fastest))),scale=select(apart_,F4(1.f),r.scale),ease=select(apart_,none_,r.ease);
   o.jn=max(none_,had-o.mn*scale*(v+bias)-ease*had);
  }else o.jn=max(none_,had-o.mn*(v+select(apart_,o.now*rate,none_)));
  o.top=max(o.top,o.jn);load+=o.jn;pushBoth(r,o,A,B,o.jn-had);
 }
 if(r.rolls){
  const V3x4 had=r.rolling;V3x4 p=had-r.mRoll*(B.w-A.w);const F4 l=length(p),cap=r.roll*load;p=p*select(l>cap,cap/max(l,F4(1e-20f)),F4(1.f));r.rolling=p;p=p-had;A.w-=r.iia*p;B.w+=r.iib*p;
 }
 if(r.twists){
  F4 cap=r.twist*load;for(i32 i=0;i<r.count;i++)cap+=r.rub*r.at[i].jn*r.at[i].arm;
  const F4 had=r.twisting;r.twisting=min(max(had-r.mTwist*dot(B.w-A.w,r.n),-cap),cap);const F4 j=r.twisting-had;A.w-=r.ina*j;B.w+=r.inb*j;
 }
 if(r.rubs){
  const V3x4 v=B.v-A.v-r.drift;
  const F4 x=r.jt-r.mt*(dot(v,r.t)+dot(r.tb,B.w)-dot(r.ta,A.w)),y=r.js-r.ms*(dot(v,r.s)+dot(r.sb,B.w)-dot(r.sa,A.w));const F4 cap=r.rub*load,l=sqrt(x*x+y*y),k=select(l>cap,cap/max(l,F4(1e-20f)),F4(1.f));
  const F4 p=x*k,q=y*k;rubBoth(r,A,B,p-r.jt,q-r.js);r.jt=p;r.js=q;
 }
 if(!pushes){r.gn+=load;r.gt+=r.jt;r.gs+=r.js;}
 A.give(live,r.a);B.give(live,r.b);
}
static void rebound(Row4&r,Live*live,f32 from){
 if(!r.bounces)return;Pace4 A,B;A.take(live,r.a);B.take(live,r.b);const F4 none_=F4::zero();
 for(i32 i=0;i<r.count;i++){
  Row4::One&o=r.at[i];const B4 does=(o.came<=F4(-from))&(o.top>none_)&(r.bounce>none_);if(!any(does))continue;
  const F4 v=dot(B.v-A.v,r.n)+dot(o.b,B.w)-dot(o.a,A.w),had=o.jn;o.jn=select(does,max(none_,had-o.mn*(v+r.bounce*o.came)),had);pushBoth(r,o,A,B,o.jn-had);o.top=max(o.top,o.jn);r.gn+=o.jn-had;
 }
 A.give(live,r.a);B.give(live,r.b);
}
static void finish(const Row4&r,Touching*touch){
 const V3x4 rub=r.t*r.jt+r.s*r.js,got=r.n*r.gn+r.t*r.gt+r.s*r.gs;
 for(i32 k=0;k<r.lanes;k++){Touching&t=touch[r.touch[k]];const auto of=[&](const V3x4&v){return V3{v.x[k],v.y[k],v.z[k]};};t.rubbing=of(rub);t.rolling=of(r.rolling);t.twisting=r.twisting[k];t.given=of(got);
  for(i32 i=0;i<t.count;i++){Held&p=t.at[i];const Row4::One&o=r.at[i];const f32 top=o.top[k];p.jn=o.jn[k];p.struck=p.top==0&&top>0?-o.came[k]:0;p.top=top;}}
}
// Touches are put into colours: within one colour no moving body comes twice. Four of a colour go together.
struct Colours{
 static constexpr i32 many=64;i32 open[many];u64*used;Row4*row;i32 rows=0,room;
 Colours(Row4*r,i32 room_,u64*u,i32 bodies):used(u),row(r),room(room_){for(i32&o:open)o=none;for(i32 i=0;i<bodies;i++)used[i]=0;}
 bool put(i32 a,i32 b,bool freeA,bool freeB,i32 touch){
  const u64 taken=(freeA?used[a]:0)|(freeB?used[b]:0);i32 c=none;if(~taken)c=__builtin_ctzll(~taken);
  i32 k=c==none?none:open[c];
  if(k==none){if(rows==room)return false;k=rows++;row[k].lanes=0;}
  Row4&r=row[k];r.a[r.lanes]=a;r.b[r.lanes]=b;r.touch[r.lanes++]=touch;
  if(c!=none){open[c]=r.lanes==4?none:k;const u64 bit=1ull<<c;if(freeA)used[a]|=bit;if(freeB)used[b]|=bit;}
  return true;
 }
};
static void force(Live&b,V3 gravity,f32 h,f32 top,f32 topSpin){
 if(!b.free)return;
 b.v+=(gravity+b.force*b.im)*h;b.w+=(b.ii*b.turn)*h;
 b.v*=1/(1+h*b.drag);b.w*=1/(1+h*b.spinDrag);
 const f32 vv=size2(b.v);if(vv>top*top)b.v*=top/root(vv);const f32 ww=size2(b.w);if(ww>topSpin*topSpin)b.w*=topSpin/root(ww);
}
// A long thing that spins freely keeps its angular momentum and not its turning. So the turning is worked out anew
// from it halfway through the slice and at its end.
static void moveOn(Live&b,f32 h){
 b.dp+=b.v*h;
 if(!b.free||size2(b.w)<1e-4f){b.dq=spin(b.dq,b.w*h);return;}
 const Quat own=b.q*b.axes,q=b.dq*own;const V3 l=turn(q,mul(unturn(q,b.w),b.moment)),one{1/b.moment.x,1/b.moment.y,1/b.moment.z};
 const auto turning=[&](Quat d){const Quat p=d*own;return turn(p,mul(unturn(p,l),one));};
 b.dq=spin(b.dq,turning(spin(b.dq,b.w*(.5f*h)))*h);b.w=turning(b.dq);
}

void World::solve(f32 dt){
 const Rules&u=h->rules;const i32 slices=most(1,u.slices);const f32 s=dt/(f32)slices,rate=1/s;
 // live[0] is everything that does not move.
 live[0]={};live[0].dq=still;i32 n=1;
 for(i32 i=0;i<h->bodyTop;i++){above[i]=0;if(!body[i].used||body[i].role==Role::Fixed||body[i].nest!=none)continue;
  Body&b=body[i];Live&l=live[n];above[i]=n++;const Quat q=b.at.q*b.axes;const M3 m=matrix(q);
  l={};l.v=b.v;l.w=b.w;l.dq=still;l.c=b.c;l.q=b.at.q;l.axes=b.axes;l.free=b.role==Role::Free;
  if(l.free){l.im=b.im;l.ii=m*diagonal(b.ii)*flip(m);l.moment={1/b.ii.x,1/b.ii.y,1/b.ii.z};l.force=b.push;l.turn=b.turn;l.drag=b.drag;l.spinDrag=b.spinDrag;l.fall=b.fall;}
 }
 i32 touches=0,places=0;Colours colours(row,rowRoom,colour,n);
 for(i32 i=0;i<h->pairTop;i++){
  const Pair&p=pair[i];if(!p.used||!p.on||p.feels)continue;const i32 a=above[part[p.a].body],b=above[part[p.b].body];if(!(live[a].free||live[b].free))continue;
  for(i32 k=p.first;k!=none;k=touch[k].next)if(touch[k].count){if(colours.put(a,b,live[a].im>0,live[b].im>0,k)){touches++;places+=touch[k].count;}else h->count.lost++;}
 }
 rows=colours.rows;for(i32 i=0;i<rows;i++)begin(row[i],touch,live,u,s);
 JointRow*const jr=jointRow;i32 joints=0;
 for(i32 i=0;i<h->jointTop;i++){Joint&j=joint[i];if(!j.used)continue;const i32 a=above[j.a],b=above[j.b];if(!(live[a].free||live[b].free))continue;JointRow&r=jointRow[joints++];r.joint=i;r.a=a;r.b=b;ready(j,*this,r,live,s);j.pull=j.twist=0;}
 h->count.touches=touches;h->count.joints=joints;h->count.awake=n-1;h->count.places=places;
 for(i32 k=0;k<slices;k++){
  // From both ends in turn, or one side of a pole that lies in two cups would be favoured.
  const bool turned=k&1;
  for(i32 i=1;i<n;i++)force(live[i],u.gravity*live[i].fall,s,u.topSpeed,u.topSpin);
  for(i32 i=0;i<joints;i++)warm(joint[jr[i].joint],jr[i],live);
  for(i32 i=0;i<rows;i++)warm(row[i],live);
  for(i32 i=0;i<joints;i++){JointRow&r=jr[turned?joints-1-i:i];eq::phys::solve(joint[r.joint],r,live,s,true);}
  for(i32 i=0;i<rows;i++)eq::phys::solve<true>(row[turned?rows-1-i:i],live,rate,u,turned);
  for(i32 i=1;i<n;i++)moveOn(live[i],s);
  for(i32 i=0;i<joints;i++){JointRow&r=jr[turned?i:joints-1-i];eq::phys::solve(joint[r.joint],r,live,s,false);}
  for(i32 i=0;i<rows;i++)eq::phys::solve<false>(row[turned?i:rows-1-i],live,rate,u,!turned);
  for(i32 i=0;i<joints;i++){Joint&j=joint[jr[i].joint];
   const f32 f=(size(j.jAlong+j.jMove+j.jLowA-j.jHighA)+positive(j.jLine-j.jLineHigh))*rate,t=size(j.jAbout+j.jTurn+j.jLowB-j.jHighB)*rate;j.pull=most(j.pull,f);j.twist=most(j.twist,t);
   if(f>j.breaks||t>j.breaksTurn)j.broken=true;
  }
 }
 for(i32 i=0;i<rows;i++)rebound(row[i],live,u.springs);
 for(i32 i=0;i<rows;i++)finish(row[i],touch);
 for(i32 i=0;i<h->bodyTop;i++)if(above[i]>0){
  Body&b=body[i];const Live&l=live[above[i]];b.v=l.v;b.w=l.w;b.push=b.turn={0,0,0};b.c=l.c+l.dp;b.at.q=unit(l.dq*l.q);b.at.p=b.c-turn(b.at.q,b.middle);
 }
}
}
