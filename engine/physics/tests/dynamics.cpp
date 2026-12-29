#include "physics/tests/check.h"
#include "physics/tests/some.h"
#include "physics/dynamics/world.h"
#include "physics/dynamics/joint.h"
#include <vector>
#include <cmath>
namespace eq::phys{
namespace{
struct Room{
 std::vector<u8> m;World w;Rules r;
 explicit Room(Size s={},Rules rules={}):r(rules){m.resize(World::bytes(s));Block b(m.data(),m.size());IS(w.make(b,s,rules));}
 i32 floor(Stuff s={},Quat q=still){const i32 b=w.add({.role=Role::Fixed,.at={turn(q,{0,-1,0}),q}});w.attach(b,box({60,1,60}),{.stuff=s});return b;}
 i32 thing(const Shape&s,V3 p,Quat q=still,PartDef d={},BodyDef b={}){b.at={p,q};const i32 i=w.add(b);w.attach(i,s,d);return i;}
 void run(f32 seconds){for(i32 i=0,n=(i32)(seconds*120+.5f);i<n;i++)w.step(1.f/120);}
 const Body&operator[](i32 i){return w.body[i];}
};
}
TEST("bodies: what falls, falls by g t t / 2"){
 Room r;const i32 a=r.thing(ball(.2f),{0,50,0});r.run(1);NEAR(r[a].at.p.y,50-.5*9.81,.02);NEAR(r[a].v.y,-9.81,1e-3);
}
TEST("bodies: a box comes to rest, does not sink and sleeps"){
 Room r;r.floor();const i32 a=r.thing(box({.5f,.3f,.4f}),{0,.6f,0},about({0,1,0},.3f));r.run(2);NEAR(r[a].at.p.y,.3f,.003);NEAR(size(r[a].v),0,1e-3);IS(r.w.asleep(a));NEAR(r[a].at.p.x,0,.002);
 r.w.push(a,r[a].at.p,{200,0,0});IS(!r.w.asleep(a));r.run(.1f);IS(r[a].at.p.x>.01f);
}
TEST("bodies: rubbing holds up to its angle and slides beyond it"){
 for(f32 rub:{.2f,.5f,.9f})for(f32 k:{.93f,1.07f}){
  Room r;const f32 a=arctan(rub*k,1);const Quat q=about({0,0,1},a);r.floor({.rub=rub},q);const i32 b=r.thing(box({.4f,.1f,.4f}),turn(q,{0,.101f,0}),q,{.stuff={.rub=rub}});r.run(2);
  const f32 way=size(r[b].at.p-turn(q,{0,.1f,0}));const f32 want=k<1?0:.5f*9.81f*(sine(a)-rub*cosine(a))*4;NEAR(way,want,k<1?.01:.12*want+.02);
 }
}
TEST("bodies: a ball springs back to its share of the height"){
 for(f32 b:{0.f,.3f,.6f,.9f}){Room r;r.floor({.bounce=b});const i32 a=r.thing(ball(.1f),{0,1.1f,0},still,{.stuff={.bounce=b}});f32 top=0;bool hit=false;for(i32 i=0;i<240;i++){r.w.step(1.f/120);if(r.w.h->mets)hit=true;else if(hit)top=most(top,r[a].at.p.y-.1f);if(hit&&r[a].v.y<0&&top>.02f)break;}IS(hit);NEAR(top,b*b,.05);}
}
TEST("bodies: a pole rolls down with two thirds of g, and soft ground stops it"){
 {Room r;const f32 a=.1f;const Quat q=about({1,0,0},a);r.floor({.rub=.8f},q);const i32 p=r.thing(pole(1.8f,.05f),turn(q,{0,.05f,0}),q,{.stuff={.rub=.8f}});r.run(2);NEAR(r[p].at.p.z,cosine(a)*.5f*(2.f/3)*9.81f*sine(a)*4+sine(a)*.05f,.05);NEAR(size(r[p].v),size(r[p].w)*.05f,.02);}
 {Room r;const f32 roll=.01f;r.floor({.rub=.8f,.roll=roll});const i32 p=r.thing(pole(1.8f,.05f),{0,.05f,0},still,{.stuff={.rub=.8f}});r.w.body[p].v={0,0,1};r.w.body[p].w={20,0,0};r.run(4);
  // Held back by g roll/r, felt by one and a half times its mass.
  const f32 slow=9.81f*roll/.05f/1.5f;NEAR(r[p].at.p.z,.5f/slow,.06*.5f/slow+.02);NEAR(size(r[p].v),0,.01);}
}
TEST("bodies: a tower of twelve stands, a pyramid too"){
 Room r;r.floor();i32 last=0;for(i32 i=0;i<12;i++)last=r.thing(box({.25f,.25f,.25f}),{0,.25f+.5f*i,0});r.run(4);NEAR(r[last].at.p.y,.25f+.5f*11,.04);NEAR(r[last].at.p.x,0,.02);IS(r.w.asleep(last));
 Room p;p.floor();i32 top=0;for(i32 y=0;y<8;y++)for(i32 x=0;x<8-y;x++)top=p.thing(box({.25f,.25f,.25f}),{(x-.5f*(7-y))*.52f,.25f+.5f*y,0});p.run(4);NEAR(p[top].at.p.y,.25f+3.5f,.03);NEAR(p[top].at.p.x,0,.03);
}
TEST("bodies: a box on a board that is tipped slides when friction says so"){
 for(f32 rub:{.3f,.5f,.8f}){
  Room r;const i32 b=r.w.add({.role=Role::Led,.at={{0,1,0},still}});r.w.attach(b,box({2,.05f,1}),{.stuff={.rub=rub}});const i32 x=r.thing(box({.1f,.1f,.1f}),{0,1.15f,0},still,{.stuff={.rub=rub}});r.run(.5f);
  f32 a=0,at=0;for(i32 k=0;k<120*12&&at==0;k++){a+=.1f/120;const Quat q=about({0,0,1},a);r.w.lead(b,{{0,1,0},q},1.f/120);r.w.step(1.f/120);const V3 o=unturn(q,r[x].at.p-V3{0,1,0});if(positive(o.x)>.004f)at=a;}
  const f32 want=arctan(rub,1.f);std::printf("       friction %.1f lets go at %.1f degrees, the book says %.1f\n",rub,at*180/pi,want*180/pi);IS(at>want-.02f);IS(at<want+.04f);// while it gathers those 4 mm the board tips on by 1.6 degrees
 }
}
TEST("bodies: poles come to rest on uneven land, on it and not in it"){
 std::vector<f32> hs(65*65);for(i32 i=0;i<65*65;i++)hs[(usize)i]=.09f*sine(.9f*(f32)(i%65))*cosine(.6f*(f32)(i/65))+.02f*(f32)(i%65);Land l;l.height=hs.data();l.wide=l.deep=65;l.step=.5f;l.corner={-16,0,-16};l.bounds();
 Room r;const i32 f=r.w.add({.role=Role::Fixed});r.w.attach(f,land(&l),{.stuff={.rub=.6f,.roll=.02f}});Chance c(5);std::vector<i32> p;
 for(i32 i=0;i<20;i++){V3 at;at.x=c.between(-10,10);at.z=c.between(-10,10);at.y=l.level(at.x,at.z)+.6f;const f32 a=c.between(-3,3);p.push_back(r.thing(i&1?pole(1.8f,.05f):capsule(1.2f,.05f),at,about({0,1,0},a),{.density=430,.stuff={.rub=.4f,.roll=.002f}}));}
 r.run(10);f32 worst=0,float_=0;i32 slept=0;for(i32 i:p){const Body&b=r[i];const V3 u=turn(b.at.q,{1,0,0});f32 low=9;for(f32 t=-1.2f;t<=1.2f;t+=.02f){const V3 q=b.at.p+u*t;low=least(low,q.y-l.level(q.x,q.z)-.05f);}worst=least(worst,low);float_=most(float_,low);slept+=r.w.asleep(i);}
 std::printf("       at most %.1f mm in it, %.1f mm over it, %d of 20 asleep\n",-worst*1000,float_*1000,slept);IS(worst>-.012f);IS(float_<.012f);IS(slept>=18);
}
TEST("bodies: a heap of poles comes to rest"){
 Room r;r.floor({.rub=.6f,.roll=.02f});Chance c(5);std::vector<i32> p;for(i32 i=0;i<40;i++){const V3 at{c.between(-.5f,.5f),.3f+.16f*(f32)i,c.between(-.5f,.5f)};const f32 a=c.between(-3,3),b=c.between(-.2f,.2f);p.push_back(r.thing(pole(1.8f,.05f),at,about({0,1,0},a)*about({0,0,1},b),{.density=430,.stuff={.rub=.4f,.roll=.001f}}));}
 r.run(14);i32 low=0,slept=0;for(i32 i:p){low+=r[i].at.p.y<.04f;slept+=r.w.asleep(i);IS(isFinite(r[i].at.p));IS(size(r[i].at.p)<12);}IS(low==0);IS(slept==40);IS(r.w.h->count.lost==0);
}
TEST("bodies: two that meet keep their momentum"){
 Rules u;u.gravity={0,0,0};Room r({},u);const i32 a=r.thing(box({.3f,.3f,.3f}),{-1,0,0},about({0,0,1},.3f),{.density=100,.stuff={.bounce=.5f}}),b=r.thing(pole(.8f,.1f),{1,.2f,.1f},about({0,1,0},.8f),{.density=300,.stuff={.bounce=.5f}});r.w.body[a].v={4,0,0};r.w.body[b].v={-1,0,0};
 const auto momentum=[&]{return r[a].v/r[a].im+r[b].v/r[b].im;};const auto turning=[&](i32 i){const Body&q=r[i];const V3 w=unturn(q.at.q*q.axes,q.w);return turn(q.at.q*q.axes,V3{w.x/q.ii.x,w.y/q.ii.y,w.z/q.ii.z})+cross(q.c,q.v/q.im);};
 const V3 p=momentum(),l=turning(a)+turning(b);const f32 e=r.w.energy();r.run(1);NEAR(size(momentum()-p),0,.01*size(p));NEAR(size(turning(a)+turning(b)-l),0,.015*size(p));IS(r.w.energy()<e);IS(r[a].v.x<r[b].v.x);
}
TEST("bodies: a thing that spins freely keeps its angular momentum"){
 Rules u;u.gravity={0,0,0};Room r({},u);const i32 a=r.thing(box({.1f,.3f,.6f}),{0,0,0},still,{.density=300});r.w.body[a].w={.05f,8,.05f};
 const auto turning=[&]{const Body&q=r[a];const V3 w=unturn(q.at.q*q.axes,q.w);return turn(q.at.q*q.axes,V3{w.x/q.ii.x,w.y/q.ii.y,w.z/q.ii.z});};const V3 l=turning();const f32 e=r.w.energy();f32 least_=1;
 // About its middle axis nothing spins steadily: it tumbles over, again and again (Euler, Dzhanibekov).
 for(i32 i=0;i<1200;i++){r.w.step(1.f/120);least_=least(least_,turn(r[a].at.q,{0,1,0}).y);}IS(least_<-.8f);NEAR(size(turning()-l)/size(l),0,.12);NEAR(r.w.energy()/e,1,.12);
}
TEST("bodies: a bullet does not pass a thin wall, nor a small ball land"){
 for(f32 v:{20.f,60.f,110.f}){Room r;const i32 w=r.w.add({.role=Role::Fixed});r.w.attach(w,box({2,2,.01f}));const i32 b=r.thing(ball(.03f),{0,0,-3},still,{},{.v={0,0,v}});const i32 p=r.thing(pole(1,.05f),{0,1,-3},still,{},{.v={0,0,v},.w={3,2,1}});r.run(.5f);IS(r[b].at.p.z<0);IS(r[p].at.p.z<.05f);}
 std::vector<f32> h(400,0.f);for(usize i=0;i<h.size();i++)h[i]=.2f*sine((f32)i);Land l;l.height=h.data();l.wide=l.deep=20;l.step=1;l.corner={-10,0,-10};l.bounds();
 Room r;const i32 g=r.w.add({.role=Role::Fixed});r.w.attach(g,land(&l));Chance c(9);std::vector<i32> b;for(i32 i=0;i<60;i++){const V3 at{c.between(-7,7),c.between(2,5),c.between(-7,7)};const Quat q=some::turning(c);b.push_back(r.thing(i%2?ball(.05f):box({.1f,.05f,.2f}),at,q,{},{.v={0,-50,0}}));}
 r.run(2);for(i32 i:b){const V3 p=r[i].at.p;if(l.over(p.x,p.z))IS(p.y>l.level(p.x,p.z)-.03f);}
}
TEST("joints: a pendulum swings in its time"){
 Rules u;u.sleeping=false;Room r({},u);const i32 a=r.w.add({.role=Role::Fixed});const f32 L=1;const i32 b=r.thing(ball(.05f),{L*sine(.1f),-L*cosine(.1f),0});r.w.join(ballJoint(a,b,{0,0,0},{-L*sine(.1f),L*cosine(.1f),0}));
 i32 turns=0;f32 last=1,t=0,first=0,end=0;for(i32 i=0;i<1200;i++){r.w.step(1.f/120);t+=1.f/120;const f32 x=r[b].v.x;if(last<0&&x>=0){if(!turns)first=t;end=t;turns++;}last=x;}
 NEAR((end-first)/(turns-1),2*pi*std::sqrt((L+.4*.05*.05/L)/9.81)*(1+.01/16),.01);NEAR(size(r[b].at.p),L,.002);
}
TEST("joints: a gate on hinges keeps its ends, a rope its length, a slider its line"){
 Room r;const i32 a=r.w.add({.role=Role::Fixed});
 const Quat up=about({0,0,1},pi/2);const i32 g=r.thing(box({1,.5f,.03f}),{1,1,0});const i32 j=r.w.join(hinge(a,g,{{0,1,0},up},{{-1,0,0},up},-.8f,.5f));
 for(i32 i=0;i<240;i++){r.w.pushOn(g,r[g].c+V3{1,0,0},turn(r[g].at.q,{0,0,-60}));r.w.step(1.f/120);}
 const V3 d=turn(r[g].at.q,{1,0,0});const f32 ang=arctan(-d.z,d.x);IS(ang>.49f&&ang<.53f);NEAR(d.y,0,.01);NEAR(size(r[g].at*V3{-1,0,0}-V3{0,1,0}),0,.004);(void)j;
 const i32 s=r.thing(ball(.1f),{0,-1,3});r.w.join(rope(a,s,{0,0,3},{0,0,0},1.5f));f32 far=0;for(i32 i=0;i<360;i++){r.w.step(1.f/120);far=most(far,size(r[s].at.p-V3{0,0,3}));}NEAR(far,1.5f,.02);
 const i32 k=r.thing(box({.1f,.1f,.1f}),{5,0,0});r.w.join(slider(a,k,{{5,0,0},up},{{0,0,0},up},-2,1));r.run(2);NEAR(r[k].at.p.y,-2,.01);NEAR(r[k].at.p.x,5,.002);NEAR(positive(r[k].at.q.w),1,1e-3);
}
TEST("joints: a weld breaks at its load and not before"){
 for(f32 load:{90.f,130.f}){Room r;const i32 a=r.w.add({.role=Role::Fixed,.at={{3,2,1},still}}),b=r.thing(box({.1f,.1f,.1f}),{3,1,1});r.w.weigh(b,{load/9.81f,{0,0,0},{.1f,.1f,.1f},still});Joint j=weld(a,b,home,{{0,1,0},still});j.breaks=110;j.breaksTurn=1000;r.w.join(j);i32 broke=0;for(i32 i=0;i<120;i++){r.w.step(1.f/120);broke+=r.w.h->brokes;}IS(broke==(load>110));IS((r[b].at.p.y<0)==(load>110));NEAR(r[b].at.p.x,3,.01);}
}
TEST("joints: a muscle brings a thing to its place, but not against more than it can"){
 Room r;const i32 a=r.w.add({.role=Role::Led}),b=r.thing(box({.1f,.1f,.1f}),{0,0,0},still,{.density=1000});r.w.join(muscle(a,b,home,home,6,200,50));
 for(i32 i=0;i<240;i++){r.w.lead(a,{{.5f*(i+1)/240,0,0},about({0,1,0},(i+1)/240.f)},1.f/120);r.w.step(1.f/120);}r.run(1);NEAR(r[b].at.p.x,.5,.01);NEAR(r[b].at.p.y,0,.012);NEAR(asVector(r[b].at.q).y,1,.02);
 r.w.join(muscle(a,b,home,home,6,1,1));const f32 y=r[b].at.p.y;for(i32 i=0;i<60;i++){r.w.pushOn(b,r[b].c,{0,-600,0});r.w.step(1.f/120);}IS(r[b].at.p.y<y-.3f);
}
TEST("bodies: the same world gives the same bits, and goes on from a snapshot as if nothing had been"){
 const auto build=[](Room&r){r.floor({.rub=.6f,.roll=.004f});Chance c(77);Hull*h=new Hull[3];for(i32 i=0;i<3;i++)h[i]=some::stone(c,.3f);i32 last=none;for(i32 i=0;i<60;i++){const Shape s=some::shape(c,h,3);const V3 at{c.between(-2,2),c.between(1,8),c.between(-2,2)};const Quat q=some::turning(c);const i32 b=r.thing(s,at,q);if(i%7==3)r.w.join(ballJoint(last,b,{0,.3f,0},{0,-.3f,0}));last=b;}return h;};
 Room a,b;Hull*ha=build(a),*hb=build(b);u64 keep=0;std::vector<u8> shot;for(i32 i=0;i<600;i++){a.w.step(1.f/120);b.w.step(1.f/120);if(a.w.sum()!=b.w.sum()){IS(!"differ");break;}if(i==200)shot=a.m;}
 keep=a.w.sum();std::memcpy(a.m.data(),shot.data(),shot.size());for(i32 i=201;i<600;i++)a.w.step(1.f/120);IS(a.w.sum()==keep);
 // Some of the pairs were joined while metres apart, and a pebble hangs on a long arm: nobody is thrown out of the field for it.
 for(i32 i=1;i<a.w.h->bodyTop;i++){IS(isFinite(a.w.body[i].at.p));IS(size(a.w.body[i].at.p)<25);}
 std::printf("       %016llx\n",(unsigned long long)keep);SAME_BITS("physics heap",keep);delete[]ha;delete[]hb;
}
TEST("questions: what a line, a moving shape and a place find"){
 Room r;r.floor();const i32 b=r.thing(box({.5f,.5f,.5f}),{0,.5f,0});r.thing(ball(.3f),{3,.3f,0});r.w.step(1.f/120);
 World::Seen s=r.w.look({-5,.5f,0},{10,0,0});IS(s.part==r[b].parts);NEAR(s.p.x,-.5,1e-3);NEAR(s.n.x,-1,1e-3);s=r.w.look({0,5,2},{0,-10,0});NEAR(s.p.y,0,1e-3);s=r.w.look({0,5,2},{0,-4,0});IS(s.part==none);
 s=r.w.push(ball(.2f),{{-5,.5f,0},still},{10,0,0});NEAR(s.t*10-5,-.7,2e-3);i32 o[8];IS(r.w.around(ball(.4f),{{.8f,.45f,0},still},o,8)==1);IS(r.w.around(ball(4),{{1,.5f,0},still},o,8)==3);
}
}
