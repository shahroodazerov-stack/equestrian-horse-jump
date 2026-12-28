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
static void begin(Row&r,const Touching&t,const Live*live,const Rules&u,f32 h){
 const Live&a=live[r.a];const Live&b=live[r.b];r.n=t.n;beside(t.n,r.t,r.s);r.rub=t.rub;r.bounce=t.bounce;r.roll=t.roll;r.twist=t.twist;r.drift=t.drift;r.count=t.count;
 // What stands on something fixed may be pushed out of it harder than out of another free thing.
 const f32 hz=t.soft>0?t.soft:least((a.im==0||b.im==0?2:1)*u.hertz,.25f/h);const Soft s=softOf(least(hz,.25f/h),t.soft>0?1:u.damping,h);r.bias=s.bias;r.scale=s.scale;r.ease=s.ease;
 for(i32 i=0;i<t.count;i++){
  const Held&p=t.at[i];Row::One&o=r.at[i];o.a=p.a;o.b=p.b;
  // A round thing that rolls does not turn the place away under it: its axis moves, and the place stays below.
  o.ca=p.a-t.n*p.ra;o.cb=p.b+t.n*p.rb;o.gap=p.gap-dot(o.cb-o.ca,t.n);
  const auto one=[&](V3 x){const f32 k=yields(a,p.a,x)+yields(b,p.b,x);return k>0?1/k:0.f;};
  o.mn=one(r.n);o.jn=p.jn;o.top=0;o.came=dot(speed(b,p.b)-speed(a,p.a),r.n);
 }
 // The middle of what they carried in the last step, or of all places if they are new.
 f32 all=0;r.ma=r.mb={0,0,0};for(i32 i=0;i<t.count;i++){const f32 k=t.at[i].jn+1e-6f;all+=k;
  // While they are still apart both are pushed in one place halfway, or their pushes would turn the pair as a whole.
  const V3 off=t.at[i].gap>.004f?t.n*(.5f*t.at[i].gap):V3{0,0,0};r.ma+=(t.at[i].a+off)*k;r.mb+=(t.at[i].b-off)*k;}
 if(all>0){r.ma*=1/all;r.mb*=1/all;}
 for(i32 i=0;i<t.count;i++)r.at[i].arm=apart(r.at[i].a,r.ma);
 {const f32 x=yields(a,r.ma,r.t)+yields(b,r.mb,r.t),y=yields(a,r.ma,r.s)+yields(b,r.mb,r.s);r.mt=x>0?1/x:0;r.ms=y>0?1/y:0;}
 r.jt=dot(t.rubbing,r.t);r.js=dot(t.rubbing,r.s);
 r.rolling=t.rolling;r.twisting=t.twisting;r.given={0,0,0};
 {const M3 ii=(a.im>0?a.ii:M3{})+(b.im>0?b.ii:M3{});if(r.roll>0)r.mRoll=inverse(ii);const f32 k=dot(r.n,ii*r.n);r.mTwist=k>0?1/k:0;}
}
static void warm(Row&r,Live*live){
 Live&a=live[r.a];Live&b=live[r.b];
 for(i32 i=0;i<r.count;i++){Row::One&o=r.at[i];const V3 p=r.n*o.jn;kick(a,o.a,-p);kick(b,o.b,p);}
 const V3 p=r.t*r.jt+r.s*r.js;kick(a,r.ma,-p);kick(b,r.mb,p);turnBoth(a,b,r.rolling+r.n*r.twisting);
}
static void solve(Row&r,Live*live,f32 rate,bool pushes,const Rules&u){
 Live&a=live[r.a];Live&b=live[r.b];f32 load=0;
 const V3 dp=b.dp-a.dp;
 for(i32 i=0;i<r.count;i++){
  Row::One&o=r.at[i];
  // How far apart the two places are by now.
  const f32 gap=o.gap+dot(dp+turn(b.dq,o.cb)-turn(a.dq,o.ca),r.n);
  f32 bias=0,scale=1,ease=0;
  if(gap>0)bias=gap*rate;else if(pushes){bias=most(r.bias*least(0.f,gap+u.slop),-u.fastest);scale=r.scale;ease=r.ease;}
  const f32 v=dot(speed(b,o.b)-speed(a,o.a),r.n),had=o.jn;
  o.jn=most(0.f,had-o.mn*scale*(v+bias)-ease*had);o.top=most(o.top,o.jn);load+=o.jn;
  const V3 p=r.n*(o.jn-had);kick(a,o.a,-p);kick(b,o.b,p);
 }
 if(r.roll>0){
  const V3 had=r.rolling;V3 p=had-r.mRoll*(b.w-a.w);const f32 l=size(p),cap=r.roll*load;if(l>cap)p=l>0?p*(cap/l):V3{0,0,0};r.rolling=p;turnBoth(a,b,p-had);
 }
 if(r.rub>0||r.twist>0){
  f32 cap=r.twist*load;for(i32 i=0;i<r.count;i++)cap+=r.rub*r.at[i].jn*r.at[i].arm;
  const f32 had=r.twisting;r.twisting=within(had-r.mTwist*dot(b.w-a.w,r.n),-cap,cap);turnBoth(a,b,r.n*(r.twisting-had));
 }
 if(r.rub>0){
  const V3 v=speed(b,r.mb)-speed(a,r.ma)-r.drift;
  f32 x=r.jt-r.mt*dot(v,r.t),y=r.js-r.ms*dot(v,r.s);const f32 cap=r.rub*load,l=root(x*x+y*y);if(l>cap){const f32 k=l>0?cap/l:0;x*=k;y*=k;}
  const V3 p=r.t*(x-r.jt)+r.s*(y-r.js);r.jt=x;r.js=y;kick(a,r.ma,-p);kick(b,r.mb,p);
 }
}
static void rebound(Row&r,Live*live,f32 from){
 if(r.bounce<=0)return;Live&a=live[r.a];Live&b=live[r.b];
 for(i32 i=0;i<r.count;i++){
  Row::One&o=r.at[i];if(o.came>-from||o.top==0)continue;
  const f32 v=dot(speed(b,o.b)-speed(a,o.a),r.n),had=o.jn;o.jn=most(0.f,had-o.mn*(v+r.bounce*o.came));const V3 p=r.n*(o.jn-had);kick(a,o.a,-p);kick(b,o.b,p);o.top=most(o.top,o.jn);r.given+=p;
 }
}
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
 rows=0;
 for(i32 i=0;i<h->pairTop;i++){
  const Pair&p=pair[i];if(!p.used||!p.on||p.feels)continue;const i32 a=above[part[p.a].body],b=above[part[p.b].body];if(!(live[a].free||live[b].free))continue;
  for(i32 k=p.first;k!=none;k=touch[k].next)if(touch[k].count){Row&r=row[rows++];r.a=a;r.b=b;r.touch=k;begin(r,touch[k],live,u,s);}
 }
 JointRow*jr=(JointRow*)(void*)(row+rows);i32 joints=0;
 for(i32 i=0;i<h->jointTop;i++){Joint&j=joint[i];if(!j.used)continue;const i32 a=above[j.a],b=above[j.b];if(!(live[a].free||live[b].free))continue;JointRow&r=jr[joints++];r.joint=i;r.a=a;r.b=b;ready(j,*this,r,live,s);j.pull=j.twist=0;}
 h->count.touches=rows;h->count.joints=joints;h->count.awake=n-1;i32 places=0;for(i32 i=0;i<rows;i++)places+=row[i].count;h->count.places=places;
 for(i32 k=0;k<slices;k++){
  // From both ends in turn, or one side of a pole that lies in two cups would be favoured.
  const bool turned=k&1;
  for(i32 i=1;i<n;i++)force(live[i],u.gravity*live[i].fall,s,u.topSpeed,u.topSpin);
  for(i32 i=0;i<joints;i++)warm(joint[jr[i].joint],jr[i],live);
  for(i32 i=0;i<rows;i++)warm(row[i],live);
  for(i32 i=0;i<joints;i++){JointRow&r=jr[turned?joints-1-i:i];eq::phys::solve(joint[r.joint],r,live,s,true);}
  for(i32 i=0;i<rows;i++)eq::phys::solve(row[turned?rows-1-i:i],live,rate,true,u);
  for(i32 i=1;i<n;i++)moveOn(live[i],s);
  for(i32 i=0;i<joints;i++){JointRow&r=jr[turned?i:joints-1-i];eq::phys::solve(joint[r.joint],r,live,s,false);}
  for(i32 i=0;i<rows;i++)eq::phys::solve(row[turned?i:rows-1-i],live,rate,false,u);
  for(i32 i=0;i<rows;i++){Row&r=row[i];f32 load=0;for(i32 e=0;e<r.count;e++)load+=r.at[e].jn;r.given+=r.n*load+r.t*r.jt+r.s*r.js;}
  for(i32 i=0;i<joints;i++){Joint&j=joint[jr[i].joint];
   const f32 f=(size(j.jAlong+j.jMove+j.jLowA-j.jHighA)+positive(j.jLine-j.jLineHigh))*rate,t=size(j.jAbout+j.jTurn+j.jLowB-j.jHighB)*rate;j.pull=most(j.pull,f);j.twist=most(j.twist,t);
   if(f>j.breaks||t>j.breaksTurn)j.broken=true;
  }
 }
 for(i32 i=0;i<rows;i++)rebound(row[i],live,u.springs);
 for(i32 i=0;i<rows;i++){
  const Row&r=row[i];Touching&t=touch[r.touch];t.rubbing=r.t*r.jt+r.s*r.js;t.rolling=r.rolling;t.twisting=r.twisting;t.given=r.given;
  for(i32 k=0;k<r.count;k++){Held&p=t.at[k];const Row::One&o=r.at[k];p.jn=o.jn;p.struck=p.top==0&&o.top>0?-o.came:0;p.top=o.top;}
 }
 for(i32 i=0;i<h->bodyTop;i++)if(above[i]>0){
  Body&b=body[i];const Live&l=live[above[i]];b.v=l.v;b.w=l.w;b.push=b.turn={0,0,0};b.c=l.c+l.dp;b.at.q=unit(l.dq*l.q);b.at.p=b.c-turn(b.at.q,b.middle);
 }
}
}
