#include "physics/narrow/manifold.h"
namespace eq::phys{
namespace{
constexpr i32 clipMost=2*faceMost+2;
struct Poly{V3 p[clipMost];i32 n;};
// What of the polygon lies on the inner side of the plane.
void clip(Poly&q,V3 n,f32 d){
 Poly o;o.n=0;if(q.n==0)return;
 if(q.n==1){if(dot(n,q.p[0])>d)q.n=0;return;}
 const i32 edges=q.n==2?1:q.n;
 if(q.n==2){
  const f32 a=dot(n,q.p[0])-d,b=dot(n,q.p[1])-d;if(a>0&&b>0){q.n=0;return;}
  if(a>0)q.p[0]=mix(q.p[0],q.p[1],a/(a-b));else if(b>0)q.p[1]=mix(q.p[1],q.p[0],b/(b-a));return;
 }
 for(i32 i=0;i<edges;i++){
  const V3 p=q.p[i],r=q.p[(i+1)%q.n];const f32 a=dot(n,p)-d,b=dot(n,r)-d;
  if(a<=0&&o.n<clipMost)o.p[o.n++]=p;
  if((a<0&&b>0)||(a>0&&b<0))if(o.n<clipMost)o.p[o.n++]=mix(p,r,a/(a-b));
 }
 q=o;
}
struct Many{Spot at[clipMost];i32 n;};
// The four that carry best: the deepest, the one farthest from it, and on each side the one that spans the largest surface.
void choose(Many&m,V3 n,Patch&o){
 o.count=0;
 if(m.n<=4){for(i32 i=0;i<m.n;i++)o.at[o.count++]=m.at[i];return;}
 i32 a=0,b=none,c=none,d=none;f32 best=huge;for(i32 i=0;i<m.n;i++)if(m.at[i].gap<best-1e-5f){best=m.at[i].gap;a=i;}
 // Among those that touch at all a deeper one counts a little more than one that is only near.
 const auto worth=[&](i32 i){return within(1-20*most(0.f,m.at[i].gap-best),.05f,1.f);};
 best=0;for(i32 i=0;i<m.n;i++){const f32 q=size2(m.at[i].p-m.at[a].p)*worth(i);if(q>best){best=q;b=i;}}
 if(b<0){o.at[o.count++]=m.at[a];return;}
 f32 hi=1e-8f,lo=-1e-8f;const V3 e=m.at[b].p-m.at[a].p;
 for(i32 i=0;i<m.n;i++){if(i==a||i==b)continue;const f32 q=dot(cross(e,m.at[i].p-m.at[a].p),n)*worth(i);if(q>hi){hi=q;c=i;}if(q<lo){lo=q;d=i;}}
 o.at[o.count++]=m.at[a];o.at[o.count++]=m.at[b];if(c>=0)o.at[o.count++]=m.at[c];if(d>=0)o.at[o.count++]=m.at[d];
}
void build(const Shape&a,const Shape&b,const Pose&rel,const Closest&c,f32 margin,Patch&o){
 o.n=c.n;o.count=0;o.part=0;const Spot nearest{(c.a+c.b)*.5f,c.gap};
 if(c.gap>margin)return;
 Side A,B;sideTowards(a,c.n,A);if(A.n<2){o.at[0]=nearest;o.count=1;return;}
 const M3 m=matrix(rel.q);sideTowards(b,-under(m,c.n),B);if(B.n<2){o.at[0]=nearest;o.count=1;return;}
 for(i32 i=0;i<B.n;i++)B.at[i]=m*B.at[i]+rel.p;B.normal=m*B.normal;
 Many list;list.n=0;
 if(A.n==2&&B.n==2){
  // Two poles: side by side they touch along what they share, crossed in one place.
  const V3 u=A.at[1]-A.at[0],v=B.at[1]-B.at[0];const f32 uu=dot(u,u),vv=dot(v,v);
  if(size2(cross(u,v))>2.5e-3f*uu*vv||uu<1e-8f||vv<1e-8f){o.at[0]=nearest;o.count=1;return;}
  Poly q{};q.n=2;q.p[0]=B.at[0];q.p[1]=B.at[1];clip(q,u,dot(u,A.at[1]));clip(q,-u,-dot(u,A.at[0]));
  for(i32 i=0;i<q.n;i++){const V3 x=A.at[0]+u*(dot(q.p[i]-A.at[0],u)/uu);const f32 g=dot(q.p[i]-x,c.n);if(g<=margin)list.at[list.n++]={x+c.n*(.5f*g),g};}
 }else{
  // The flatter side gives the frame, the other one is cut to it.
  const f32 fa=A.n>2?dot(A.normal,c.n):-1,fb=B.n>2?-dot(B.normal,c.n):-1;const bool first=fa+.002f>=fb;const Side&R=first?A:B;const Side&I=first?B:A;
  Poly q{};q.n=I.n;for(i32 i=0;i<I.n;i++)q.p[i]=I.at[i];
  for(i32 i=0;i<R.n&&q.n;i++){const V3 p=R.at[i],r=R.at[(i+1)%R.n],s=cross(r-p,R.normal);clip(q,s,dot(s,p));}
  const f32 k=first?fa:fb;
  if(k>.05f){
   // Along the normal of the touch, and not along that of the side. Nothing is deeper along it than the shapes are.
   const f32 side=first?1.f:-1.f;
   for(i32 i=0;i<q.n;i++){const f32 g=most(dot(q.p[i]-R.at[0],R.normal)/k,c.gap);if(g<=margin)list.at[list.n++]={q.p[i]-c.n*(side*.5f*g),g};}
  }
 }
 f32 best=huge;for(i32 i=0;i<list.n;i++)best=least(best,list.at[i].gap);
 // Edge against edge: the sides know nothing of the nearest place.
 if(best>c.gap+.003f){if(list.n<3||c.gap<best-.01f){if(list.n>=clipMost)list.n--;list.at[list.n++]=nearest;}}
 choose(list,c.n,o);
}
}
void touch(const Shape&a,const Shape&b,const Pose&rel,f32 margin,Patch&o,Hint*hint){
 const Closest c=closest(a,b,rel,hint,margin);if(c.gap>margin){o.count=0;o.n=c.n;o.part=0;return;}build(a,b,rel,c,margin,o);
}
// A long round thing on land. Along a straight line the land goes up and down in straight pieces, which end where the line
// crosses the grid or a diagonal of it. So the land comes nearest at one of these places or under an end, and there are
// twenty of them where a pole lies over a hundred triangles.
static i32 poleOnLand(const Land&l,const Shape&b,const Pose&rel,f32 margin,Patch*out,i32 room){
 const f32 h=b.half.x,r=b.kind==Kind::Pole?b.half.y:b.round,step=l.step;const V3 u=turn(rel.q,{1,0,0}),e=rel.p-u*h,w=u*(2*h);
 if(least(e.y,e.y+w.y)-r-margin>l.corner.y+l.high)return 0;
 struct Heap{V3 n;Many m;f32 deep;};Heap g[4];i32 heaps=0;
 const auto ask=[&](f32 t){
  const V3 p=e+w*t;if(!l.over(p.x,p.z))return;const f32 y=l.level(p.x,p.z),k=.35f*step;if(p.y-y-r>margin*1.5f||p.y-y<-l.thick)return;
  const f32 x0=l.level(p.x-k,p.z),x1=l.level(p.x+k,p.z),z0=l.level(p.x,p.z-k),z1=l.level(p.x,p.z+k);const V3 n=unit(V3{x0-x1,2*k,z0-z1});
  const f32 a=dot(n,u),round=b.kind==Kind::Pole?r*root(most(0.f,1-a*a)):r,gap=(p.y-y)*n.y-round;if(gap>margin)return;
  i32 q=none;for(i32 i=0;i<heaps;i++)if(dot(g[i].n,n)>.985f){q=i;break;}
  if(q<0){if(heaps==4)return;q=heaps++;g[q].n=n;g[q].m.n=0;g[q].deep=huge;}
  if(g[q].m.n<clipMost)g[q].m.at[g[q].m.n++]={p-n*(round+.5f*gap),gap};g[q].deep=least(g[q].deep,gap);
 };
 ask(0);ask(1);
 // The lines x=i, z=j and x-z=k of the grid.
 const f32 x=(e.x-l.corner.x)/step,z=(e.z-l.corner.z)/step,dx=w.x/step,dz=w.z/step;
 const auto lines_=[&](f32 from,f32 d){if(positive(d)<1e-3f)return;const f32 lo=least(from,from+d),hi=most(from,from+d);i32 i=(i32)lo;if((f32)i<=lo)i++;for(i32 k=0;(f32)i<hi&&k<24;i++,k++)ask(((f32)i-from)/d);};
 lines_(x,dx);lines_(z,dz);lines_(x-z,dx-dz);
 i32 n=0;for(i32 k=0;k<heaps&&n<room;k++){i32 q=none;f32 best=huge;for(i32 i=0;i<heaps;i++)if(g[i].m.n&&g[i].deep<best){best=g[i].deep;q=i;}if(q<0)break;out[n].n=g[q].n;choose(g[q].m,g[q].n,out[n]);out[n].part=q;g[q].m.n=0;n++;}
 return n;
}
i32 touchHollow(const Shape&a,const Shape&b,const Pose&rel,f32 margin,Patch*out,i32 room){
 if(a.kind==Kind::Land&&(b.kind==Kind::Pole||b.kind==Kind::Capsule)&&b.half.x>2*(b.kind==Kind::Pole?b.half.y:b.round))return poleOnLand(*a.as.land,b,rel,margin,out,room);
 const Box3 box_=grown(boxOf(b,rel),margin);i32 n=0;
 // Of each plane all places first, then the best four of them.
 struct Heap{V3 n;Many m;i32 part;f32 deep;};Heap h[8];i32 heaps=0;const V3 mid=rel.p;
 const auto one=[&](i32 t,const V3*c,u8 edges){
  const V3 up=unit(cross(c[1]-c[0],c[2]-c[0]));const f32 above=dot(up,mid-c[0]);
  // Whoever has his middle under it came from behind, unless he has only just gone through.
  if(above<-.5f*reach(b))return true;
  const Shape s=triangle(c);Closest q=closest(s,b,rel,nullptr,margin);if(q.gap>margin)return true;
  if(dot(q.n,up)<0&&above<0)return true;
  const f32 facing=dot(q.n,up);
  if(facing<.999999f){
   // On which edge is it? If that one does not stick out, the surface goes on there and the way out is up.
   bool flat=facing<=0;const V3 x=q.a;
   for(i32 k=0;k<3;k++){const V3 e=c[(k+1)%3]-c[k];const f32 l=dot(e,e);if(l<=0)continue;const V3 d=x-c[k]-e*within(dot(x-c[k],e)/l,0.f,1.f);if(size2(d)<1e-6f*most(1.f,l)&&!(edges>>k&1))flat=true;}
   if(flat){
    const M3 m=matrix(rel.q);const V3 low=m*farthest(b,-under(m,up))+rel.p-up*b.round;const f32 g=dot(up,low-c[0]);if(g>margin)return true;
    q.n=up;if(!q.deep||g<0){q.gap=g;q.b=low;q.a=low-up*g;
     // It must really lie over this triangle, or the neighbour will say it better.
     bool in=true;for(i32 k=0;k<3;k++)in&=dot(cross(up,c[(k+1)%3]-c[k]),q.a-c[k])>=-.02f;
     if(!in){q.gap=margin;}
    }
   }
  }
  Patch p;build(s,b,rel,q,margin,p);if(q.gap>=margin)for(i32 i=0;i<p.count;i++)if(p.at[i].gap>=margin){p.at[i]=p.at[--p.count];i--;}
  if(!p.count)return true;
  i32 w=none;for(i32 i=0;i<heaps;i++)if(dot(h[i].n,p.n)>.9998f){w=i;break;}
  if(w<0){if(heaps==8)return true;w=heaps++;h[w].n=p.n;h[w].m.n=0;h[w].part=t;h[w].deep=huge;}
  for(i32 i=0;i<p.count;i++){
   bool had=false;for(i32 j=0;j<h[w].m.n;j++)if(size2(h[w].m.at[j].p-p.at[i].p)<1e-6f){had=true;break;}
   if(!had&&h[w].m.n<clipMost)h[w].m.at[h[w].m.n++]=p.at[i];
   if(p.at[i].gap<h[w].deep){h[w].deep=p.at[i].gap;h[w].part=t;}
  }
  return true;
 };
 if(a.kind==Kind::Mesh)a.as.mesh->touching(box_,one);else a.as.land->touching(box_,one);
 for(i32 k=0;k<heaps&&n<room;k++){
  // The deepest planes first, if there are more than fit.
  i32 w=none;f32 best=huge;for(i32 i=0;i<heaps;i++)if(h[i].m.n&&h[i].deep<best){best=h[i].deep;w=i;}
  if(w<0)break;out[n].n=h[w].n;choose(h[w].m,h[w].n,out[n]);out[n].part=h[w].part;h[w].m.n=0;n++;
 }
 return n;
}
}
