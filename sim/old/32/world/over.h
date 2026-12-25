// The way over a fence: the four feet of the ridden horse against its poles. The
// ride and the page both work it out here, from the same numbers, so that the pole
// that costs four faults and the pole on the screen are one and the same.
//
//   over::Way w={};                        // plain memory, may be copied: that is the snapshot
//   over::Told t=over::step(w,gates,n,s);  // once a tick, when the feet of this tick are in s
//   if(t.down)...                          // gate t.gate has lost a rail in this tick
#pragma once
#include "fence.h"
namespace over{
using namespace solid;
// One fence of the course. Poles count from the top down, `room` is the height of
// what stands under them. base: the ground of the place it stands on, where the
// course has hills, and `hills` 0 where it has none.
struct Gate{float x,v,dx,dv,width,spread,height;int front,back;float room;int sand;float base;int hills;
 int hung;fence::Board board[3];          // planks and gates in the front plane, under the poles or instead of them
 // From version 30 on: what stands on the ground as a hoof meets it, its middle, depth and
 // height, and the poles that lie there or are crossed there, from one end to the other. The
 // end that hangs in a hook comes first.
 float bodyZ,bodyDeep,hard;int lying;float line[3][6];
 int whirls;                              // 1: its poles fall by the full law of turning bodies
};

// What the ride keeps of its horse, by place: across and up the course, radians, the
// ground under him, and from 48 on for each foot how far ahead of his middle it is,
// how high, how far to his right, and how much the leg is folded.
constexpr int X=1,VV=2,Yaw=3,Land=33,Feet=48;
// Kilograms of a leg that a pole feels, hind and fore: the foot and the cannon bone
// fold away, the rest of the horse hardly takes part. Judgement.
constexpr float weight[4]={3.1f,2.6f,3.1f,2.6f};

// A sine good to a millionth, for the page and the ride need the same one.
inline float sine(float a){
 constexpr float pi=3.14159265f;const float t=a/pi;const int k=(int)(t+(t<0?-.5f:.5f));
 const float x=(a-(float)k*3.140625f)-(float)k*.00096765359f,q=x*x,y=x*(1-q*(1.f/6-q*(1.f/120-q*(1.f/5040-q*(1.f/362880)))));
 return k&1?-y:y;
}
inline fence::Plan plan(const Gate&g){
 fence::Plan p{};const float half=g.width*.5f+.081f;
 for(int j=0;j<(g.spread>0?2:1);j++)for(int b=0;b<(j?g.back:g.front)&&p.rails<fence::most_rails;b++)
  // A pole of 3.6 m weighs 12 to 15 kg. The front one of a spread is lower.
  p.rail[p.rails++]={g.height-(g.spread>0&&!j?.11f:0)-(float)b*.305f,(float)j*g.spread-.045f*(float)b,half,2*half*3.85f,j?.018f:.020f,j,0,0,0,0,{},{}};
 // Boards hang in flat cups, and come after all poles.
 for(int b=0;b<g.hung&&b<3&&p.rails<fence::most_rails;b++){
  const fence::Board&d=g.board[b];p.rail[p.rails++]={d.y,-.045f*(float)(b+g.front),half,d.mass,.012f,0,1,d.tall,d.thick,0,{},{}};
 }
 for(int b=0;b<g.lying&&b<3&&p.rails<fence::most_rails;b++){
  const float*k=g.line[b];const V a{k[0],k[1],k[2]},c{k[3],k[4],k[5]};const float l=size(c-a);
  p.rail[p.rails++]={.5f*(a.y+c.y),.5f*(a.z+c.z),.5f*l,l*3.85f,.020f,0,0,0,0,a.y>.15f?2:1,a,c};
 }
 p.bodyZ=g.bodyZ;p.bodyDeep=g.bodyDeep;p.hard=g.hard;p.whirls=g.whirls;
 p.width=g.width;p.top=most(1.55f,g.height+.44f);p.wall=g.room;p.wallZ=.02f;p.wallDeep=.17f;p.depth=g.spread;
 p.bounce=g.sand?.14f:.24f;p.rub=g.sand?.62f:.5f;p.roll=g.sand?.02f:.009f;
 return p;
}
inline bool near(const Gate&g,const float*s){
 const float x=s[X]-g.x-g.dx*g.spread*.5f,v=s[VV]-g.v-g.dv*g.spread*.5f,r=g.width*.5f+g.spread*.5f+2.6f;return x*x+v*v<r*r;
}
inline void feet(fence::Fence&f,const Gate&g,const float*s){
 const float dx=sine(s[Yaw]),dz=sine(s[Yaw]+1.57079633f),ahead=dx*g.dx+dz*g.dv,across=dx*g.dv-dz*g.dx,base=g.hills?s[Land]-g.base:0;
 for(int k=0;k<4;k++){
  const float*p=s+Feet+4*k,u=s[X]+p[0]*dx+p[2]*dz-g.x,v=s[VV]+p[0]*dz-p[2]*dx-g.v;
  // A foot on the ground stands under an upright bone. Folded, the bone runs on ahead
  // of it to knee or hock.
  const float a=least(1,most(0,p[1])/.45f)*(k&1?.80f:.86f),b=root(1-a*a);
  fence::leg(f,k,{u*g.dv-v*g.dx,p[1]+base,u*g.dx+v*g.dv},{a*across,b,a*ahead},weight[k]);
 }
}
// Has the top pole of the front (0) or the back plane (1) gone? What lies under it
// does not count, and one that rocks in its cups has not gone.
inline bool gone(const fence::Fence&f,int plane){
 int e=0;while(e<f.plan.rails&&f.plan.rail[e].plane!=plane)e++;
 if(e==f.plan.rails)return false;
 const Body&b=f.rail[e];const V ax=turned(b.q,{1,0,0});const fence::Rail&r=f.plan.rail[e];
 if(positive(ax.x)<.5f)return true;
 for(int s=-1;s<=1;s+=2){
  const V c=fence::cupAt(f,e,s),p=b.p+ax*((c.x-b.p.x)/ax.x);
  if(p.y<r.y-.06f)return true;
  // It has come to rest, but one end no longer lies on what carried it (FEI, article
  // 217). On the rim of its cup it still does, and he is lucky.
  if(!f.awake&&(p.y>r.y+.08f||positive(p.z-c.z)>.075f||positive((c.x-b.p.x)/ax.x)>r.half+fence::cupHalf))return true;
 }
 return false;
}
constexpr int most_ways=2;                // poles of A may still roll when he comes to B
struct One{fence::Fence f;int gate,down,ticks;}; // gate from 1, 0 for none. down: 1 front, 2 back
struct Way{One one[most_ways];int fallen[3];};   // a bit for each gate that is no longer whole
struct Told{
 int gate;                                // that he touched or that lost a rail in this tick, -1 none
 int down;                                // 1 the front plane, 2 the back one, 3 both: gone in this tick
 int touched;                             // a bit for each leg
 V blow;                                  // kg m/s that the horse gets back: x right, y up, z the way of the jump
 float hard;                              // the fastest meeting of a leg and a pole in this tick, m/s
 float behind;                            // metres that the blow has put a leg behind its way
 int low;                                 // a bit for each leg that met something on the ground and no pole of the fence
};
inline bool whole(const Way&w,int i){return !(w.fallen[i>>5]>>(i&31)&1);}
// The builders have put it up again.
inline void mend(Way&w,int i){w.fallen[i>>5]&=~(1<<(i&31));for(One&o:w.one)if(o.gate==i+1)o={};}
inline Told step(Way&w,const Gate*g,int n,const float*s){
 Told t{};t.gate=-1;
 for(int i=0;i<n&&i<96;i++){
  if(g[i].front+g[i].hung<1||!near(g[i],s))continue;
  bool had=false;for(const One&o:w.one)had|=o.gate==i+1;
  if(had||!whole(w,i))continue;
  // The one that has waited longest makes room.
  One*o=&w.one[0];for(One&k:w.one){if(!k.gate){o=&k;break;}if(k.ticks>o->ticks)o=&k;}
  *o={};o->gate=i+1;fence::set(o->f,plan(g[i]));o->f.held=0;
 }
 for(One&o:w.one)if(o.gate){
  const Gate&q=g[o.gate-1];const bool by=near(q,s);o.ticks++;
  if(by)feet(o.f,q,s);else for(int k=0;k<4;k++)fence::noLeg(o.f,k);
  fence::step(o.f);
  V sum{0,0,0};for(int e=0;e<=fence::most_rails;e++)sum=sum+o.f.press[e];
  float hard=0,behind=0;int touched=0,low=0;
  for(int j=0;j<o.f.knocked;j++)if(o.f.knocks[j].with>=30)hard=most(hard,o.f.knocks[j].speed);
  // met is 6 in the very ticks in which a leg and a pole push each other.
  if(by)for(int k=0;k<4;k++)if(o.f.met[k]==6){(o.f.low[k]==2?low:touched)|=1<<k;behind=most(behind,size(o.f.to[k]-o.f.leg_[k].p));}
  int now=0;for(int j=0;j<2;j++)if(!(o.down>>j&1)&&gone(o.f,j))now|=1<<j;
  if(now){o.down|=now;w.fallen[(o.gate-1)>>5]|=1<<((o.gate-1)&31);}
  if(now||(touched&&!t.down))t={o.gate-1,now,touched,sum*-1,hard,behind,low};
  else if(low&&t.gate<0)t={o.gate-1,0,0,sum*-1,hard,behind,low};
  if(!by&&!o.f.awake)o={};
 }
 return t;
}
}
