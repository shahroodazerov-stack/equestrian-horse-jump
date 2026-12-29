#include "physics/ground/hoof.h"
namespace eq::phys{
namespace{
// The depth at the end of the step under a pressure p, from z0: k z/(1-z/m) + c (z-z0)/dt = p, which is a square equation.
f32 sinks(const Soil&s,f32 p,f32 z0,f32 dt){const f32 c=s.thick/dt,a=c/s.m,b=s.k+c+(c*z0+p)/s.m,d=c*z0+p;return 2*d/(b+root(most(0.f,b*b-4*a*d)));}
void pad(const Soil&s,f32 p,f32 dt,f32&z,f32&deepest){
 const f32 full=pressureOf(s,deepest);
 if(p>=full){z=most(z,least(sinks(s,p,z,dt),s.m*.985f));deepest=most(deepest,z);if(z<deepest)z=deepest;}
 else z=deepest*(1-s.springs*(1-root(most(0.f,full>0?p/full:0))));// what comes back does so late, and with less than it took
}
}
void Hoof::land(const Bed*bed,const Soil&s,f32 x_,f32 z_,f32 dx_,f32 dz_,f32 vx_,f32 vz_){
 *this={};x=x0=x_;z=z0=z_;dx=dx_;dz=dz_;vx=vx_;vz=vz_;on=true;soil=s;level=0;if(bed){const Bed::Under u=bed->under(x,z,dx,dz);level=u.level;soil=trodden(s,u.firm);}
}
Hoof::Out Hoof::stand(const In&i,f32 dt){
 Out o{};time+=dt;most_=most(most_,i.load);const f32 load=most(0.f,i.load),half_=.5f*soleArea,t=within(i.tip,-1.f,1.f);
 pad(soil,load*(.5f+.5f*t)/half_,dt,toe,toeMost);pad(soil,load*(.5f-.5f*t)/half_,dt,heel,heelMost);
 o.sink=.5f*(toe+heel);o.pitch=toe-heel;
 // What holds it: what sticks and rubs under the sole, and the soil in front of a hoof that is in it.
 const f32 all=soleArea*holds(soil,load/soleArea,i.grip)*(load>0?1:0)+2*hoofWide*o.sink*(6*soil.sticks+60e3f*soil.rubs)*least(1.f,load/200);
 const f32 push=root(i.px*i.px+i.pz*i.pz);o.used=all>1?push/all:push>1?9.f:0.f;
 const f32 ux=vx+i.px/i.kg*dt,uz=vz+i.pz/i.kg*dt,u=root(ux*ux+uz*uz);f32 go=0,wx=0,wz=0;
 if(u>1e-6f){
  wx=ux/u;wz=uz/u;const f32 hold=all*heldAfter(soil,slip+u*dt),left=most(0.f,u-hold/i.kg*dt);go=left*dt;vx=wx*left;vz=wz*left;
  // Standing still it holds only what the soil was sheared for, so it creeps until that is enough.
  const f32 need=slipFor(soil,least(o.used,.97f));if(slip+go<need)go+=.35f*(need-slip-go);
 }else vx=vz=0;
 slip+=go;x+=wx*go;z+=wz*go;const f32 to=(wx*dx+wz*dz)*go;if(to<0)back-=to;else{ahead+=go;sx+=wx*go;sz+=wz*go;}
 o.speed=go/dt;const f32 h=least(push,all);// what does not hold goes into the slide
 if(o.speed>.02f&&u>1e-6f){o.fx=-wx*all*heldAfter(soil,slip);o.fz=-wz*all*heldAfter(soil,slip);}else if(push>0){o.fx=-i.px/push*h;o.fz=-i.pz/push*h;}
 return o;
}
Print Hoof::leave(f32 fast,i32 tick,i32 limb){
 Print p{};p.x=x;p.z=z;p.dx=dx;p.dz=dz;p.toe=toe*(1-.5f*soil.springs);p.heel=heel*(1-.5f*soil.springs);p.level=level;p.soil=soil;p.tick=tick;p.limb=limb;
 const f32 l=root(sx*sx+sz*sz);p.slide=least(l,.45f);p.sx=l>1e-5f?sx/l:dx;p.sz=l>1e-5f?sz/l:dz;
 // The toe goes last and takes along what it has cut loose.
 const f32 drive=within(fast/9,0.f,1.f),deep=.5f*(toe+heel);p.dig=least(.09f,back+.04f*drive*soil.loose*deep/(deep+.012f));
 p.flies=1000*soil.loose*drive*(soleArea*deep*.30f+2*hoofWide*deep*(.35f*p.slide+p.dig));p.cast=.25f+.16f*fast;on=false;return p;
}
}
