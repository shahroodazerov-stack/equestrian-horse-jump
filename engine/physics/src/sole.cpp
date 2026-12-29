#include "physics/ground/sole.h"
namespace eq::phys{
namespace{
constexpr f32 half_=.5f*soleArea;
constexpr f32 stood=3e5f;      // pascals. Below that the spring is as hard as it is here: too hard is calm, too soft rings
constexpr f32 hardest=4e6f;    // newtons for a metre. Stone is harder, and a hoof is not
constexpr f32 bursts=3e6f;     // pascals, more than any hoof comes down with
f32 toward(f32 was,f32 to){return was<=0?to:within(to,was*.8f,was*1.2f);}
f32 slopeUnder(const Soil&s,f32 p){return least(hardest,half_*slopeOf(s,depthOf(s,most(p,stood))));}
}
Tread Sole::ask(const Soil&laidSoil,const Bed*bed,V3 at,f32 laid,V3 normal,f32 load,f32 grip){
 if(!stands||(load<=0&&at.y>level+.005f)){
  // In the air. What lies under it only matters once it is near.
  stands=false;deepest=pushed=0;level=laid;firm=0;up=normal;
  if(bed&&at.y<laid+.12f){
   const Bed::Under u=bed->under(at.x,at.z,0,1);level=laid+u.level;firm=u.firm;
   const f32 e=.04f,a=within((bed->height(at.x+e,at.z)-bed->height(at.x-e,at.z))/(2*e),-.5f,.5f),b=within((bed->height(at.x,at.z+e)-bed->height(at.x,at.z-e))/(2*e),-.5f,.5f);
   up=unit(V3{normal.x-a*normal.y,normal.y,normal.z-b*normal.y});
  }
 }
 const Soil s=trodden(laidSoil,firm);const f32 z=(level-at.y)*up.y;Tread o;o.normal=up;
 f32 push=0,k=slopeUnder(s,0),c=s.thick*half_;
 if(z>0)stands=true;
 const bool in=z>=deepest||deepest<=0;
 if(in){
  // It goes in.
  // Where nothing gives any more there is the spring alone.
  f32 p=0;if(z>0){deepest=most(deepest,least(z,depthOf(s,bursts)));p=pressureOf(s,deepest);pushed=p*half_;}
  k=slopeUnder(s,p);stiff=toward(stiff,k);push=z>0?pushed+stiff*(z-deepest):0;
 }else{
  // It comes out. The hole does not follow it, so all of the push is gone after a little way. That spring is so hard that a
  // light hoof would ring on it if the push were taken from the soil and the slope from the tick before. So both are of one piece.
  k=within(pushed/most(s.springs*deepest,1e-5f),k,hardest);stiff=toward(stiff,k);push=most(0.f,pushed-stiff*(deepest-z));
 }
 // The soil lets go of nearly nothing of what it took, and a spring gives all of it back. Damped like this, sixty kilograms on
 // it come to rest without a bounce, and a bare hoof as well.
 c+=(in?.25f:.8f)*root(stiff*60);damp=toward(damp,c);o.stiff=stiff;o.damp=damp;
 // In its own hole without a push it hangs over the floor of it.
 o.height=push>0?at.y+push/(stiff*up.y):deepest>0?level-(deepest-pushed/stiff)/up.y:level;
 // What sticks and rubs under the whole sole, and the soil in front of a hoof that is in it.
 const f32 all=most(load,200.f),deep=most(0.f,z);
 o.grip=within((soleArea*holds(s,all/soleArea,grip)+2*hoofWide*deep*(6*s.sticks+60e3f*s.rubs))/all,.05f,1.3f);
 return o;
}
Print holeOf(const Sole&toe,const Sole&heel,const Soil&s,V3 from,V3 to,f32 dx,f32 dz,f32 fast,i32 tick,i32 limb){
 Hoof h;h.soil=trodden(s,.5f*(toe.firm+heel.firm));h.x=to.x;h.z=to.z;h.dx=dx;h.dz=dz;h.level=.5f*(toe.level+heel.level);h.toe=toe.deepest;h.heel=heel.deepest;
 const f32 x=to.x-from.x,z=to.z-from.z,ahead=x*dx+z*dz;if(ahead<0)h.back=-ahead;else{h.sx=x;h.sz=z;}
 return h.leave(fast,tick,limb);
}
}
