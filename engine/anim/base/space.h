// Places, turns and frames: one of each for skeletons, and four beside each other for whatever has
// many corners. Turns are unit quaternions x y z w, frames are three columns and a place, as the
// matrices of three.js are, so the page's own numbers can be read without turning them round.
#pragma once
#include "wave.h"
namespace eq::anim{
struct V3{float x,y,z;};
ANIM_INLINE V3 operator+(V3 a,V3 b){return {a.x+b.x,a.y+b.y,a.z+b.z};}
ANIM_INLINE V3 operator-(V3 a,V3 b){return {a.x-b.x,a.y-b.y,a.z-b.z};}
ANIM_INLINE V3 operator-(V3 a){return {-a.x,-a.y,-a.z};}
ANIM_INLINE V3 operator*(V3 a,float s){return {a.x*s,a.y*s,a.z*s};}
ANIM_INLINE V3&operator+=(V3&a,V3 b){a=a+b;return a;}
ANIM_INLINE V3&operator-=(V3&a,V3 b){a=a-b;return a;}
ANIM_INLINE float dot(V3 a,V3 b){return a.x*b.x+a.y*b.y+a.z*b.z;}
ANIM_INLINE V3 cross(V3 a,V3 b){return {a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
ANIM_INLINE float size2(V3 a){return dot(a,a);}
ANIM_INLINE float size(V3 a){return sqrt1(dot(a,a));}
ANIM_INLINE V3 unit(V3 a,V3 otherwise={0,1,0}){const float l=size(a);return l>1e-9f?a*(1/l):otherwise;}
ANIM_INLINE V3 mix(V3 a,V3 b,float t){return a+(b-a)*t;}
// Any direction square to this one, always the same for the same input.
ANIM_INLINE V3 square(V3 a){return abs1(a.x)<.57f?unit(cross(a,V3{1,0,0})):unit(cross(a,V3{0,1,0}));}

struct Q{float x,y,z,w;};
ANIM_INLINE Q operator*(Q a,Q b){return {a.w*b.x+a.x*b.w+a.y*b.z-a.z*b.y,a.w*b.y-a.x*b.z+a.y*b.w+a.z*b.x,a.w*b.z+a.x*b.y-a.y*b.x+a.z*b.w,a.w*b.w-a.x*b.x-a.y*b.y-a.z*b.z};}
ANIM_INLINE Q back(Q a){return {-a.x,-a.y,-a.z,a.w};}
ANIM_INLINE float dot(Q a,Q b){return a.x*b.x+a.y*b.y+a.z*b.z+a.w*b.w;}
ANIM_INLINE Q unit(Q a){const float l=sqrt1(dot(a,a));if(l<1e-12f)return {0,0,0,1};const float s=1/l;return {a.x*s,a.y*s,a.z*s,a.w*s};}
ANIM_INLINE V3 turned(Q q,V3 v){const V3 u{q.x,q.y,q.z},t=cross(u,v)*2.f;return v+t*q.w+cross(u,t);}
ANIM_INLINE Q about(V3 axis,float angle){const float h=.5f*angle,s=sin1(h);return {axis.x*s,axis.y*s,axis.z*s,cos1(h)};}
// The shortest turn from one direction to another, both of length one.
ANIM_INLINE Q between(V3 a,V3 b){
 const float d=dot(a,b);if(d<-.999999f){const V3 s=square(a);return {s.x,s.y,s.z,0};}
 const V3 c=cross(a,b);return unit(Q{c.x,c.y,c.z,1+d});
}
// Along the shorter way, evenly enough for less than a right angle, and always of length one.
ANIM_INLINE Q mixed(Q a,Q b,float t){const float s=dot(a,b)<0?-t:t,u=1-t;return unit(Q{a.x*u+b.x*s,a.y*u+b.y*s,a.z*u+b.z*s,a.w*u+b.w*s});}
ANIM_INLINE Q slerp(Q a,Q b,float t){
 float d=dot(a,b);const float sign=d<0?-1.f:1.f;d*=sign;if(d>.9995f)return mixed(a,b,t);
 const float th=acos1(d),s=1/sin1(th),u=sin1((1-t)*th)*s,v=sin1(t*th)*s*sign;return unit(Q{a.x*u+b.x*v,a.y*u+b.y*v,a.z*u+b.z*v,a.w*u+b.w*v});
}
// A turn as a vector: along its axis, as long as its angle. And back.
ANIM_INLINE V3 logQ(Q q){if(q.w<0)q={-q.x,-q.y,-q.z,-q.w};const float s=sqrt1(q.x*q.x+q.y*q.y+q.z*q.z);const float k=s<1e-6f?2.f:2*atan21(s,q.w)/s;return {q.x*k,q.y*k,q.z*k};}
ANIM_INLINE Q expQ(V3 v){const float a=size(v);if(a<1e-6f)return unit(Q{.5f*v.x,.5f*v.y,.5f*v.z,1});const float s=sin1(.5f*a)/a;return {v.x*s,v.y*s,v.z*s,cos1(.5f*a)};}
// What of a turn goes round this axis, and what is left before it: q = swing * twist.
struct Parts{Q swing,twist;};
ANIM_INLINE Parts parts(Q q,V3 axis){const float d=q.x*axis.x+q.y*axis.y+q.z*axis.z;const Q t=unit(Q{axis.x*d,axis.y*d,axis.z*d,q.w});return {q*back(t),t};}

// A frame as three columns and a place. Need not be free of scale or shear.
struct Frame{V3 x,y,z,at;};
ANIM_INLINE V3 to(const Frame&m,V3 p){return m.x*p.x+m.y*p.y+m.z*p.z+m.at;}
ANIM_INLINE V3 toward(const Frame&m,V3 d){return m.x*d.x+m.y*d.y+m.z*d.z;}
ANIM_INLINE Frame operator*(const Frame&a,const Frame&b){return {toward(a,b.x),toward(a,b.y),toward(a,b.z),to(a,b.at)};}
ANIM_INLINE Frame frame(Q q,V3 at){
 const float x=q.x+q.x,y=q.y+q.y,z=q.z+q.z,xx=q.x*x,yy=q.y*y,zz=q.z*z,xy=q.x*y,xz=q.x*z,yz=q.y*z,wx=q.w*x,wy=q.w*y,wz=q.w*z;
 return {{1-yy-zz,xy+wz,xz-wy},{xy-wz,1-xx-zz,yz+wx},{xz+wy,yz-wx,1-xx-yy},at};
}
ANIM_INLINE Frame inverse(const Frame&m){
 const V3 a=cross(m.y,m.z),b=cross(m.z,m.x),c=cross(m.x,m.y);const float d=1/dot(m.x,a);
 const V3 x{a.x*d,b.x*d,c.x*d},y{a.y*d,b.y*d,c.y*d},z{a.z*d,b.z*d,c.z*d};return {x,y,z,-(x*m.at.x+y*m.at.y+z*m.at.z)};
}
ANIM_INLINE Q turnOf(const Frame&m){
 const V3 x=unit(m.x),z=unit(cross(x,m.y)),y=cross(z,x);const float t=x.x+y.y+z.z;Q q;
 if(t>0){const float s=sqrt1(t+1)*2;q={(y.z-z.y)/s,(z.x-x.z)/s,(x.y-y.x)/s,.25f*s};}
 else if(x.x>y.y&&x.x>z.z){const float s=sqrt1(1+x.x-y.y-z.z)*2;q={.25f*s,(y.x+x.y)/s,(z.x+x.z)/s,(y.z-z.y)/s};}
 else if(y.y>z.z){const float s=sqrt1(1+y.y-x.x-z.z)*2;q={(y.x+x.y)/s,.25f*s,(z.y+y.z)/s,(z.x-x.z)/s};}
 else{const float s=sqrt1(1+z.z-x.x-y.y)*2;q={(z.x+x.z)/s,(z.y+y.z)/s,.25f*s,(x.y-y.x)/s};}
 return unit(q);
}
// The sixteen numbers of a matrix of three.js.
ANIM_INLINE Frame read16(const float*m){return {{m[0],m[1],m[2]},{m[4],m[5],m[6]},{m[8],m[9],m[10]},{m[12],m[13],m[14]}};}
ANIM_INLINE void write16(float*m,const Frame&f){m[0]=f.x.x;m[1]=f.x.y;m[2]=f.x.z;m[3]=0;m[4]=f.y.x;m[5]=f.y.y;m[6]=f.y.z;m[7]=0;m[8]=f.z.x;m[9]=f.z.y;m[10]=f.z.z;m[11]=0;m[12]=f.at.x;m[13]=f.at.y;m[14]=f.at.z;m[15]=1;}

struct V34{F4 x,y,z;};
ANIM_INLINE V34 operator+(V34 a,V34 b){return {a.x+b.x,a.y+b.y,a.z+b.z};}
ANIM_INLINE V34 operator-(V34 a,V34 b){return {a.x-b.x,a.y-b.y,a.z-b.z};}
ANIM_INLINE V34 operator*(V34 a,F4 s){return {a.x*s,a.y*s,a.z*s};}
ANIM_INLINE F4 dot(V34 a,V34 b){return a.x*b.x+a.y*b.y+a.z*b.z;}
ANIM_INLINE V34 cross(V34 a,V34 b){return {a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
ANIM_INLINE F4 size4(V34 a){return sqrt4(dot(a,a));}
// Of length one. What has no length stays as it is.
ANIM_INLINE V34 unit(V34 a){const F4 l=size4(a);return a*(all(1.f)/pick(l==all(0.f),all(1.f),l));}
ANIM_INLINE V34 all(V3 a){return {all(a.x),all(a.y),all(a.z)};}
ANIM_INLINE V34 pick(I4 m,V34 a,V34 b){return {pick(m,a.x,b.x),pick(m,a.y,b.y),pick(m,a.z,b.z)};}
ANIM_INLINE V34 mix(V34 a,V34 b,F4 t){return a+(b-a)*t;}
// Four loose places, each three floats in a row, into lanes. Reads one float past each.
ANIM_INLINE V34 gather(const float*a,const float*b,const float*c,const float*d){F4 p=load(a),q=load(b),r=load(c),s=load(d);turn(p,q,r,s);return {p,q,r};}
}
