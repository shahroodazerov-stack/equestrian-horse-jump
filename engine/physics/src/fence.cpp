#include "physics/fence/fence.h"
namespace eq::phys{
// ---- Plans --------------------------------------------------------------------------------------
// A pole ends 8 cm behind the inner side of the wing, and the upright of the wing begins 1.4 cm behind that.
constexpr f32 cupPlay=.0015f,past=.081f,cupAt=.027f,stands_=.153f,column=.058f,apart_=.305f;
static void pole(FencePlan&p,f32 y,f32 z,i32 plane,f32 cup,f32 lets){RailPlan r;const f32 x=.5f*p.wide+past;r.a={-x,y,z};r.b={x,y,z};r.plane=plane;r.cup=cup;r.lets=lets;p.rail.add(r);}
static void pair(FencePlan&p,f32 z,f32 high){StandPlan s;s.high=most(wingHigh,high+.15f);for(i32 e=-1;e<=1;e+=2){s.at={(f32)e*(.5f*p.wide+stands_),0,z};p.stand.add(s);}}
static void front(FencePlan&p,f32 top,i32 poles){for(i32 i=0;i<poles&&top-apart_*(f32)i>.12f;i++)pole(p,top-poleRound-apart_*(f32)i,.045f*(f32)i,0,cupFront,huge);}
FencePlan upright(f32 high,i32 poles,f32 wide){FencePlan p;p.wide=wide;pair(p,0,high);front(p,high,poles);return p;}
FencePlan oxer(f32 high,f32 deep,i32 first,i32 back_,f32 wide){
 FencePlan p;p.wide=wide;pair(p,0,high);pair(p,-deep,high);front(p,high-.05f,first);
 for(i32 i=0;i<back_;i++)pole(p,high-poleRound-apart_*(f32)i,-deep,1,cupBack,cupLets);return p;
}
static void hung(FencePlan&p,f32 y,f32 z,f32 tall){RailPlan r;const f32 x=.5f*p.wide+past;r.made=Made::Plank;r.a={-x,y,z};r.b={x,y,z};r.thick=.028f;r.tall=tall;r.cup=cupFlat;p.rail.add(r);}
FencePlan planks(f32 high,i32 poles,i32 boards,f32 wide){
 FencePlan p;p.wide=wide;pair(p,0,high);front(p,high,poles);f32 top=high-(poles?apart_*(f32)poles-.05f:0);
 for(i32 i=0;i<boards&&top>.3f;i++,top-=.24f)hung(p,top-.1f,.03f*(f32)(i+poles),.2f);return p;
}
FencePlan wallOf(f32 high,i32 poles,f32 wide){
 FencePlan p;p.wide=wide;pair(p,0,high);front(p,high,poles);f32 top=high-(f32)poles*apart_*.6f;const f32 row=.2f,deep=.14f;const i32 loose=2,n=(i32)(wide/.42f);const f32 one=(wide-.06f)/(f32)n;
 const f32 base=top-row*(f32)loose;if(base>.05f)p.block.add({{0,.5f*base,0},{.5f*wide-.03f,.5f*base,deep},0,0});
 // Every other row begins with half a block, as bricks do.
 for(i32 r=0;r<loose;r++)for(i32 i=0;i<n+(r&1);i++){
  const bool end=(r&1)&&(i==0||i==n);const f32 left=-.5f*(wide-.06f)+(r&1?one*most(0.f,(f32)i-.5f):one*(f32)i),w=end?.5f*one:one;
  p.block.add({{left+.5f*w,most(base,0.f)+row*((f32)r+.5f),0},{.5f*w-.002f,.5f*row,deep-.01f},end?3.f:6.f,0});
 }
 return p;
}
FencePlan cross(f32 high,f32 wide){
 FencePlan p;p.wide=wide;pair(p,0,high);
 for(i32 e=0;e<2;e++){
  // One end hangs in a hook in front of the upright, the other one stands on the ground beyond the middle.
  RailPlan r;r.held=Held_::Hook;const f32 s=e?1.f:-1.f,x=.5f*wide+past;const V3 up{s*x,high-poleRound,e?.0f:.12f};const f32 l=2*x,drop=up.y-poleRound;r.a=up;r.b={up.x-s*root(l*l-drop*drop),poleRound,up.z};p.rail.add(r);
 }
 return p;
}
FencePlan logs(f32 high,f32 deep,f32 thick,f32 wide){
 FencePlan p;p.wide=wide;
 for(i32 j=0;j<(deep>0?2:1);j++){
  const f32 z=-deep*(f32)j;RailPlan r;r.made=Made::Log;r.held=Held_::Clips;r.thick=thick;r.a={-.5f*wide,high-.5f*thick,z};r.b={.5f*wide,high-.5f*thick,z};r.plane=j;p.rail.add(r);
  for(i32 e=-1;e<=1;e+=2){StandPlan s;s.post=true;s.high=high;s.at={(f32)e*(.5f*wide-.2f),0,z+.5f*thick+.08f};p.stand.add(s);}// the log lies on the far side of its posts, or it could never give way forwards
 }
 return p;
}
f32 clipFor(i32 plane){return plane?6250.f:3850.f;}

// ---- Room ---------------------------------------------------------------------------------------
template<class T>static void take(Block&b,T*&p,i32 n){p=b.many<T>((usize)n);}
template<class T>static void take(Measure&m,T*&,i32 n){m.many<T>((usize)n);}
template<class B>static void lay(B&b,Yard&y,const YardSize&s){take(b,y.h,1);take(b,y.fence,s.fences);take(b,y.rail,s.rails);take(b,y.cup,2*s.rails);take(b,y.stand,s.stands);take(b,y.block,s.blocks);take(b,y.legs,s.legs);take(b,y.said,s.said);}
usize Yard::bytes(const YardSize&s){Measure m;Yard y;lay(m,y,s);return m.used+64;}
Size Yard::world(const YardSize&s){
 Size z;z.bodies=s.rails+s.stands+s.blocks+s.legs+64;z.parts=s.rails*7+s.stands*4+s.blocks+s.legs+192;z.pairs=most(2048,8*(s.rails+s.blocks));z.touches=z.pairs;z.joints=s.rails;z.events=256;return z;
}
bool Yard::make(Block&b,const YardSize&s){
 *this={};lay(b,*this,s);if(b.failed)return false;*h={};h->room=s;h->muscle=420;h->fine=4;// newtons with which a horse brings a leg back onto its way: judgement
 for(i32 i=0;i<s.fences;i++)fence[i]={};for(i32 i=0;i<s.rails;i++)rail[i]={};for(i32 i=0;i<2*s.rails;i++)cup[i]={};for(i32 i=0;i<s.stands;i++)stand[i]={};for(i32 i=0;i<s.blocks;i++)block[i]=none;for(i32 i=0;i<s.legs;i++)legs[i]={};return true;
}
// ---- Building -----------------------------------------------------------------------------------
// x along the rail, z level.
static Quat along(V3 d){const V3 x=unit(d);V3 z=cross(x,{0,1,0});z=size2(z)<1e-6f?V3{0,0,1}:unit(z);return quat(M3{x,cross(z,x),z});}
constexpr Stuff paint{.rub=.38f,.bounce=.2f,.roll=.001f,.name=1},iron{.rub=.3f,.bounce=.15f,.name=2},wood{.rub=.45f,.bounce=.15f,.name=3},bark{.rub=.7f,.bounce=.1f,.roll=.004f,.name=4};
void Yard::hang(World&w,i32 k,i32 end,i32 s){
 Rail&r=rail[k];const RailPlan&p=r.plan;Cup&c=cup[2*k+end];c={};c.stand=s;c.rail=k;c.end=end;c.lets=p.lets;c.gone=false;r.cup[end]=2*k+end;
 const Body&B=w.body[stand[s].body];const Body&R=w.body[r.body];const V3 d=unit(p.b-p.a);const f32 half=.5f*size(p.b-p.a);
 // Where the rail passes the wing, just inside of it.
 const f32 x=(end?1.f:-1.f)*(half-(past-cupAt)/most(.5f,positive(d.x)));const Pose seat=inside(B.at,R.at*Pose{{x,0,0},still});c.seat=seat.p;
 const f32 low=p.made==Made::Plank?.5f*p.tall:.5f*p.thick;PartDef q;q.kind=IsCup;q.meets=IsRail;q.stuff=iron;q.density=1;q.owner=2*k+end;i32 n=0;
 const auto wire=[&](f32 y,f32 z){q.at={seat*V3{0,y,z},seat.q};c.part[n++]=w.attach(stand[s].body,capsule(.5f*cupWide-cupWire,cupWire),q);};
 if(p.made==Made::Plank){
  // A flat seat with a low rim before and behind.
  q.at={seat*V3{0,-low-cupWire,0},seat.q};c.part[n++]=w.attach(stand[s].body,box({.5f*cupWide,cupWire,.5f*p.thick+.006f},.001f),q);
  for(i32 e=-1;e<=1;e+=2)wire(-low+p.cup-cupWire,(f32)e*(.5f*p.thick+cupWire+.002f));
 }else{
  // It lies on the floor of the cup with a little room to both sides, as the FEI asks: a cup is wider than the pole. To
  // get out it must climb a rim. Without a floor a leg that presses it down would press it against the rim and hold it in.
  const f32 y=low-p.cup+cupWire,l=low+cupWire,z=root(most(1e-6f,l*l-y*y))+cupPlay;wire(-l,0);for(i32 e=-1;e<=1;e+=2)wire(-y,(f32)e*z);
 }
}
void Yard::place(World&w,i32 f,const FencePlan&p){
 Fence&F=fence[f];const Pose at=F.at;
 for(i32 i=0;i<p.stand.n;i++){
  const StandPlan&s=p.stand[i];Stand&o=stand[F.stand+i];o.fence=f;const Pose q=at*Pose{s.at,about({0,1,0},s.turn)};PartDef d;d.kind=IsStand;d.meets=IsRail|IsLeg|IsGround|IsBlock|IsBody|IsThing;d.stuff=wood;d.owner=F.stand+i;
  if(s.post){o.body=w.add({.role=Role::Fixed,.at=q,.owner=f});d.at={{0,.5f*s.high,0},about({0,0,1},.5f*pi)};w.attach(o.body,phys::pole(.5f*s.high,.075f),d);continue;}
  o.body=w.add({.at=q,.owner=f});const f32 out=s.at.x<0?-1.f:1.f,board=.5f*(s.high-.35f);
  const V3 a{column*.8f,.5f*s.high,column*.8f},g{.04f,.035f,s.foot},b{.5f*s.panel,board,.012f};const f32 volume=8*(a.x*a.y*a.z+2*g.x*g.y*g.z+b.x*b.y*b.z);d.density=s.kg/volume;
  d.at={{0,a.y,0},still};w.attach(o.body,box(a),d);d.at={{0,g.y,0},still};w.attach(o.body,box(g),d);d.at={{out*s.panel,g.y,0},still};w.attach(o.body,box(g),d);d.at={{out*(.5f*s.panel+a.x),.25f+board,0},still};w.attach(o.body,box(b),d);
 }
 for(i32 i=0;i<p.rail.n;i++){
  const i32 k=F.rail+i;Rail&o=rail[k];o={};o.plan=p.rail[i];o.fence=f;RailPlan&r=o.plan;const V3 d=r.b-r.a;const f32 half=.5f*size(d);const bool flat=r.made==Made::Plank,log=r.made==Made::Log;
  if(r.kg<=0)r.kg=flat?2*half*r.tall*r.thick*520:log?2*half*pi*.25f*r.thick*r.thick*650:2*half*poleMetre*square(r.thick/(2*poleRound));
  const Pose q=at*Pose{(r.a+r.b)*.5f,along(d)};o.home=q.p;o.body=w.add({.at=q,.spinDrag=.25f,.owner=f});
  const Shape s=flat?box({half,.5f*r.tall,.5f*r.thick}):phys::pole(half,.5f*r.thick);PartDef e;e.kind=IsRail;e.meets=IsRail|IsStand|IsCup|IsGround|IsBlock|IsLeg|IsBody|IsThing;e.stuff=log?bark:paint;e.owner=k;e.density=r.kg/volumeOf(s);
  o.part=w.attach(o.body,s,e);
  if(r.held==Held_::Lies)continue;
  for(i32 j=0;j<(r.held==Held_::Hook?1:2);j++){
   // On the wing that stands nearest to this end.
   const V3 x=w.body[o.body].at*V3{j?half:-half,0,0};i32 best=none;f32 near_=huge;
   for(i32 n=0;n<p.stand.n;n++){V3 y=w.body[stand[F.stand+n].body].at.p-x;y.y=0;const f32 l=size2(y);if(l<near_){near_=l;best=F.stand+n;}}
   if(best<0)continue;
   if(r.held!=Held_::Clips){hang(w,k,j,best);continue;}
   // A clip gives a little before it breaks. What has broken loose stays on its ropes and comes to hang lower, but not on the ground.
   const i32 b=stand[best].body;const Pose there=w.body[b].at,own=w.body[o.body].at;const V3 c=own*V3{(j?1.f:-1.f)*(half-.2f),0,0};
   Joint clip=weld(b,o.body,inside(there,Pose{c,own.q}),{inside(own,c),still},18,.1f);clip.breaks=r.breaks>0?r.breaks:clipFor(r.plane);clip.owner=k;clip.meets=true;
   for(i32 m=0;m<3;m++)clip.about[m]=Way::Free;o.joint[j]=w.join(clip);
   Joint tie=rope(b,o.body,inside(there,c),inside(own,c),.3f);tie.owner=k;tie.meets=true;o.rope[j]=w.join(tie);
  }
 }
 for(i32 i=0;i<p.block.n;i++){
  const BlockPlan&s=p.block[i];const i32 k=F.block+i,b=w.add({.role=s.kg>0?Role::Free:Role::Fixed,.at=at*Pose{s.at,about({0,1,0},s.turn)},.owner=f});block[k]=b;PartDef d;d.kind=IsBlock;d.meets=(IsRail|IsStand|IsGround|IsBlock|IsLeg|IsBody|IsThing)&s.meets;d.stuff=wood;d.owner=k;
  d.density=s.kg>0?s.kg/(8*s.half.x*s.half.y*s.half.z):500;w.attach(b,box(s.half,.008f),d);
 }
 // It stands. Until somebody comes nothing of it is worked out.
 for(i32 i=0;i<p.stand.n;i++)w.sleep(stand[F.stand+i].body);for(i32 i=0;i<p.rail.n;i++)w.sleep(rail[F.rail+i].body);for(i32 i=0;i<p.block.n;i++)w.sleep(block[F.block+i]);
}
i32 Yard::build(World&w,const FencePlan&p,const Pose&at){
 const i32 f=h->fences;if(f>=h->room.fences||h->rails+p.rail.n>h->room.rails||h->stands+p.stand.n>h->room.stands||h->blocks+p.block.n>h->room.blocks)return none;
 Fence&F=fence[f];F={};F.at=at;F.rail=h->rails;F.stand=h->stands;F.block=h->blocks;F.wide=p.wide;F.used=true;F.plan=p;h->fences++;h->rails+=p.rail.n;h->stands+=p.stand.n;h->blocks+=p.block.n;
 place(w,f,p);
 Box3 b{{huge,huge,huge},{-huge,-huge,-huge}};for(i32 i=0;i<p.rail.n;i++)for(const V3 q:{p.rail[i].a,p.rail[i].b})b=both(b,Box3{q,q});for(i32 i=0;i<p.block.n;i++)b=both(b,Box3{p.block[i].at-p.block[i].half,p.block[i].at+p.block[i].half});
 F.middle=at*middle(b);F.reach=size(half(b));return f;
}
void Yard::mend(World&w,i32 f){
 Fence&F=fence[f];if(!F.used)return;
 // Others may lie on what is taken away.
 for(i32 i=0;i<F.plan.rail.n;i++){w.remove(rail[F.rail+i].body);}
 for(i32 i=0;i<F.plan.stand.n;i++)w.remove(stand[F.stand+i].body);for(i32 i=0;i<F.plan.block.n;i++)w.remove(block[F.block+i]);
 F.down=0;place(w,f,F.plan);
}
// ---- Legs ---------------------------------------------------------------------------------------
constexpr f32 hoofRound=.045f,cannon=.30f;
void Yard::leg(World&w,i32 i,V3 foot,V3 up,f32 kg,bool on){
 Leg&l=legs[i];
 if(!on){if(l.body!=none)w.remove(l.body);l={};return;}
 const V3 p=foot+V3{0,hoofRound,0};
 if(l.body==none){
  l.body=w.add({.at={p,along(up)},.fall=0,.sleeps=false,.owner=i});
  l.part=w.attach(l.body,capsule(.5f*cannon,hoofRound),{.stuff={.rub=.35f,.bounce=.1f,.name=5},.kind=IsLeg,.meets=IsRail|IsStand|IsBlock,.at={{.5f*cannon,0,0},still},.owner=i});l.fresh=true;
 }
 // It turns as the horse turns it. Only where it is can be changed by a pole.
 if(l.fresh||l.kg!=kg)w.weigh(l.body,Mass{kg,{0,0,0},{1e12f,1e12f,1e12f},still});
 // The first time only says where it is, and so does a jump that no leg can do. Nor can one be held farther from the horse
 // than it is long, unless by a pole, which gives way in the end: by then it is with him again.
 if(l.fresh||size(p-l.to)>.35f||(l.late&&!(l.met&1)&&size(p-w.body[l.body].at.p)>.7f)){w.put(l.body,{p,along(up)});w.body[l.body].v={0,0,0};l.since=99;l.late=false;l.to=p;}
 l.go=(p-l.to)*120.f;l.to=p;l.up=up;l.kg=kg;l.on=true;l.fresh=false;
}
bool Yard::near(const World&w)const{
 // from, to: where something heavy is and where it will be after this tick. far: how thick it is.
 const auto one=[&](V3 from,V3 to,f32 far){
  for(i32 f=0;f<h->fences;f++){
   const Fence&F=fence[f];if(!F.used||size2(from-F.middle)>square(F.reach+1.2f+far))continue;
   for(i32 k=0;k<F.plan.rail.n;k++){const Rail&r=rail[F.rail+k];const Pose&at=w.body[r.body].at;const f32 half=.5f*size(r.plan.b-r.plan.a);for(const V3 x:{from,to}){const V3 a=inside(at,x);if(positive(a.x)<half+.3f+far&&a.y<.3f+far&&a.y>-.6f-far&&positive(a.z)<.3f+far)return true;}}
   for(i32 k=0;k<F.plan.block.n;k++){const BlockPlan&b=F.plan.block[k];const V3 a=positive(inside(w.body[block[F.block+k]].at,.5f*(from+to)))-b.half;if(a.x<.2f+far&&a.y<.2f+far&&a.z<.2f+far)return true;}
  }
  return false;
 };
 // A leg that stands there, or is put down slowly, needs no finer step than anything else does.
 for(i32 i=0;i<h->room.legs;i++)if(legs[i].on){const V3 p=w.body[legs[i].body].at.p;if(size2(legs[i].to-p)>square(.004f)&&one(p,legs[i].to,0))return true;}
 for(i32 i=0;i<w.h->bodyTop;i++){const Body&b=w.body[i];if(b.used&&b.role!=Role::Fixed&&b.nest==none&&b.parts!=none&&(w.part[b.parts].kind&(IsBody|IsThing))&&size2(b.v)>.25f&&one(b.c,b.c+b.v*(1.f/60),b.far))return true;}
 return false;
}
// ---- A tick -------------------------------------------------------------------------------------
void Yard::strain(World&w,f32 dt){
 // A safety cup folds down under its load. Which cup carries how much is read from the touches of this step.
 bool any=false;for(i32 k=0;k<h->rails;k++){const Rail&r=rail[k];if(r.body!=none&&r.plan.lets<huge&&!w.asleep(r.body))any=true;}
 if(any){
  for(i32 i=0;i<w.h->pairTop;i++){
   const Pair&p=w.pair[i];if(!p.used||!p.on||p.feels)continue;const bool a=w.part[p.a].kind==IsCup;if(!a&&w.part[p.b].kind!=IsCup)continue;Cup&c=cup[w.part[a?p.a:p.b].owner];if(c.lets>=huge||w.asleep(rail[c.rail].body))continue;
   for(i32 t=p.first;t!=none;t=w.touch[t].next)c.load+=w.touch[t].given.y*(a?-1.f:1.f);
  }
  for(i32 k=0;k<2*h->rails;k++){Cup&c=cup[k];if(c.load==0)continue;if(!c.gone&&-c.load>c.lets*dt){c.gone=true;rail[c.rail].left|=(u8)(1<<c.end);for(i32&q:c.part)if(q!=none){w.detach(q);q=none;}}c.load=0;}
 }
 for(i32 i=0;i<w.h->brokes;i++){const i32 j=w.broke[i].joint;for(i32 k=0;k<h->rails;k++)for(i32 e=0;e<2;e++)if(rail[k].joint[e]==j){rail[k].joint[e]=none;rail[k].left|=(u8)(1<<e);}}
}
void Yard::part(World&w,i32 k){Rail&r=rail[k];for(i32 e=0;e<2;e++)if(r.joint[e]!=none){w.unjoin(r.joint[e]);r.joint[e]=none;r.left|=(u8)(1<<e);}w.wake(r.body);}
void Yard::listen(World&w,f32){
 for(i32 i=0;i<w.h->mets;i++){
  const Met&m=w.met[i];const Part*a=&w.part[m.a],*b=&w.part[m.b];if(a->kind!=IsRail)swap(a,b);if(a->kind!=IsRail&&a->kind!=IsBlock)swap(a,b);if(a->kind!=IsRail&&a->kind!=IsBlock)continue;
  Said s{a->kind==IsRail?a->owner:WithBlock,WithGround,m.p,m.speed,m.force,w.body[a->body].owner};
  switch(b->kind){case IsRail:s.with=b->owner;break;case IsCup:s.with=WithCup;break;case IsStand:s.with=WithStand;break;case IsBlock:s.with=WithBlock;break;case IsLeg:s.with=WithLeg-b->owner;break;default:break;}
  i32 k=0;while(k<h->saids&&!(said[k].what==s.what&&said[k].with==s.with&&said[k].fence==s.fence))k++;
  if(k==h->saids){if(k<h->room.said)said[h->saids++]=s;}else{const f32 f=said[k].force+s.force;if(s.speed>said[k].speed)said[k]=s;said[k].force=f;}
 }
}
void Yard::step(World&w,f32 dt){
 h->saids=0;const bool fine=near(w);const i32 n=fine?h->fine:1,had=w.h->rules.slices;const f32 s=dt/(f32)n;if(fine)w.h->rules.slices=most(1,had/2);
 for(i32 i=0;i<h->room.legs;i++)if(legs[i].on){Leg&l=legs[i];l.got={0,0,0};l.met=0;if(l.since<99)l.since++;w.body[l.body].at.q=along(l.up);w.body[l.body].w={0,0,0};}
 for(i32 k=0;k<n;k++){
  for(i32 i=0;i<h->room.legs;i++)if(legs[i].on){
   // As long as nothing has met it, it is where the horse puts it. After a blow the horse brings it back with what
   // strength it has: muscle, not a crane. And it catches up as a leg does, 3 m/s faster than it would have gone. One
   // that was simply put back where it belonged once drove a pole into the ground at 170 m/s.
   // Forwards the whole horse is behind it. Upwards it is only the fold of the leg, which is half as strong: with all of it a
   // pole that lay across both forearms was thrown to three metres.
   Leg&l=legs[i];Body&b=w.body[l.body];const f32 left=(f32)(n-k)*s;
   const V3 way=l.to-b.at.p,lag=way-l.go*left;if(l.since>6&&size2(lag)<square(.02f))l.late=false;
   if(!l.late){b.v=way*(1/left);continue;}
   const f32 far=size(lag);const V3 lack=l.go+lag*least(1/.012f,far>0?3/far:0)-b.v;const f32 a=size(lack),cap=h->muscle/l.kg*s;V3 give=lack*(a>cap?cap/a:1);give.y=least(give.y,.5f*cap);b.v+=give;
  }
  w.step(s);strain(w,s);listen(w,s);
  for(i32 i=0;i<w.h->pairTop;i++){
   const Pair&p=w.pair[i];if(!p.used||!p.on)continue;const bool a=w.part[p.a].kind==IsLeg;if(!a&&w.part[p.b].kind!=IsLeg)continue;Leg&l=legs[w.part[a?p.a:p.b].owner];const Part&o=w.part[a?p.b:p.a];
   const u8 kind=o.kind==IsRail?(rail[o.owner].plan.held==Held_::Lies?2:1):o.kind==IsBlock?4:8;
   for(i32 t=p.first;t!=none;t=w.touch[t].next){const V3 g=w.touch[t].given;if(size2(g)>0){l.got+=g*(a?-1.f:1.f);l.since=0;l.late=true;l.met|=kind;}}
  }
 }
 for(i32 i=0;i<h->room.legs;i++)if(legs[i].on)legs[i].behind=size(legs[i].to-w.body[legs[i].body].at.p);
 w.h->rules.slices=had;judge(w);
}
// ---- The jury -----------------------------------------------------------------------------------
V3 Yard::seatOf(const World&w,i32 k,i32 end)const{const Rail&r=rail[k];if(r.cup[end]==none)return {0,0,0};const Cup&c=cup[r.cup[end]];return w.body[stand[c.stand].body].at*c.seat;}
// Where the rail passes one of its cups, as seen from there: x how far along itself from its middle, y above, z beside. false: it does not pass it at all.
static bool passes(const Pose&at,V3 seat,V3&off,f32&along_){const V3 a=turn(at.q,{1,0,0}),d=seat-at.p;along_=dot(d,a);const V3 p=at.p+a*along_;off=p-seat;return positive(a.y)<.7f;}
i32 Yard::lies(const World&w,i32 k)const{
 const Rail&r=rail[k];const Pose&at=w.body[r.body].at;
 if(r.plan.held==Held_::Clips)return (r.joint[0]!=none)+(r.joint[1]!=none);
 if(r.plan.held==Held_::Lies)return size(at.p-r.home)<.1f?2:0;
 const f32 half=.5f*size(r.plan.b-r.plan.a);i32 n=0;for(i32 e=0;e<2;e++)if(r.cup[e]!=none&&!cup[r.cup[e]].gone){V3 o;f32 x;if(passes(at,seatOf(w,k,e),o,x)&&positive(x)<half+.5f*cupWide&&o.y>-.02f&&o.y<.045f&&root(o.x*o.x+o.z*o.z)<.032f)n++;}
 return n;
}
bool Yard::down(const World&w,i32 f,i32 plane)const{
 const Fence&F=fence[f];i32 top=none;f32 high=-huge;for(i32 i=0;i<F.plan.rail.n;i++){const Rail&r=rail[F.rail+i];if(r.plan.plane==plane&&r.plan.held!=Held_::Lies&&r.home.y>high){high=r.home.y;top=F.rail+i;}}
 if(top<0)return false;const Rail&r=rail[top];const Pose&at=w.body[r.body].at;if(r.plan.held==Held_::Clips)return r.left!=0;
 const f32 half=.5f*size(r.plan.b-r.plan.a);const bool rests=w.asleep(r.body);
 for(i32 e=0;e<2;e++){
  // A foot beside its cups it is still in the air, but there is nothing left that it could fall back into.
  if(r.cup[e]==none)continue;V3 o;f32 x;const V3 seat=seatOf(w,top,e);if(!passes(at,seat,o,x)||o.y<-.06f||at.p.y<r.home.y-.3f||o.x*o.x+o.z*o.z>.0625f)return true;
  // It has come to rest, but one end no longer lies on what carried it. On the rim of its cup it still does, and the rider is lucky.
  if(rests&&(o.y>.08f||root(o.x*o.x+o.z*o.z)>.075f||positive(x)>half+.5f*cupWide))return true;
 }
 return false;
}
void Yard::judge(World&w){
 for(i32 f=0;f<h->fences;f++){Fence&F=fence[f];if(!F.used||F.down==3)continue;for(i32 j=0;j<2;j++)if(!(F.down>>j&1)&&down(w,f,j))F.down|=1<<j;}
}
}
