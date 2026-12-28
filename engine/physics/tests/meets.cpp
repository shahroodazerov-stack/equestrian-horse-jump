#include "physics/tests/check.h"
#include "physics/field/meets.h"
#include "physics/fence/fence.h"
#include <vector>
#include <cstring>
namespace eq::phys{
namespace{
struct Place{std::vector<u8> m;Field f;Place(i32 n=4096){m.resize(Field::bytes({n})+64);Block b(m.data(),m.size());IS(f.make(b,{n}));}};
f32 hill(const void*,f32 x,f32 z){return .2f*x-.1f*z;}
const Ground flat{},hilly{hill,nullptr};
Limb limb(V3 a,V3 b,f32 r,V3 v={0,0,0}){return {a,b,r,v,v};}
i32 wall(Field&f,V3 a,V3 b,f32 high,i32 n,i32 up){i32 first=none;for(i32 i=0;i<n;i++)for(i32 j=0;j<up;j++){const V3 p=a+(b-a)*((f32)i/(f32)n),q=a+(b-a)*((f32)(i+1)/(f32)n),l{0,high*(f32)j/(f32)up,0},h{0,high*(f32)(j+1)/(f32)up,0};const i32 k=f.sheet(p+l,q+l,q+h,Hard::Stone);if(first==none)first=k;f.sheet(p+l,q+h,p+h,Hard::Stone);}return first;}
}
TEST("field: a trunk, a person and a cask say where they are touched, how hard, and what gives"){
 Place a;const i32 t=a.f.trunk({0,0,-3},.3f,12),p=a.f.person({3,0,0}),c=a.f.block({-3,0,0},{.4f,.5f,.4f},.6f,Hard::Wood,60);a.f.close();
 for(const Ground&g:{flat,hilly}){const auto up=[&](f32 x,f32 z){return g(x,z)+1.2f;};Contact o[8];
  Limb l=limb({0,up(0,-3),-2.2f},{0,up(0,-3),-1},.35f,{0,0,-5});i32 n=a.f.meets(&l,1,{0,up(0,0),0},g,.2f,o,8);IS(n==1);IS(o[0].id==t);NEAR(o[0].gap,.15f,.002f);NEAR(o[0].n.z,1,.001f);NEAR(o[0].p.z,-2.7f,.003f);NEAR(o[0].v.z,-5,0);IS(!o[0].gives&&o[0].hard==Hard::Wood);
  l=limb({2.5f,up(3,0),-.5f},{2.5f,up(3,0),.5f},.35f,{1,0,0});n=a.f.meets(&l,1,{2,up(3,0),0},g,.05f,o,8);IS(n==1);IS(o[0].id==p&&o[0].gives&&o[0].kg==72&&o[0].hard==Hard::Flesh);NEAR(o[0].gap,.5f-.56f,.002f);NEAR(o[0].n.x,-1,.01f);
  l=limb({-3,g(-3,0)+1.3f,-1},{-3,g(-3,0)+1.3f,1},.35f);n=a.f.meets(&l,1,{-3,2,0},g,.05f,o,8);IS(n==2);for(i32 i=0;i<n;i++){IS(o[i].id==c);NEAR(o[i].n.y,1,.001f);NEAR(o[i].gap,-.05f,.002f);}
  l=limb({0,up(0,0),0},{0,up(0,0),1},.35f);IS(a.f.meets(&l,1,{0,1,0},g,.05f,o,8)==0);}
}
TEST("field: a wall of many triangles is felt as one wall, and from the side that he came from"){
 Place a;wall(a.f,{-6,0,0},{6,0,0},2.5f,40,8);a.f.close();Contact o[8];Chance c(4);
 for(i32 i=0;i<400;i++){const f32 x=c.between(-5,5),s=c.below(2)?1.f:-1.f,turn_=c.between(-.05f,.05f),in=c.between(-.25f,.1f);
  // Along the wall, across no more than a hand. Even when he has gone in deep the way out is back to where he is.
  const V3 d{cosine(turn_),0,sine(turn_)};const V3 m{x,1.2f,s*(.35f+in+.6f*positive(d.z))};Limb l=limb(m-d*.6f,m+d*.6f,.35f);const i32 n=a.f.meets(&l,1,{x,1.2f,s*.7f},flat,.12f,o,8);IS(n>=1);IS(n<=3);
  if(!(o[0].n.z*s>.999f))std::printf("       %g %g %g: %g %g %g\n",x,turn_,in,o[0].n.x,o[0].n.y,o[0].n.z);IS(o[0].n.z*s>.999f);NEAR(o[0].gap,in,.003f);for(i32 k=0;k<n;k++)IS(o[k].n.z*s>.99f);}
 // Through it with his breast.
 Limb l=limb({0,1.2f,.5f},{0,1.2f,-.3f},.3f,{0,0,-6});const i32 n=a.f.meets(&l,1,{0,1.2f,1},flat,.05f,o,8);IS(n>=1);IS(o[0].n.z>.99f);NEAR(o[0].gap,-.6f,.01f);IS(o[0].v.z==-6);
}
TEST("field: every step gives the same, however the things were put in and whatever stands far away"){
 Chance c(9);Place a(3000),b(3000);std::vector<V3> spots;for(i32 i=0;i<2000;i++){V3 p;p.x=c.between(-60,60);p.y=c.between(.1f,.5f);p.z=c.between(-60,60);spots.push_back(p);}
 for(i32 i=0;i<2000;i++)a.f.trunk({spots[(usize)i].x,0,spots[(usize)i].z},spots[(usize)i].y,9);for(i32 i=1999;i>=0;i--)b.f.trunk({spots[(usize)i].x,0,spots[(usize)i].z},spots[(usize)i].y,9);a.f.close();b.f.close();i32 all=0;f32 off=0;
 for(i32 i=0;i<500;i++){Limb l[6];V3 m;m.x=c.between(-50,50);m.y=1.2f;m.z=c.between(-50,50);for(i32 k=0;k<6;k++){V3 d;d.x=c.between(-1,1);d.y=c.between(-1,.6f);d.z=c.between(-1,1);l[k]=limb(m,m+d,.15f);}
  Contact o[32],q[32];const i32 n=a.f.meets(l,6,m,flat,.1f,o,32),e=b.f.meets(l,6,m,flat,.1f,q,32);IS(n==e);for(i32 k=0;k<n&&k<e;k++){IS(o[k].limb==q[k].limb);IS(o[k].id==1999-q[k].id);IS(o[k].gap==q[k].gap);
   const V3 t=spots[(usize)o[k].id];const f32 far=root(square(o[k].p.x-t.x)+square(o[k].p.z-t.z));off=most(off,positive(far-t.y));IS(o[k].gap<=.1f);}all+=n;}
 std::printf("       %d touches, the place on a trunk is at most %.5f m off\n",all,off);IS(all>300);IS(off<1e-4f);
}
TEST("field: he sees on his arc what is in the way, and on which side there is room"){
 Place a;a.f.trunk({0,0,-10},.3f,12);a.f.trunk({1.6f,0,-10},.3f,12);wall(a.f,{-3,0,-20},{-3,0,5},2,20,2);a.f.close();
 for(const Ground&g:{flat,hilly}){Ahead s=a.f.ahead({0,0,0},0,0,.45f,18,g);IS(s.id==0);NEAR(s.far,9.25f,.12f);
  s=a.f.ahead({0,0,0},.25f,0,.45f,18,g);IS(s.id==none);IS(s.far==18);
  s=a.f.ahead({.3f,0,0},0,0,.45f,18,g);IS(s.id==0);IS(s.left>s.far);IS(s.right>s.far);
  // Bending away to the left he comes to the wall.
  s=a.f.ahead({0,0,0},-.2f,-.02f,.45f,18,g);IS(s.id>1);IS(s.far<12);IS(s.right>s.left);
  // Along the wall there is nothing before him.
  s=a.f.ahead({-2.4f,0,0},0,0,.45f,12,g);IS(s.id==none);}
}
TEST("field: poles and wings are there with their weight, and get what he gives them"){
 YardSize s{2,8,4,4,4,64};const Size z=Yard::world(s);std::vector<u8> m(World::bytes(z)+64),n(Yard::bytes(s)+64);World w;Yard y;Block b(m.data(),m.size()),c(n.data(),n.size());IS(w.make(b,z));IS(y.make(c,s));
 const i32 land_=w.add({.role=Role::Fixed});w.attach(land_,box({60,.5f,60}),{.kind=IsGround,.at={{0,-.5f,0},still}});y.build(w,upright(1.3f,3),{{0,0,-2},still});
 Place a;a.f.world=&w;a.f.kinds=IsRail|IsStand;a.f.close();Contact o[32];Limb l=limb({0,1.3f,-1},{0,1.3f,-1.7f},.3f,{0,0,-4});const i32 k=a.f.meets(&l,1,{0,1.3f,0},flat,.05f,o,32);IS(k>=1);IS(o[0].id>=Field::loose);IS(o[0].gives);IS(o[0].kg>5);IS(o[0].kg<16);IS(o[0].n.z>.5f);
 const i32 body=w.part[o[0].id-Field::loose].body;a.f.give(o[0],o[0].n*(-3*o[0].kg));IS(w.body[body].v.z<-2);for(i32 i=0;i<240;i++)y.step(w,1.f/120);IS(w.body[body].at.p.y<.4f);
 const Ahead e=a.f.ahead({1.75f+.5f,0,3},0,0,.45f,12,flat);IS(e.id>=Field::loose);IS(e.far>4);IS(e.far<5);// a wing is no ghost
}
}
