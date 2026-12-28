#include "shape.h"
#include "../math/wide.h"
namespace eq::phys{
V3 farthest(const Shape&s,V3 d,i32&which){
 which=0;
 switch(s.kind){
  case Kind::Ball:return {0,0,0};
  case Kind::Capsule:which=d.x<0;return {d.x<0?-s.half.x:s.half.x,0,0};
  case Kind::Pole:{
   // Its rim has endless corners. Two that lie within a hair count as one for the search.
   const f32 l=root(d.y*d.y+d.z*d.z),r=s.half.y-s.round,x=s.half.x-s.round;V3 p{d.x<0?-x:x,0,0};
   if(l>1e-10f){p.y=d.y*(r/l);p.z=d.z*(r/l);}
   which=-1;return p;
  }
  case Kind::Box:{
   const V3 h=s.half-V3{s.round,s.round,s.round};which=(d.x<0)|(d.y<0)<<1|(d.z<0)<<2;
   return {d.x<0?-h.x:h.x,d.y<0?-h.y:h.y,d.z<0?-h.z:h.z};
  }
  case Kind::Hull:{
   const Hull&h=*s.as.hull;f32 best=-huge;
   for(i32 i=0;i<h.points;i++){const f32 q=dot(h.point[i],d);if(q>best){best=q;which=i;}}
   return h.point[which];
  }
  case Kind::Triangle:{
   const V3*c=s.as.corner;f32 best=dot(c[0],d);for(i32 i=1;i<3;i++){const f32 q=dot(c[i],d);if(q>best){best=q;which=i;}}return c[which];
  }
  default:EQ_ASSERT(false);return {0,0,0};
 }
}
void sideTowards(const Shape&s,V3 d,Side&o){
 switch(s.kind){
  case Kind::Ball:o.n=1;o.normal=unit(d);o.at[0]=o.normal*s.round;return;
  case Kind::Capsule:case Kind::Pole:{
   const V3 u=unit(d);const f32 l=root(u.y*u.y+u.z*u.z);
   if(s.kind==Kind::Pole&&positive(u.x)>.7f){
    // A flat end. Eight corners stand for the circle.
    const f32 k=u.x<0?-1.f:1.f,r=s.half.y,c=.70710678f*r;o.n=8;o.normal={k,0,0};
    const f32 a[8]={r,c,0,-c,-r,-c,0,c};for(i32 i=0;i<8;i++){const i32 j=k>0?i:7-i;o.at[i]={k*s.half.x,a[j],a[(j+6)&7]};}
    return;
   }
   if(positive(u.x)>.9f){o.n=1;o.normal=u;o.at[0]=V3{u.x<0?-s.half.x:s.half.x,0,0}+u*s.round;return;}
   const V3 out{0,u.y/l,u.z/l};const f32 r=s.kind==Kind::Pole?s.half.y:s.round;
   o.n=2;o.normal=out;o.at[0]=V3{-s.half.x,0,0}+out*r;o.at[1]=V3{s.half.x,0,0}+out*r;return;
  }
  case Kind::Box:{
   const i32 a=widest(d),b=(a+1)%3,c=(a+2)%3;const f32 k=d[a]<0?-1.f:1.f;const V3 h=s.half;
   o.n=4;o.normal={0,0,0};o.normal[a]=k;
   for(i32 i=0;i<4;i++){const i32 j=k>0?i:3-i;V3 p;p[a]=k*h[a];p[b]=j==0||j==3?h[b]:-h[b];p[c]=j<2?h[c]:-h[c];o.at[i]=p;}
   return;
  }
  case Kind::Hull:{
   const Hull&h=*s.as.hull;i32 f=0;f32 best=-huge;for(i32 i=0;i<h.faces;i++){const f32 q=dot(h.face[i].n,d);if(q>best){best=q;f=i;}}
   const HullFace&q=h.face[f];o.normal=q.n;o.n=least<i32>(q.count,faceMost);for(i32 i=0;i<o.n;i++)o.at[i]=h.point[h.loop[q.first+i]];return;
  }
  case Kind::Triangle:{
   const V3*c=s.as.corner;V3 n=unit(cross(c[1]-c[0],c[2]-c[0]));const bool flip=dot(n,d)<0;o.n=3;o.normal=flip?-n:n;
   o.at[0]=c[0];o.at[1]=flip?c[2]:c[1];o.at[2]=flip?c[1]:c[2];return;
  }
  default:o.n=0;o.normal={0,1,0};
 }
}
Box3 boxOf(const Shape&s,const Pose&t){
 switch(s.kind){
  case Kind::Ball:return {t.p-V3{s.round,s.round,s.round},t.p+V3{s.round,s.round,s.round}};
  case Kind::Capsule:{const V3 a=positive(turn(t.q,{s.half.x,0,0}))+V3{s.round,s.round,s.round};return {t.p-a,t.p+a};}
  case Kind::Pole:{
   // Of a disc: its radius times the sine between its axis and each direction.
   const V3 a=turn(t.q,{1,0,0}),e{root(most(0.f,1-a.x*a.x)),root(most(0.f,1-a.y*a.y)),root(most(0.f,1-a.z*a.z))},h=positive(a)*s.half.x+e*s.half.y;return {t.p-h,t.p+h};
  }
  case Kind::Box:{const M3 m=matrix(t.q);const V3 h=positive(m.a)*s.half.x+positive(m.b)*s.half.y+positive(m.c)*s.half.z;return {t.p-h,t.p+h};}
  case Kind::Hull:{const Frame f(t);Box3 b=nothing;const Hull&h=*s.as.hull;for(i32 i=0;i<h.points;i++)b=with(b,f*h.point[i]);return grown(b,s.round);}
  case Kind::Triangle:{const Frame f(t);Box3 b=nothing;for(i32 i=0;i<3;i++)b=with(b,f*s.as.corner[i]);return grown(b,s.round);}
  default:return nothing;// a mesh and a piece of land know their own box: see hollow.h
 }
}
f32 reach(const Shape&s){
 switch(s.kind){
  case Kind::Ball:return s.round;
  case Kind::Capsule:return s.half.x+s.round;
  case Kind::Pole:return root(s.half.x*s.half.x+s.half.y*s.half.y);
  case Kind::Box:return size(s.half);
  case Kind::Hull:{f32 r=0;for(i32 i=0;i<s.as.hull->points;i++)r=most(r,size2(s.as.hull->point[i]));return root(r)+s.round;}
  case Kind::Triangle:{f32 r=0;for(i32 i=0;i<3;i++)r=most(r,size2(s.as.corner[i]));return root(r)+s.round;}
  default:return huge;
 }
}
f32 volumeOf(const Shape&s){
 switch(s.kind){
  case Kind::Ball:return 4.f/3*pi*s.round*s.round*s.round;
  case Kind::Capsule:return pi*s.round*s.round*(2*s.half.x+4.f/3*s.round);
  case Kind::Pole:return 2*pi*s.half.x*s.half.y*s.half.y;
  case Kind::Box:return 8*s.half.x*s.half.y*s.half.z;
  case Kind::Hull:return s.as.hull->volume;
  default:return 0;
 }
}
Mass massOf(const Shape&s,f32 density){
 const f32 m=volumeOf(s)*density;
 switch(s.kind){
  case Kind::Ball:{const f32 i=.4f*m*s.round*s.round;return {m,{0,0,0},{i,i,i},still};}
  case Kind::Capsule:{
   const f32 r=s.round,l=2*s.half.x,tube=pi*r*r*l*density,ends=m-tube;
   const f32 along=.5f*tube*r*r+.4f*ends*r*r,across=tube*(l*l/12+.25f*r*r)+ends*(.4f*r*r+.25f*l*l+.375f*l*r);
   return {m,{0,0,0},{along,across,across},still};
  }
  case Kind::Pole:{const f32 r=s.half.y,l=2*s.half.x,a=m*(l*l/12+.25f*r*r);return {m,{0,0,0},{.5f*m*r*r,a,a},still};}
  case Kind::Box:{const V3 q=mul(s.half,s.half)*(m/3);return {m,{0,0,0},{q.y+q.z,q.x+q.z,q.x+q.y},still};}
  case Kind::Hull:return {m,{0,0,0},s.as.hull->inertia*density,s.as.hull->axes};
  default:return {0,{0,0,0},{0,0,0},still};
 }
}
void Heavy::add(const Mass&m,const Pose&at){
 const V3 c=at*m.middle;const M3 r=matrix(at.q*m.axes);
 const M3 own=r*diagonal(m.inertia)*flip(r);const f32 d=dot(c,c);
 // Steiner: a weight away from the origin turns harder.
 const M3 far=(diagonal({d,d,d})+M3{c*-c.x,c*-c.y,c*-c.z})*m.kg;
 about=about+own+far;first+=c*m.kg;kg+=m.kg;
}
Mass Heavy::done()const{
 if(kg<=0)return {0,{0,0,0},{0,0,0},still};
 const V3 c=first/kg;const f32 d=dot(c,c);const M3 own=about+(diagonal({d,d,d})+M3{c*-c.x,c*-c.y,c*-c.z})*-kg;
 Mass m;m.kg=kg;m.middle=c;principal(own,m.inertia,m.axes);
 m.inertia=most(m.inertia,V3{1e-9f,1e-9f,1e-9f});return m;
}

// ---- Hulls ------------------------------------------------------------------------------------
// Grown point by point: a face that sees the farthest point outside is taken away, and the rim of the hole is
// joined to it. Faces that end up in one plane are merged at the end. It runs when a place is loaded, never in a step.
namespace{
struct Tri{i32 v[3];V3 n;f32 d;bool live;};
constexpr i32 triMost=512;
struct Grower{
 Tri t[triMost];i32 n=0;const V3*p;V3 mid;
 bool face(i32 a,i32 b,i32 c){
  if(n>=triMost)return false;
  Tri q{{a,b,c},{0,0,0},0,true};const V3 k=cross(p[b]-p[a],p[c]-p[a]);const f32 l=size(k);if(l<1e-14f){q.n={0,0,0};q.d=0;}else{q.n=k*(1/l);q.d=dot(q.n,p[a]);}
  t[n++]=q;return true;
 }
};
}
static bool finish(const Grower&g,const V3*p,Hull&o,V3&shift,f32 flat){
 // Which triangles lie in one plane: from each that is not taken yet, over shared edges.
 i32 group[triMost],groups=0;for(i32 i=0;i<g.n;i++)group[i]=none;
 const auto touches=[&](const Tri&a,const Tri&b){i32 k=0;for(i32 i=0;i<3;i++)for(i32 j=0;j<3;j++)k+=a.v[i]==b.v[j];return k==2;};
 V3 normal[hullFaces];f32 level[hullFaces];
 // The largest first: its plane is the best known.
 for(;;){
  i32 seed=none;f32 best=-1;
  for(i32 i=0;i<g.n;i++)if(g.t[i].live&&group[i]<0){const Tri&t=g.t[i];const f32 a=size2(cross(p[t.v[1]]-p[t.v[0]],p[t.v[2]]-p[t.v[0]]));if(a>best){best=a;seed=i;}}
  if(seed<0)break;if(groups>=hullFaces)return false;
  normal[groups]=g.t[seed].n;level[groups]=g.t[seed].d;group[seed]=groups;
  for(bool more=true;more;){more=false;for(i32 i=0;i<g.n;i++)if(g.t[i].live&&group[i]<0){
   bool in=true;for(i32 k=0;k<3;k++)in&=positive(dot(normal[groups],p[g.t[i].v[k]])-level[groups])<=flat;
   if(!in||(best>0&&size2(g.t[i].n)>0&&dot(g.t[i].n,normal[groups])<.9f))continue;
   for(i32 j=0;j<g.n;j++)if(g.t[j].live&&group[j]==groups&&touches(g.t[i],g.t[j])){group[i]=groups;more=true;break;}
  }}
  groups++;
 }
 if(groups<4)return false;
 o.points=o.faces=o.loops=o.edges=0;i32 name[hullPoints];
 const auto nameOf=[&](i32 v){for(i32 i=0;i<o.points;i++)if(name[i]==v)return i;if(o.points>=hullPoints)return none;name[o.points]=v;o.point[o.points]=p[v];return o.points++;};
 for(i32 f=0;f<groups;f++){
  // The rim: edges whose other side belongs to another face, chained one to the next.
  Few<i32,64> from,to;
  for(i32 i=0;i<g.n;i++)if(g.t[i].live&&group[i]==f)for(i32 k=0;k<3;k++){
   const i32 a=g.t[i].v[k],b=g.t[i].v[(k+1)%3];bool within_=false;
   for(i32 j=0;j<g.n&&!within_;j++)if(g.t[j].live&&group[j]==f&&j!=i)for(i32 m=0;m<3;m++)if(g.t[j].v[m]==b&&g.t[j].v[(m+1)%3]==a){within_=true;break;}
   if(!within_&&(!from.add(a)||!to.add(b)))return false;
  }
  if(from.n<3)continue;
  Few<i32,64> ring;i32 at=from[0];
  for(i32 k=0;k<from.n;k++){ring.add(at);i32 next=none;for(i32 j=0;j<from.n;j++)if(from[j]==at){next=to[j];break;}if(next<0)return false;at=next;if(at==ring[0])break;}
  if(at!=ring[0]||ring.n<3)return false;
  // Newell: the plane that fits all of its corners.
  V3 n{0,0,0},c{0,0,0};for(i32 k=0;k<ring.n;k++){const V3 a=p[ring[k]],b=p[ring[(k+1)%ring.n]];n+=V3{(a.y-b.y)*(a.z+b.z),(a.z-b.z)*(a.x+b.x),(a.x-b.x)*(a.y+b.y)};c+=a;}
  c*=1.f/(f32)ring.n;n=unit(n,normal[f]);
  // A corner that lies on the line between its neighbours is none.
  Few<i32,64> kept;for(i32 k=0;k<ring.n;k++){const V3 a=p[ring[(k+ring.n-1)%ring.n]],b=p[ring[k]],d=p[ring[(k+1)%ring.n]];if(dot(cross(b-a,d-b),n)>1e-9f+1e-4f*size(b-a)*size(d-b))kept.add(ring[k]);}
  if(kept.n<3||kept.n>faceMost||o.faces>=hullFaces||o.loops+kept.n>hullLoops)return false;
  HullFace&q=o.face[o.faces];q.n=n;q.first=(i16)o.loops;q.count=(i16)kept.n;q.d=-huge;
  for(i32 v:kept){const i32 k=nameOf(v);if(k<0)return false;o.loop[o.loops++]=(u8)k;q.d=most(q.d,dot(n,p[v]));}
  o.faces++;
 }
 // Mass by tetrahedra from the origin.
 double vol=0;V3 first{0,0,0};M3 cov{};
 const V3 ref=o.point[0];
 for(i32 f=0;f<o.faces;f++){const HullFace&q=o.face[f];const V3 a=o.point[o.loop[q.first]]-ref;for(i32 k=1;k+1<q.count;k++){
  const V3 b=o.point[o.loop[q.first+k]]-ref,c=o.point[o.loop[q.first+k+1]]-ref;const f32 v=dot(a,cross(b,c))/6;const V3 s=a+b+c;
  vol+=v;first+=s*(v*.25f);const f32 w=v*.05f;
  cov=cov+M3{(a*a.x+b*b.x+c*c.x+s*s.x)*w,(a*a.y+b*b.y+c*c.y+s*s.y)*w,(a*a.z+b*b.z+c*c.z+s*s.z)*w};
 }}
 if(!(vol>1e-12))return false;
 o.volume=(f32)vol;const V3 c=first/o.volume;shift=c+ref;
 cov=cov+M3{c*(-c.x*o.volume),c*(-c.y*o.volume),c*(-c.z*o.volume)};
 const f32 tr=cov.a.x+cov.b.y+cov.c.z;
 principal(diagonal({tr,tr,tr})+cov*-1.f,o.inertia,o.axes);
 o.box=nothing;o.ball=huge;
 for(i32 i=0;i<o.points;i++){o.point[i]=o.point[i]-shift;o.box=with(o.box,o.point[i]);}
 for(i32 f=0;f<o.faces;f++){o.face[f].d=o.face[f].d-dot(o.face[f].n,shift);o.ball=least(o.ball,o.face[f].d);}
 for(i32 f=0;f<o.faces;f++){const HullFace&q=o.face[f];for(i32 k=0;k<q.count;k++){
  const u8 a=o.loop[q.first+k],b=o.loop[q.first+(k+1)%q.count];if(a>b)continue;
  i32 other=none;for(i32 h=0;h<o.faces&&other<0;h++){const HullFace&r=o.face[h];for(i32 m=0;m<r.count;m++)if(o.loop[r.first+m]==b&&o.loop[r.first+(m+1)%r.count]==a){other=h;break;}}
  if(other<0||o.edges>=hullLoops/2)return false;
  o.edge[o.edges++]={a,b,(u8)f,(u8)other};
 }}
 return o.points-o.edges+o.faces==2;// Euler: it is closed
}
bool wrap(const V3*given,i32 count,Hull&out,V3&shift,f32 tolerance){
 constexpr i32 roomy=512;V3 p[roomy];i32 n=0;Box3 b=nothing;
 for(i32 i=0;i<count&&n<roomy;i++){if(!finite(given[i]))return false;p[n++]=given[i];b=with(b,given[i]);}
 if(n<4)return false;
 const f32 far=size(b.hi-b.lo),same=most(1e-5f*far,.25f*tolerance);
 // Points in one place are one.
 i32 m=0;for(i32 i=0;i<n;i++){bool had=false;for(i32 j=0;j<m&&!had;j++)had=size2(p[i]-p[j])<same*same;if(!had)p[m++]=p[i];}n=m;if(n<4)return false;
 for(i32 again=0;again<6;again++,tolerance*=2.5f){
  Grower g;g.p=p;
  i32 a=0,c=0;f32 best=-1;for(i32 k=0;k<3;k++){i32 lo=0,hi=0;for(i32 i=1;i<n;i++){if(p[i][k]<p[lo][k])lo=i;if(p[i][k]>p[hi][k])hi=i;}const f32 d=size2(p[hi]-p[lo]);if(d>best){best=d;a=lo;c=hi;}}
  i32 d=none;best=0;for(i32 i=0;i<n;i++){const f32 q=size2(cross(p[c]-p[a],p[i]-p[a]));if(q>best){best=q;d=i;}}if(d<0)return false;
  const V3 up=unit(cross(p[c]-p[a],p[d]-p[a]));i32 e=none;best=1e-5f*far;for(i32 i=0;i<n;i++){const f32 q=positive(dot(up,p[i]-p[a]));if(q>best){best=q;e=i;}}if(e<0)return false;
  if(dot(up,p[e]-p[a])>0)swap(c,d);
  g.face(a,c,d);g.face(a,e,c);g.face(c,e,d);g.face(d,e,a);
  bool ok=true;const f32 eps=most(tolerance*.5f,2e-6f*far);i32 corners=4;
  while(ok){
   // The point that lies farthest outside of any face.
   i32 who=none;f32 most_=eps;
   for(i32 i=0;i<n;i++){f32 q=-huge;for(i32 j=0;j<g.n;j++)if(g.t[j].live)q=most(q,dot(g.t[j].n,p[i])-g.t[j].d);if(q>most_){most_=q;who=i;}}
   if(who<0)break;
   if(++corners>hullPoints+32){ok=false;break;}
   Few<i32,256> ra,rb;
   for(i32 j=0;j<g.n;j++){Tri&t=g.t[j];if(!t.live||dot(t.n,p[who])-t.d<=1e-7f*far)continue;t.live=false;
    for(i32 k=0;k<3;k++){const i32 u=t.v[k],v=t.v[(k+1)%3];bool gone=false;for(i32 r=0;r<ra.n;r++)if(ra[r]==v&&rb[r]==u){ra.at[r]=ra.at[--ra.n];rb.at[r]=rb.at[--rb.n];gone=true;break;}if(!gone)ok&=ra.add(u)&&rb.add(v);}
   }
   i32 keep=0;for(i32 j=0;j<g.n;j++)if(g.t[j].live)g.t[keep++]=g.t[j];g.n=keep;
   for(i32 r=0;r<ra.n&&ok;r++)ok=g.face(ra[r],rb[r],who);
  }
  if(ok&&finish(g,p,out,shift,eps))return true;
 }
 return false;
}
}
