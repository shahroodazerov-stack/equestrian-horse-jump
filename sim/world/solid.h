// Solid bodies for everything that is not alive: poles, planks, uprights. One
// step is a fixed slice of time, the order of all sums is fixed, and nothing but
// + - * / and the square root is used. So the same input gives the same bits on
// every computer, in the browser and in the tests.
// Metres, kilograms, seconds. x across the jump to the right, y up, z the way the
// horse goes.
#pragma once
namespace solid{
struct V{float x,y,z;};
inline V operator+(V a,V b){return {a.x+b.x,a.y+b.y,a.z+b.z};}
inline V operator-(V a,V b){return {a.x-b.x,a.y-b.y,a.z-b.z};}
inline V operator*(V a,float k){return {a.x*k,a.y*k,a.z*k};}
inline V mul(V a,V b){return {a.x*b.x,a.y*b.y,a.z*b.z};}
inline float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
inline V cross(V a,V b){return {a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
inline float root(float x){return __builtin_sqrtf(x);}
inline float size(V a){return root(dot(a,a));}
inline float least(float a,float b){return a<b?a:b;}
inline float most(float a,float b){return a>b?a:b;}
inline float within(float x,float a,float b){return x<a?a:x>b?b:x;}
inline float positive(float x){return x<0?-x:x;}
// Some direction square to n.
inline V beside(V n){V t=positive(n.x)<.7f?V{0,n.z,-n.y}:V{-n.z,0,n.x};return t*(1/size(t));}
struct Q{float x,y,z,w;};
inline V turned(Q q,V v){const V u{q.x,q.y,q.z},t=cross(u,v)*2;return v+t*q.w+cross(u,t);}
inline V back(Q q,V v){return turned({-q.x,-q.y,-q.z,q.w},v);}

// A body moves freely if it has a mass. `im` and `ii` are one over mass and inertia,
// about its own axes. 0 stands for a thing that nothing can move.
struct Body{V p;Q q;V v,w;float im;V ii;};
inline V spun(const Body&b,V l){return turned(b.q,mul(back(b.q,l),b.ii));}
inline V at(const Body&b,V p){return b.v+cross(b.w,p-b.p);}
inline void push(Body&b,V p,V j){if(b.im==0)return;b.v=b.v+j*b.im;b.w=b.w+spun(b,cross(p-b.p,j));}
inline float give(const Body&b,V p,V n){if(b.im==0)return 0;const V c=cross(p-b.p,n);return b.im+dot(c,spun(b,c));}
inline void move(Body&b,float h){
 if(b.im==0)return;
 b.p=b.p+b.v*h;
 const Q q=b.q;const V w=b.w*(.5f*h);
 Q r{q.x+w.x*q.w+w.y*q.z-w.z*q.y,q.y+w.y*q.w+w.z*q.x-w.x*q.z,q.z+w.z*q.w+w.x*q.y-w.y*q.x,q.w-w.x*q.x-w.y*q.y-w.z*q.z};
 const float k=1/root(r.x*r.x+r.y*r.y+r.z*r.z+r.w*r.w);b.q={r.x*k,r.y*k,r.z*k,r.w*k};
}

// Where two bodies meet. n points from b to a, gap is below 0 inside each other.
struct Touch{
 Body*a,*b;V p,n,t,s;float gap,mass,mt,ms,rub,bounce,roll,came,jn,jt,js,jr,top;V axis;float mr;int kind,who,with;
};
// How stiff a contact is: it is pushed apart like a well damped spring, which
// keeps a heap from trembling.
struct Stiff{float bias,scale,ease;};
inline Stiff stiff(float hertz,float h){const float o=6.2831853f*hertz,a=20+h*o,b=h*o*a,c=1/(1+b);return {o/a,b*c,c};}
inline void ready(Touch&c){
 c.t=beside(c.n);c.s=cross(c.n,c.t);
 const auto one=[&](V n){const float k=give(*c.a,c.p,n)+give(*c.b,c.p,n);return k>0?1/k:0.f;};
 c.mass=one(c.n);c.mt=one(c.t);c.ms=one(c.s);
 c.mr=0;if(c.roll>0){const float k=dot(c.axis,spun(*c.a,c.axis))+dot(c.axis,spun(*c.b,c.axis));c.mr=k>0?1/k:0;}
 c.came=dot(at(*c.a,c.p)-at(*c.b,c.p),c.n);c.jn=c.jt=c.js=c.jr=c.top=0;
}
// What does not move is not asked, and a touch that gives nothing pushes nobody. Most touches of
// a heap that lies still are of these two kinds, and leaving them out changes no result.
inline void apply(Touch&c,V j){push(*c.a,c.p,j);if(c.b->im>0)push(*c.b,c.p,j*-1);}
inline V slide(const Touch&c){const V v=at(*c.a,c.p);return c.b->im>0?v-at(*c.b,c.p):v;}
inline void solve(Touch&c,const Stiff&k,float h,bool pushes){
 {
  const float v=dot(slide(c),c.n);
  float bias=0,scale=1,ease=0;
  if(c.gap>0)bias=c.gap/h;
  else if(pushes){bias=most(k.bias*c.gap,-3.f);scale=k.scale;ease=k.ease;}
  const float had=c.jn;c.jn=most(0,had-c.mass*scale*(v+bias)-ease*had);
  c.top=most(c.top,c.jn);if(c.jn!=had)apply(c,c.n*(c.jn-had));
 }
 if(c.rub>0&&(c.jn>0||c.jt!=0||c.js!=0)){
  const V v=slide(c);
  float a=c.jt-c.mt*dot(v,c.t),b=c.js-c.ms*dot(v,c.s);
  const float most_=c.rub*c.jn,l=root(a*a+b*b);if(l>most_){const float f=most_/l;a*=f;b*=f;}
  apply(c,c.t*(a-c.jt)+c.s*(b-c.js));c.jt=a;c.js=b;
 }
 if(c.mr>0){
  const float had=c.jr,cap=c.roll*c.jn;c.jr=within(had-c.mr*dot(c.a->w-c.b->w,c.axis),-cap,cap);
  const V j=c.axis*(c.jr-had);if(c.a->im>0)c.a->w=c.a->w+spun(*c.a,j);if(c.b->im>0)c.b->w=c.b->w-spun(*c.b,j);
 }
}
// What springs back, after all contacts of the step have been settled.
inline void rebound(Touch&c){
 if(c.bounce==0||c.came>-.35f||c.top==0)return;
 const float v=dot(slide(c),c.n),had=c.jn;
 c.jn=most(0,had-c.mass*(v+c.bounce*c.came));apply(c,c.n*(c.jn-had));
}

// ---- Shapes ---------------------------------------------------------------
struct Hit{V p,n;float gap;};
// Nearest points of two pieces of line, as shares of their lengths.
inline void nearest(V p,V d,V q,V e,float&s,float&t){
 const V r=p-q;const float a=dot(d,d),b=dot(e,e),f=dot(e,r),c=dot(d,r),m=dot(d,e),den=a*b-m*m;
 s=den>1e-6f*a*b?within((m*f-c*b)/den,0,1):.5f;
 t=b>0?(m*s+f)/b:0;
 if(t<0){t=0;s=a>0?within(-c/a,0,1):0;}else if(t>1){t=1;s=a>0?within((m-c)/a,0,1):0;}
}
// A ball against a round pole with flat ends: `half` its half length along x.
inline Hit ballPole(V c,float r,const Body&b,float half,float R){
 const V l=back(b.q,c-b.p);const float d=root(l.y*l.y+l.z*l.z);
 const float out=positive(l.x)-half;const V side=d>1e-6f?V{0,l.y/d,l.z/d}:V{0,1,0};
 V n;float gap;
 if(out<=0||(d<R&&d-R>out)){n=side;gap=d-R;}
 else if(d<=R){n={l.x<0?-1.f:1.f,0,0};gap=out;}
 else{const V e{l.x<0?-out:out,side.y*(d-R),side.z*(d-R)};gap=size(e);n=gap>1e-6f?e*(1/gap):side;}
 n=turned(b.q,n);
 return {c-n*(r+.5f*(gap-r)),n,gap-r};
}
// The nearest point of a box about its own middle. Inside it, the way out.
inline Hit ballBox(V c,float r,const Body&b,V half){
 const V l=back(b.q,c-b.p),q{within(l.x,-half.x,half.x),within(l.y,-half.y,half.y),within(l.z,-half.z,half.z)},e=l-q;
 float d=size(e);V n;
 if(d>1e-6f)n=e*(1/d);
 else{
  const V o{half.x-positive(l.x),half.y-positive(l.y),half.z-positive(l.z)};
  if(o.z<=o.y&&o.z<=o.x){n={0,0,l.z<0?-1.f:1.f};d=-o.z;}else if(o.y<=o.x){n={0,l.y<0?-1.f:1.f,0};d=-o.y;}else{n={l.x<0?-1.f:1.f,0,0};d=-o.x;}
 }
 n=turned(b.q,n);
 return {c-n*(r+.5f*(d-r)),n,d-r};
}
}
