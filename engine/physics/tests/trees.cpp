#include "physics/tests/check.h"
#include "physics/tests/some.h"
#include "physics/broad/still.h"
#include "physics/broad/tree.h"
#include "physics/geometry/hollow.h"
#include "physics/narrow/closest.h"
#include <vector>
#include <set>
namespace eq::phys{
static Box3 crate(Chance&c,f32 far){const V3 p=some::spot(c,far),h{c.between(.05f,1),c.between(.05f,1),c.between(.05f,1)};return {p-h,p+h};}
TEST("trees: the still one finds what a plain look at all finds"){
 Chance c(31);
 for(i32 n:{0,1,2,3,4,5,17,200,3000}){
  std::vector<Box3> b((usize)n);for(auto&q:b)q=crate(c,20);if(n==200)for(auto&q:b)q=b[0];// all in one place
  std::vector<Fork> f((usize)StillTree::forksFor(n));std::vector<i32> ix((usize)n);StillTree t;grow(t,f.data(),b.data(),ix.data(),n);IS(sound(t,b.data(),n));IS(t.forks<=StillTree::forksFor(n));
  for(i32 k=0;k<100;k++){
   const Box3 q=crate(c,20);std::set<i32> a,w;t.overlap(q,[&](i32 i){IS(a.insert(i).second);return true;});for(i32 i=0;i<n;i++)if(meet(b[(usize)i],q))w.insert(i);IS(a==w);
   const V3 p=some::spot(c,25),d=some::spot(c,40);const auto to=[&](i32 i){const Struck s=ray(box(half(b[(usize)i]),0),p-middle(b[(usize)i]),d);return s.hit?s.t:2.f;};
   f32 best=2;for(i32 i=0;i<n;i++)best=least(best,to(i));f32 got=2;t.sweep(p,d,{0,0,0},1,[&](i32 i,f32 far){const f32 q_=to(i);if(q_<=far){got=least(got,q_);return q_;}return far;});IS(got==best);
  }
 }
}
TEST("trees: the moving one stays sound through ten thousand changes"){
 Chance c(32);std::vector<u8> mem(1<<20);Block k(mem.data(),mem.size());Tree t;t.make(k,400);
 struct Thing{Box3 b;i32 leaf;};std::vector<Thing> a(400,{nothing,none});i32 changed=0;
 for(i32 i=0;i<12000;i++){
  const i32 w=c.below(400);Thing&q=a[(usize)w];
  if(q.leaf<0){q.b=crate(c,30);q.leaf=t.add(q.b,w,1u<<(w&3));}
  else if(c.below(5)==0){t.remove(q.leaf);q.leaf=none;}
  else{const V3 d=some::spot(c,.3f);q.b={q.b.lo+d,q.b.hi+d};changed+=t.move(q.leaf,q.b,.1f,d*2);}
  if(i%50==0){
   IS(t.sound());const Box3 x=crate(c,30);std::set<i32> got,want;t.overlap(x,3,[&](i32 j){if(meet(a[(usize)j].b,x))got.insert(j);return true;});for(i32 j=0;j<400;j++)if(a[(usize)j].leaf>=0&&(j&3)<2&&meet(a[(usize)j].b,x))want.insert(j);IS(got==want);
   std::set<i32> p,r;t.pairs([&](i32 x_,i32 y){if(meet(a[(usize)x_].b,a[(usize)y].b))IS(p.insert(least(x_,y)*400+most(x_,y)).second);});for(i32 x_=0;x_<400;x_++)for(i32 y=x_+1;y<400;y++)if(a[(usize)x_].leaf>=0&&a[(usize)y].leaf>=0&&meet(a[(usize)x_].b,a[(usize)y].b))r.insert(x_*400+y);IS(p==r);
  }
 }
 IS(changed>1000);IS(t.deep()<20);
}
TEST("hollow: land and the same land as a mesh"){
 Chance c(33);const i32 w=33,d=29;std::vector<f32> h((usize)(w*d));for(auto&q:h)q=c.between(-.6f,.6f);
 Land l;l.height=h.data();l.wide=w;l.deep=d;l.step=.7f;l.corner={-11,2,-9};l.bounds();
 std::vector<V3> p;for(i32 j=0;j<d;j++)for(i32 i=0;i<w;i++)p.push_back(l.at(i,j));
 std::vector<i32> t;for(i32 q=0;q<2*(w-1)*(d-1);q++){const i32 i=q/2%(w-1),j=q/2/(w-1),a=i+j*w;if(q&1)t.insert(t.end(),{a,a+w+1,a+1});else t.insert(t.end(),{a,a+w,a+w+1});}
 std::vector<u8> mem(1<<22);Block keep(mem.data(),mem.size()/2),scratch(mem.data()+mem.size()/2,mem.size()/2);Mesh m;IS(weave(m,keep,scratch,p.data(),(i32)p.size(),t.data(),(i32)t.size()/3));
 for(i32 q=0;q<m.triangles;q++){V3 a[3],b[3];m.of(q,a);l.of(q,b);IS(a[0]==b[0]&&a[1]==b[1]&&a[2]==b[2]);IS(m.edge[q]==l.edges(q));IS(cross(a[1]-a[0],a[2]-a[0]).y>0);}
 i32 hits=0;
 for(i32 i=0;i<6000;i++){
  const V3 a{c.between(-14,14),c.between(1.5f,6),c.between(-12,12)},b=some::spot(c,14)-V3{0,8,0};const Felt x=ray(m,a,b),y=ray(l,a,b);
  IS(x.hit==y.hit);if(x.hit&&y.hit){hits++;NEAR(x.t,y.t,1e-5);const V3 q=a+b*x.t;NEAR(l.level(q.x,q.z),q.y,2e-3);}
 }
 IS(hits>2000);V3 n;const f32 y=l.level(-11+.35f,-9+.2f,&n);NEAR(n.y>0,1,0);NEAR(l.level(-11+.35f+.01f,-9+.2f)-y,-n.x/n.y*.01f,1e-5);
}
}
