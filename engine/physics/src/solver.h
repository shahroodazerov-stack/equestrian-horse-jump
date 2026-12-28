// The inside of World::solve. Not for anybody else.
#pragma once
#include "physics/dynamics/world.h"
#include "physics/dynamics/joint.h"
namespace eq::phys{
// A body while the slices of a step run over it. The first four rows are what a touch asks for, four bodies at once.
struct alignas(16) Live{
 V3 v;f32 im;V3 w;f32 _w=0;V3 dp;f32 _dp=0;Quat dq; // dp, dq: how far it has come since the step began
 M3 ii;                                // in the world, at the start
 V3 c;Quat q;V3 local;Quat axes;V3 moment;// for the turning of a long thing about a short axis
 V3 force,turn;f32 drag,spinDrag,fall;bool free;
};
// Four touches that have no moving body in common, so they can be worked out side by side (Catto, "SIMD matters", 2024).
struct S3x4{F4 xx,yy,zz,xy,xz,yz;};      // symmetric
struct Row4{
 i32 a[4],b[4],touch[4];i32 count,lanes;bool rolls,twists,rubs,bounces;
 V3x4 n,t,s;F4 ima,imb;S3x4 iia,iib;F4 rub,bounce,roll,twist,bias,scale,ease;
 V3x4 drift,rolling;F4 twisting,mTwist;S3x4 mRoll;
 V3x4 ma,mb,ta,tb,sa,sb,ita,itb,isa,isb;F4 mt,ms,jt,js; // rubbing acts in one place, the middle of the load. In each place by itself the
                                       // pushes could pull against each other for ever and hold nothing
 V3x4 ina,inb;F4 gn,gt,gs;             // what it gave in the whole step
 struct One{V3x4 a,b,ia,ib,ca,cb;F4 gap,now,mn,jn,came,top,arm;}at[4];// a, b: the arm across n, and ia, ib what a push there turns
};
struct Soft{f32 bias,scale,ease;};// speed for each metre, share of the mass, share of the old push that is given back
inline Soft softOf(f32 hertz,f32 damping,f32 h){
 if(hertz<=0)return {0,1,0};const f32 o=tau*hertz,a=2*damping+h*o,b=h*o*a,c=1/(1+b);return {o/a,b*c,c};
}
EQ_INLINE V3 speed(const Live&b,V3 r){return b.v+cross(b.w,r);}
EQ_INLINE void kick(Live&b,V3 r,V3 j){if(b.im==0)return;b.v+=j*b.im;b.w+=b.ii*cross(r,j);}
EQ_INLINE f32 yields(const Live&b,V3 r,V3 n){if(b.im==0)return 0;const V3 c=cross(r,n);return b.im+dot(c,b.ii*c);}
struct JointRow;
void ready(Joint&j,const World&w,JointRow&r,Live*live,f32 h);
void solve(Joint&j,JointRow&r,Live*live,f32 h,bool pushes);
void warm(Joint&j,JointRow&r,Live*live);
struct JointRow{
 i32 joint,a,b;V3 ra,rb,way;Quat qa,qb;Soft hard;// ra, rb: to the frames from both middles. way: from one middle to the other, for what is fixed has no place of its own in Live. qa, qb: turns of the frames at the start
 // As they are in this slice.
 V3 x[3],arm,rb1;V3 off,angle;M3 mPoint,mTurn;V3 mAlong,mAbout;V3 line;f32 far,mLine,pace;V3 twistAxis;
};
}
