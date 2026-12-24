// A tail of nine ropes: one in the middle and eight around it. Hair has weight, the air
// holds it back, the ends are lighter than the root, and it slides over croup and hocks
// without going into them. The dock leads, everything below follows by itself.
// The same rules as solid.h. All places are in the horse's own frame: x ahead, y up,
// z to his right, metres from the point on the ground below him. The frame itself moves
// and turns, and the hair feels that: `went` and the turn tell by how much in one step.
#pragma once
#include "solid.h"
namespace tail{
using namespace solid;
constexpr int ropes=9,points=12,balls=6;
struct Place{V at,along,up;};      // the end of the dock, the way it points, its upper side
struct Round{V a,b;float half;};   // a capsule. A ball has both ends in one place
struct In{
 Place dock;
 V went;                           // how far the horse has gone since the last call, in his frame of now
 float c,s;                        // cosine and sine of the angle he has turned to the right since then
 V wind;                           // the air over the ground, m/s, in his frame
 float swing,side,length;          // how hard he swings the tail himself, 0 to 1, and to which side now, -1 to 1
 Round round[balls];int rounds;
};
struct Tail{V p[ropes][points],v[ropes][points];Place dock;Round round[balls];int rounds,alive;};

constexpr float across[8][2]={{1,0},{.7071f,.7071f},{0,1},{-.7071f,.7071f},{-1,0},{-.7071f,-.7071f},{0,-1},{.7071f,-.7071f}};
inline V unit(V a){const float l=size(a);return l>1e-6f?a*(1/l):V{0,-1,0};}
// Where a rope leaves the dock. The outer ones stand around it, a finger from the middle.
inline V root_(const Place&d,int r,int j,float link){
 const V side=unit(cross(d.along,d.up)),up=cross(side,d.along);
 V p=d.at+d.along*(link*(float)j);
 if(r){const float w=.016f+.010f*(float)j;p=p+side*(w*across[r-1][0])+up*(w*.8f*across[r-1][1]);}
 return p;
}
inline float length(const In&in,int r){return in.length*(r?r%2?.94f:1.f:.97f)/(points-1);}
inline V out(const Round&b,V p,float more,bool&hit){
 const V d=b.b-b.a;const float l=dot(d,d),t=l>1e-9f?within(dot(p-b.a,d)/l,0,1):0;const V q=b.a+d*t,n=p-q;const float far=size(n),half=b.half+more;
 hit=far<half;return hit?q+(far>1e-5f?n*(half/far):V{-half,0,0}):p;
}
// A tail at rest: it leaves the dock and hangs down from there.
inline void hang(Tail&t,const In&in){
 for(int r=0;r<ropes;r++){
  const float link=length(in,r);V way=in.dock.along;
  for(int j=0;j<points;j++){
   if(j<2)t.p[r][j]=root_(in.dock,r,j,link);
   else{way=unit(way+V{0,-.55f,0});t.p[r][j]=t.p[r][j-1]+way*link;}
   t.v[r][j]={0,0,0};
  }
 }
 t.dock=in.dock;t.rounds=in.rounds;for(int i=0;i<in.rounds;i++)t.round[i]=in.round[i];t.alive=1;
}
// Goes on by so many ticks of 1/120 s. The dock and the legs move evenly from where
// they were to where they are now.
inline void step(Tail&t,const In&in,int ticks){
 if(!t.alive||ticks<1){hang(t,in);if(ticks<1)return;}
 constexpr int parts=4;constexpr float h=1.f/(120*parts),g=9.81f;const int n=ticks*parts;const float one=1/(float)n;
 // The frame of the horse has moved on under the hair. Turned to the right means that
 // what stood ahead now stands to the left.
 const auto turn=[&](V a){return V{a.x*in.c+a.z*in.s,a.y,a.z*in.c-a.x*in.s};};
 // Work in one frame that stands still: the place where the horse was at the start, and
 // the way he looks now. What he carries goes from its old place to its new one there.
 for(int r=0;r<ropes;r++)for(int j=0;j<points;j++){t.v[r][j]=turn(t.v[r][j]);t.p[r][j]=turn(t.p[r][j]);}
 const Place from{turn(t.dock.at),turn(t.dock.along),turn(t.dock.up)};
 Round was[balls];const int rounds=in.rounds<balls?in.rounds:balls;
 for(int i=0;i<rounds;i++)was[i]=i<t.rounds?Round{turn(t.round[i].a),turn(t.round[i].b),t.round[i].half}:Round{in.round[i].a+in.went,in.round[i].b+in.went,in.round[i].half};
 const V speed=in.went*(120.f/(float)ticks);constexpr float rubbing=1.5f*h/(1+1.5f*h);
 for(int k=1;k<=n;k++){
  const float w=(float)k*one;
  const auto mix=[&](V a,V b){return a+(b+in.went-a)*w;};
  Place dock{mix(from.at,in.dock.at),unit(from.along+(in.dock.along-from.along)*w),unit(from.up+(in.dock.up-from.up)*w)};
  // His own swing: the muscles of the dock throw the root to one side.
  const V side=unit(cross(dock.along,dock.up));dock.along=unit(dock.along+side*(in.swing*in.side*1.3f));
  Round now[balls];for(int i=0;i<rounds;i++)now[i]={mix(was[i].a,in.round[i].a),mix(was[i].b,in.round[i].b),in.round[i].half};
  V before[ropes][points];
  for(int r=0;r<ropes;r++){
   const float link=length(in,r);
   for(int j=0;j<points;j++){
    V&p=t.p[r][j],&v=t.v[r][j];before[r][j]=p;
    if(j<2){p=root_(dock,r,j,link);continue;}
    const float f=(float)j/(points-1);
    // The air takes the light ends along sooner than the heavy middle.
    const V u=in.wind-v;const float hold=(r?.085f:.045f)*(1+1.5f*f*f),a=hold*size(u)+.4f,share=a*h/(1+a*h);
    v=v+u*share;v.y-=g*h;
    // Strands rub on each other. That stills the tail as the horse sees it, however fast
    // he goes.
    v=v+(speed-v)*rubbing;p=p+v*h;
   }
  }
  // The ropes are one tail: each holds on to the middle one, less and less to the ends.
  for(int r=1;r<ropes;r++)for(int j=2;j<points;j++){
   const float f=(float)j/(points-1),room=.022f+.075f*f;const V d=t.p[r][j]-t.p[0][j];const float l=size(d);
   if(l>room){const V m=d*((l-room)/l*(.10f-.06f*f));t.p[r][j]=t.p[r][j]-m;t.p[0][j]=t.p[0][j]+m*.125f;}
   else if(l<room*.45f&&l>1e-5f)t.p[r][j]=t.p[r][j]+d*((room*.45f-l)/l*.02f);
  }
  for(int r=0;r<ropes;r++){
   const float link=length(in,r);V*p=t.p[r];
   // It bends stiffly at the root, where the hair is short and thick, and freely below.
   for(int j=2;j<points;j++){
    const float f=(float)(j-1)/(points-2),firm=(1-f)*(1-f),firmly=(r?.05f:.08f)*firm*firm+.004f;
    // Three points that want to lie in one line. What moves one of them moves the
    // others the other way, or the tail would swing by itself for ever.
    // A thick tail also resists a sharp fold, everywhere. In the lines in which it hangs or
    // streams nothing bends that far, so this shows only when the dock comes back at the hair.
    const V kink=p[j]-p[j-1]*2+p[j-2];const float sharp=within(size(kink)/link-.15f,0,.7f),k_=firmly+.20f*sharp;
    const V m=kink*k_;p[j]=p[j]-m;if(j>2)p[j-1]=p[j-1]+m*2;if(j>3)p[j-2]=p[j-2]-m;
   }
   for(int pass=0;pass<3;pass++){
    for(int j=2;j<points;j++){
     const V d=p[j]-p[j-1];const float l=size(d);if(l<1e-6f)continue;
     const V m=d*((l-link)/l);
     // The root does not give way. Below it both ends share.
     if(j==2)p[j]=p[j]-m;else{p[j]=p[j]-m*.5f;p[j-1]=p[j-1]+m*.5f;}
    }
    for(int j=2;j<points;j++)for(int i=0;i<rounds;i++){bool hit;p[j]=out(now[i],p[j],r?.008f:.022f,hit);}
   }
   // Hair does not stretch: whatever is still too long is taken in from the root on.
   for(int j=2;j<points;j++){const V d=p[j]-p[j-1];const float l=size(d);if(l>link*1.01f)p[j]=p[j-1]+d*(link*1.01f/l);}
   for(int j=0;j<points;j++){
    V v=(p[j]-before[r][j])*(1/h);const float l=size(v);if(l>40)v=v*(40/l);
    t.v[r][j]=v;
   }
   // Neighbours in one strand rub too, which takes the tremble out of it.
   V last=t.v[r][0];
   for(int j=1;j<points;j++){const V v=t.v[r][j],to=j<points-1?(last+t.v[r][j+1])*.5f:last;last=v;t.v[r][j]=v+(to-v)*(j<points-1?.08f:.04f);}
  }
 }
 for(int r=0;r<ropes;r++)for(int j=0;j<points;j++)t.p[r][j]=t.p[r][j]-in.went;
 t.dock=in.dock;t.rounds=rounds;for(int i=0;i<rounds;i++)t.round[i]=in.round[i];
}
}
