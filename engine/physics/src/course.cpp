#include "physics/fence/course.h"
#include <cstring>
namespace eq::phys{
namespace{
// What one fence can be at most.
constexpr YardSize yardSize{1,FencePlan::rails,4,solidMost+potMost,4,32};
Size worldSize(){Size s=Yard::world(yardSize);s.bodies=yardSize.rails+yardSize.stands+yardSize.blocks+yardSize.legs+2;s.parts=yardSize.rails*7+yardSize.stands*4+yardSize.blocks+yardSize.legs+2;s.pairs=192;s.touches=96;s.joints=4;s.events=64;return s;}
usize worldBytes(){const Size s=worldSize();return World::bytes(s)-World::scratch(s)+64;}
usize slotBytes(){return (worldBytes()+Yard::bytes(yardSize)+63)/64*64;}
// The feet and the cannon bones that a pole feels, hind and fore. The rest of the horse hardly takes part. Judgement.
constexpr f32 weight[4]={3.1f,2.6f,3.1f,2.6f};
// Two things rub as the root of what both are worth, and what the ground does to a painted pole was measured as a pair.
constexpr f32 paintRubs=.38f;
bool near(const Gate&g,const Ridden&r){const f32 x=r.x-g.x-g.dx*g.spread*.5f,v=r.v-g.v-g.dv*g.spread*.5f,far=g.width*.5f+g.spread*.5f+2.6f;return x*x+v*v<far*far;}
}
FencePlan planOf(const Gate&g){
 FencePlan p;p.wide=g.width;const f32 half=g.width*.5f+.081f;const bool deep=g.spread>0;
 StandPlan s;s.high=most(1.55f,g.height+.44f);for(i32 j=0;j<(deep?2:1);j++)for(i32 e=-1;e<=1;e+=2){s.at={(f32)e*(.5f*g.width+.153f),0,-(f32)j*g.spread};p.stand.add(s);}
 for(i32 j=0;j<(deep?2:1);j++)for(i32 b=0;b<(j?g.back:g.front);b++){
  // The front one of a spread is lower.
  RailPlan r;const f32 y=g.height-(deep&&!j?.11f:0)-(f32)b*.305f,z=-(f32)j*g.spread+.045f*(f32)b;r.a={-half,y,z};r.b={half,y,z};r.kg=2*half*poleMetre;r.cup=j?cupBack:cupFront;r.lets=j?cupLets:huge;r.plane=j;p.rail.add(r);
 }
 // Planks and gates hang in flat cups, and come after all poles.
 for(i32 b=0;b<least(g.hung,3);b++){const Gate::Board&d=g.board[b];RailPlan r;const f32 z=.045f*(f32)(b+g.front);r.made=Made::Plank;r.a={-half,d.y,z};r.b={half,d.y,z};r.tall=d.tall;r.thick=d.thick;r.kg=d.mass;r.cup=.012f;p.rail.add(r);}
 for(i32 b=0;b<least(g.lying,3);b++){const f32*k=g.line[b];RailPlan r;r.a={k[0],k[1],-k[2]};r.b={k[3],k[4],-k[5]};r.kg=size(r.b-r.a)*poleMetre;r.held=r.a.y>.15f?Held_::Hook:Held_::Lies;p.rail.add(r);}
 // What stands on the ground does not give way. A hoof meets it as high as it is hard, and a pole as high as it is.
 const f32 wide=.5f*g.width-.02f;const auto block=[&](f32 high,f32 z,f32 thick,u32 meets){if(high>0)p.block.add({{0,.5f*high,-z},{wide,.5f*high,.5f*thick},0,0,meets});};
 if(g.hard<=0)block(g.room,.02f,.17f,~(u32)IsLeg);
 else if(g.room<=g.hard)block(g.hard,g.bodyZ,g.bodyDeep,~0u);
 else{block(g.hard,g.bodyZ,g.bodyDeep,IsLeg);block(g.room,g.bodyZ,g.bodyDeep,~(u32)IsLeg);}
 return p;
}
Ridden ridden(const f32*s){
 constexpr i32 X=1,V=2,Yaw=3,Land=33,Feet=48;Ridden r;r.x=s[X];r.v=s[V];r.yaw=s[Yaw];r.land=s[Land];const f32 dx=sine(r.yaw),dv=cosine(r.yaw);
 for(i32 k=0;k<4;k++){
  const f32*p=s+Feet+4*k;Ridden::Foot&f=r.foot[k];f.at={r.x+p[0]*dx+p[2]*dv,p[1],-(r.v+p[0]*dv-p[2]*dx)};f.kg=weight[k];
  // A foot on the ground stands under an upright bone. Folded, the bone runs on ahead of it to knee or hock.
  const f32 a=least(1.f,most(0.f,p[1])/.45f)*(k&1?.80f:.86f);f.up={a*dx,root(1-a*a),-a*dv};
 }
 return r;
}
usize Course::bytes(){return sizeof(Head)+(usize)most_*slotBytes()+256;}
usize Course::scratch(){return World::scratch(worldSize())+slotBytes()+256;}
bool Course::make(Block&b,Block&t){
 *this={};h=b.many<Head>(1);for(u8*&r:room)r=(u8*)b.take(slotBytes());shared=(u8*)t.take(World::scratch(worldSize())+64);blank=(u8*)t.take(slotBytes());if(b.failed||t.failed)return false;*h={};
 // Once with nothing in it, so that all pointers are right whatever snapshot is copied in later.
 const Gate none_{};for(i32 k=0;k<most_;k++)begin(k,none_,nullptr,nullptr);std::memcpy(blank,room[0],slotBytes());return true;
}
void Course::clear(){*h={};}
// A place that is not in use is wiped before the next fence is put there, so nothing of it has to be kept. Of the others most
// is as it is in an empty one. So for each piece there is a bit, whether it differs, and then only those that do.
constexpr usize piece=64;
usize Course::keepMost(){return sizeof(Head)+(usize)most_*(slotBytes()+slotBytes()/piece/8+1);}
usize Course::keep(void*out)const{
 u8*p=(u8*)out;std::memcpy(p,h,sizeof(Head));p+=sizeof(Head);const usize n=slotBytes()/piece;
 for(i32 k=0;k<most_;k++)if(h->one[k].gate){u8*bits=p;p+=n/8+1;std::memset(bits,0,n/8+1);for(usize i=0;i<n;i++){const u8*q=room[k]+i*piece;if(std::memcmp(q,blank+i*piece,piece)){bits[i>>3]|=(u8)(1<<(i&7));std::memcpy(p,q,piece);p+=piece;}}}
 return (usize)(p-(u8*)out);
}
void Course::back(const void*from){
 const u8*p=(const u8*)from;std::memcpy(h,p,sizeof(Head));p+=sizeof(Head);const usize n=slotBytes()/piece;
 for(i32 k=0;k<most_;k++)if(h->one[k].gate){const u8*bits=p;p+=n/8+1;for(usize i=0;i<n;i++){const bool own=bits[i>>3]>>(i&7)&1;std::memcpy(room[k]+i*piece,own?p:blank+i*piece,piece);if(own)p+=piece;}}
}
void Course::mend(i32 i){h->fallen[i>>5]&=~(1<<(i&31));for(One&o:h->one)if(o.gate==i+1)o={};}
i32 Course::room_()const{i32 k=0;for(i32 j=0;j<most_;j++){if(!h->one[j].gate)return j;if(h->one[j].ticks>h->one[k].ticks)k=j;}return k;}
void Course::breaks(i32 gate,const Gate&g,const Hung&log,V3 push){
 if(!whole(gate))return;
 const i32 had=slot(gate),k=had>=0?had:room_();h->one[k]={gate+1,3,0,1};h->fallen[gate>>5]|=1<<(gate&31);
 FencePlan p=logs(log.high,0,log.thick,log.wide);p.rail[0].a.z=p.rail[0].b.z=-log.deep;for(StandPlan&s:p.stand)s.at.z-=log.deep;
 begin(k,g,nullptr,nullptr,&p);y[k].part(w[k],0);w[k].push(y[k].rail[0].body,w[k].body[y[k].rail[0].body].c,{push.x,push.y,-push.z});
}
void Course::begin(i32 k,const Gate&g,const Solid*solid,const Pots*pots,const FencePlan*own){
 // From nothing, so that not one bit is left of the fence that was here before.
 std::memset(room[k],0,slotBytes());Block a(room[k],worldBytes()),b(room[k]+worldBytes(),slotBytes()-worldBytes()),t(shared,World::scratch(worldSize())+64);
 Rules r;World&W=w[k];W.make(a,worldSize(),r,&t);y[k].make(b,yardSize);y[k].h->fine=8;if(g.width<=0)return;// twice as fine as a yard of many fences: here is only one, and four faults hang on it
 const f32 rub=g.sand?.62f:.5f;const i32 floor_=W.add({.role=Role::Fixed});
 W.attach(floor_,box({40,.5f,40}),{.stuff={.rub=rub*rub/paintRubs,.bounce=g.sand?.14f:.24f,.roll=g.sand?.02f:.009f},.kind=IsGround,.meets=~(u32)IsLeg,.at={{0,-.5f,0},still}});
 FencePlan p;if(own)p=*own;else
 // Down into the ground, for it may fall away beside the fence.
 if(solid&&solid->n){p.wide=g.width;constexpr f32 under=.4f;for(i32 i=0;i<least(solid->n,solidMost);i++){const Fitted&f=solid->of[i];p.block.add({{f.x,.5f*(f.high-under),f.z},{f.wide,.5f*(f.high+under),f.deep},0,0});}}else p=planOf(g);
 if(pots)for(i32 i=0;i<least(pots->n,potMost);i++){const Pot&f=pots->of[i];p.block.add({{f.x,.5f*f.high,f.z},{f.wide,.5f*f.high,f.deep},4*f.wide*f.deep*f.high*earth,f.turn});}
 y[k].build(W,p,home);EQ_ASSERT(W.h->count.lost==0);
}
Shown Course::shown(i32 k)const{
 Shown s;std::memset(&s,0,sizeof s);s.gate=h->one[k].gate-1;s.ticks=h->one[k].ticks;if(s.gate<0)return s;
 const World&W=w[k];const Yard&Y=y[k];s.rail=least(Y.h->rails,Shown::rails);
 const auto at=[&](i32 b)->const Body&{const Body&o=W.body[b];if(o.role==Role::Free&&o.nest==none)s.moves=1;return o;};
 // The other hand: z turns round, and with it every turn that is not about z.
 for(i32 i=0;i<s.rail;i++){const Pose&p=at(Y.rail[i].body).at;s.pose[i].p={p.p.x,p.p.y,-p.p.z};s.pose[i].q={-p.q.x,-p.q.y,p.q.z,p.q.w};}
 for(i32 i=0;i<least(Y.h->stands,Shown::wings);i++){const Pose&p=at(Y.stand[i].body).at;const V3 d=p.p-Y.fence[0].plan.stand[i].at;s.wing[i].by={d.x,d.y,-d.z};s.wing[i].q={-p.q.x,-p.q.y,p.q.z,p.q.w};}
 for(i32 i=0;i<Y.h->blocks;i++){
  const Pose&p=at(Y.block[i]).at;const BlockPlan&b=Y.fence[0].plan.block[i];if(b.kg<=0||s.pot>=potMost)continue;
  const V3 foot{0,-b.half.y,0},d=p*foot-(b.at+foot);const Quat q=p.q*about({0,1,0},-b.turn);s.pots[s.pot].by={d.x,d.y,-d.z};s.pots[s.pot++].q={-q.x,-q.y,q.z,q.w};
 }
 for(i32 i=0;i<Y.h->saids&&s.knock<Shown::knocks;i++){
  const Said&q=Y.said[i];if(q.what<0)continue;const i32 with=q.with>=0?q.with:q.with<=WithLeg?30+WithLeg-q.with:q.with==WithGround?20:q.with==WithCup?21:q.with==WithStand?22:23;
  s.met[s.knock++]={q.p.x,-q.p.z,q.speed,Y.rail[q.what].plan.kg,q.what,with};
 }
 return s;
}
i32 Course::pieces(const Gate*g,i32 i,const Solid*solid,const Pots*pots,Piece*out,i32 room){
 i32 k=slot(i);
 if(k<0){if(!whole(i)||(g[i].front+g[i].hung<1&&!(solid&&solid[i].n)))return 0;k=room_();h->one[k]={i+1,0,0,1};begin(k,g[i],solid?solid+i:nullptr,pots?pots+i:nullptr);}
 const World&W=w[k];const Yard&Y=y[k];const Fence&F=Y.fence[0];i32 n=0;
 const auto put=[&](i32 what,i32 body,f32 kg,f32 round,V3 half,V3 off){
  if(n>=room)return;const Body&b=W.body[body];const V3 p=b.at*off;out[n++]={what,kg,round,half,p,b.at.q,b.v+cross(b.w,p-b.c),b.w};
 };
 for(i32 r=0;r<Y.h->rails;r++){
  const Rail&o=Y.rail[r];const RailPlan&p=o.plan;const f32 half=.5f*size(p.b-p.a);
  if(p.made==Made::Plank)put(r,o.body,p.kg,0,{half,.5f*p.tall,.5f*p.thick},{0,0,0});else put(r,o.body,p.kg,.5f*p.thick,{half,0,0},{0,0,0});
 }
 for(i32 s=0;s<Y.h->stands;s++){
  const StandPlan&p=F.plan.stand[s];const i32 b=Y.stand[s].body;const f32 thick=p.post?.075f:.05f,out_=p.at.x<0?-1.f:1.f,board=.5f*(p.high-.35f);
  put(20+s,b,p.post?0:p.kg,0,{thick,.5f*p.high,thick},{0,.5f*p.high,0});if(!p.post)put(20+s,b,p.kg,0,{.5f*p.panel,board,.02f},{out_*(.5f*p.panel+.04f),.25f+board,0});
 }
 for(i32 q=0;q<Y.h->blocks;q++){const BlockPlan&p=F.plan.block[q];if(p.meets&IsLeg)put(40+q,Y.block[q],p.kg,0,p.half,{0,0,0});}
 return n;
}
void Course::shove(i32 i,i32 what,V3 p,V3 j){
 const i32 k=slot(i);if(k<0)return;const Yard&Y=y[k];
 const i32 b=what>=40?(what-40<Y.h->blocks?Y.block[what-40]:none):what>=20?(what-20<Y.h->stands?Y.stand[what-20].body:none):what>=0&&what<Y.h->rails?Y.rail[what].body:none;
 if(b!=none)w[k].push(b,p,j);
}
Told Course::step(const Gate*g,i32 n,const Ridden&r,const Solid*solid,const Pots*pots){
 Told t{};t.gate=none;
 for(i32 i=0;i<n&&i<96;i++){
  if((g[i].front+g[i].hung<1&&!(solid&&solid[i].n))||!near(g[i],r)||!whole(i)||slot(i)>=0)continue;
  // The one that has waited longest makes room.
  const i32 k=room_();h->one[k]={i+1,0,0,0};begin(k,g[i],solid?solid+i:nullptr,pots?pots+i:nullptr);
 }
 for(i32 k=0;k<most_;k++)if(h->one[k].gate){
  One&o=h->one[k];const Gate&q=g[o.gate-1];World&W=w[k];Yard&Y=y[k];const bool by=!o.alone&&near(q,r),stands=solid&&solid[o.gate-1].n;o.ticks++;
  // The space of the fence: x to the right, -z the way he jumps.
  const auto in=[&](V3 a){return V3{a.x*q.dv+a.z*q.dx,a.y,-(a.x*q.dx-a.z*q.dv)};};
  const V3 at{q.x,q.hills?q.base-r.land:0,-q.v};
  if(by)for(i32 l=0;l<4;l++)Y.leg(W,l,in(r.foot[l].at-at),in(r.foot[l].up),r.foot[l].kg);else for(i32 l=0;l<4;l++)if(Y.legs[l].on)Y.leg(W,l,{},{},0,false);
  Y.step(W,1.f/120);
  V3 sum{0,0,0};f32 hard=0,behind=0;i32 touched=0,low=0;
  for(i32 j=0;j<Y.h->saids;j++)if(Y.said[j].with<=WithLeg)hard=most(hard,Y.said[j].speed);
  if(by)for(i32 l=0;l<4;l++){const Leg&e=Y.legs[l];sum+=e.got;if(!e.met)continue;((e.met&(stands?1|4|8:1|8))?touched:low)|=1<<l;behind=most(behind,e.behind);}
  const i32 now=Y.fence[0].down&~o.down;if(now){o.down|=now;h->fallen[(o.gate-1)>>5]|=1<<((o.gate-1)&31);}
  if(now||(touched&&!t.down))t={o.gate-1,now,touched,{sum.x,sum.y,-sum.z},hard,behind,low};
  else if(low&&t.gate<0)t={o.gate-1,0,0,{sum.x,sum.y,-sum.z},hard,behind,low};
  if(!by&&W.h->count.awake==0)o={};
 }
 return t;
}
}
