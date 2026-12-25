// Ground that gives. Every hoof that lands presses its own hole: the horse's weight
// says how deep, the grip of the soil how far the hoof slides in it. What it pushes
// away lies around the hole as a rim or flies off behind it. The next hoof lands on
// the ground as the last one left it, so a second horse steps into the holes of the
// first one, and finds them trodden firm.
// The same rules as solid.h: only + - * / and the square root, a fixed order.
// x to the right and v ahead as on the course plan, heights over the ground as it was
// laid. Metres, kilograms, seconds, newtons. One step is one tick, 1/120 s.
#pragma once
#include "solid.h"
namespace ground{
using solid::root;using solid::least;using solid::most;using solid::within;
struct P{float x,v;};
inline P operator+(P a,P b){return {a.x+b.x,a.v+b.v};}
inline P operator-(P a,P b){return {a.x-b.x,a.v-b.v};}
inline P operator*(P a,float k){return {a.x*k,a.v*k};}
inline float dot(P a,P b){return a.x*b.x+a.v*b.v;}
inline float size(P a){return root(dot(a,a));}
inline float ease(float t){t=within(t,0,1);return t*t*(3-2*t);}

constexpr float mass=600,g=9.81f;
// Half the width and half the length of a hoof.
constexpr float wide=.064f,deep=.070f,sole=3.1416f*wide*deep;
// What the ground is like in one place. `soft`: metres that a firmly loaded hoof (600
// kPa) sinks into it. `rub`: the most it holds, as a share of the weight on it. `shear`:
// metres of slip at which half of that is reached. `steep`: how steep a cut edge
// stands. `loose`: how much of what the hoof tears off flies away. `closes`: how much of a
// hole the soil fills again by itself, 0 to 1, as mud does that runs back behind the hoof.
struct Soil{float soft,rub,shear,steep,loose,closes;};
// Seconds after which half of that has run back.
constexpr float runs=1.6f;

// One hole. All of it is known when the hoof has left. While it stands there, `now`
// says how far the hole has come.
struct Print{
 float x,v,ax,av;      // the middle of the hole at last, and where the toe points
 float level;          // the height of what the hoof landed on
 float sink;           // metres under that
 float slide,sx,sv;    // how far it slid to get there, and which way
 float toe;            // how much deeper the toe went in at the push
 float dig;            // metres that the push scraped backwards
 float rim;            // the height of the rim
 float load;           // the most weight on it, newtons
 float litres,tx,tv,ty;// what flew off, and how fast it went, m/s
 float edge;           // the width of the wall of the hole
 int limb,from,most,to;// the hoof, and when it landed, stood heaviest and left
 float closes;         // the share of the hole that fills up again
};
constexpr int most_prints=6144,cells=8192,links=most_prints*4;
constexpr float cell=.8f,far=.36f;
// Two horses can be on the ground at once. Even legs are hind legs.
constexpr int legs=8;

struct Leg{
 int print;            // the hole it stands in, or -1
 int since;            // ticks since it last landed or left
 float way,span;       // metres the horse has gone over it, and what he went the last time
 float flown;          // seconds in the air before it landed
 P slip;float used;    // slip in the soil, and the greatest share of the hold it took
};
struct Field{
 Print print[most_prints];int count,tick;
 int head[cells],next[links],which[links],linked;
 Leg leg[legs];
};
inline int hash(int i,int j){unsigned h=(unsigned)i*374761393u+(unsigned)j*668265263u;h=(h^h>>13)*1274126177u;return (int)((h^h>>16)%cells);}
inline int down(float x){const int i=(int)x;return x<i?i-1:i;}
inline void link(Field&f,int k){
 const Print&p=f.print[k];int seen[4],n=0;
 for(int a=0;a<2;a++)for(int b=0;b<2;b++){
  const int h=hash(down((p.x+(a?far:-far))/cell),down((p.v+(b?far:-far))/cell));bool had=false;
  for(int i=0;i<n;i++)had=had||seen[i]==h;
  if(had||f.linked>=links)continue;
  seen[n++]=h;f.which[f.linked]=k;f.next[f.linked]=f.head[h];f.head[h]=f.linked++;
 }
}
inline void index(Field&f){f.linked=0;for(int i=0;i<cells;i++)f.head[i]=-1;for(int k=0;k<f.count;k++)link(f,k);}
inline void rest(Field&f){for(int k=0;k<legs;k++){const float span=f.leg[k].span;f.leg[k]=Leg{};f.leg[k].print=-1;f.leg[k].span=span>0?span:1.3f;}}
inline void clear(Field&f){f.count=0;f.tick=0;index(f);for(int k=0;k<legs;k++)f.leg[k].span=1.3f;rest(f);}
// Takes back everything after a tick. A hoof that stood just then lands anew.
inline void back(Field&f,int tick){int n=0;while(n<f.count&&f.print[n].from<=tick)n++;f.count=n;for(int k=0;k<n;k++)if(f.print[k].to>tick||!f.print[k].to)f.print[k].to=tick;f.tick=tick;index(f);rest(f);}

// What one hoof does to a height h at a point, at a moment.
inline float shaped(const Print&p,float x,float v,float h,float now){
 if(now<p.from)return h;
 const P d{x-p.x,v-p.v};
 if(dot(d,d)>far*far)return h;
 const float in=p.most>p.from?ease((now-p.from+1)/(p.most-p.from+1)):1,left=p.to?ease((now-p.to)/5+.2f):0;
 const float gone=p.to&&now>p.to?(now-p.to)/120:0,open=1-p.closes*gone/(gone+runs);
 // Along the slide the hoof ploughs a furrow that ends in the hole. The push at the
 // end scrapes the other way, behind the toe.
 const P s{p.sx,p.sv},a{p.ax,p.av};
 float t=-dot(d,s);const float run=p.slide*in;t=within(t,0,run);
 const float trail=t/.16f;
 P o=d+s*t;
 const float ahead=dot(o,a),side=o.x*a.v-o.v*a.x,scraped=p.dig*left;
 const float along=ahead<0?least(0,ahead+scraped):ahead;
 const float r=root(side*side/(wide*wide)+along*along/(deep*deep));
 const float wall=p.edge/wide,floor=p.level-(p.sink*in*(1-.72f*trail)+p.toe*left*within(.35f+ahead/deep,0,1.1f)*(1-trail))*open;
 if(r<1+wall){
  const float cut=r<1?1:1-ease((r-1)/wall);
  if(floor<h)h+=(floor-h)*cut;
 }
 // The rim: higher where the hoof pushed the soil to.
 const float q=(r-(1.05f+wall*.8f))/.42f;
 if(q>-1&&q<1){
  const float b=1-q*q,l=root(dot(o,o))+1e-4f,to=(dot(o,s)*most(0,p.slide*18)-ahead*p.dig*22*left)/l;
  h+=p.rim*open*in*b*b*most(.25f,1+to)*(1-.6f*trail);
 }
 return h;
}
inline float height(const Field&f,float x,float v,float now){
 // The newest hangs first in the list. Holes are made in the order of time.
 int found[96],n=0;
 for(int l=f.head[hash(down(x/cell),down(v/cell))];l>=0&&n<96;l=f.next[l])found[n++]=f.which[l];
 float h=0;while(n--)h=shaped(f.print[found[n]],x,v,h,now);
 return h;
}

// One tick for one hoof. `soil` is the ground under it, `turn` the pull to the side and
// `gain` the thrust ahead, both in m/s². `rise` is 1 for the hind feet that throw him
// over a fence. Returns the hole that has just been finished, or -1.
struct Step{P foot,ahead;Soil soil;float speed,turn,gain,rise;bool on;};
inline int press(Field&f,int limb,const Step&s,int tick){
 Leg&l=f.leg[limb];const bool fore=limb%2;int done=-1;
 constexpr float dt=1.f/120;
 if(!s.on){
  if(l.print>=0){
   Print&p=f.print[l.print];p.to=tick;done=l.print;
   if(l.way>.3f)l.span=.5f*(l.span+within(l.way,.5f,1.9f));
   // The toe goes down last and takes along what it has cut loose.
   const float drive=within(s.speed/9,0,1)*(fore?.45f:1)*(1+1.2f*s.rise),bite=p.sink/(p.sink+.012f);
   p.toe=p.sink*.38f*drive;p.dig=.055f*drive*bite*s.soil.loose*(1.25f-.5f*within(s.soil.rub,0,1));
   const float torn=sole*p.sink*(.10f+.55f*drive)+2*wide*p.sink*(.5f*p.slide+p.dig);
   p.litres=1000*torn*s.soil.loose*within(.15f+drive,0,1);
   const float fast=.7f+.34f*s.speed*(.5f+.5f*drive);
   p.tx=-s.ahead.x*fast;p.tv=-s.ahead.v*fast;p.ty=.5f+.62f*fast*(.6f+bite);
   // What has flown off no longer lies around the hole.
   const float moved=sole*p.sink+2*wide*p.sink*(p.slide+p.dig)-p.litres*.001f;
   p.rim=within(.42f*moved/.034f,0,.022f);
  }
  if(l.print>=0){l.since=0;l.flown=0;}
  l.print=-1;l.flown+=dt;return done;
 }
 if(l.print<0){
  if(f.count>=most_prints)return -1;
  Print&p=f.print[f.count];p=Print{};
  p.x=s.foot.x;p.v=s.foot.v;p.ax=s.ahead.x;p.av=s.ahead.v;p.sx=s.ahead.x;p.sv=s.ahead.v;p.limb=limb;p.from=p.most=tick;p.closes=s.soil.closes;
  // It comes to stand on the high places under the sole first.
  const P a=s.ahead,r{a.v,-a.x};float sum=0,top=-1;
  for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){const P q=s.foot+a*(i*.6f*deep)+r*(j*.6f*wide);const float h=height(f,q.x,q.v,tick);sum+=h;top=most(top,h);}
  p.level=.65f*sum/9+.35f*top;p.edge=within(.03f/s.soil.steep,.006f,.045f);
  l.print=f.count++;link(f,l.print);l.way=0;l.slip={0,0};l.used=0;
  // The hoof comes in a little faster than the ground goes by, and slides until the
  // soil has caught it.
  const float in=.13f*s.speed*(fore?1:.8f);l.slip=s.ahead*(in*in/(2*g*1.6f*s.soil.rub));
 }
 Print&p=f.print[l.print];
 l.way+=s.speed*dt;
 // The weight on it. Over a stride the four legs together carry the horse, so the less
 // of the time a leg stands, the more it takes: most of all after a jump.
 const float share=fore?.285f:.215f,stand=l.span/most(s.speed,.8f),phase=l.way/l.span,moving=ease(s.speed/2.2f);
 const float peak=least(1.5f*share*(stand+least(l.flown,1.1f))/stand,fore?2.5f:1.9f)*(1+.55f*s.rise);
 const float bell=phase<1?4*phase*(1-phase):0,weight=mass*g*(share*1.05f*(1-moving)+peak*bell*moving);
 // Fore and aft: it brakes until the horse is over it and pushes after that. A bend
 // and a change of pace load every leg by its share of the weight.
 const P a=s.ahead,r{a.v,-a.x};
 const P pull=a*(-.24f*(1-2*within(phase,0,1))*moving+s.gain/g)+r*(s.turn/g);
 const float used=least(size(pull)/most(s.soil.rub,.05f),.94f);
 if(weight>mass*g*.05f&&used>l.used){
  // Soil gives way a little before it holds. The ground goes the other way.
  const float more=s.soil.shear*(used/(1-used)-l.used/(1-l.used));l.used=used;
  l.slip=l.slip-pull*(more/most(size(pull),1e-3f));
 }
 // Trodden ground is firmer, and a hoof that slides digs itself in.
 const float firm=1/(1+14*most(0,-p.level)),soft=s.soil.soft*firm*(1+3*least(p.slide,.15f));
 const float want=least(weight/sole/6e5f*soft,.20f);
 if(want>p.sink){p.sink+=(want-p.sink)*.42f;}
 if(weight>p.load){p.load=weight;p.most=tick;}
 // The hole is where the horse stands. The furrow behind it is the way he slid.
 const float slid=size(l.slip);p.slide=least(slid,.16f);
 if(slid>1e-4f){p.sx=l.slip.x/slid;p.sv=l.slip.v/slid;}
 p.rim=within(.42f*sole*p.sink/.034f,0,.022f);
 l.since++;
 return -1;
}
}
