#include "physics/src/solver.h"
namespace eq::phys{
// ---- Room ---------------------------------------------------------------------------------------
static i32 bucketsFor(i32 pairs){i32 b=16;while(b<2*pairs)b*=2;return b;}
// Four touches share a row. They seldom all do, so there is room for rows that are not full.
static i32 roomFor(i32 touches){return touches*3/8+64;}
template<class T>static void take(Block&b,T*&p,i32 n){p=b.many<T>((usize)n);}
template<class T>static void take(Measure&m,T*&,i32 n){m.many<T>((usize)n);}
template<class B>static void lay(B&b,World&w,const Size&s){
 take(b,w.h,1);take(b,w.body,s.bodies);take(b,w.part,s.parts);take(b,w.pair,s.pairs);take(b,w.touch,s.touches);take(b,w.joint,s.joints);take(b,w.table,bucketsFor(s.pairs));
 take(b,w.met,s.events);take(b,w.now,s.events);take(b,w.broke,s.events);
}
template<class B>static void layScratch(B&b,World&w,const Size&s){
 take(b,w.moved,s.parts);take(b,w.awake,s.bodies);take(b,w.above,s.bodies);take(b,w.live,s.bodies+1);take(b,w.row,roomFor(s.touches));take(b,w.jointRow,s.joints);take(b,w.colour,s.bodies+1);
}
usize World::bytes(const Size&s){
 Measure m;World w;lay(m,w,s);Tree::measure(m,s.parts);Tree::measure(m,s.parts);return m.used+256+scratch(s);
}
usize World::scratch(const Size&s){Measure m;World w;layScratch(m,w,s);return m.used+256;}
bool World::make(Block&b,const Size&s,const Rules&r,Block*own){
 *this={};lay(b,*this,s);if(b.failed)return false;
 h->rules=r;h->room=s;h->fixed.make(b,s.parts);h->moving.make(b,s.parts);
 Block&t=own?*own:b;layScratch(t,*this,s);rowRoom=roomFor(s.touches);if(b.failed||t.failed)return false;
 buckets=bucketsFor(s.pairs);for(i32 i=0;i<buckets;i++)table[i]=none;
 for(i32 i=0;i<s.bodies;i++)body[i].next=i+1<s.bodies?i+1:none;for(i32 i=0;i<s.parts;i++)part[i].next=i+1<s.parts?i+1:none;
 for(i32 i=0;i<s.pairs;i++)pair[i].next=i+1<s.pairs?i+1:none;for(i32 i=0;i<s.touches;i++)touch[i].next=i+1<s.touches?i+1:none;
 for(i32 i=0;i<s.joints;i++)joint[i].nextA=i+1<s.joints?i+1:none;
 h->bodyFree=s.bodies?0:none;h->partFree=s.parts?0:none;h->pairFree=s.pairs?0:none;h->touchFree=s.touches?0:none;h->jointFree=s.joints?0:none;return true;
}
// ---- Bodies -------------------------------------------------------------------------------------
i32 World::add(const BodyDef&d){
 const i32 i=h->bodyFree;if(i<0){h->count.lost++;return none;}Body&b=body[i];h->bodyFree=b.next;h->bodyTop=most(h->bodyTop,i+1);
 b={};b.at={d.at.p,unit(d.at.q)};b.c=b.at.p;b.v=d.v;b.w=d.w;b.axes=still;b.fall=d.fall;b.drag=d.drag;b.spinDrag=d.spinDrag;b.sleeps=d.sleeps;b.keen=d.keen;b.owner=d.owner;b.role=d.role;
 b.parts=b.joints=b.nest=b.next=none;b.used=true;b.slender=huge;return i;
}
void World::remove(i32 i){
 if(i<0)return;Body&b=body[i];if(!b.used)return;while(b.parts!=none)detach(b.parts);while(b.joints!=none)unjoin(b.joints);
 b.used=false;b.next=h->bodyFree;h->bodyFree=i;while(h->bodyTop>0&&!body[h->bodyTop-1].used)h->bodyTop--;
}
static f32 slenderOf(const Shape&s){
 switch(s.kind){case Kind::Ball:case Kind::Capsule:return s.round;case Kind::Pole:return least(s.half.x,s.half.y);case Kind::Box:return least(s.half.x,least(s.half.y,s.half.z));case Kind::Hull:return s.as.hull->ball;default:return huge;}
}
i32 World::attach(i32 i,const Shape&s,const PartDef&d){
 if(i<0||!body[i].used)return none;const i32 k=h->partFree;if(k<0){h->count.lost++;return none;}Body&b=body[i];if(hollow(s)&&b.role==Role::Free)return none;// only what cannot fall may be hollow
 Part&p=part[k];h->partFree=p.next;h->partTop=most(h->partTop,k+1);
 p={s,{d.at.p,unit(d.at.q)},d.stuff,d.density,d.margin,d.kind,d.meets,d.family,i,none,b.parts,d.owner,true,d.feels};b.parts=k;
 Tree&t=b.role==Role::Fixed?h->fixed:h->moving;p.leaf=t.add(grown(boxOfAny(s,b.at*p.local),b.role==Role::Fixed?0:h->rules.air),k,d.kind);
 if(b.role!=Role::Fixed)weigh(i);
 wake(i);b.swept=true;return k;
}
void World::detach(i32 k){
 Part&p=part[k];if(!p.used)return;Body&b=body[p.body];wake(p.body);
 for(i32 i=0;i<h->pairTop;i++)if(pair[i].used&&(pair[i].a==k||pair[i].b==k)){wake(part[pair[i].a].body);wake(part[pair[i].b].body);dropPair(i);}
 (b.role==Role::Fixed?h->fixed:h->moving).remove(p.leaf);
 i32*at=&b.parts;while(*at!=k)at=&part[*at].next;*at=p.next;p.used=false;p.next=h->partFree;h->partFree=k;while(h->partTop>0&&!part[h->partTop-1].used)h->partTop--;
 if(b.role!=Role::Fixed)weigh(p.body);
}
void World::weigh(i32 i){Heavy m;for(i32 k=body[i].parts;k!=none;k=part[k].next)if(!part[k].feels)m.add(massOf(part[k].shape,part[k].density),part[k].local);weigh(i,m.done());}
void World::weigh(i32 i,const Mass&m){
 Body&b=body[i];const V3 had=b.middle;b.middle=m.middle;b.axes=m.axes;b.c=b.at*b.middle;b.v+=cross(b.w,turn(b.at.q,b.middle-had));
 if(b.role==Role::Free&&m.kg>0){b.im=1/m.kg;b.ii={1/m.inertia.x,1/m.inertia.y,1/m.inertia.z};}else{b.im=0;b.ii={0,0,0};}
 b.slender=huge;b.far=0;b.spread={0,0,0};for(i32 k=b.parts;k!=none;k=part[k].next){if(hollow(part[k].shape))continue;b.slender=least(b.slender,slenderOf(part[k].shape));b.far=most(b.far,size(part[k].local.p-b.middle)+reach(part[k].shape));const Box3 x=boxOf(part[k].shape,part[k].local);b.spread=most(b.spread,most(positive(x.lo-b.middle),positive(x.hi-b.middle)));}
}
void World::boxes(i32 i,V3 ahead,bool force){
 Body&b=body[i];if(b.role==Role::Fixed){for(i32 k=b.parts;k!=none;k=part[k].next){h->fixed.move(part[k].leaf,boxOfAny(part[k].shape,b.at*part[k].local),0,{0,0,0});}return;}
 for(i32 k=b.parts;k!=none;k=part[k].next){
  const Box3 x=boxOfAny(part[k].shape,b.at*part[k].local);
  if(h->moving.move(part[k].leaf,x,h->rules.air,ahead)||force)moved[moves++]=k;
 }
}
void World::put(i32 i,const Pose&at){
 Body&b=body[i];b.at={at.p,unit(at.q)};b.c=b.at*b.middle;wake(i);b.swept=true;
 // Forget what it touched where it was.
 for(i32 k=0;k<h->pairTop;k++){Pair&p=pair[k];if(p.used&&(part[p.a].body==i||part[p.b].body==i)){wake(part[p.a].body);wake(part[p.b].body);dropPair(k);}}
 moves=0;boxes(i,{0,0,0},false);moves=0;
}
void World::lead(i32 i,const Pose&to,f32 dt){
 Body&b=body[i];if(b.role!=Role::Led)return;const Quat q=unit(to.q);b.v=((Pose{to.p,q}*b.middle)-b.c)*(1/dt);b.w=asVector(q*back(b.at.q))*(1/dt);b.led=true;if(size2(b.v)+size2(b.w)>1e-10f)wake(i);
}
void World::wake(i32 i){
 Body&b=body[i];b.still=0;if(b.nest==none)return;const i32 n=b.nest;woke=true;
 for(i32 k=0;k<h->bodyTop;k++)if(body[k].used&&body[k].nest==n){body[k].nest=none;body[k].still=0;}
}
void World::sleep(i32 i){if(i<0)return;Body&b=body[i];if(b.role==Role::Fixed)return;b.nest=i;b.v=b.w={0,0,0};}
void World::push(i32 i,V3 p,V3 j){Body&b=body[i];if(b.role!=Role::Free)return;wake(i);b.v+=j*b.im;const Quat q=b.at.q*b.axes;b.w+=turn(q,mul(unturn(q,cross(p-b.c,j)),b.ii));}
void World::pushOn(i32 i,V3 p,V3 f){Body&b=body[i];if(b.role!=Role::Free)return;wake(i);b.push+=f;b.turn+=cross(p-b.c,f);}
V3 World::speedAt(i32 i,V3 p)const{return body[i].v+cross(body[i].w,p-body[i].c);}
V3 World::given(i32 k,i32 by)const{
 V3 all{0,0,0};for(i32 i=0;i<h->pairTop;i++){const Pair&p=pair[i];if(!p.used||!p.on||p.feels||(p.a!=k&&p.b!=k)||(by!=none&&p.a!=by&&p.b!=by))continue;for(i32 t=p.first;t!=none;t=touch[t].next)all+=touch[t].given*(p.b==k?1.f:-1.f);}return all;
}
f32 World::energy()const{
 f32 e=0;for(i32 i=0;i<h->bodyTop;i++){const Body&b=body[i];if(!b.used||b.role!=Role::Free||b.im<=0)continue;const V3 w=unturn(b.at.q*b.axes,b.w);e+=.5f*(size2(b.v)+(w.x*w.x/b.ii.x+w.y*w.y/b.ii.y+w.z*w.z/b.ii.z)*b.im)/b.im-dot(h->rules.gravity,b.c)*b.fall/b.im;}return e;
}
u64 World::sum()const{
 u64 s=hash64(&h->tick,4);for(i32 i=0;i<h->bodyTop;i++){const Body&b=body[i];if(!b.used)continue;const f32 x[14]={b.at.p.x,b.at.p.y,b.at.p.z,b.at.q.x,b.at.q.y,b.at.q.z,b.at.q.w,b.v.x,b.v.y,b.v.z,b.w.x,b.w.y,b.w.z,b.still};s=hash64(x,sizeof x,s);s=hash64(&b.nest,4,s);}
 for(i32 i=0;i<h->pairTop;i++)if(pair[i].used&&pair[i].on)for(i32 k=pair[i].first;k!=none;k=touch[k].next){const Touching&t=touch[k];s=hash64(&t.n,12,s);for(i32 j=0;j<t.count;j++)s=hash64(&t.at[j].jn,4,s);}
 return s;
}
// ---- Joints -------------------------------------------------------------------------------------
i32 World::join(const Joint&d){
 if(d.a<0||d.b<0||d.a==d.b)return none;
 const i32 i=h->jointFree;if(i<0){h->count.lost++;return none;}Joint&j=joint[i];h->jointFree=j.nextA;h->jointTop=most(h->jointTop,i+1);j=d;j.used=true;j.broken=false;
 j.nextA=body[j.a].joints;body[j.a].joints=i;j.nextB=body[j.b].joints;body[j.b].joints=i;wake(j.a);wake(j.b);
 if(!j.meets)for(i32 k=0;k<h->pairTop;k++)if(pair[k].used){const i32 a=part[pair[k].a].body,b=part[pair[k].b].body;if((a==j.a&&b==j.b)||(a==j.b&&b==j.a))dropPair(k);}
 return i;
}
void World::unjoin(i32 i){
 Joint&j=joint[i];if(!j.used)return;wake(j.a);wake(j.b);
 const i32 ends[2]={j.a,j.b};for(i32 e:ends){i32*at=&body[e].joints;while(*at!=i){Joint&q=joint[*at];at=q.a==e?&q.nextA:&q.nextB;}*at=j.a==e?j.nextA:j.nextB;}
 // They may touch again, and have to find each other for it.
 for(i32 k=body[j.a].parts;k!=none;k=part[k].next)body[j.a].swept=true;for(i32 k=body[j.b].parts;k!=none;k=part[k].next)body[j.b].swept=true;
 j.used=false;j.nextA=h->jointFree;h->jointFree=i;while(h->jointTop>0&&!joint[h->jointTop-1].used)h->jointTop--;
}
// ---- Pairs --------------------------------------------------------------------------------------
static u32 mixUp(i32 a,i32 b){u32 x=(u32)a*0x9e3779b1u^(u32)b*0x85ebca77u;x^=x>>15;x*=0x2c1b3c6du;x^=x>>13;return x;}
i32 World::findPair(i32 a,i32 b)const{for(i32 i=(i32)(mixUp(a,b)&(u32)(buckets-1));table[i]!=none;i=(i+1)&(buckets-1))if(pair[table[i]].a==a&&pair[table[i]].b==b)return table[i];return none;}
bool World::mayMeet(const Part&a,const Part&b)const{
 if(a.body==b.body||!(a.kind&b.meets)||!(b.kind&a.meets)||(a.family&&a.family==b.family)||(a.feels&&b.feels))return false;
 const Body&x=body[a.body];const Body&y=body[b.body];if(x.role!=Role::Free&&y.role!=Role::Free&&!a.feels&&!b.feels)return false;
 for(i32 j=x.joints;j!=none;){const Joint&q=joint[j];if(!q.meets&&(q.a==b.body||q.b==b.body))return false;j=q.a==a.body?q.nextA:q.nextB;}
 return true;
}
void World::addPair(i32 a,i32 b){
 if(a>b)swap(a,b);if(!mayMeet(part[a],part[b])||findPair(a,b)!=none)return;const i32 i=h->pairFree;if(i<0){h->count.lost++;return;}
 Pair&p=pair[i];h->pairFree=p.next;h->pairTop=most(h->pairTop,i+1);p={};p.a=a;p.b=b;p.first=p.next=none;p.used=true;p.feels=part[a].feels||part[b].feels;p.hollow=hollow(part[a].shape)||hollow(part[b].shape);
 i32 k=(i32)(mixUp(a,b)&(u32)(buckets-1));while(table[k]!=none)k=(k+1)&(buckets-1);table[k]=i;
}
void World::dropTouches(Pair&p){while(p.first!=none){const i32 k=p.first;p.first=touch[k].next;touch[k].used=false;touch[k].next=h->touchFree;h->touchFree=k;}}
void World::dropPair(i32 i){
 Pair&p=pair[i];dropTouches(p);const i32 m=buckets-1;i32 k=(i32)(mixUp(p.a,p.b)&(u32)m);while(table[k]!=i)k=(k+1)&m;
 // Those behind it move up, so that nobody searches past a hole.
 for(i32 j=k;;){j=(j+1)&m;if(table[j]==none)break;const i32 w=(i32)(mixUp(pair[table[j]].a,pair[table[j]].b)&(u32)m);if(((j-w)&m)>=((j-k)&m)){table[k]=table[j];k=j;}}
 table[k]=none;if(p.on&&h->nows<h->room.events)now[h->nows++]={p.a,p.b,false,p.feels};
 p.used=p.on=false;p.next=h->pairFree;h->pairFree=i;while(h->pairTop>0&&!pair[h->pairTop-1].used)h->pairTop--;
}
i32 World::freshTouch(){const i32 k=h->touchFree;if(k<0){h->count.lost++;return none;}h->touchFree=touch[k].next;touch[k]={};touch[k].used=true;touch[k].next=none;return k;}
void World::neighbours(){
 moves=0;
 for(i32 i=0;i<h->bodyTop;i++){Body&b=body[i];if(!b.used||(b.nest!=none&&!b.swept))continue;if(b.role==Role::Fixed){if(b.swept){b.swept=false;boxes(i,{0,0,0},false);
   // Something fixed is new here: it asks once, for the sleepers around it do not.
   for(i32 k=b.parts;k!=none;k=part[k].next)h->moving.overlap(h->fixed.boxAt(part[k].leaf),part[k].meets,[&](i32 o){addPair(k,o);return true;});}continue;}
  const bool f=b.swept;b.swept=false;boxes(i,b.v*(2*span),f);}
 for(i32 m=0;m<moves;m++){
  const i32 k=moved[m];const Part&p=part[k];const Box3 x=h->moving.boxAt(p.leaf);const auto one=[&](i32 o){if(o!=k)addPair(k,o);return true;};
  h->moving.overlap(x,p.meets,one);h->fixed.overlap(x,p.meets,one);
 }
}
// How round a shape is where it is touched from the side n of its own space.
static f32 roundAt(const Shape&s,V3 n){return s.kind==Kind::Ball||s.kind==Kind::Capsule?s.round:s.kind==Kind::Pole&&positive(n.x)<.7f?s.half.y:0;}
constexpr f32 stirs=.0005f;// metres
void World::ask(i32 i){
 Pair&p=pair[i];const Part&a=part[p.a];const Part&b=part[p.b];const Body&A=body[a.body];const Body&B=body[b.body];
 Pose pa=A.at*a.local,pb=B.at*b.local;
 // As far ahead as both can come nearer in this step. Beyond half their thickness the sweep looks after it.
 const f32 fast=(size(B.v-A.v)+size(A.w)*A.far*(A.role==Role::Fixed?0.f:1.f)+size(B.w)*B.far*(B.role==Role::Fixed?0.f:1.f))*span;
 const f32 margin=p.feels?0:within(fast,.02f,.25f)+a.margin+b.margin;
 const Pose rel=inside(pa,pb);
 if(p.kept&&p.on&&fast<.015f&&size2(rel.p-p.rel.p)<square(stirs)){
  // They have hardly moved against each other since they were asked, so they touch in the same places. Only the gaps
  // are worked out anew, from how things were then, so no error adds up. This is every wing and every brick that stands.
  const Quat d=rel.q*back(p.rel.q);if((d.x*d.x+d.y*d.y+d.z*d.z)*4*square(most(least(A.role==Role::Fixed?huge:A.far,B.role==Role::Fixed?huge:B.far),.05f))<square(stirs)){
   const Quat both_=pa.q*back(p.turned);const V3 shift=rel.p-turn(d,p.rel.p);p.was=true;
   // Two things that turn together lie as they lay, but up is somewhere else for them by now.
   if((both_.x*both_.x+both_.y*both_.y+both_.z*both_.z)*4<square(.002f)){
   for(i32 k=p.first;k!=none;k=touch[k].next){Touching&t=touch[k];const V3 na=unturn(pa.q,t.n);for(i32 m=0;m<t.count;m++){Held&o=t.at[m];o.gap=o.first+dot(turn(d,o.on)+shift-o.on,na);}}
   return;}
  }
 }
 Patch q[patches];i32 n;
 const bool flip=hollow(b.shape);
 if(p.hollow){n=flip?(hollow(a.shape)?0:touchHollow(b.shape,a.shape,inside(pb,pa),margin,q,patches)):touchHollow(a.shape,b.shape,inside(pa,pb),margin,q,patches);if(flip)swap(pa,pb);}
 else{eq::phys::touch(a.shape,b.shape,rel,margin,q[0],&p.hint);n=q[0].count>0;}
 p.was=p.on;if(p.feels){p.on=n>0;return;}
 i32 had=p.first;p.first=none;i32*end=&p.first;
 const Frame f(pa);const V3 ca=flip?B.c:A.c,cb=flip?A.c:B.c;
 for(i32 k=0;k<n;k++){
  const f32 ra=roundAt((flip?b:a).shape,q[k].n),rb=roundAt((flip?a:b).shape,unturn(pb.q,f.out(q[k].n)));
  const i32 id=freshTouch();if(id<0)break;*end=id;end=&touch[id].next;Touching&t=touch[id];const V3 nn=f.out(q[k].n);const f32 s=flip?-1.f:1.f;
  t.n=nn*s;t.count=q[k].count;t.part=q[k].part;t.pair=i;t.fresh=true;
  t.rub=root(a.stuff.rub*b.stuff.rub);t.bounce=most(a.stuff.bounce,b.stuff.bounce);t.roll=most(a.stuff.roll,b.stuff.roll);t.twist=most(a.stuff.twist,b.stuff.twist);t.soft=a.stuff.soft>0&&b.stuff.soft>0?least(a.stuff.soft,b.stuff.soft):most(a.stuff.soft,b.stuff.soft);t.drift=turn(pb.q,b.stuff.drift)-turn(pa.q,a.stuff.drift);
  for(i32 m=0;m<t.count;m++){
   Held&o=t.at[m];const Spot&c=q[k].at[m];const V3 w=f*c.p,d=nn*(.5f*c.gap),x=w-d-ca,y=w+d-cb;o.a=flip?y:x;o.b=flip?x:y;o.ra=flip?rb:ra;o.rb=flip?ra:rb;o.on=c.p;o.gap=o.first=c.gap;o.jn=0;o.top=o.struck=0;
  }
  if(h->rules.warm)for(i32 z=had;z!=none;z=touch[z].next){
   Touching&g=touch[z];if(dot(g.n,t.n)<.95f)continue;
   for(i32 m=0;m<t.count;m++){
    // Whoever was nearest to this place gives it his push, if he has not given it away yet.
    Held&o=t.at[m];if(!(o.top==0&&o.jn==0))continue;i32 best=none;f32 near=square(.03f+.5f*fast);for(i32 e=0;e<g.count;e++){if(g.at[e].jn<0)continue;const f32 d=size2(g.at[e].on-o.on);if(d<near){near=d;best=e;}}
    if(best>=0){Held&e=g.at[best];o.jn=e.jn;o.top=e.top;e.jn=-1;t.fresh=false;}
   }
   if(!t.fresh){t.rubbing=g.rubbing;t.rolling=g.rolling;t.twisting=g.twisting;}
  }
 }
 while(had!=none){const i32 k=had;had=touch[k].next;touch[k].used=false;touch[k].next=h->touchFree;h->touchFree=k;}
 p.on=p.first!=none;p.kept=!p.hollow;p.rel=rel;p.turned=flip?pb.q:pa.q;
}
void World::meet(){
 // Whoever wakes up needs all of his touches in this very step, also those that have already been passed over: a pole
 // that is struck out of its sleep must feel its cups. So it goes round until nobody new wakes.
 do{woke=false;
 for(i32 i=0;i<h->pairTop;i++){
  Pair&p=pair[i];if(!p.used||p.asked==h->tick+1)continue;const Part&a=part[p.a];const Part&b=part[p.b];const Body&A=body[a.body];const Body&B=body[b.body];
  const bool qa=A.role==Role::Fixed||A.nest!=none,qb=B.role==Role::Fixed||B.nest!=none;if(qa&&qb)continue;
  const Box3&x=(A.role==Role::Fixed?h->fixed:h->moving).boxAt(a.leaf);const Box3&y=(B.role==Role::Fixed?h->fixed:h->moving).boxAt(b.leaf);
  if(!eq::phys::meet(x,y)){dropPair(i);continue;}
  ask(i);p.asked=h->tick+1;
  if(p.on&&!p.feels){
   // Whoever is touched wakes up. What only comes near does not wake anybody.
   bool real=false;for(i32 k=p.first;k!=none&&!real;k=touch[k].next)for(i32 m=0;m<touch[k].count;m++){
     // Whoever arrives within this step counts as well. Otherwise he would be stopped in front of a sleeper as if that were a rock.
     const Held&o=touch[k].at[m];const f32 nears=dot(B.v+cross(B.w,o.b)-A.v-cross(A.w,o.a),touch[k].n);real|=o.gap+least(0.f,nears)*span<.004f;}
   if(real){if(A.nest!=none&&(size2(B.v)+size2(B.w)>1e-4f||B.role==Role::Free))wake(a.body);if(B.nest!=none&&(size2(A.v)+size2(A.w)>1e-4f||A.role==Role::Free))wake(b.body);}
  }
 }
 }while(woke);
 i32 all=0;for(i32 i=0;i<h->pairTop;i++)all+=pair[i].used;h->count.pairs=all;
}
// ---- Islands ------------------------------------------------------------------------------------
void World::islands(){
 for(i32 i=0;i<h->bodyTop;i++)above[i]=i;
 const auto top=[&](i32 i){while(above[i]!=i){above[i]=above[above[i]];i=above[i];}return i;};
 const auto one=[&](i32 a,i32 b){if(body[a].role!=Role::Free||body[b].role!=Role::Free)return;a=top(a);b=top(b);if(a!=b){if(a<b)above[b]=a;else above[a]=b;}};// the smallest number leads, whatever came first
 for(i32 i=0;i<h->pairTop;i++){const Pair&p=pair[i];if(p.used&&p.on&&!p.feels)one(part[p.a].body,part[p.b].body);}
 for(i32 i=0;i<h->jointTop;i++)if(joint[i].used){
  const i32 a=joint[i].a,b=joint[i].b;one(a,b);
  // A joint wakes the sleeper if the other one moves.
  if(body[a].nest!=none&&body[b].nest==none&&body[b].role!=Role::Fixed&&body[b].still==0)wake(a);if(body[b].nest!=none&&body[a].nest==none&&body[a].role!=Role::Fixed&&body[a].still==0)wake(b);
 }
}
void World::settle(f32 dt){
 const Rules&u=h->rules;i32 n=0;for(i32 i=0;i<h->bodyTop;i++)awake[i]=0;
 const auto top=[&](i32 i){while(above[i]!=i)i=above[i];return i;};
 // above[] was used by solve() for something else.
 islands();
 for(i32 i=0;i<h->bodyTop;i++){
  Body&b=body[i];if(!b.used||b.role==Role::Fixed||b.nest!=none)continue;
  const V3 w=positive(unturn(b.at.q,b.w)),e=b.spread;const f32 v=size(b.v)+size(V3{w.y*e.z+w.z*e.y,w.z*e.x+w.x*e.z,w.x*e.y+w.y*e.x});b.still=v<u.quiet&&b.sleeps?b.still+dt:0;
  if(b.role==Role::Led){if(size2(b.v)+size2(b.w)==0)b.still+=dt;continue;}
  const i32 r=top(i);if(b.still<u.sleepAfter)awake[r]=1;n+=r==i;
 }
 h->count.islands=n;
 if(u.sleeping)for(i32 i=0;i<h->bodyTop;i++){Body&b=body[i];if(!b.used||b.role!=Role::Free||b.nest!=none)continue;const i32 r=top(i);if(!awake[r]){b.nest=r;b.v=b.w={0,0,0};}}
}
// ---- What was too fast --------------------------------------------------------------------------
// A thing is only put back if its inner half would have gone into another one. What just touches is left to
// the solver, so nothing sticks to the ground it slides on.
static Shape core(const Shape&s,V3*at){
 *at={0,0,0};switch(s.kind){case Kind::Ball:return ball(.4f*s.round);case Kind::Capsule:return capsule(s.half.x,.4f*s.round);
  case Kind::Pole:return s.half.x>s.half.y?capsule(s.half.x-.8f*s.half.y,.4f*s.half.y):ball(.4f*s.half.x);case Kind::Box:return box(s.half*.5f,0);default:return ball(.4f*(s.kind==Kind::Hull?s.as.hull->ball:.01f));}
}
void World::sweep(){
 i32 n=0;
 for(i32 i=0;i<h->bodyTop;i++){
  Body&b=body[i];if(!b.used||b.role!=Role::Free||above[i]<=0)continue;const Live&l=live[above[i]];
  if(size(l.dp)+size(asVector(l.dq))*b.far<.6f*b.slender)continue;
  n++;f32 t=1;const Pose from{l.c-turn(l.q,b.middle),l.q},to=b.at;const Sweep own{from,to,b.middle};
  for(i32 k=b.parts;k!=none;k=part[k].next){
   const Part&p=part[k];if(p.feels)continue;V3 off;const Shape c=core(p.shape,&off);Sweep s=own;s.local=inside(p.local,b.middle);s.from=from*p.local;s.to=to*p.local;
   const Box3 x=both(boxOf(p.shape,s.from),boxOf(p.shape,s.to));
   const auto one=[&](i32 o){
    const Part&q=part[o];const Body&B=body[q.body];if(!mayMeet(p,q)||q.feels)return true;
    Sweep r{B.at*q.local,B.at*q.local,{0,0,0}};if(B.role!=Role::Fixed&&above[q.body]>0){const Live&m=live[above[q.body]];r.from=Pose{m.c-turn(m.q,B.middle),m.q}*q.local;r.local=inside(q.local,B.middle);}
    if(hollow(q.shape)){
     const Pose w=back(r.from);const Box3 y=both(boxOf(p.shape,w*s.from),boxOf(p.shape,w*s.to));
     const auto tri=[&](i32,const V3*c3,u8){const Impact g=impact(triangle(c3),r,c,s,.001f,.001f,t);if(g.hit&&g.t<t)t=g.t;return true;};
     if(q.shape.kind==Kind::Mesh)q.shape.as.mesh->touching(y,tri);else q.shape.as.land->touching(y,tri);return true;
    }
    const Impact g=impact(q.shape,r,c,s,.001f,.001f,t);if(g.hit&&g.t<t)t=g.t;return true;
   };
   h->fixed.overlap(x,p.meets,one);if(b.keen)h->moving.overlap(x,p.meets,one);
  }
  if(t<1){b.at=own.at(t);b.c=b.at*b.middle;b.at.q=unit(b.at.q);}
 }
 h->count.swept=n;
}
void World::tell(){
 for(i32 i=0;i<h->pairTop;i++){
  Pair&p=pair[i];if(!p.used)continue;if(p.on!=p.was&&h->nows<h->room.events){now[h->nows++]={p.a,p.b,p.on,p.feels};}p.was=p.on;
  if(!p.on||p.feels)continue;
  Met m{p.a,p.b,{0,0,0},{0,1,0},0,0};V3 load{0,0,0};
  for(i32 k=p.first;k!=none;k=touch[k].next){load+=touch[k].given;for(i32 e=0;e<touch[k].count;e++){Held&q=touch[k].at[e];if(q.struck>m.speed){m.speed=q.struck;m.n=touch[k].n;const Body&A=body[part[p.a].body];const Quat d=above[part[p.a].body]>0?live[above[part[p.a].body]].dq:still;m.p=A.c+turn(d,q.a);}q.struck=0;}}
  if(m.speed>h->rules.strikes&&h->mets<h->room.events){m.force=size(load);met[h->mets++]=m;}
 }
}
void World::step(f32 dt){
 span=dt;h->mets=h->nows=h->brokes=0;h->count.lost=0;
 neighbours();meet();solve(dt);if(h->rules.continuous)sweep();tell();
 for(i32 i=0;i<h->jointTop;i++)if(joint[i].used&&joint[i].broken){if(h->brokes<h->room.events)broke[h->brokes++]={i};unjoin(i);}
 settle(dt);for(i32 i=0;i<h->bodyTop;i++)if(body[i].led){body[i].led=false;body[i].v=body[i].w={0,0,0};}
 h->tick++;
}
// ---- Questions ----------------------------------------------------------------------------------
World::Seen World::look(V3 from,V3 way,u32 kinds,i32 family)const{
 Seen s;const auto one=[&](i32 k,f32 far){
  const Part&p=part[k];if(p.feels||(family&&p.family==family)||!(p.kind&kinds))return far;const Pose at=body[p.body].at*p.local;const V3 a=inside(at,from),d=unturn(at.q,way);
  if(p.shape.kind==Kind::Mesh||p.shape.kind==Kind::Land){const Felt f=p.shape.kind==Kind::Mesh?ray(*p.shape.as.mesh,a,d,far):ray(*p.shape.as.land,a,d,far);if(!f.hit)return far;s={k,f.t,from+way*f.t,turn(at.q,f.n),f.triangle};return f.t;}
  const Struck f=ray(p.shape,a,d,far);if(!f.hit)return far;s={k,f.t,from+way*f.t,turn(at.q,f.n),none};return f.t;
 };
 h->fixed.sweep(from,way,{0,0,0},1,kinds,one);h->moving.sweep(from,way,{0,0,0},s.part==none?1:s.t,kinds,one);return s;
}
World::Seen World::push(const Shape&s,const Pose&from,V3 way,u32 kinds,i32 family)const{
 Seen o;const Box3 x=boxOf(s,from);
 const auto one=[&](i32 k,f32 far){
  const Part&p=part[k];if(p.feels||(family&&p.family==family)||!(p.kind&kinds))return far;const Pose at=body[p.body].at*p.local,rel=inside(at,from);const V3 d=unturn(at.q,way);
  if(hollow(p.shape)){
   const Box3 y=boxOf(s,rel);const auto tri=[&](i32 t,const V3*c,u8){const Struck f=cast(triangle(c),s,rel,d,far);if(f.hit&&dot(f.n,cross(c[1]-c[0],c[2]-c[0]))>0&&f.t<=far){far=f.t;o={k,f.t,at*f.p,turn(at.q,f.n),t};}return true;};
   const Box3 all=stretched(y,d*far);if(p.shape.kind==Kind::Mesh)p.shape.as.mesh->touching(all,tri);else p.shape.as.land->touching(all,tri);return far;
  }
  const Struck f=cast(p.shape,s,rel,d,far);if(!f.hit)return far;o={k,f.t,at*f.p,turn(at.q,f.n),none};return f.t;
 };
 h->fixed.sweep(middle(x),way,half(x),1,kinds,one);h->moving.sweep(middle(x),way,half(x),o.part==none?1:o.t,kinds,one);return o;
}
i32 World::around(const Shape&s,const Pose&at,i32*out,i32 room,u32 kinds)const{
 i32 n=0;const Box3 x=boxOf(s,at);
 const auto one=[&](i32 k){
  const Part&p=part[k];if(!(p.kind&kinds)||n>=room)return n<room;const Pose q=body[p.body].at*p.local;bool in=false;
  if(hollow(p.shape)){Patch t[1];in=touchHollow(p.shape,s,inside(q,at),0,t,1)>0;}else in=closest(p.shape,s,inside(q,at),nullptr,0).gap<=0;
  if(in)out[n++]=k;return true;
 };
 h->fixed.overlap(x,kinds,one);h->moving.overlap(x,kinds,one);return n;
}
}
