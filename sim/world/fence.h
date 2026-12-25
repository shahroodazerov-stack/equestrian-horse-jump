// One fence of the ring as things with weight. Every pole rests in two cups and
// nothing else holds it. A leg that meets it is a weight of its own that the
// horse drives along its path with a limited force: where it hits, how fast and
// how steeply decides whether the pole rocks, comes out at one end or flies.
//
// How a ride uses it, 120 times a second:
//   fence::Fence f;                        // plain memory, may be copied: that is the snapshot
//   fence::set(f,plan);                    // the course is built
//   fence::leg(f,i,foot,up,mass);          // where each sole is now, and the way from it up the cannon bone
//   fence::step(f);                        // eight small steps
//   fence::resting(f,e)                    // 2 both ends in their cups, 1 one of them, 0 none
//   f.knocks, f.knocked                    // what met what in this tick, for the ear
#pragma once
#include "solid.h"
namespace fence{
using namespace solid;
constexpr int most_rails=8,posts=4,legs=4,room=96,ear=16,inner=8;
constexpr float dt=1.f/120,h=dt/inner,gravity=9.81f;
constexpr float R=.051f;                 // a pole is 10 cm thick
constexpr float cupHalf=.037f,wire=.003f; // a cup is 74 mm long
// Numbers with a source: a pole of 3.6 m weighs 12 to 15 kg, a cup is at most 18 mm
// deep under the back pole of a spread and 20 mm elsewhere (FEI, article 210), and a
// safety cup lets go at about 140 kg downwards. The rest is measured against rides
// in tests/physics or set by judgement, and says so.
struct Rail{float y,z,half,mass,cup;int plane,flat;float tall,thick; // half: half its length. flat 1: a plank, `tall` high
 int loose;V a,b;};                        // loose 1: a pole that lies on the ground from a to b. 2: a hangs in a hook, b stands on the ground
struct Board{float y,tall,thick,mass;};   // y: its middle
struct Plan{int rails;float width;Rail rail[most_rails];float top;     // width: between the uprights. top: how high they stand
 float wall,wallZ,wallDeep;                                            // what stands on the ground under the poles
 float depth;                                                          // of a spread, 0 for an upright
 float bounce,rub,roll;                                                // of the ground
 float bodyZ,bodyDeep,hard;                                            // what stands there as a hoof meets it, 0 high for a fence of an older ride
 int whirls;                                                           // 1 from version 30 on: see whirl()
};
struct Knock{float x,z,speed,mass;int what,with;}; // what: a rail. with: a rail, 20 ground, 21 cup, 22 upright, 23 wall, 30+ a leg
// A wing stands on its feet and is not fixed to the ground. What a pole or its cup gives it
// tips it over one edge of the feet, and it falls back and rocks. It gives nothing back to
// the pole: it weighs far more, and so a fence that nobody has touched stays exact.
struct Wing{float tilt,spin;};            // radians the way the horse goes, and radians a second
struct Fence{
 Plan plan;Body rail[most_rails],leg_[legs],still;
 V to[legs],up[legs];float legMass[legs];int on[legs],met[legs]; // met: ticks for which a leg is still behind its way after a blow
 int held;                 // 1: a ride before 26 has not called a rail down, so none may leave its cups
 int open[most_rails];     // bit for each side: this cup has let go
 int awake;float calm;
 int quiet[most_rails];    // ticks since the ear heard of it
 Knock knocks[ear];int knocked;
 V press[most_rails+1];    // what the legs gave each rail in this tick, kg m/s, and after them what stands on the ground
 int low[legs];            // 1: the leg met a rail in this tick, 2: something on the ground
 Wing wing[posts];         // left and right of the front, then of the back
};
constexpr float muscle=420;               // newtons with which a horse brings a leg back onto its way. Judgement
constexpr float hoofRound=.045f,cannon=.30f,slack=.011f;

constexpr float wingMass=38,wingFoot=.30f,wingHigh=.72f,wingMost=.14f; // kg, m to the edge of the foot and to its middle. Judgement
constexpr float wingRound=wingMass*(1.33f*wingHigh*wingHigh+wingFoot*wingFoot);
// `turn`: how much the blows of this step want to turn it, kg m2/s.
inline void rock(Wing&w,float turn){
 const float back=wingMass*gravity*h;
 if(w.tilt==0&&w.spin==0){
  // It stands until something lifts one edge.
  const float free=positive(turn)-back*wingFoot;if(free<=0)return;
  w.spin=(turn<0?-free:free)/wingRound;
 }else{
  const float side=w.tilt!=0?w.tilt:w.spin;
  w.spin+=(turn-(side<0?-1.f:1.f)*back*(wingFoot-wingHigh*positive(w.tilt)))/wingRound;
 }
 const float was=w.tilt;w.tilt=within(was+w.spin*h,-wingMost,wingMost);
 // The other edge comes down: a part of the turn goes on over it, until it is not worth it.
 if(was*w.tilt<0||(was!=0&&w.tilt==0)){w.spin*=.52f;w.tilt=0;if(positive(w.spin)<.045f)w.spin=0;else w.tilt=w.spin*h;}
 if(positive(w.tilt)>=wingMost)w.spin=0;
}

inline V cupAt(const Fence&f,int e,int side){
 const Rail&r=f.plan.rail[e];
 // A crossed pole has one hook, in front of the upright, at the height where it passes it.
 if(r.loose){const float x=side*(f.plan.width*.5f+.030f);return r.a+(r.b-r.a)*((x-r.a.x)/(r.b.x-r.a.x));}
 return {side*(f.plan.width*.5f+.027f),r.y,r.z};
}
inline void set(Fence&f,const Plan&p){
 f={};f.plan=p;f.held=1;f.still.q={0,0,0,1};
 for(int e=0;e<p.rails;e++){
  const Rail&r=p.rail[e];Body&b=f.rail[e];b.p={0,r.y,r.z};b.q={0,0,0,1};b.im=1/r.mass;f.quiet[e]=99;
  const float l=4*r.half*r.half,a=r.flat?r.tall*r.tall:3*R*R,c=r.flat?r.thick*r.thick:3*R*R;
  // A plank turns about its middle like a board, a pole like a cylinder.
  b.ii={r.flat?12/(r.mass*(a+c)):2/(r.mass*R*R),12/(r.mass*(l+c)),12/(r.mass*(l+a))};
  if(r.loose){
   V d=r.a.x<r.b.x?r.b-r.a:r.a-r.b;d=d*(1/size(d));b.p=(r.a+r.b)*.5f;
   const float k=1/root(d.z*d.z+d.y*d.y+(1+d.x)*(1+d.x));b.q={0,-d.z*k,d.y*k,(1+d.x)*k};
   f.open[e]=r.loose==1?3:r.a.x>0?1:2;
  }
 }
}
inline int resting(const Fence&f,int e){
 const Body&b=f.rail[e];const V ax=turned(b.q,{1,0,0});int n=0;
 for(int s=-1;s<=1;s+=2){
  const V c=cupAt(f,e,s);if(positive(ax.x)<.5f)continue;
  const V p=b.p+ax*((c.x-b.p.x)/ax.x);
  const float y=p.y-c.y,z=p.z-c.z;
  if(positive((c.x-b.p.x)/ax.x)<f.plan.rail[e].half+cupHalf&&y>-.02f&&y<.045f&&positive(z)<.032f)n++;
 }
 return n;
}
inline void leg(Fence&f,int i,V foot,V up,float mass){
 const V p=foot+V{0,hoofRound,0};
 Body&b=f.leg_[i];f.up[i]=up;
 // The first tick only says where it is. A foot does not jump by a stride.
 if(!f.on[i]||size(p-f.to[i])>.35f){b={};b.q={0,0,0,1};b.p=p;f.on[i]=1;f.to[i]=p;}
 b.im=1/mass;f.legMass[i]=mass;
 if(f.met[i]>0)f.met[i]--;else{b.p=f.to[i];b.v=(p-f.to[i])*(1/dt);}
 f.to[i]=p;
}
inline void noLeg(Fence&f,int i){f.on[i]=0;}
struct Heap{Touch c[room];int n;};
inline Touch*meet(Heap&k,Body&a,Body&b,const Hit&q,int who,int with,float rub,float bounce){
 if(q.gap>.012f||k.n>=room)return nullptr;
 Touch&c=k.c[k.n++];c={};c.a=&a;c.b=&b;c.p=q.p;c.n=q.n;c.gap=q.gap;c.rub=rub;c.bounce=bounce;c.who=who;c.with=with;return &c;
}
inline Hit ballRail(const Fence&f,int e,V c,float r){
 const Rail&q=f.plan.rail[e];return q.flat?ballBox(c,r,f.rail[e],{q.half,q.tall*.5f,q.thick*.5f}):ballPole(c,r,f.rail[e],q.half,R);
}
// A thin or round bar against a rail: at the nearest place, and at both ends of
// what they share where they lie side by side.
inline void barRail(Heap&k,Fence&f,int e,Body&other,V p,V d,float r,int with,float rub,float bounce){
 Body&b=f.rail[e];const float half=f.plan.rail[e].half;const V ax=turned(b.q,{1,0,0});
 // Too far away to meet in this step: as two balls around them, then above or below each other,
 // then before or behind.
 {
  const V m=p+d*.5f-b.p;const float thick=r+f.plan.rail[e].tall+f.plan.rail[e].thick+R+.05f;if(size(m)-half-.5f*size(d)-r-f.plan.rail[e].tall-.1f>0)return;
  if(positive(m.y)>positive(ax.y)*half+.5f*positive(d.y)+thick||positive(m.z)>positive(ax.z)*half+.5f*positive(d.z)+thick)return;
 }
 float s,t;nearest(b.p-ax*half,ax*(2*half),p,d,s,t);
 float list[3]={t,-1,-1};const float l=root(dot(d,d)),along=l>0?positive(dot(ax,d))/l:0;
 if(along>.97f){
  float a=(dot(b.p-ax*half-p,d))/(l*l),c=(dot(b.p+ax*half-p,d))/(l*l);if(a>c){const float x=a;a=c;c=x;}
  list[0]=within(a,0,1);list[1]=within(c,0,1);if(list[1]-list[0]<1e-4f)list[1]=-1;
 }
 for(int i=0;i<3;i++)if(list[i]>=0){
  const Hit q=ballRail(f,e,p+d*list[i],r);
  meet(k,b,other,{q.p,q.n*-1,q.gap},e,with,rub,bounce);
 }
}
inline void ground(Heap&k,Fence&f,int e){
 Body&b=f.rail[e];const Rail&r=f.plan.rail[e];const V ax=turned(b.q,{1,0,0});
 if(b.p.y-r.half*positive(ax.y)-most(R,r.tall*.5f)>.02f)return;
 V low{0,-1,0};
 for(int s=-1;s<=1;s+=2){
  V p[2];int n=1;
  if(r.flat){
   const V y=turned(b.q,{0,r.tall*.5f,0}),z=turned(b.q,{0,0,r.thick*.5f}),m=b.p+ax*(s*r.half);
   // Of the four corners the lower two: a board that lies flat rests on both.
   const V u=y.y>0?y*-1:y,w=z.y>0?z*-1:z;const bool lying=positive(y.y)<positive(z.y);
   p[0]=m+u+w;p[1]=lying?m-u+w:m+u-w;n=2;
  }else{
   V u=low-ax*dot(low,ax);const float l=size(u);p[0]=b.p+ax*(s*r.half)+(l>1e-3f?u*(R/l):V{0,0,0});
  }
  for(int i=0;i<n;i++){
   Touch*c=meet(k,b,f.still,{p[i],{0,1,0},p[i].y},e,20,f.plan.rub,f.plan.bounce);
   if(c&&!r.flat){c->roll=f.plan.roll;c->axis=ax;}
  }
 }
}
inline void cups(Heap&k,Fence&f,int e){
 Body&b=f.rail[e];
 for(int o=0;o<f.plan.rails;o++)for(int s=0;s<2;s++){
  const V c=cupAt(f,o,s?1:-1);const Rail&q=f.plan.rail[o];
  if(f.open[o]>>s&1||positive(b.p.y-c.y)>f.plan.rail[e].half+.1f||(b.p.y-c.y>.2f&&b.p.z-c.z>2.2f))continue;
  const float low=q.flat?q.tall*.5f:R,deep=q.cup,arc=R+.003f;
  V d{2*cupHalf,0,0},p{c.x-cupHalf,c.y-low-wire,c.z};
  if(q.loose){d=(q.b-q.a)*(cupHalf/q.half);p={c.x-d.x*.5f,c.y-d.y*.5f-low-wire,c.z-d.z*.5f};}
  barRail(k,f,e,f.still,p,d,wire,21,.32f,.18f);
  // The rim on both sides. The pole must climb over it to get out.
  const float away=q.flat?q.thick*.5f+.004f:root(arc*arc-(arc-deep)*(arc-deep));
  for(int j=-1;j<=1;j+=2)barRail(k,f,e,f.still,{p.x,p.y+deep,c.z+j*(away+.0015f)},d,wire,21,.32f,.18f);
  if(f.held&&o==e){
   // Not called down: it may rock as far as the rim lets it, and falls back.
   const V ax=turned(b.q,{1,0,0});const V a=b.p+ax*((c.x-b.p.x)/ax.x),off{0,a.y-c.y,a.z-c.z};const float l=size(off);
   if(l>1e-5f)meet(k,b,f.still,{a,off*(-1/l),slack-l},e,24,0,.2f);
  }
 }
}
// A pole that rolls out of its cups spins about its own length, and an end that drops then must
// go on dropping: what stays the same in the air is its angular momentum, not its turning.
// Rides before 30 kept the turning. Their poles swayed back and came down nearly level.
inline void whirl(Body&b,float h){
 const V w=back(b.q,b.w),m=turned(b.q,{w.x/b.ii.x,w.y/b.ii.y,w.z/b.ii.z});
 move(b,h);b.w=spun(b,m);
}
inline void step(Fence&f){
 f.knocked=0;for(int e=0;e<=most_rails;e++)f.press[e]={0,0,0};
 for(int i=0;i<legs;i++)f.low[i]=0;
 bool near=false;
 for(int i=0;i<legs;i++)if(f.on[i])for(int e=0;e<f.plan.rails&&!near;e++){
  const V q=back(f.rail[e].q,f.leg_[i].p-f.rail[e].p);
  near=positive(q.x)<f.plan.rail[e].half+.4f&&q.y*q.y+q.z*q.z<.36f;
 }
 const bool body=f.plan.hard>0;
 if(body)for(int i=0;i<legs;i++)if(f.on[i]){
  const V q=f.leg_[i].p;near|=positive(q.x)<f.plan.width*.5f+.3f&&q.y<f.plan.hard+.3f&&positive(q.z-f.plan.bodyZ)<f.plan.bodyDeep*.5f+.4f;
 }
 if(!f.awake&&!near){for(int i=0;i<legs;i++){f.met[i]=0;if(f.on[i])f.leg_[i].p=f.to[i];}return;}
 const Stiff k=stiff(least(200,.25f/h),h);const float width=f.plan.width*.5f;
 static Heap heap;
 for(int n=0;n<inner;n++){
  for(int e=0;e<f.plan.rails;e++){
   Body&b=f.rail[e];b.v.y-=gravity*h;
   // Air takes a little from a long thin thing that turns.
   b.w=b.w*(1-.25f*h);
  }
  for(int i=0;i<legs;i++)if(f.on[i]){
   // The horse brings the leg back onto its way: muscle, not a crane.
   Body&b=f.leg_[i];const float left=(inner-n)*h;const V want=(f.to[i]-b.p)*(1/most(left,.006f)),lack=want-b.v;
   const float a=size(lack),cap=muscle*b.im*h;b.v=b.v+lack*(a>cap?cap/a:1);
  }
  heap.n=0;
  for(int e=0;e<f.plan.rails;e++){
   Body&b=f.rail[e];ground(heap,f,e);cups(heap,f,e);
   for(int o=e+1;o<f.plan.rails;o++){
    const V ax=turned(f.rail[o].q,{1,0,0});const Rail&q=f.plan.rail[o];
    if(q.flat){
     // The rounded edges of a board stand for it. The other one is exact.
     const V y=turned(f.rail[o].q,{0,q.tall*.5f-q.thick*.5f,0});
     for(int s=-1;s<=1;s+=2)barRail(heap,f,e,f.rail[o],f.rail[o].p-ax*q.half+y*float(s),ax*(2*q.half),q.thick*.5f,o,.35f,.22f);
    }else barRail(heap,f,e,f.rail[o],f.rail[o].p-ax*q.half,ax*(2*q.half),R,o,.35f,.22f);
   }
   for(int i=0;i<legs;i++)if(f.on[i]){
    const int had=heap.n;barRail(heap,f,e,f.leg_[i],f.leg_[i].p,f.up[i]*cannon,hoofRound,30+i,.42f,.12f);
    // Only the nearest place of a leg pushes.
    if(heap.n>had+1){int m=had;for(int j=had;j<heap.n;j++)if(heap.c[j].gap<heap.c[m].gap)m=j;heap.c[had]=heap.c[m];heap.n=had+1;}
   }
   // The uprights, and what stands between them.
   for(int s=-1;s<=1;s+=2)for(int j=0;j<(f.plan.depth>0?2:1);j++)
    barRail(heap,f,e,f.still,{s*(width+.153f),0,j?f.plan.depth:0},{0,f.plan.top,0},.058f,22,.35f,.2f);
   // It is as deep as it is drawn where the ride knows how deep that is.
   const float high=body?most(f.plan.wall,f.plan.hard):f.plan.wall;
   if(high>0&&b.p.y<high+f.plan.rail[e].half){
    Body wall={};wall.q={0,0,0,1};const V half{width-.02f,high*.5f,(body?f.plan.bodyDeep:f.plan.wallDeep)*.5f};wall.p={0,half.y,body?f.plan.bodyZ:f.plan.wallZ};
    const V ax=turned(b.q,{1,0,0});const float r=f.plan.rail[e].flat?f.plan.rail[e].thick*.5f:R,L=f.plan.rail[e].half-r;
    // The distance to a box along a line has one lowest place.
    float a=-L,c=L;for(int i=0;i<18;i++){const float u=a+(c-a)*.382f,v=a+(c-a)*.618f;if(ballBox(b.p+ax*u,r,wall,half).gap<=ballBox(b.p+ax*v,r,wall,half).gap)c=v;else a=u;}
    const float list[3]={.5f*(a+c),-least(L,half.x),least(L,half.x)};
    for(float t:list){const Hit q=ballBox(b.p+ax*t,r,wall,half);meet(heap,b,f.still,q,e,23,.4f,.15f);}
   }
  }
  // A hoof does not go through a cask or a box, and those do not give way. The foot, the
  // fetlock and the middle of the bone stand for the leg.
  if(body)for(int i=0;i<legs;i++)if(f.on[i]){
   Body box={};box.q={0,0,0,1};const V half{width-.02f,f.plan.hard*.5f,f.plan.bodyDeep*.5f};box.p={0,half.y,f.plan.bodyZ};
   Hit q=ballBox(f.leg_[i].p,hoofRound,box,half);
   for(int j=1;j<3;j++){const Hit o=ballBox(f.leg_[i].p+f.up[i]*(cannon*.5f*(float)j),hoofRound,box,half);if(o.gap<q.gap)q=o;}
   meet(heap,f.leg_[i],f.still,q,most_rails,30+i,.5f,.1f);
  }
  for(int i=0;i<heap.n;i++)ready(heap.c[i]);
  for(int j=0;j<8;j++)for(int i=0;i<heap.n;i++)solve(heap.c[j&1?heap.n-1-i:i],k,h,true); // from both ends in turn, or one side of a pole would be favoured
  for(int e=0;e<f.plan.rails;e++){if(f.plan.whirls)whirl(f.rail[e],h);else move(f.rail[e],h);}
  for(int i=0;i<legs;i++)if(f.on[i])move(f.leg_[i],h);
  for(int j=0;j<4;j++)for(int i=0;i<heap.n;i++)solve(heap.c[j&1?heap.n-1-i:i],k,h,false);
  for(int j=0;j<4;j++)for(int i=0;i<heap.n;i++)rebound(heap.c[j&1?heap.n-1-i:i]);
  float turn[posts]={};
  for(int i=0;i<heap.n;i++){
   const Touch&c=heap.c[i];if(c.with!=21&&c.with!=22)continue;
   const float z=c.n.z*c.jn+c.t.z*c.jt+c.s.z*c.js;
   turn[(c.p.x>0?1:0)+(f.plan.depth>0&&c.p.z>f.plan.depth*.5f?2:0)]-=z*c.p.y;
  }
  for(int j=0;j<(f.plan.depth>0?4:2);j++)rock(f.wing[j],turn[j]);
  for(int i=0;i<heap.n;i++){
   const Touch&c=heap.c[i];
   if(c.with>=30&&c.jn>0){
    f.met[c.with-30]=6;const V j=c.n*c.jn+c.t*c.jt+c.s*c.js;
    if(c.who==most_rails){f.press[c.who]=f.press[c.who]-j;f.low[c.with-30]|=2;}
    else{f.press[c.who]=f.press[c.who]+c.n*c.jn+c.t*c.jt+c.s*c.js;f.low[c.with-30]|=f.plan.rail[c.who].loose==1?2:1;}
   }
   // A safety cup lets go under 140 kg.
   if(c.with==21&&!f.held&&c.jn/h>1373&&c.n.y>.8f)for(int o=0;o<f.plan.rails;o++)for(int s=0;s<2;s++){
    const V q=cupAt(f,o,s?1:-1);if(positive(c.p.x-q.x)<.05f&&positive(c.p.z-q.z)<.05f&&positive(c.p.y-q.y)<.12f&&f.plan.rail[o].plane)f.open[o]|=1<<s;
   }
   if(c.top==0||c.came>-.42f||c.with==24)continue;
   int j=0;while(j<f.knocked&&!(f.knocks[j].what==c.who&&f.knocks[j].with==c.with))j++;
   if(j==f.knocked){if(j==ear)continue;f.knocked++;f.knocks[j]={0,0,0,0,c.who,c.with};}
   if(-c.came>f.knocks[j].speed)f.knocks[j]={c.p.x,c.p.z,-c.came,c.mass,c.who,c.with};
  }
 }
 float fast=0;for(int e=0;e<f.plan.rails;e++)fast=most(fast,most(size(f.rail[e].v),size(f.rail[e].w)*f.plan.rail[e].half*.5f+positive(dot(f.rail[e].w,turned(f.rail[e].q,{1,0,0})))*R));
 for(const Wing&w:f.wing)if(w.tilt!=0||w.spin!=0)fast=1;
 f.awake=1;f.calm=fast<.035f?f.calm+dt:0;
 if(f.calm>.25f&&!near){f.awake=0;f.calm=0;for(int e=0;e<f.plan.rails;e++)f.rail[e].v=f.rail[e].w={0,0,0};}
}
}
