#include "physics/field/meets.h"
namespace eq::phys{
namespace{
struct Solid{Shape s;Pose at;V3 corner[3];};
constexpr f32 anywhere=1e5f;
// A thing as a shape in the world of the asker.
void solid(const Field::Thing&t,const Ground&g,Solid&o){
 switch(t.form){
  case Field::Form::Trunk:{const f32 h=.5f*t.b.y;o.s=pole(h,t.b.x,.02f);o.at={{t.a.x,t.a.y+h+g(t.a.x,t.a.z),t.a.z},{0,0,.70710678f,.70710678f}};return;}
  case Field::Form::Person:{const f32 h=.5f*t.b.y-t.b.x;o.s=capsule(h,t.b.x);o.at={{t.a.x,t.a.y+.5f*t.b.y+g(t.a.x,t.a.z),t.a.z},{0,0,.70710678f,.70710678f}};return;}
  case Field::Form::Block:o.s=box(t.b);o.at={{t.a.x,t.a.y+t.b.y+g(t.a.x,t.a.z),t.a.z},{0,t.c.x,0,t.c.y}};return;
  default:{const V3 m=(t.a+t.b+t.c)*(1/3.f);const V3 up{0,g(m.x,m.z),0};o.corner[0]=t.a-m;o.corner[1]=t.b-m;o.corner[2]=t.c-m;o.s=triangle(o.corner);o.at={m+up,still};}
 }
}
Box3 plan(const Field::Thing&t){
 Box3 b;switch(t.form){
  case Field::Form::Trunk:case Field::Form::Person:b={{t.a.x-t.b.x,0,t.a.z-t.b.x},{t.a.x+t.b.x,0,t.a.z+t.b.x}};break;
  case Field::Form::Block:{const f32 s=positive(2*t.c.x*t.c.y),c=positive(1-2*t.c.x*t.c.x),x=c*t.b.x+s*t.b.z,z=s*t.b.x+c*t.b.z;b={{t.a.x-x,0,t.a.z-z},{t.a.x+x,0,t.a.z+z}};break;}
  default:b={least(t.a,least(t.b,t.c)),most(t.a,most(t.b,t.c))};}
 b.lo.y=-anywhere;b.hi.y=anywhere;return b;
}
f32 rubOf(Hard h){return h==Hard::Stone?.6f:h==Hard::Wood?.5f:h==Hard::Flesh?.4f:.25f;}
}
usize Field::bytes(const FieldSize&s){const usize n=(usize)s.things;return sizeof(Head)+n*(sizeof(Thing)+sizeof(Box3)+sizeof(i32))+(usize)StillTree::forksFor(s.things)*sizeof(Fork)+256;}
bool Field::make(Block&b,const FieldSize&s){
 const usize n=(usize)s.things;h=b.many<Head>(1);thing=b.many<Thing>(n);fork=b.many<Fork>((usize)StillTree::forksFor(s.things));box=b.many<Box3>(n);index=b.many<i32>(n);
 if(!h||!thing||!fork||!box||!index)return false;*h={};h->room=s.things;return true;
}
i32 Field::add(const Thing&t){if(h->closed||h->things==h->room)return none;thing[h->things]=t;return h->things++;}
i32 Field::trunk(V3 foot,f32 r,f32 high,Hard k){return add({foot,{r,high,0},{0,0,0},Form::Trunk,k,0});}
i32 Field::person(V3 foot,f32 high,u16 kg){return add({foot,{.21f,high,0},{0,0,0},Form::Person,Hard::Flesh,kg});}
i32 Field::block(V3 foot,V3 half,f32 yaw,Hard k,u16 kg){const Quat q=about({0,1,0},yaw);return add({foot,half,{q.y,q.w,0},Form::Block,k,kg});}
i32 Field::sheet(V3 a,V3 b,V3 c,Hard k){if(size2(cross(b-a,c-a))<1e-10f)return none;return add({a,b,c,Form::Sheet,k,0});}
void Field::close(){for(i32 i=0;i<h->things;i++)box[i]=plan(thing[i]);grow(h->tree,fork,box,index,h->things);h->closed=1;}
f32 weightAt(const World&w,i32 b,V3 p,V3 n){const Body&q=w.body[b];if(q.role!=Role::Free)return 0;const V3 t=turn(conjugate(q.axes),turn(conjugate(q.at.q),cross(p-q.c,n)));const f32 k=q.im+dot(mul(t,t),q.ii);return k>0?1/k:0;}

i32 Field::meets(const Limb*limbs,i32 n,V3 middle_,const Ground&g,f32 margin,Contact*out,i32 room)const{
 // All that is near any part of him, once. It is put in order by number, so that nothing hangs on how the tree was built.
 constexpr i32 most_=128;i32 near[most_],c=0;Box3 all=nothing;
 const auto around_=[&](const Limb&l){const V3 r{l.r+margin,l.r+margin,l.r+margin};return Box3{least(l.a,l.b)-r,most(l.a,l.b)+r};};
 for(i32 i=0;i<n;i++)all=join(all,around_(limbs[i]));
 const auto keep=[&](i32 k){if(c<most_)near[c++]=k;return true;};
 if(h&&h->closed)h->tree.overlap(all,keep);
 for(i32 i=1;i<c;i++){const i32 k=near[i];i32 j=i;while(j>0&&near[j-1]>k){near[j]=near[j-1];j--;}near[j]=k;}
 const i32 standing=c;
 if(world&&kinds){const V3 e=half(all);i32 list[most_];const i32 m=least(world->around(phys::box(e),{middle(all),still},list,most_-c,kinds),most_-c);for(i32 i=1;i<m;i++){const i32 k=list[i];i32 j=i;while(j>0&&list[j-1]>k){list[j]=list[j-1];j--;}list[j]=k;}for(i32 i=0;i<m;i++)near[c++]=loose+list[i];}
 Solid things[most_];Box3 boxes[most_];
 for(i32 i=0;i<c;i++){if(i<standing)solid(thing[near[i]],g,things[i]);else{const Part&p=world->part[near[i]-loose];things[i].s=p.shape;things[i].at=world->body[p.body].at*p.local;}boxes[i]=boxOfAny(things[i].s,things[i].at);}
 i32 count=0;
 for(i32 l=0;l<n;l++){
  const Limb&q=limbs[l];const Box3 b=around_(q);f32 long_;const V3 way=unit(q.b-q.a,long_);const Shape s=long_>1e-4f?capsule(.5f*long_,q.r):ball(q.r);const Pose at{(q.a+q.b)*.5f,between({1,0,0},way)};
  // The deepest of a limb first. A place that lies on a plane that is already told adds nothing: the many triangles of
  // one wall are one wall.
  constexpr i32 each=3;Contact own[8];i32 m=0;
  const auto tell=[&](V3 p,V3 out_,f32 gap,i32 i){
   Contact t{};t.p=p;t.n=out_;t.gap=gap;t.limb=l;t.id=near[i];
   const f32 along=long_>1e-4f?clamp(dot(p-q.a,way)/long_,0.f,1.f):0;t.v=q.va+(q.vb-q.va)*along;
   if(i<standing){const Thing&k=thing[near[i]];t.hard=k.hard;t.rub=rubOf(k.hard);t.gives=k.kg>0;t.kg=(f32)k.kg;}
   else{const Part&k=world->part[near[i]-loose];const Body&o=world->body[k.body];t.hard=Hard::Wood;t.rub=k.stuff.rub;t.v-=world->speedAt(k.body,p);t.gives=o.role==Role::Free;t.kg=weightAt(*world,k.body,p,out_);}
   if(m<8)own[m++]=t;else{i32 worst=0;for(i32 k=1;k<8;k++)if(own[k].gap>own[worst].gap)worst=k;if(gap<own[worst].gap)own[worst]=t;}
  };
  for(i32 i=0;i<c;i++){
   if(!meet(b,boxes[i]))continue;const Solid&o=things[i];
   if(i<standing&&thing[near[i]].form==Form::Trunk){
    // A trunk stands upright, so all is told on the plan, and it is right however deep he is in it.
    const f32 u=q.b.x-q.a.x,v=q.b.z-q.a.z,l2=u*u+v*v,x=o.at.p.x-q.a.x,z=o.at.p.z-q.a.z,t=l2>1e-6f?clamp((x*u+z*v)/l2,0.f,1.f):.5f,y=q.a.y+(q.b.y-q.a.y)*t,up=o.s.half.x;
    if(y>o.at.p.y-up&&y<o.at.p.y+up){
     V3 d{t*u-x,0,t*v-z};f32 far;V3 way_=unit(d,far);if(far<1e-4f){way_=l2>1e-6f?unit(V3{-v,0,u}):V3{1,0,0};if(dot(way_,middle_-o.at.p)<0)way_=-way_;}
     const f32 r=o.s.half.y,gap=far-r-q.r;if(gap<=margin)tell({o.at.p.x+way_.x*r,y,o.at.p.z+way_.z*r},way_,gap,i);continue;}}
   if(i<standing&&thing[near[i]].form==Form::Sheet){
    // A sheet has no inside. He is on the side where the middle of him is, and whatever of a limb is beyond it has to come back.
    const V3*k=o.corner;V3 face=unit(cross(k[1]-k[0],k[2]-k[0]));if(dot(face,middle_-o.at.p)<0)face=-face;
    const Closest e=closest(o.s,s,inside(o.at,at));if(e.gap>margin)continue;const bool beyond=e.deep||dot(e.n,face)<-.05f;
    if(!beyond){tell(o.at*e.a,e.n,e.gap,i);continue;}
    const f32 x=dot(face,q.a-o.at.p),y=dot(face,q.b-o.at.p);if(least(x,y)<-.6f)continue;const V3 end=x<y?q.a:q.b;tell(end-face*least(x,y),face,least(x,y)-q.r,i);continue;
   }
   if(hollow(o.s)){Patch p[4];const i32 f=touchHollow(o.s,s,inside(o.at,at),margin,p,4);for(i32 e=0;e<f;e++)for(i32 k=0;k<p[e].count;k++)tell(o.at*(p[e].at[k].p-p[e].n*(.5f*p[e].at[k].gap)),turn(o.at.q,p[e].n),p[e].at[k].gap,i);continue;}
   Patch p;touch(o.s,s,inside(o.at,at),margin,p);for(i32 k=0;k<p.count;k++)tell(o.at*(p.at[k].p-p.n*(.5f*p.at[k].gap)),turn(o.at.q,p.n),p.at[k].gap,i);
  }
  for(i32 i=1;i<m;i++){const Contact k=own[i];i32 j=i;while(j>0&&(own[j-1].gap>k.gap||(own[j-1].gap==k.gap&&own[j-1].id>k.id))){own[j]=own[j-1];j--;}own[j]=k;}
  i32 told=0;const i32 first=count;
  for(i32 i=0;i<m&&told<each&&count<room;i++){bool new_=true;for(i32 k=first;k<count&&new_;k++){const Contact&o=out[k];const bool same=dot(o.n,own[i].n)>.6f&&positive(dot(o.n,own[i].p-o.p))<.03f;new_=!(same&&(o.id!=own[i].id||size2(o.p-own[i].p)<.01f));}if(new_){out[count++]=own[i];told++;}}
 }
 return count;
}
void Field::give(const Contact&c,V3 impulse)const{if(c.id>=loose&&world)world->push(world->part[c.id-loose].body,c.p,impulse);}

f32 Field::room(f32 x,f32 z,f32 most_,const Ground&g,i32*id,V3*p)const{
 // He is as high as from the knee to the hat of his rider.
 constexpr f32 low=.55f,high=1.8f;f32 best=most_;const f32 y=g(x,z);const V3 a{x,y+low,z},b{x,y+high,z};const Shape s=capsule(.5f*(high-low),0);const Pose at{(a+b)*.5f,{0,0,.70710678f,.70710678f}};if(id)*id=none;
 const auto ask=[&](i32 k,const Shape&o,const Pose&t){const Closest c=closest(o,s,inside(t,at),nullptr,best);const f32 gap=c.deep?least(c.gap,-1e-3f):c.gap;if(gap<best||(gap==best&&id&&*id>k)){best=gap;if(id)*id=k;if(p)*p=t*c.a;}};
 const Box3 b_{{x-most_,y+low-most_,z-most_},{x+most_,y+high+most_,z+most_}};
 if(h&&h->closed)h->tree.overlap(b_,[&](i32 k){if(apart2({{box[k].lo.x,0,box[k].lo.z},{box[k].hi.x,0,box[k].hi.z}},{x,0,z})<=(best>0?best*best:0)){Solid o;solid(thing[k],g,o);const Box3 q=boxOf(o.s,o.at);if(q.lo.y<b.y&&q.hi.y>a.y)ask(k,o.s,o.at);}return true;});
 if(world&&kinds){i32 list[64];const i32 n=least(world->around(phys::box(half(b_)),{middle(b_),still},list,64,kinds),64);for(i32 i=0;i<n;i++){const Part&q=world->part[list[i]];if(!hollow(q.shape))ask(loose+list[i],q.shape,world->body[q.body].at*q.local);}}
 return best;
}
Ahead Field::ahead(V3 at,f32 yaw,f32 curve,f32 half_,f32 far,const Ground&g)const{
 // Along the arc in steps as long as there is room: where nothing is within three metres, three metres are safe.
 const auto along=[&](f32 k,i32*id,V3*p){
  f32 s=0;for(i32 i=0;i<48&&s<far;i++){
   const f32 a=.5f*k*s,l=positive(a)<1e-3f?s:s*sine(a)/a,x=at.x+l*sine(yaw+a),z=at.z-l*cosine(yaw+a);
   // Beside him he does not look: a wall that he goes along is not in his way.
   const f32 free=room(x,z,3+half_,g,id,p)-half_;if(free<.02f)return s;s+=most(free,.1f);}
  return far;};
 Ahead o{};i32 id=none;o.far=along(curve,&id,&o.p);o.id=o.far<far?id:none;if(o.id==none){o.far=o.left=o.right=far;return o;}
 o.left=o.right=0;for(f32 more:{.06f,.14f}){o.left=most(o.left,along(curve-more,nullptr,nullptr));o.right=most(o.right,along(curve+more,nullptr,nullptr));}return o;
}
}
