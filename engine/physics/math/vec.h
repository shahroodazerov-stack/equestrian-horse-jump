// Vectors, turns, matrices and boxes of the physics.
#pragma once
#include "../base.h"
namespace eq::phys{
struct V3{
 f32 x,y,z;
 EQ_INLINE f32 operator[](i32 i)const{return (&x)[i];}
 EQ_INLINE f32&operator[](i32 i){return (&x)[i];}
};
EQ_INLINE constexpr V3 operator+(V3 a,V3 b){return {a.x+b.x,a.y+b.y,a.z+b.z};}
EQ_INLINE constexpr V3 operator-(V3 a,V3 b){return {a.x-b.x,a.y-b.y,a.z-b.z};}
EQ_INLINE constexpr V3 operator-(V3 a){return {-a.x,-a.y,-a.z};}
EQ_INLINE constexpr V3 operator*(V3 a,f32 k){return {a.x*k,a.y*k,a.z*k};}
EQ_INLINE constexpr V3 operator*(f32 k,V3 a){return {a.x*k,a.y*k,a.z*k};}
EQ_INLINE constexpr V3 operator/(V3 a,f32 k){return a*(1/k);}
EQ_INLINE V3&operator+=(V3&a,V3 b){a=a+b;return a;}
EQ_INLINE V3&operator-=(V3&a,V3 b){a=a-b;return a;}
EQ_INLINE V3&operator*=(V3&a,f32 k){a=a*k;return a;}
EQ_INLINE constexpr bool operator==(V3 a,V3 b){return a.x==b.x&&a.y==b.y&&a.z==b.z;}
EQ_INLINE constexpr V3 mul(V3 a,V3 b){return {a.x*b.x,a.y*b.y,a.z*b.z};}
EQ_INLINE constexpr f32 dot(V3 a,V3 b){return a.x*b.x+a.y*b.y+a.z*b.z;}
EQ_INLINE constexpr V3 cross(V3 a,V3 b){return {a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
EQ_INLINE constexpr f32 size2(V3 a){return dot(a,a);}
EQ_INLINE f32 size(V3 a){return root(dot(a,a));}
EQ_INLINE f32 apart(V3 a,V3 b){return size(a-b);}
EQ_INLINE constexpr V3 least(V3 a,V3 b){return {least(a.x,b.x),least(a.y,b.y),least(a.z,b.z)};}
EQ_INLINE constexpr V3 most(V3 a,V3 b){return {most(a.x,b.x),most(a.y,b.y),most(a.z,b.z)};}
EQ_INLINE constexpr V3 positive(V3 a){return {positive(a.x),positive(a.y),positive(a.z)};}
EQ_INLINE constexpr V3 mix(V3 a,V3 b,f32 t){return a+(b-a)*t;}
// Length one, or `other` where there is no direction.
inline V3 unit(V3 a,V3 other={0,1,0}){const f32 l=dot(a,a);if(l<1e-24f)return other;return a*(1/root(l));}
inline V3 unit(V3 a,f32&length){const f32 l=dot(a,a);if(l<1e-24f){length=0;return {0,1,0};}length=root(l);return a*(1/length);}
// Two directions square to n and to each other: n = cross(s,t). Duff and others, 2017, without a branch
// that a small change of n could jump over except at n.z = 0.
inline void beside(V3 n,V3&s,V3&t){
 const f32 sign=n.z<0?-1.f:1.f,a=-1/(sign+n.z),b=n.x*n.y*a;
 s={1+sign*n.x*n.x*a,sign*b,-sign*n.x};t={b,sign+n.y*n.y*a,-n.y};
}
inline i32 widest(V3 a){a=positive(a);return a.x>=a.y&&a.x>=a.z?0:a.y>=a.z?1:2;}
inline bool finite(V3 a){return finite(a.x)&&finite(a.y)&&finite(a.z);}

struct Quat{f32 x,y,z,w;};
constexpr Quat still{0,0,0,1};
EQ_INLINE constexpr Quat operator*(Quat a,Quat b){
 return {a.w*b.x+a.x*b.w+a.y*b.z-a.z*b.y,a.w*b.y+a.y*b.w+a.z*b.x-a.x*b.z,a.w*b.z+a.z*b.w+a.x*b.y-a.y*b.x,a.w*b.w-a.x*b.x-a.y*b.y-a.z*b.z};
}
EQ_INLINE constexpr Quat back(Quat q){return {-q.x,-q.y,-q.z,q.w};}
EQ_INLINE constexpr f32 dot(Quat a,Quat b){return a.x*b.x+a.y*b.y+a.z*b.z+a.w*b.w;}
inline Quat unit(Quat q){const f32 l=dot(q,q);if(l<1e-24f)return still;const f32 k=1/root(l);return {q.x*k,q.y*k,q.z*k,q.w*k};}
EQ_INLINE constexpr V3 turn(Quat q,V3 v){const V3 u{q.x,q.y,q.z},t=cross(u,v)*2;return v+t*q.w+cross(u,t);}
EQ_INLINE constexpr V3 unturn(Quat q,V3 v){return turn(back(q),v);}
inline Quat about(V3 axis,f32 angle){const SinCos a=sincos(.5f*angle);return {axis.x*a.s,axis.y*a.s,axis.z*a.s,a.c};}
// The shortest turn that brings a onto b, both of length one.
inline Quat between(V3 a,V3 b){
 const f32 d=dot(a,b);if(d<-.999999f){V3 s,t;beside(a,s,t);return {s.x,s.y,s.z,0};}
 const V3 c=cross(a,b);return unit(Quat{c.x,c.y,c.z,1+d});
}
// q after it has turned with w for the time h.
EQ_INLINE Quat spin(Quat q,V3 w){
 const V3 k=w*.5f;const Quat d{k.x*q.w+k.y*q.z-k.z*q.y,k.y*q.w+k.z*q.x-k.x*q.z,k.z*q.w+k.x*q.y-k.y*q.x,-k.x*q.x-k.y*q.y-k.z*q.z};
 return unit(Quat{q.x+d.x,q.y+d.y,q.z+d.z,q.w+d.w});
}
// The turn as one vector: its axis times its angle, at most pi.
inline V3 asVector(Quat q){
 if(q.w<0)q={-q.x,-q.y,-q.z,-q.w};
 const f32 s=root(q.x*q.x+q.y*q.y+q.z*q.z);if(s<1e-7f)return {2*q.x,2*q.y,2*q.z};
 const f32 k=2*arctan(s,q.w)/s;return {q.x*k,q.y*k,q.z*k};
}
inline Quat mix(Quat a,Quat b,f32 t){const f32 s=dot(a,b)<0?-t:t,r=1-t;return unit(Quat{a.x*r+b.x*s,a.y*r+b.y*s,a.z*r+b.z*s,a.w*r+b.w*s});}

// Three columns.
struct M3{V3 a,b,c;};
EQ_INLINE constexpr V3 operator*(const M3&m,V3 v){return m.a*v.x+m.b*v.y+m.c*v.z;}
EQ_INLINE constexpr V3 under(const M3&m,V3 v){return {dot(m.a,v),dot(m.b,v),dot(m.c,v)};}// the transpose times v
EQ_INLINE constexpr M3 operator*(const M3&m,const M3&n){return {m*n.a,m*n.b,m*n.c};}
EQ_INLINE constexpr M3 operator+(const M3&m,const M3&n){return {m.a+n.a,m.b+n.b,m.c+n.c};}
EQ_INLINE constexpr M3 operator*(const M3&m,f32 k){return {m.a*k,m.b*k,m.c*k};}
EQ_INLINE constexpr M3 flip(const M3&m){return {{m.a.x,m.b.x,m.c.x},{m.a.y,m.b.y,m.c.y},{m.a.z,m.b.z,m.c.z}};}
EQ_INLINE constexpr M3 diagonal(V3 d){return {{d.x,0,0},{0,d.y,0},{0,0,d.z}};}
EQ_INLINE constexpr M3 skew(V3 v){return {{0,v.z,-v.y},{-v.z,0,v.x},{v.y,-v.x,0}};}
constexpr M3 unity{{1,0,0},{0,1,0},{0,0,1}};
EQ_INLINE constexpr M3 matrix(Quat q){
 const f32 x=q.x+q.x,y=q.y+q.y,z=q.z+q.z,xx=q.x*x,yy=q.y*y,zz=q.z*z,xy=q.x*y,xz=q.x*z,yz=q.y*z,wx=q.w*x,wy=q.w*y,wz=q.w*z;
 return {{1-(yy+zz),xy+wz,xz-wy},{xy-wz,1-(xx+zz),yz+wx},{xz+wy,yz-wx,1-(xx+yy)}};
}
inline Quat quat(const M3&m){
 const f32 t=m.a.x+m.b.y+m.c.z;Quat q;
 if(t>0){const f32 s=root(t+1)*2;q={(m.b.z-m.c.y)/s,(m.c.x-m.a.z)/s,(m.a.y-m.b.x)/s,.25f*s};}
 else if(m.a.x>m.b.y&&m.a.x>m.c.z){const f32 s=root(1+m.a.x-m.b.y-m.c.z)*2;q={.25f*s,(m.b.x+m.a.y)/s,(m.c.x+m.a.z)/s,(m.b.z-m.c.y)/s};}
 else if(m.b.y>m.c.z){const f32 s=root(1+m.b.y-m.a.x-m.c.z)*2;q={(m.b.x+m.a.y)/s,.25f*s,(m.c.y+m.b.z)/s,(m.c.x-m.a.z)/s};}
 else{const f32 s=root(1+m.c.z-m.a.x-m.b.y)*2;q={(m.c.x+m.a.z)/s,(m.c.y+m.b.z)/s,.25f*s,(m.a.y-m.b.x)/s};}
 return unit(q);
}
inline f32 determinant(const M3&m){return dot(m.a,cross(m.b,m.c));}
// What x is if m x = b. A matrix without a way back gives 0.
inline V3 solve(const M3&m,V3 b){
 f32 d=determinant(m);if(positive(d)<1e-30f)return {0,0,0};d=1/d;
 return {d*dot(b,cross(m.b,m.c)),d*dot(m.a,cross(b,m.c)),d*dot(m.a,cross(m.b,b))};
}
inline M3 inverse(const M3&m){
 f32 d=determinant(m);if(positive(d)<1e-30f)return {};d=1/d;
 const V3 a=cross(m.b,m.c)*d,b=cross(m.c,m.a)*d,c=cross(m.a,m.b)*d;return {{a.x,b.x,c.x},{a.y,b.y,c.y},{a.z,b.z,c.z}};
}
// The axes and the three moments of a symmetric matrix, by Jacobi. Always the same number of rounds.
inline void principal(M3 m,V3&d,Quat&q){
 M3 v=unity;
 for(i32 round=0;round<12;round++)for(i32 k=0;k<3;k++){
  const i32 i=k==2?1:0,j=k==0?1:2;V3*c=&m.a;const f32 off=c[j][i];if(positive(off)<1e-20f)continue;
  const f32 th=(c[j][j]-c[i][i])/(2*off),t=(th<0?-1.f:1.f)/(positive(th)+root(th*th+1)),co=1/root(t*t+1),s=t*co;
  M3 r=unity;V3*e=&r.a;e[i][i]=co;e[j][j]=co;e[j][i]=s;e[i][j]=-s;
  m=flip(r)*m*r;v=v*r;
 }
 if(determinant(v)<0)v.c=-v.c;
 d={m.a.x,m.b.y,m.c.z};q=quat(v);
}

// A place and a turn.
struct Pose{V3 p;Quat q;};
constexpr Pose home{{0,0,0},{0,0,0,1}};
EQ_INLINE constexpr V3 operator*(const Pose&t,V3 v){return turn(t.q,v)+t.p;}
EQ_INLINE constexpr V3 inside(const Pose&t,V3 v){return unturn(t.q,v-t.p);}
EQ_INLINE constexpr Pose operator*(const Pose&a,const Pose&b){return {turn(a.q,b.p)+a.p,a.q*b.q};}
EQ_INLINE constexpr Pose back(const Pose&t){const Quat q=back(t.q);return {turn(q,-t.p),q};}
EQ_INLINE constexpr Pose inside(const Pose&a,const Pose&b){const Quat q=back(a.q);return {turn(q,b.p-a.p),q*b.q};}// b as a sees it
// A pose with its matrix worked out, for many points.
struct Frame{
 M3 m;V3 p;
 Frame()=default;explicit Frame(const Pose&t):m(matrix(t.q)),p(t.p){}
 EQ_INLINE V3 operator*(V3 v)const{return m*v+p;}
 EQ_INLINE V3 out(V3 v)const{return m*v;}
 EQ_INLINE V3 in(V3 v)const{return under(m,v);}
 EQ_INLINE V3 inside(V3 v)const{return under(m,v-p);}
};

struct Box3{V3 lo,hi;};
constexpr Box3 nothing{{huge,huge,huge},{-huge,-huge,-huge}};
EQ_INLINE constexpr Box3 both(const Box3&a,const Box3&b){return {least(a.lo,b.lo),most(a.hi,b.hi)};}
EQ_INLINE constexpr Box3 with(const Box3&a,V3 p){return {least(a.lo,p),most(a.hi,p)};}
EQ_INLINE constexpr Box3 grown(const Box3&a,f32 r){return {a.lo-V3{r,r,r},a.hi+V3{r,r,r}};}
EQ_INLINE constexpr bool meet(const Box3&a,const Box3&b){return a.lo.x<=b.hi.x&&b.lo.x<=a.hi.x&&a.lo.y<=b.hi.y&&b.lo.y<=a.hi.y&&a.lo.z<=b.hi.z&&b.lo.z<=a.hi.z;}
EQ_INLINE constexpr bool holds(const Box3&a,const Box3&b){return a.lo.x<=b.lo.x&&a.lo.y<=b.lo.y&&a.lo.z<=b.lo.z&&a.hi.x>=b.hi.x&&a.hi.y>=b.hi.y&&a.hi.z>=b.hi.z;}
EQ_INLINE constexpr bool holds(const Box3&a,V3 p){return p.x>=a.lo.x&&p.y>=a.lo.y&&p.z>=a.lo.z&&p.x<=a.hi.x&&p.y<=a.hi.y&&p.z<=a.hi.z;}
EQ_INLINE constexpr V3 middle(const Box3&a){return (a.lo+a.hi)*.5f;}
EQ_INLINE constexpr V3 half(const Box3&a){return (a.hi-a.lo)*.5f;}
// Half the surface, by which a tree of boxes is judged.
EQ_INLINE constexpr f32 area(const Box3&a){const V3 d=a.hi-a.lo;return d.x*d.y+d.y*d.z+d.z*d.x;}
EQ_INLINE constexpr Box3 stretched(Box3 a,V3 d){return {a.lo+least(d,V3{0,0,0}),a.hi+most(d,V3{0,0,0})};}// all of its way along d
inline Box3 placed(const Box3&a,const Pose&t){const M3 m=matrix(t.q);const V3 c=t*middle(a),h=half(a),e=positive(m.a)*h.x+positive(m.b)*h.y+positive(m.c)*h.z;return {c-e,c+e};}
inline f32 apart2(const Box3&a,V3 p){const V3 d=most(most(a.lo-p,p-a.hi),V3{0,0,0});return dot(d,d);}
}
