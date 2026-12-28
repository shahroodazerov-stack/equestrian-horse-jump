#include "physics/geometry/hollow.h"
#include "physics/narrow/closest.h"
namespace eq::phys{
// An edge sticks out if both sides bend away from each other by more than two degrees. Asked from either side it is the same.
static V3 up(const V3*c){return unit(cross(c[1]-c[0],c[2]-c[0]));}
static bool sticksOut(const V3*c,const V3*d){const V3 n=up(c),m=up(d);return dot(n,m)<.9994f&&dot(n-m,(c[0]+c[1]+c[2])-(d[0]+d[1]+d[2]))>0;}
bool weave(Mesh&m,const V3*points,i32 np,const i32*corners,i32 nt,const MeshRoom&r){
 m.point=points;m.points=np;m.corner=corners;m.triangles=nt;m.edge=r.edge;if(nt<1)return false;
 for(i32 i=0;i<3*nt;i++)if(corners[i]<0||corners[i]>=np)return false;
 for(i32 t=0;t<nt;t++){V3 c[3];m.of(t,c);r.boxes[t]={least(c[0],least(c[1],c[2])),most(c[0],most(c[1],c[2]))};}
 grow(m.tree,r.forks,r.boxes,r.index,nt);
 // Edges by their two corners, the smaller first: neighbours come to lie side by side.
 const auto lo=[&](i32 e){const i32 a=corners[e],b=corners[e/3*3+(e+1-e/3*3)%3];return least(a,b);};
 const auto hi=[&](i32 e){const i32 a=corners[e],b=corners[e/3*3+(e+1-e/3*3)%3];return most(a,b);};
 for(i32 e=0;e<3*nt;e++)r.sorted[e]=e;
 sort(r.sorted,3*nt,[&](i32 a,i32 b){const i32 x=lo(a),y=lo(b);if(x!=y)return x<y;const i32 p=hi(a),q=hi(b);return p!=q?p<q:a<b;});
 for(i32 t=0;t<nt;t++)r.edge[t]=7;
 for(i32 i=0;i<3*nt;){
  i32 j=i+1;while(j<3*nt&&lo(r.sorted[j])==lo(r.sorted[i])&&hi(r.sorted[j])==hi(r.sorted[i]))j++;
  if(j-i==2){
   const i32 a=r.sorted[i],b=r.sorted[i+1];V3 c[3],d[3];m.of(a/3,c);m.of(b/3,d);
   // Only if both turn their outsides the same way is it one surface.
   if(corners[a]!=corners[b]&&!sticksOut(c,d)){r.edge[a/3]&=(u8)~(1<<a%3);r.edge[b/3]&=(u8)~(1<<b%3);}
  }
  i=j;
 }
 return true;
}
bool weave(Mesh&m,Block&keep,Block&scratch,const V3*points,i32 np,const i32*corners,i32 nt){
 MeshRoom r;r.forks=keep.many<Fork>((usize)StillTree::forksFor(nt));r.edge=keep.many<u8>((usize)nt);
 const usize had=scratch.used;r.boxes=scratch.many<Box3>((usize)nt);r.index=scratch.many<i32>((usize)nt);r.sorted=scratch.many<i32>((usize)(3*nt));
 const bool ok=!keep.failed&&!scratch.failed&&weave(m,points,np,corners,nt,r);scratch.used=had;return ok;
}
u8 Land::edges(i32 t)const{
 const i32 q=t/2,i=q%(wide-1),j=q/(wide-1);V3 c[3];of(t,c);u8 m=0;
 const auto ask=[&](i32 k,i32 p,i32 r,i32 odd){if(p<0||r<0||p>wide-2||r>deep-2){m|=(u8)(1<<k);return;}V3 d[3];of(2*(p+r*(wide-1))+odd,d);if(sticksOut(c,d))m|=(u8)(1<<k);};
 if(t&1){ask(0,i,j,0);ask(1,i+1,j,0);ask(2,i,j-1,0);}   // the diagonal, the side at i+1, the side at j
 else{ask(0,i-1,j,1);ask(1,i,j+1,1);ask(2,i,j,1);}      // the side at i, the side at j+1, the diagonal
 return m;
}
f32 Land::level(f32 x,f32 z,V3*n)const{
 const f32 k=1/step,fx=within((x-corner.x)*k,0.f,(f32)(wide-1)),fz=within((z-corner.z)*k,0.f,(f32)(deep-1));
 const i32 i=least((i32)fx,wide-2),j=least((i32)fz,deep-2);const f32 u=fx-(f32)i,v=fz-(f32)j;const f32*h=height+i+j*wide;
 f32 dx,dz;if(v>u){dz=h[wide]-h[0];dx=h[wide+1]-h[wide];}else{dx=h[1]-h[0];dz=h[wide+1]-h[1];}
 if(n)*n=unit(V3{-dx*k,1,-dz*k});return corner.y+h[0]+dx*u+dz*v;
}
Felt ray(const Mesh&m,V3 p,V3 d,f32 most_){
 Felt o{most_,{0,1,0},none,false};
 m.tree.sweep(p,d,{0,0,0},most_,[&](i32 t,f32 far){V3 c[3];m.of(t,c);const Struck s=ray(triangle(c),p,d,far);if(s.hit&&(s.t<o.t||!o.hit)){o={s.t,s.n,t,true};return s.t;}return far;});
 return o;
}
Felt ray(const Land&l,V3 p,V3 d,f32 most_){
 // From square to square along the line (Amanatides and Woo 1987).
 Felt o{most_,{0,1,0},none,false};const Box3 b=l.box();f32 lo=0,hi=most_;
 for(i32 k=0;k<3;k++){if(positive(d[k])<1e-20f){if(p[k]<b.lo[k]||p[k]>b.hi[k])return o;continue;}const f32 q=1/d[k];f32 x=(b.lo[k]-p[k])*q,y=(b.hi[k]-p[k])*q;if(x>y)swap(x,y);lo=most(lo,x-1e-5f);hi=least(hi,y+1e-5f);}
 if(lo>hi)return o;
 const V3 a=p+d*lo;const f32 k=1/l.step;i32 i=within((i32)((a.x-l.corner.x)*k),0,l.wide-2),j=within((i32)((a.z-l.corner.z)*k),0,l.deep-2);
 const i32 si=d.x>0?1:-1,sj=d.z>0?1:-1;const f32 di=positive(d.x)>1e-20f?l.step/positive(d.x):huge,dj=positive(d.z)>1e-20f?l.step/positive(d.z):huge;
 f32 ti=di<huge?(l.corner.x+(f32)(i+(si>0))*l.step-p.x)/d.x:huge,tj=dj<huge?(l.corner.z+(f32)(j+(sj>0))*l.step-p.z)/d.z:huge;f32 at=lo;
 for(;;){
  const f32 next=least(ti,tj),y0=p.y+d.y*at,y1=p.y+d.y*least(next,hi);const f32*h=l.height+i+j*l.wide;
  if(least(y0,y1)<=l.corner.y+most(most(h[0],h[1]),most(h[l.wide],h[l.wide+1]))+1e-4f)for(i32 u=0;u<2;u++){
   const i32 t=2*(i+j*(l.wide-1))+u;V3 c[3];l.of(t,c);const Struck s=ray(triangle(c),p,d,o.t);if(s.hit&&(!o.hit||s.t<o.t))o={s.t,s.n,t,true};
  }
  if(o.hit||next>hi)return o;
  at=next;if(ti<tj){i+=si;ti+=di;if(i<0||i>l.wide-2)return o;}else{j+=sj;tj+=dj;if(j<0||j>l.deep-2)return o;}
 }
}
}
