#include "physics/narrow/closest.h"
namespace eq::phys{
namespace{
struct Corner{V3 w,a,b;i32 ka,kb;};
struct Diff{
 const Shape&a;const Shape&b;const Pose&rel;M3 m;
 Diff(const Shape&a_,const Shape&b_,const Pose&r):a(a_),b(b_),rel(r),m(matrix(r.q)){}
 // The farthest point of b minus a along d.
 Corner at(V3 d)const{Corner c;c.a=farthest(a,-d,c.ka);c.b=m*farthest(b,under(m,d),c.kb)+rel.p;c.w=c.b-c.a;return c;}
};
struct Simplex{Corner c[4];f32 k[4];i32 n;};

// The nearest point of a corner, line, triangle or tetrahedron to the origin. Keeps only the corners that carry it.
void onLine(Simplex&s){
 const V3 a=s.c[0].w,b=s.c[1].w,d=b-a;const f32 l=dot(d,d),t=-dot(a,d);
 if(t<=0||l<=0){s.n=1;s.k[0]=1;return;}
 if(t>=l){s.c[0]=s.c[1];s.n=1;s.k[0]=1;return;}
 s.k[1]=t/l;s.k[0]=1-s.k[1];
}
void keep(Simplex&s,i32 i,i32 j){const Corner a=s.c[i],b=s.c[j];s.c[0]=a;s.c[1]=b;s.n=2;onLine(s);}
void onTriangle(Simplex&s){
 const V3 a=s.c[0].w,b=s.c[1].w,c=s.c[2].w,ab=b-a,ac=c-a;
 const f32 d1=-dot(ab,a),d2=-dot(ac,a);if(d1<=0&&d2<=0){s.n=1;s.k[0]=1;return;}
 const f32 d3=-dot(ab,b),d4=-dot(ac,b);if(d3>=0&&d4<=d3){s.c[0]=s.c[1];s.n=1;s.k[0]=1;return;}
 const V3 n=cross(ab,ac);const f32 nn=dot(n,n);
 // By the sides of the edges and not by products of the numbers above: thin triangles lose those.
 const f32 vc=dot(n,cross(a,b));if(vc<=0&&d1>=0&&d3<=0){keep(s,0,1);return;}
 const f32 d5=-dot(ab,c),d6=-dot(ac,c);if(d6>=0&&d5<=d6){s.c[0]=s.c[2];s.n=1;s.k[0]=1;return;}
 const f32 vb=dot(n,cross(c,a));if(vb<=0&&d2>=0&&d6<=0){keep(s,0,2);return;}
 const f32 va=dot(n,cross(b,c));if(va<=0&&d4-d3>=0&&d5-d6>=0){keep(s,1,2);return;}
 const f32 sum=va+vb+vc;
 if(!(nn>0)||!(sum>0)){
  // No surface: the best of its three edges.
  Simplex q[3]={s,s,s};keep(q[0],0,1);keep(q[1],0,2);keep(q[2],1,2);i32 w=0;f32 best=huge;
  for(i32 i=0;i<3;i++){V3 v{0,0,0};for(i32 j=0;j<q[i].n;j++)v+=q[i].c[j].w*q[i].k[j];if(size2(v)<best){best=size2(v);w=i;}}
  s=q[w];return;
 }
 const f32 k=1/sum;s.k[0]=va*k;s.k[1]=vb*k;s.k[2]=vc*k;
}
V3 pointOf(const Simplex&s){V3 v{0,0,0};for(i32 i=0;i<s.n;i++)v+=s.c[i].w*s.k[i];return v;}
// false: the origin is inside.
bool onTetrahedron(Simplex&s){
 static constexpr u8 side[4][4]={{0,1,2,3},{0,2,3,1},{0,3,1,2},{1,3,2,0}};
 Simplex best;best.n=0;f32 least_=huge;bool out=false;
 for(const auto&f:side){
  const V3 a=s.c[f[0]].w,b=s.c[f[1]].w,c=s.c[f[2]].w,d=s.c[f[3]].w,n=cross(b-a,c-a);
  // Nearer to the plane than a tenth of a millimetre, or a body thinner than that: which side the origin is on would
  // be decided by rounding, so this side is asked as if the origin were outside.
  const f32 o=-dot(a,n),q=dot(d-a,n),noise=1e-4f*size(n);if(positive(o)>noise&&positive(q)>noise&&(o>0)==(q>0))continue;
  out=true;Simplex t;t.c[0]=s.c[f[0]];t.c[1]=s.c[f[1]];t.c[2]=s.c[f[2]];t.n=3;onTriangle(t);const f32 l=size2(pointOf(t));if(l<least_){least_=l;best=t;}
 }
 if(!out)return false;
 s=best;return true;
}
bool nearestOf(Simplex&s){
 switch(s.n){case 1:s.k[0]=1;return true;case 2:onLine(s);return true;case 3:onTriangle(s);return true;default:return onTetrahedron(s);}
}

struct Leaf{i32 v[3],by[3],on[3];V3 n;f32 d;bool live;};// by: the leaf across edge i (from v[i] to v[i+1]), on: which of its edges that is
constexpr i32 most_corners=96,most_leaves=256;
// The shortest way out of a polytope that holds the origin.
bool expand(const Diff&q,Simplex&s,Closest&o){
 Corner c[most_corners];i32 n=0;for(i32 i=0;i<s.n;i++)c[n++]=s.c[i];
 const auto fresh=[&](const Corner&k){for(i32 i=0;i<n;i++)if(size2(c[i].w-k.w)<1e-11f)return false;return true;};
 static constexpr V3 axes[6]={{1,0,0},{0,1,0},{0,0,1},{-1,0,0},{0,-1,0},{0,0,-1}};
 // Fill up to a tetrahedron with some thickness.
 if(n==1)for(V3 d:axes){const Corner k=q.at(d);if(fresh(k)){c[n++]=k;break;}}
 if(n<2)return false;
 if(n==2){
  const V3 d=unit(c[1].w-c[0].w);V3 u,v;beside(d,u,v);const V3 ways[6]={u,v,-u,-v,unit(u+v),unit(-u-v)};f32 best=1e-12f;Corner k0{};bool had=false;
  for(V3 w:ways){const Corner k=q.at(w);const f32 a=size2(cross(k.w-c[0].w,d));if(a>best){best=a;k0=k;had=true;}}
  if(!had){V3 p{0,0,0};for(i32 i=0;i<s.n&&s.n<3;i++)p+=s.c[i].a*s.k[i];o.gap=0;o.n=dot(u,q.rel.p)<0?-u:u;o.a=o.b=p;return true;}// two lines in one line
  c[n++]=k0;
 }
 if(n==3){
  const V3 m=unit(cross(c[1].w-c[0].w,c[2].w-c[0].w));const Corner a=q.at(m),b=q.at(-m);const f32 da=positive(dot(m,a.w-c[0].w)),db=positive(dot(m,b.w-c[0].w));
  if(most(da,db)<1e-7f){
   // Both cores together are flat, like a disc that lies in a triangle: out is straight up.
   o.gap=0;o.n=dot(m,q.rel.p)<0?-m:m;V3 p{0,0,0};for(i32 i=0;i<s.n;i++)p+=s.c[i].a*(s.n<=3?s.k[i]:0);o.a=o.b=p;return true;
  }
  c[n++]=da>=db?a:b;
 }
 Leaf f[most_leaves];i32 m=0;
 const auto leaf=[&](i32 i,i32 j,i32 k){
  if(m>=most_leaves)return false;
  Leaf l{{i,j,k},{none,none,none},{0,0,0},cross(c[j].w-c[i].w,c[k].w-c[i].w),0,true};const f32 z=size(l.n);
  if(z<1e-14f){l.n={0,0,0};l.d=huge;}else{l.n=l.n*(1/z);l.d=dot(l.n,(c[i].w+c[j].w+c[k].w)*(1.f/3));}
  f[m++]=l;return true;
 };
 const auto join=[&](i32 a,i32 i,i32 b,i32 j){f[a].by[i]=b;f[a].on[i]=j;f[b].by[j]=a;f[b].on[j]=i;};
 if(dot(cross(c[1].w-c[0].w,c[2].w-c[0].w),c[3].w-c[0].w)>0)swap(c[1],c[2]);
 leaf(0,1,2);leaf(0,3,1);leaf(0,2,3);leaf(1,3,2);
 join(0,0,1,2);join(0,1,3,2);join(0,2,2,0);join(1,0,2,2);join(1,1,3,0);join(2,1,3,1);
 i32 at=0;Leaf last{};last.d=-huge;
 for(i32 round=0;;round++){
  at=none;f32 best=huge;for(i32 i=0;i<m;i++)if(f[i].live&&f[i].d<best){best=f[i].d;at=i;}
  if(at<0)return false;
  // Each side that is taken lies farther out than the one before. If not, slivers have begun to fold over.
  if(last.d>1e-3f&&best<.98f*last.d-2e-5f){f[0]=last;at=0;break;}
  last=f[at];o.rounds++;
  const Corner k=q.at(f[at].n);const f32 more=dot(f[at].n,k.w)-f[at].d;
  if(more<2e-3f*most(0.f,f[at].d)+2e-5f||n>=most_corners||round>=80||!fresh(k))break;
  // From the leaf it was found on over the edges to every neighbour that sees the new corner. What is left is
  // one closed rim in order, also where the sums can no longer tell a flat edge from a bent one.
  struct Rim{i32 leaf,edge;};Few<Rim,128> rim,todo;bool ok=true;const Leaf had=f[at];
  f[at].live=false;for(i32 e=2;e>=0;e--)todo.add({f[at].by[e],f[at].on[e]});
  while(todo.n&&ok){
   const Rim r=todo.pop();Leaf&l=f[r.leaf];if(!l.live)continue;
   if(l.d<huge?dot(l.n,k.w)-l.d<=1e-7f:false){ok=rim.add(r);continue;}
   l.live=false;const i32 e1=(r.edge+1)%3,e2=(r.edge+2)%3;ok=todo.add({l.by[e2],l.on[e2]})&&todo.add({l.by[e1],l.on[e1]});
  }
  if(!ok||rim.n<3||m+rim.n>most_leaves){f[0]=had;at=0;break;}
  c[n]=k;const i32 start=m;
  for(i32 r=0;r<rim.n;r++){const Leaf&l=f[rim[r].leaf];const i32 e=rim[r].edge;leaf(l.v[(e+1)%3],l.v[e],n);join(start+r,0,rim[r].leaf,e);}
  // The rim runs one way round, so each new leaf shares its edge to the new corner with the next one.
  for(i32 r=0;r<rim.n&&ok;r++){const i32 j=(r+1)%rim.n;ok=f[start+r].v[0]==f[start+j].v[1];if(ok)join(start+r,2,start+j,1);else{const i32 p=(r+rim.n-1)%rim.n;ok=f[start+r].v[0]==f[start+p].v[1];if(ok)join(start+r,2,start+p,1);}}
  n++;if(!ok){f[0]=had;at=0;break;}
 }
 const Leaf&l=f[at];Simplex t;t.n=3;for(i32 i=0;i<3;i++){t.c[i]=c[l.v[i]];t.c[i].w=t.c[i].w-l.n*l.d;}
 onTriangle(t);V3 pa{0,0,0},pb{0,0,0};for(i32 i=0;i<t.n;i++){pa+=t.c[i].a*t.k[i];pb+=t.c[i].b*t.k[i];}
 // b minus a holds the origin: moving b by -n d frees it, so out of a towards b is -n.
 o.n=-l.n;o.gap=-l.d;o.a=pa;o.b=pb;return true;
}
}
// Balls and capsules: the nearest points of two pieces of line. Lines that nearly touch would leave the search
// above with no direction, and these are the legs of a horse against each other.
static f32 thick(const Shape&s){return s.kind==Kind::Pole?s.half.y:s.round;}
static Closest lines(const Shape&a,const Shape&b,const Pose&rel){
 const f32 ra=thick(a),rb=thick(b);
 const V3 e=turn(rel.q,{b.half.x,0,0}),p{-a.half.x,0,0},d{2*a.half.x,0,0},q=rel.p-e,r=p-q,f=e*2;
 const f32 A=dot(d,d),B=dot(f,f),D=dot(f,r),C=dot(d,r),M=dot(d,f),den=A*B-M*M;f32 s,t;
 s=A<=0?0:B<=0?within(-C/A,0.f,1.f):den>1e-6f*A*B?within((M*D-C*B)/den,0.f,1.f):.5f;t=B>0?(M*s+D)/B:0;
 if(t<0){t=0;s=A>0?within(-C/A,0.f,1.f):0;}else if(t>1){t=1;s=A>0?within((M-C)/A,0.f,1.f):0;}
 const V3 x=p+d*s,y=q+f*t;Closest o{};o.rounds=1;const f32 l=apart(x,y);
 if(l>1e-4f)o.n=(y-x)*(1/l);
 else{o.deep=true;V3 k=cross(d,f);if(size2(k)<1e-12f){const V3 u=A>0?d:f;V3 v;if(size2(u)>0)beside(unit(u),k,v);else k={0,1,0};}o.n=unit(k);if(dot(o.n,rel.p)<0)o.n=-o.n;}
 o.gap=dot(o.n,y-x)-ra-rb;o.a=x+o.n*ra;o.b=y-o.n*rb;return o;
}
// Poles that cross touch with their sides, and there they are no different from capsules. Only where an end takes part
// must the long way be gone. This is most of what happens when a fence comes down. false: ask the long way.
static bool sides(const Shape&a,const Shape&b,const Pose&rel,f32 enough,Closest&o){
 o=lines(a,b,rel);if(o.gap>enough)return true;// a capsule holds the pole, so the pole is at least as far
 const auto beside_=[&](const Shape&s,V3 p,V3 n){
  // The place must lie on the side, and out over the end must be a longer way than out over the side.
  return s.kind!=Kind::Pole||(positive(n.x)<1e-3f&&positive(p.x)<s.half.x-s.round+most(-1.f,least(0.f,o.gap)));
 };
 return o.gap>-.8f*least(thick(a),thick(b))&&beside_(a,o.a,o.n)&&beside_(b,unturn(rel.q,o.b-rel.p),unturn(rel.q,o.n));
}
// Something over a flat side: if its lowest place lies over the side and not beyond its border, nothing can be nearer, and
// no search is needed. That is all that lies on a floor, leans on a wall or stands on another block.
static bool overBox(const Shape&a,const Shape&b,const Pose&rel,f32 enough,Closest&o){
 f32 best=-huge;i32 k=0;for(i32 i=0;i<3;i++){const f32 d=positive(rel.p[i])-a.half[i];if(d>best){best=d;k=i;}}
 for(i32 turn_=0;turn_<2;turn_++){
  const f32 s=rel.p[k]<0?-1.f:1.f;V3 n{0,0,0};n[k]=s;const V3 down=unturn(rel.q,-n);const V3 p=rel*(farthest(b,down)+down*b.round);const f32 g=p[k]*s-a.half[k];
  if(g>enough){o.n=n;o.gap=g;o.a=o.b={0,0,0};return true;}// it is at least as far
  const i32 u=(k+1)%3,v=(k+2)%3;const f32 in=most(0.f,-g)+a.round;
  if(g>-.4f*least(a.half[k],.05f)&&positive(p[u])<a.half[u]-in&&positive(p[v])<a.half[v]-in){o.n=n;o.gap=g;o.b=p;o.a=p-n*g;o.rounds=1;return true;}
  // A plate stands beside another one as often as on it.
  f32 next=-huge;i32 w=0;for(i32 i=0;i<3;i++){const f32 d=positive(rel.p[i])-a.half[i];if(i!=k&&d>next){next=d;w=i;}}if(next<=0)return false;k=w;
 }
 return false;
}
static bool overTriangle(const Shape&a,const Shape&b,const Pose&rel,f32 enough,Closest&o){
 const V3*c=a.as.corner;V3 n=cross(c[1]-c[0],c[2]-c[0]);const f32 l=size(n);if(l<1e-9f)return false;n*=1/l;const f32 above=dot(n,rel.p-c[0]);if(above<0)n=-n;
 const V3 down=unturn(rel.q,-n);const V3 p=rel*(farthest(b,down)+down*b.round);const f32 g=dot(n,p-c[0]);
 if(g>enough){o.n=n;o.gap=g;o.a=o.b={0,0,0};return true;}if(g<-.02f||g<-.4f*positive(above))return false;
 const V3 up=above<0?-n:n;for(i32 k=0;k<3;k++)if(dot(cross(up,c[(k+1)%3]-c[k]),p-c[k])<most(0.f,-g)*root(size2(c[(k+1)%3]-c[k])))return false;
 o.n=n;o.gap=g;o.b=p;o.a=p-n*g;o.rounds=1;return true;
}
Closest closest(const Shape&a,const Shape&b,const Pose&rel,Hint*hint,f32 enough){
 if(a.kind<=Kind::Capsule&&b.kind<=Kind::Capsule)return lines(a,b,rel);
 Closest o{};if(a.kind<=Kind::Pole&&b.kind<=Kind::Pole&&sides(a,b,rel,enough,o))return o;
 if(a.kind==Kind::Box&&b.kind<=Kind::Hull&&overBox(a,b,rel,enough,o))return o;
 if(a.kind==Kind::Triangle&&b.kind<=Kind::Hull&&overTriangle(a,b,rel,enough,o))return o;
 const Diff q(a,b,rel);o={};const f32 ra=a.round,rb=b.round,round=ra+rb;
 Simplex s;V3 v=hint&&size2(hint->way)>0?hint->way:rel.p;if(size2(v)<1e-12f)v={0,1,0};
 s.c[0]=q.at(-v);s.n=1;s.k[0]=1;v=s.c[0].w;f32 vv=dot(v,v);bool in=false;
 for(o.rounds=1;o.rounds<48;o.rounds++){
  if(vv<1e-12f){in=true;break;}
  const Corner k=q.at(-v);const f32 vw=dot(v,k.w);
  if(vw>0&&vw*vw>square(enough+round)*vv){// already known to be farther than anyone asks
   const f32 l=root(vv);o.gap=vw/l-round;o.n=v*(1/l);o.a=o.b={0,0,0};if(hint)hint->way=v;return o;
  }
  if(vv-vw<=1e-6f*vv)break;
  bool had=false;for(i32 i=0;i<s.n;i++)had|=size2(k.w-s.c[i].w)<1e-11f;if(had)break;
  const Simplex was=s;s.c[s.n++]=k;
  if(!nearestOf(s)){in=true;break;}
  const V3 w=pointOf(s);const f32 ww=dot(w,w);
  if(!(ww<vv)){s=was;break;}// it no longer gets nearer: as good as these numbers can say
  v=w;vv=ww;
 }
 const f32 l=root(vv);
 // The search may also stop because thin triangles leave it nothing to choose. Then its plane does not part the shapes.
 if(!in&&l>1e-3f&&dot(v,q.at(-v).w)<vv*(1-2e-3f)-1e-4f*l)in=true;
 if(!in&&l>1e-3f){// nearer than that the search has lost its direction, and the polytope finds it again
  V3 pa{0,0,0},pb{0,0,0};for(i32 i=0;i<s.n;i++){pa+=s.c[i].a*s.k[i];pb+=s.c[i].b*s.k[i];}
  o.n=v*(1/l);o.gap=l-round;o.a=pa+o.n*ra;o.b=pb-o.n*rb;if(hint)hint->way=v;return o;
 }
 o.deep=true;if(hint)hint->way={0,0,0};
 if(!expand(q,s,o)){
  // Two points or two lines in one place: any way out is as good, upwards is best.
  o.n=l>1e-9f?v*(1/l):unit(rel.p);o.gap=0;V3 pa{0,0,0};if(s.n<4)for(i32 i=0;i<s.n;i++)pa+=s.c[i].a*s.k[i];o.a=o.b=pa;
 }
 o.gap-=round;o.a+=o.n*ra;o.b-=o.n*rb;return o;
}
Struck cast(const Shape&a,const Shape&b,const Pose&rel,V3 way,f32 most_){
 // Conservative advancement: as long as nothing turns, the gap along n shrinks by exactly dot(n,way).
 Struck o{0,{0,0,0},{0,1,0},false,false};Hint h;f32 t=0;constexpr f32 near=1e-4f;Pose at=rel;
 for(i32 i=0;i<40;i++){
  at.p=rel.p+way*t;const Closest c=closest(a,b,at,&h);
  if(c.gap<=near||(c.gap<4*near&&i>12)){
   o.t=t;o.p=c.a;o.n=c.n;o.began=i==0&&c.gap<=0;o.hit=o.began||dot(c.n,way)<0;
   return o;
  }
  const f32 speed=-dot(c.n,way);if(speed<=1e-9f)return o;
  t+=(c.gap-.5f*near)/speed;if(!(t<=most_))return o;
 }
 return o;
}
Struck ray(const Shape&s,V3 p,V3 d,f32 most_){
 Struck o{0,{0,0,0},{0,1,0},false,false};
 const auto give=[&](f32 t,V3 n){if(t>=0&&t<=most_){o.hit=true;o.t=t;o.n=n;o.p=p+d*t;}return o;};
 switch(s.kind){
  case Kind::Ball:{
   const f32 a=dot(d,d),b=dot(p,d),c=dot(p,p)-square(s.round);if(c<=0){o.hit=o.began=true;o.p=p;o.n=unit(p);return o;}
   const f32 q=b*b-a*c;if(q<0||b>=0||a<=0)return o;const f32 t=(-b-root(q))/a;return give(t,unit(p+d*t));
  }
  case Kind::Capsule:case Kind::Pole:{
   const bool flat=s.kind==Kind::Pole;const f32 r=flat?s.half.y:s.round,h=s.half.x;
   const f32 a=d.y*d.y+d.z*d.z,b=p.y*d.y+p.z*d.z,c=p.y*p.y+p.z*p.z-r*r;
   const f32 x0=within(p.x,-h,h),e=p.x-x0;
   if(flat?(c<=0&&e==0):(c+e*e<=0)){o.hit=o.began=true;o.p=p;o.n=unit(V3{e,p.y,p.z});return o;}
   if(a>1e-14f){const f32 q=b*b-a*c;if(q<0)return o;const f32 t=(-b-root(q))/a,x=p.x+t*d.x;if(c>0&&positive(x)<=h&&t>=0)return give(t,unit(V3{0,p.y+t*d.y,p.z+t*d.z}));}
   const f32 k=(p.x+(a>1e-14f&&c>0?d.x*most(0.f,(-b-root(most(0.f,b*b-a*c)))/a):0))<0?-1.f:1.f;
   if(flat){if(d.x*k>=0)return o;const f32 t=(k*h-p.x)/d.x,y=p.y+t*d.y,z=p.z+t*d.z;if(y*y+z*z>r*r)return o;return give(t,{k,0,0});}
   const V3 m{p.x-k*h,p.y,p.z};const f32 A=dot(d,d),B=dot(m,d),C=dot(m,m)-r*r,Q=B*B-A*C;if(Q<0||A<=0)return o;const f32 t=(-B-root(Q))/A;return give(t,unit(m+d*t));
  }
  case Kind::Box:{
   f32 lo=0,hi=most_;i32 ax=none;f32 sg=1;
   for(i32 i=0;i<3;i++){
    if(positive(d[i])<1e-14f){if(positive(p[i])>s.half[i])return o;continue;}
    const f32 k=1/d[i];f32 a=(-s.half[i]-p[i])*k,b=(s.half[i]-p[i])*k,g=-1;if(a>b){swap(a,b);g=1;}
    if(a>lo){lo=a;ax=i;sg=g;}hi=least(hi,b);if(lo>hi)return o;
   }
   if(ax<0){o.hit=o.began=true;o.p=p;o.n={0,1,0};return o;}
   V3 n{0,0,0};n[ax]=sg;return give(lo,n);
  }
  case Kind::Hull:{
   const Hull&h=*s.as.hull;f32 lo=0,hi=most_;i32 w=none;
   for(i32 i=0;i<h.faces;i++){const f32 q=dot(h.face[i].n,d),e=h.face[i].d-dot(h.face[i].n,p);if(positive(q)<1e-14f){if(e<0)return o;continue;}
    const f32 t=e/q;if(q<0){if(t>lo){lo=t;w=i;}}else hi=least(hi,t);if(lo>hi)return o;}
   if(w<0){o.hit=o.began=true;o.p=p;return o;}
   return give(lo,h.face[w].n);
  }
  case Kind::Triangle:{
   const V3*c=s.as.corner;const V3 e=c[1]-c[0],f=c[2]-c[0],n=cross(e,f);const f32 q=-dot(d,n);if(positive(q)<1e-20f)return o;
   const V3 m=p-c[0];const f32 t=dot(m,n)/q;if(t<0||t>most_)return o;const V3 k=cross(d,m);
   const f32 u=-dot(f,k)/q,v=dot(e,k)/q;if(u<0||v<0||u+v>1)return o;return give(t,unit(q>0?n:-n));
  }
  default:return o;
 }
}
Pose Sweep::at(f32 t)const{const Quat q=mix(from.q,to.q,t);const V3 c=mix(from*local,to*local,t);return {c-turn(q,local),q};}
Impact impact(const Shape&a,const Sweep&sa,const Shape&b,const Sweep&sb,f32 target,f32 slack,f32 most_){
 // No point of a body goes faster along n than its middle plus its turning times its reach.
 const auto turning=[](const Sweep&s,const Shape&h){const Quat d=s.to.q*back(s.from.q);return size(asVector(d))*(reach(h)+size(s.local));};
 const f32 wild=turning(sa,a)+turning(sb,b);const V3 move=(sb.to*sb.local-sb.from*sb.local)-(sa.to*sa.local-sa.from*sa.local);
 Hint h;f32 t=0;
 for(i32 i=0;i<32;i++){
  const Pose pa=sa.at(t),pb=sb.at(t);const Closest c=closest(a,b,inside(pa,pb),&h);
  if(c.gap<target+slack){
   // What begins right at the other one and ends further off on the same side is on its way out: let it go.
   if(i==0&&c.gap>0){
    const Pose ea=sa.at(most_),eb=sb.at(most_);const Closest e=closest(a,b,inside(ea,eb));
    if(e.gap>=c.gap&&dot(turn(ea.q,e.n),turn(pa.q,c.n))>0)return {1,false};
   }
   return {t,c.gap>0||i>0};
  }
  const f32 speed=wild-dot(turn(pa.q,c.n),move);if(speed<=1e-9f)return {1,false};
  t+=(c.gap-target)/speed;if(!(t<most_))return {1,false};
 }
 return {t,true};
}
}
