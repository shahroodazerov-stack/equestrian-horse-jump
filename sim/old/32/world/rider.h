// The rider as a body of their own. They stand in two stirrups or sit in the saddle,
// and that carries them only as far as muscle goes. The horse moves under them; what
// they want is one thing, where they are is another. Who has their weight ahead before
// the horse pushes off stays with him. Who has not is left behind, holds on by the
// reins, and comes back by themselves. Who lands sitting falls into his back.
//
//   rider::Rider r;rider::set(r);
//   rider::step(r,want,horse);             // 120 times a second
//   r.ahead, r.side, r.up                  // where they are: what horse::Aids takes
//
// Metres from where a rider sits in balance: ahead, to the right, up out of the saddle.
// Seconds, kilograms, newtons, radians. Only + - * / and the square root.
#pragma once
#include "solid.h"
namespace rider{
using solid::least;using solid::most;using solid::within;using solid::positive;using solid::root;
constexpr int inner=4;
constexpr float dt=1.f/120,h=dt/inner,g=9.81f;
// Judgement, tried against the take-off, the landing and a horse that ducks out:
constexpr float legLong=.90f;             // from the stirrup to the middle of the body
constexpr float strong=2.6f;              // body weights that both legs can press for a moment
constexpr float knees=90,rub=.24f;       // N that the knees hold by themselves, and for each N on them
constexpr float quick=5.5f,quickUp=9.f;   // radians a second at which a body goes to where it wants
constexpr float late=4.5f;                 // 1/s: a surprise is answered after a sixth of a second and more
constexpr float back=52000,pad=1300;      // N/m and Ns/m of a saddle on a horse's back
constexpr float rein=.10f,arm=1100,most_arm=260; // how far one is left behind before the reins hold, N/m, N

struct Want{float ahead,side,up;          // as horse::Aids: -.15 to .20, -.08 to .08, 0 to .25
 float grip;                              // 0 to 1, one stirrup or both are lost at 0
};
// How the horse moves under them, in his own frame. In the air that is -g upwards.
struct Move{float ax,ay,az;               // m/s2 of the saddle: the way he goes, to the right, up. Without gravity
 float pitch,lean;};                      // nose up, and over to the right
struct Rider{
 float ahead,side,up,vx,vy,vz;            // from the balanced seat, and how fast
 float press;                             // N on stirrups and saddle together
 float hang;                              // N on both reins because they are left behind
 float thump;                             // m/s with which they fell into the saddle in this tick
 float loose;                             // 0 firm, 1 and more: nobody stays on a horse like that
 float mass;
 float feltX,feltY,feltZ;                // what the horse does, as a body knows it: a moment late
};
inline void set(Rider&r,float mass=72){r={};r.mass=mass;r.press=mass*g;r.feltZ=g;}
// Small angles are all a saddle knows; good to a hundredth up to .8.
inline float sine(float a){a=within(a,-1.f,1.f);return a*(1-a*a*(1.f/6-a*a/120));}
inline float cosine(float a){a=within(a,-1.f,1.f);return 1-a*a*(.5f-a*a/24);}
inline void step(Rider&r,const Want&w,const Move&m){
 const float hold=.25f+.75f*within(w.grip,0,1),sp=sine(m.pitch),sl=sine(m.lean),c=cosine(m.pitch)*cosine(m.lean);
 // What a body feels that goes along with the horse: his push and its own weight.
 const float fx=m.ax+g*sp,fy=m.ay-g*sl,fz=m.az+g*c;
 {const float a=late*dt/(1+late*dt);r.feltX+=(fx-r.feltX)*a;r.feltY+=(fy-r.feltY)*a;r.feltZ+=(fz-r.feltZ)*a;}
 float press=0,hang=0;r.thump=0;
 for(int i=0;i<inner;i++){
  // Up: the legs press as much as they feel, plus what brings them to the height they
  // want. They cannot pull, only the knees hold a little.
  const float legs=within(r.mass*((.35f*fz+.65f*r.feltZ)+quickUp*quickUp*(w.up-.012f-r.up)-1.7f*quickUp*r.vz),-knees*hold,strong*r.mass*g*hold);
  float seat=0;
  if(r.up<0){seat=most(0,-back*r.up-pad*r.vz);if(r.vz<-r.thump)r.thump=-r.vz;}
  const float n=legs+seat;press+=n/inner;
  // Ahead and to the side: the push comes along the legs, so a body that is ahead of
  // its feet goes on ahead. Muscle holds against it, as far as it goes.
  const float can=(knees+rub*most(0,n))*hold,k=r.mass*quick*quick,d=1.8f*quick*r.mass;
  const float tipX=n*r.ahead/legLong,tipY=n*r.side/legLong;
  float mx=k*(w.ahead-r.ahead)-d*r.vx-tipX+r.mass*r.feltX,my=k*(w.side-r.side)-d*r.vy-tipY+r.mass*r.feltY;
  const float all=root(mx*mx+my*my);if(all>can){mx*=can/all;my*=can/all;}
  const float pull=within(arm*(-rein-r.ahead),0,most_arm);hang+=pull/inner;
  r.vx+=((mx+tipX+pull)/r.mass-fx)*h;r.vy+=((my+tipY)/r.mass-fy)*h;r.vz+=(n/r.mass-fz)*h;
  // The neck in front and the cantle behind stop them softly.
  r.vx+=(most(0,-.30f-r.ahead)-most(0,r.ahead-.34f))*600*h;
  r.vx*=1-.6f*h;r.vy*=1-.6f*h;
  r.ahead+=r.vx*h;r.side+=r.vy*h;r.up+=r.vz*h;
 }
 r.press=press;r.hang=hang;
 r.loose=most(most(positive(r.side)/.30f,most(-r.ahead,r.ahead-.04f)/.46f),(r.up-.10f)/.50f);
 // Further away than that nobody is still a rider: the numbers stay finite.
 r.ahead=within(r.ahead,-.7f,.7f);r.side=within(r.side,-.6f,.6f);r.up=within(r.up,-.08f,.9f);
 r.vx=within(r.vx,-6,6);r.vy=within(r.vy,-6,6);r.vz=within(r.vz,-6,6);
}
}
