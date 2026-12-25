// The ride of version 31: a dressage test. One schooled horse, one rider, a court of 20 by
// 60 metres, 120 steps a second. What happens follows from the settings and the inputs
// alone. web/ride/core.ts is the only caller, and to it this looks like any other ride.
//
// Hands, legs, weight and hip push on the body of court/horse.h, and what he makes of it is
// the ride. No aid is a figure: a half-pass comes out when the outer leg sends him while
// the rider sits into the bend, and a poor one comes out of a poor one.
//
// Who rides with help asks for the figure, and trained() gives the aids for it, through the
// same hands and legs and no better than a good rider can.
//
// It needs no library, like world.cpp: bash tools/compile-ride31.sh
#include "court/horse.h"
#include "old/29/world/over.h"
#include "old/29/world/rider.h"
#define ABI extern "C" __attribute__((used,visibility("default")))
using solid::least;using solid::most;using solid::within;using solid::positive;using solid::root;using horse::toward;
constexpr float dt=1.f/120,pi=3.141592654f;
#if defined(__wasm__)
extern "C" void*memset(void*to,int v,__SIZE_TYPE__ n){auto*p=(unsigned char*)to;while(n--)*p++=(unsigned char)v;return to;}
extern "C" void*memcpy(void*to,const void*from,__SIZE_TYPE__ n){auto*p=(unsigned char*)to;auto*q=(const unsigned char*)from;while(n--)*p++=*q++;return to;}
ABI void _initialize(){}
#endif
float clamp(float x,float a=0,float b=1){return within(x,a,b);}
float ease(float a,float b,float x){return horse::ease((x-a)/(b-a));}
float mix(float a,float b,float t){return a+(b-a)*t;}
float follow(float v,float target,float rate){return v+clamp(target-v,-rate*dt,rate*dt);}
float size(float x){return x<0?-x:x;}
float sign(float x){return x<0?-1:1;}
float sine(float a){return horse::wave(a/(2*pi));}
float cosine(float a){return horse::wave(a/(2*pi)+.25f);}
float hermite(float a,float da,float b,float T,float t){ // from a with slope da to b, flat
 const float u=clamp(t/T),v=1-u;return a*v*v*(1+2*u)+b*u*u*(1+2*v)+T*u*v*da*v;
}
bool sane(float x){return x-x==0;}

enum Happens{Footfall=1,Start=2,LeadChange=13};
// As in ride26.cpp: the page reads both by these places.
struct Event{float tick,type,index,value,limb,plane,u,v,cause,side,report,spare;};
struct Input{float tick,steer,pace,stride,collection,lateral;unsigned actions,assist;float specialty,leg[2];};
struct Foot{float x,y,z,flex;};
struct State{
 float tick,u,v,yaw,speed,target,gait,phase,lead,stride,rate,balance,fatigue,collect,steer,mask; //0
 float height,lift,pitch,air,focus,dist,offset,request,next,start,elapsed,penalty,refusals,status,efforts,limit; //16
 float turn,ground,roll,reach,prep,pace,tempo,lat,mode,change,launch,flight,danger,spec,effort,alt; //32
 Foot foot[4]; //48, left hind, left fore, right hind, right fore
 float rails[64]; //64
 float imp,heat,trust,seat,lean,irons,lookAt,lookHow; //128
 float left,miss,rise,grip,tank,hand,down,downSide; //136
 float dev[12],flow; //144
 float reinL,reinR,leg,weight,frame,forehand,hang,against,beat,aids; //157
 float rein,perch,legL,legR,bend,drift,length,mood; //167
 // For the judge and the page, all of it the horse's own doing.
 float lofty,round,rib,poise,wild,work,spring,stands; //175: passage, pirouette, ribs, how settled he is, how much the legs disturb him
 float spare[9];
};
struct World{
 State s;float hash;horse::Horse body;rider::Rider man;
 float anchor[4][2];Foot from[4];int bridge[4],span[4]; // where a foot stands, and what is left of its old way after a change
 int early,wasGait,wasLead;float oldU,oldV,oldYaw;
 float hand[2],press[2],dull,met,given,said;            // the hands, how long each leg has pressed, how deaf that made him
 float rein,high,sat,heave,went,rose;                   // on their way: length of the reins, the seat; how the saddle moved
 float walked;                                          // seconds in the walk
 float sent;                                            // seconds for which a firm leg out of the walk still counts
 float line;                                            // the way he looked when nobody asked for a turn any more
 float keeps;                                           // the work he goes on with by himself
 float leaves;                                          // seconds for which the leg out of a halt is louder than the hand
 float shuns,rounds;                                    // radians a second that he turns away from the boards by himself, and how he goes round over a stride
 float hip,word;                                        // to which side the hip goes, and for how long the rider still asks
 float bent,firm,drive,side,offer;                      // the trained hands: turn, hand, leg, what they add for the way aside, and how much of a figure they ask
 float mood,aside,crooked,pace;int strides,counted;
};
static_assert(sizeof(State)==192*4&&sizeof(Input)==44&&sizeof(Event)==48,"the page reads these");
static World world,copy;static World&w=world;static State&s=world.s;
static Event events[24];static int count;static Input input;static float settings[48],course[64*12],corners[64],rises[16*9],things[4],report[2*20],bed[4],knobs[1];
static over::Gate posts[64];static int ready;
// Of the horse, from settings: 0 to 1 each, .5 the common one.
struct Nature{float power,scope,care,courage,temper,stamina,stride,trust;};
Nature nature(){const float*p=settings+10;return {p[0],p[1],p[2],p[3],p[4],p[5],p[6],p[7]};}

void emit(int type,float value=0,int limb=-1,float u=0,float v=0){if(count<24)events[count++]={s.tick,(float)type,type==Start?0.f:-1.f,value,(float)limb,-1,u,v,0,0,-1,0};}
float chance(int i,int salt){
 unsigned h=(unsigned)settings[20]*2654435761u^(unsigned)(i+1)*73856093u^(unsigned)(salt+1)*19349663u;
 h^=h>>15;h*=0x2c1b3c6du;h^=h>>12;h*=0x297a2d39u;h^=h>>15;return (h&0xffffff)/16777216.f;
}
bool helps(int bit){return (input.assist/3)>>bit&1;} // 0 the figures and the pace, 1 the hand, 2 the seat
bool turns(){return input.assist>=24;}

// ---- The aids ------------------------------------------------------------
constexpr float reach[]={-.055f,-.025f,0,.012f,.022f},perch[]={0,.07f,.14f,.22f}; // metres
// Where a hind foot is in its stride: 0 as it leaves the ground.
float gone(int i){const horse::Horse&b=w.body;float x=b.phase-horse::lands(b,2*i)-horse::stays(b);while(x<0)x+=1;while(x>=1)x-=1;return x>.6f?x-1:x;}
bool open(int i){const float q=size(gone(i));return q<.11f||w.body.gait<1;}
float opens(int i){return w.body.gait<3?.8f:1-ease(.105f,.255f,size(gone(i)-.095f));}
float costs(float v){return .0166f*v*v+.075f*v;}
// The hip goes forward on the side of the lead that is asked for, until he has it.
void hips(horse::Aids&a){
 const horse::Horse&b=w.body;
 if(s.change){
  // Out of the trot it is the side he looks to, and if he looks nowhere that of the middle of the court.
  const float x=-s.u,z=30-s.v,middle=x*cosine(s.yaw)-z*sine(s.yaw);
  w.hip=b.gait>=3?-(float)b.lead:size(s.steer)>.12f?sign(s.steer):size(b.bend+2*b.rib)>.12f?sign(b.bend+2*b.rib):sign(middle);
  w.word=1.4f;s.change=0;
 }
 if(w.word<=0)return;
 w.word=b.gait>=3&&b.lead==w.hip?0:most(0,w.word-dt);
 a.lift=w.hip;const int out=w.hip>0?0:1;
 if(open(out))a.leg[out]=most(a.leg[out],120);
 if(b.gait==2&&open(1-out))a.leg[1-out]=most(a.leg[1-out],120);
}
// The leg. How long it presses is how strong it is, and one that stays on goes dead.
void pressing(horse::Aids&a){
 const float strong=300*(1-.14f*settings[33])*(1+.16f*settings[34])*(1-.65f*w.dull);
 const bool two=input.leg[0]>0&&input.leg[1]>0;const float gate=.5f*(open(0)+open(1)); // two legs that close together are one word
 for(int i=0;i<2;i++){
  const float l=clamp(input.leg[i]);
  if(l>0&&w.press[i]<=0&&(i==0||w.press[0]<=0||w.press[0]>.12f))w.met=w.given=w.said=0;
  w.press[i]=l>0?w.press[i]+dt:0;
  // A schooled horse feels the light leg that stays at his side too: with it he bends and goes sideways.
  const float n=l*strong*(.38f*(two?gate:open(i)?1.f:0.f)+.62f*ease(.25f,.17f,w.press[i])),good=opens(i),one=n*dt/45;
  a.leg[i]=n;
  if(l>0){
   w.given+=one;w.met+=one*good;s.beat=w.met/most(.001f,w.given);
   w.dull=clamp(w.dull+one*(.015f+.22f*(1-good))*(1+.5f*settings[34]));
   // What he was asked for he goes on doing, until he is asked for something else.
   // Both legs mean more of it. One alone bends him or sends him aside.
   w.keeps=clamp(w.keeps+one*good*.42f*mix(.15f,1,least(input.leg[0],input.leg[1])/most(.1f,most(input.leg[0],input.leg[1]))),.05f,1.9f);
  }
 }
 const float on=most(w.press[0],w.press[1]);
 if(w.said>0)w.said=on>0?w.said+dt:w.said;
 else if(w.given>0&&(on<=0||on>=.15f)){w.said=dt;s.leg=1;}
 if(w.said>.6f){w.met=w.given=s.beat=0;w.said=on>0?dt:0.f;if(on>0)s.leg=1;}
}
// He carries himself: the light leg that lies there anyway keeps him at what he does.
void carries(horse::Aids&a){
 const horse::Horse&b=w.body;if(b.gait<1||s.stands){w.sent=w.walked=0;return;}
 const float both=.5f*(w.hand[0]+w.hand[1]),driven=w.press[0]>0&&w.press[1]>0?0.f:most(w.press[0],w.press[1])>0?.12f:1.f;
 // A hand that asks and a leg that does not: less. Nothing at all: back to his usual pace, slowly.
 w.keeps=clamp(w.keeps-dt*1.1f*driven*most(0,both-.14f)*(1+2.5f*most(0,-w.sat)),.05f,1.9f);
 // A trot that has become longer than he likes he takes back by himself, unless the legs go on.
 w.keeps=mix(w.keeps,horse::ease_[b.gait]*1.02f,dt*(.05f+(b.gait==2?.5f*most(0,b.speed-4.6f):0.f)));
 // A light leg makes the walk longer, and only a firm one is the word to trot.
 // The leg that brought him out of the halt has said what it had to say: for the trot he wants a new one, or
 // that it stays on.
 const float held=least(w.press[0],w.press[1]);w.walked=b.gait==1?w.walked+dt:0;
 if(input.leg[0]>.6f&&input.leg[1]>.6f&&(b.gait!=1||held<w.walked-.02f||held>.8f))w.sent=1.6f;else w.sent=most(0,w.sent-dt);
 if(b.gait==1&&w.sent<=0)w.keeps=least(w.keeps,.36f);
 const float need=w.keeps-b.work+.04f,x=clamp(need/.19f,0,1.1f),u=x/(1-.5f*x);
 for(int i=0;i<2;i++){const float q=gone(i);if(q>.03f&&q<.16f)a.leg[i]=most(a.leg[i],u*45*b.rate/.13f);}
}
// What a rider with trained hands does for a turn, a pace or a figure.
void steers(horse::Aids&a,float wanted,bool legs){
 const horse::Horse&b=w.body;const float full=1.21f<5.95f/most(1,b.speed)?1.21f:5.95f/most(1,b.speed),ask=wanted*full,off=ask-b.turn;
 w.bent=clamp(w.bent+dt*1.5f*off,-.5f,.5f);
 const float x=clamp(1.25f*ask+.7f*off+w.bent,-1.4f,1.4f),q=size(x);const int in=x>0?1:0,out=1-in;
 a.side+=clamp(.075f*x,-.08f,.08f);a.look=clamp(a.look+x,-1,1);
 if(q<.03f)return;
 a.hand[in]+=.032f*q;a.hand[out]+=.006f*q;
 if(!legs)return;
 // The inner leg bends him, and the outer one gives him room for it.
 a.leg[out]*=1-.5f*least(1,q);if(open(in))a.leg[in]=least(270,a.leg[in]+120*q);
}
void trained(horse::Aids&a){
 const horse::Horse&b=w.body;const int gait=(int)s.target,spec=(int)input.specialty;
 const float more=clamp(input.pace+input.stride,-1,1),gather=clamp(input.collection+most(0,-more)*.6f),longer=most(0,more);
 const bool figure=spec>=1&&spec<=3;
 w.offer=follow(w.offer,figure?1.f:0.f,spec==3?2.2f:1.1f);
 s.spec=0;
 // The pace, out of leg and hand together.
 float want=gait<1?0:gait==1?1.55f+.42f*longer-.20f*gather:gait==2?3.45f+2.f*longer-.75f*gather:5.f+1.3f*longer-1.7f*gather;
 float hand=gait==1?.004f+.014f*gather-.010f*longer:gait==2?.013f+.021f*gather:.026f+.040f*gather;
 float sits=-.05f*gather;
 if(figure){
  const float on=ease(0,1,w.offer);
  want=mix(want,spec==1?0:spec==2?1.75f:1.8f,on);hand=mix(hand,spec==1?.075f:spec==2?.052f:.078f,on);sits=mix(sits,spec==3?-.10f:-.07f,on);
 }
 const float slow=want-b.speed;
 w.firm=clamp(w.firm-dt*(b.gait>=gait&&(b.gait>gait||slow<-.12f)?-.020f:.030f)*(1+size(slow)),spec==2||spec==3?-.03f:0.f,.05f);
 if(b.gait==1)a.rein-=.012f;
 // Down into another gait: hand and seat, and for the walk he gets the rein back in time.
 if(b.gait>gait)hand=gait==1&&b.speed<2.1f?.006f:most(hand,b.gait>gait+1?.060f:.042f);
 if(spec==1||b.gait<2)w.firm=clamp(w.firm,0,.012f);
 for(float&h:a.hand)h+=clamp(hand+w.firm,0,.085f);
 a.ahead+=sits-(b.gait>gait?.05f:0.f);
 float leg;
 if(figure&&b.gait==(spec==3?3:2))leg=(spec==3?160+70*clamp((2.2f-b.speed)*2):215)*mix(.6f,1,w.offer);
 else{
  // More of it while he gives less than the pace needs. Gathered he works more than the pace costs.
  w.drive=clamp(w.drive+dt*(b.gait<gait?1.f:.45f*slow),.0f,1);
  leg=b.gait>gait?0:clamp(35+165*w.drive+70*slow+(gait==2?35:55)*gather,0,gait>=3?190.f:gait==2?225.f:b.gait<1?150.f:95.f);
 }
 for(int i=0;i<2;i++)if(open(i))a.leg[i]=most(a.leg[i],leg);
 if(b.gait<1&&gait>0)a.hand[0]=a.hand[1]=0;
 if(b.gait==2&&gait>=3&&w.word<=0&&b.work>.5f)s.change=1;
 // And the way to the side.
 const float to=clamp(input.lateral,-1,1);w.side=follow(w.side,b.gait>1&&!figure?to:0,2.2f);
 const float how=size(w.side);if(how<.02f)return;
 const int right=w.side>0?1:0;const float x=-s.u,z=30-s.v,middle=x*cosine(s.yaw)-z*sine(s.yaw);
 const auto press=[&](int i,float n){if(open(i))a.leg[i]=mix(a.leg[i],n,how);};
 if(size(input.specialty)==5){
  // Half-pass: bent to where he goes, the weight there too, and the outer leg behind the girth.
  press(1-right,235);a.behind[1-right]=1;press(right,120);
  a.side+=.05f*w.side;a.look+=.4f*w.side;a.hand[1-right]+=.012f*how;a.hand[right]+=.022f*how;
 }else if(input.specialty==4){
  // Shoulder-in: bent round the inner leg, held by the outer rein. The way goes on along the track.
  const int in=middle>0?1:0;press(in,210);press(1-in,60);a.hand[1-in]+=.030f*how;a.hand[in]+=.020f*how;
 }else{press(1-right,185);press(right,40);a.hand[0]+=.012f*how;a.hand[1]+=.012f*how;}
}
// How he feels in this stride. A schooled horse has ideas too, but small ones.
void minds(){
 const float wild=.30f+.45f*settings[14];
 w.mood=mix(w.mood,wild*(2*chance(w.strides,40)-1),.5f);w.aside=mix(w.aside,wild*(2*chance(w.strides,41)-1),.45f);
}
void weight(){
 const float to=helps(2)||helps(0)?0:clamp(input.lateral,-1,1);
 const float now=(s.height-w.rose)/dt,up=(now-w.heave)/dt,on=(s.speed-w.went)/dt;w.rose=s.height;w.heave=now;w.went=s.speed;
 // A deep saddle, long stirrups and a hip that swings along take half of it away.
 rider::Move m{};m.pitch=.45f*clamp(s.pitch,-.5f,.6f);m.lean=clamp(w.body.lean,-.5f,.5f);
 m.az=.5f*clamp(up,-9.f,20.f);m.ax=.6f*clamp(on,-9.f,9.f);m.ay=clamp(s.turn*s.speed,-9.f,9.f);
 rider::Want q{};q.ahead=to>0?.17f*to:.13f*to;q.side=.08f*s.steer;q.up=w.high;q.grip=1;
 if(!(w.man.mass>0))rider::set(w.man);
 rider::step(w.man,q,m);
 // The knee rolls in front and the cantle behind bring him back to where he wants to sit.
 const float out=w.man.ahead-q.ahead;if(size(out)>.10f){const float back=dt*9*(out-(out>0?.10f:-.10f));w.man.ahead-=back;w.man.vx-=w.man.vx*dt*6;}
 w.sat=w.man.ahead>0?w.man.ahead/.17f:w.man.ahead/.13f;s.weight=follow(s.weight,clamp(w.sat,-1,1),12);
}
void ride(){
 horse::Horse&b=w.body;const Nature n=nature();horse::Aids a{};
 s.steer=follow(s.steer,clamp(input.steer,-1,1),9);
 a.rein=w.rein;a.up=w.high;const float sits=clamp(input.lateral,-1,1);
 // With help he never loses his seat, and what he asks with it is all that arrives.
 a.ahead=helps(0)?0:helps(2)?(sits>0?.12f:.13f)*sits:w.sat>0?.17f*w.sat:.13f*w.sat*(1-.35f*settings[33]);
 if(helps(0))trained(a);
 else{
  // The hands. Each rein is taken for itself, and a light contact is always there.
  const float sharp=1+.25f*settings[32],take[2]={clamp(input.collection-.5f*input.stride),clamp(input.collection+.5f*input.stride)};
  for(int i=0;i<2;i++){w.hand[i]=follow(w.hand[i],take[i],take[i]>w.hand[i]?9.f:13.f);a.hand[i]=(b.gait==1?.002f:.010f)+.054f*w.hand[i]*sharp;} // in the walk the hand goes along with his nod
  if(helps(1)){for(float&h:a.hand)h=most(h,.020f);if(b.speed>(b.gait>=3?5.6f:4.6f))for(float&h:a.hand)h=most(h,.040f);}
  if(b.gait==1)a.rein-=.018f*(1-.7f*most(w.hand[0],w.hand[1]));
  // Out of a halt the leg is the louder word: the hand that held him there gives, whoever holds it.
  if(b.gait<1&&(input.leg[0]>0||input.leg[1]>0))w.leaves=1.2f;else w.leaves=most(0,w.leaves-dt);
  if(w.leaves>0&&b.speed<1.2f)for(float&h:a.hand)h=least(h,.012f);
  pressing(a);carries(a);
  a.walks=b.gait==1&&w.sent<=0; // that holds for what the leg gives him at once as well
  // Two legs that do the same drive. One that does more bends him or sends him aside, and it
  // lies behind the girth when he is asked to look the other way: that is travers and half-pass.
  const float apart=input.leg[1]-input.leg[0];
  if(size(apart)>.12f&&s.steer*apart<-.02f)a.behind[apart>0?1:0]=1;
  if(!turns()){a.look+=s.steer;a.side+=.08f*s.steer;}
  s.spec=0;
 }
 // Turns that are ridden for the player: not while the legs send him to the side.
 // Asked for nothing, they keep him on the line that he is on.
 const bool on=turns()&&!helps(0)&&size(s.steer)<.012f&&size(input.leg[0]-input.leg[1])<.12f&&b.gait>0;
 if(!on)w.line=s.yaw+.35f*s.turn;
 const float straight=on?clamp(1.1f*(w.line-s.yaw),-.16f,.16f):0;
 if(turns()||helps(0))steers(a,s.steer+straight,helps(0)?size(w.side)<.05f:size(input.leg[0]-input.leg[1])<.12f);
 hips(a);
 const bool halt=s.stands||(helps(0)&&s.target==0);
 if(halt){a.leg[0]=a.leg[1]=0;for(float&h:a.hand)h=most(h,b.gait>1?.060f:.045f);a.ahead=least(a.ahead,-.08f);w.keeps=.1f;}
 a.side=clamp(a.side,-.08f,.08f);a.look=clamp(a.look,-1,1);a.ahead=clamp(a.ahead,-.15f,.20f);
 horse::Traits t;t.power=.90f+.20f*n.power;t.stride=.93f+.14f*n.stride;t.supple=.80f+.4f*n.scope;
 t.forward=.62f+.30f*n.temper+.25f*w.mood;t.crooked=(turns()?.25f:.6f)*(w.crooked+.4f*w.aside);t.school=1;
 const int was=b.gait,lead=b.lead;const float phase=b.phase;
 horse::step(b,a,{s.grip,0,settings[19],0},t);
 if(b.phase<phase){w.strides++;minds();}
 if(b.lead!=lead&&was>=3&&b.gait>=3)emit(LeadChange,b.crossed);
 if(b.gait>was&&b.gait<4)w.keeps=most(w.keeps,horse::ease_[b.gait]);
 if(b.gait!=was){w.drive=.25f;w.firm=0;}
 if(b.gait<was)w.keeps=least(w.keeps,horse::ease_[b.gait]*1.1f);
 s.lead=b.lead;s.gait=b.gait>3?3:b.gait;s.phase=b.phase;s.rate=b.gait?b.rate:0;s.speed=b.speed;s.turn=b.turn;s.lat=b.drift;s.yaw+=dt*b.turn;
 if(!helps(0))s.target=halt?0:s.gait;
 s.stride=b.length;w.pace=mix(w.pace,b.speed,3.5f*dt);
 // What the page and the judge read of him.
 const float leg=clamp(most(a.leg[0],a.leg[1])/220);
 if(helps(0))s.leg=follow(s.leg,.6f*leg,4);else s.leg=follow(s.leg,0,2.2f);
 s.legL=follow(s.legL,clamp(a.leg[0]/260),14);s.legR=follow(s.legR,clamp(a.leg[1]/260),14);
 s.collect=follow(s.collect,clamp((b.spring-.38f)/.30f)*clamp((b.hold-45)/50),2.f);
 // How much longer his steps are than those he takes by himself. Not faster: longer.
 static const float usual[]={1,1.70f,2.85f,3.1f};
 s.pace=follow(s.pace,b.gait?clamp((b.length/usual[(int)s.gait]-1)*(b.gait==1?4.5f:b.gait==2?3.4f:4.f),-1,1):0,2.f);
 s.bend=b.bend;s.drift=b.drift;s.length=b.length;s.mood=w.mood;w.dull=most(0,w.dull-.16f*dt);
 s.spare[0]=w.keeps;s.lofty=b.lofty;s.round=b.round;s.rib=b.rib;s.poise=b.poise;s.wild=b.wild;s.work=b.work;s.spring=b.spring;
 s.spec=b.gait==2&&b.lofty>.35f?(b.speed<.75f?1:b.speed<2.7f?2:0):b.gait==3&&b.round>.5f?3:0;
 // Leaning on a hand that takes and never gives.
 const float held=clamp((b.hold-95)/170);
 s.against=clamp(s.against+dt*(held>.3f&&b.spring<.55f?.35f*(held-.15f)*(1.35f-.7f*n.trust):-.8f));
 s.reinL=follow(s.reinL,clamp(b.pull[0]/95),1.1f);s.reinR=follow(s.reinR,clamp(b.pull[1]/95),1.1f);
 s.imp=follow(s.imp,clamp(1.1f*b.spring),1.6f);
 const float poise=clamp(.80f+2.f*(b.rear-.40f)-.75f*(1-b.poise)-.55f*b.wild-.25f*s.against-.5f*b.crossed);
 s.balance=clamp(s.balance+dt*1.6f*(poise-s.balance),.12f,1);
 s.hand=follow(s.hand,clamp(b.hold/190),2.5f);
 s.frame=follow(s.frame,clamp(.32f+.50f*s.collect+.35f*(s.imp-.45f)-.5f*s.against),1.2f);
 s.forehand=follow(s.forehand,clamp(1.25f*(.84f-s.balance)),1.6f);
 s.hang=follow(s.hang,clamp(-2.2f*b.out*sign(b.bend),-1,1),1.6f);
 s.lean=follow(s.lean,.10f*s.steer*clamp(s.speed/6),.9f);
 s.tank=clamp(s.tank-dt*(1.5f-n.stamina)*(.00010f+.00030f*b.spring*b.work));s.fatigue=1-s.tank;
}

// No horse runs into the boards. A rider who comes too late has him turn away by himself at the last
// moment, as tight as he can, and slower where even that would not do.
void boards(){
 horse::Horse&b=w.body;float more=0;
 const float dx=sine(s.yaw),dz=cosine(s.yaw),full=least(1.5f,6.2f/most(1,b.speed));
 w.rounds=follow(w.rounds,b.turn,2.5f*(.2f+size(b.turn-w.rounds))); // over a whole stride, for within one it comes and goes
 float need=0,way=0,slow=9;
 if(b.gait>0&&s.v>=0)for(int i=0;i<4;i++){
  // Which side: right, left, far and near. `at` is how much of his way leads there, `off` how far it is.
  const float at=i==0?dx:i==1?-dx:i==2?dz:-dz,off=most(.02f,(i==0?10-s.u:i==1?10+s.u:i==2?60-s.v:s.v)-.05f);
  if(at<.03f||off>3*most(1,b.speed))continue;
  // Along the boards he can go to the right or to the left: where he is looking already, or where
  // the rider clearly wants him, and out of the corner if neither says.
  const float right=i==0?-dz:i==1?dz:i==2?dx:-dx,room=i==0?s.v:i==1?60-s.v:i==2?10-s.u:10+s.u,most_=i<2?60.f:20.f;
  float to=size(right)<.93f&&size(s.steer)>.5f?sign(s.steer):size(right)>.15f?sign(right):size(w.rounds)>.08f?sign(w.rounds):room>.5f*most_?1.f:-1.f;
  if(size(right)<.35f&&size(s.steer)<=.5f&&(to>0?room:most_-room)<3)to=-to;
  const float turns_=most(1,b.speed)*(1-to*right)/off;
  if(turns_>need){need=turns_;way=to;slow=full*off/(1-to*right);}
 }
 if(need>full&&w.rounds*way<need){
  more=way*positive(least(need,full)-w.rounds*way);
  if(slow<b.speed)b.speed=follow(b.speed,most(.9f,slow),3.5f);
 }
 // What his legs do not turn him already he does out of himself.
 w.shuns=follow(w.shuns,more,8);s.yaw+=dt*w.shuns;s.turn=b.turn+w.shuns;s.speed=b.speed;
}

// ---- Feet ----------------------------------------------------------------
constexpr float foreHome=.699f,hindHome=-.805f;
float beside(int i){return i%2?.167f:s.gait>=2?.130f:.150f;}
struct Beat{float x,y,flex,q,duty;bool stance;};
// One foot over a stride, straight ahead. In the passage it comes higher and waits there.
Beat footOf(int i,int gait,float phase){
 const bool fore=i%2,run=gait>=3;const horse::Horse&b=w.body;const float high=b.lofty;
 static const float beats[][4]={{0,0,0,0},{0,.25f,.5f,.75f},{0,.5f,.5f,0},{0,.235f,.235f,.48f}};
 float duty=run?clamp(.47f+.05f*(4.4f-s.speed)/1.4f,.36f,.60f):gait==2?(fore?.49f:.42f)-.03f*(1-high)*clamp((s.speed-3.4f)/2):gait==1?.63f:1;
 const float amp=run?.25f:gait==2?.204f+(fore?.13f:.07f)*high+.05f*clamp((s.speed-3.8f)/1.6f):gait==1?.115f:0;
 float q=phase-beats[gait][!run||s.lead>0?i:(i+2)%4];if(q<0)q+=1;if(q>=1)q-=1;
 const float home=fore?foreHome:hindHome+.16f*clamp((s.spring-.45f)*1.6f),reach=clamp(s.speed/most(.3f,w.body.rate)*duty,0,1.40f);
 if(q<duty)return {home+reach*(.5f-q/duty),0,0,q,duty,true};
 const float t=(q-duty)/(1-duty),up=horse::wave(t*.5f);
 return {home+reach*(-.5f+ease(.05f,.85f,t)-(fore&&t>.5f?.03f:.12f)*horse::wave(t)*(1-.8f*high)),amp*up*(.95f+.15f*horse::wave(t)),((fore?1.1f:.72f)+.35f*high)*up*ease(.99f,.35f,t),q,duty,false};
}
void feet(){
 const float dx=sine(s.yaw),dz=cosine(s.yaw),ox=sine(w.oldYaw),oz=cosine(w.oldYaw);const int prev=(int)s.mask,gait=(int)s.gait;int mask=0;
 const bool change=s.tick>0&&(w.wasGait!=gait||(s.lead!=w.wasLead&&gait>=3));
 for(int i=0;i<4;i++){
  Foot&f=s.foot[i];const bool fore=i%2;const float side=i<2?-1:1,home=fore?foreHome:hindHome;const int bit=1<<i;
  const Beat b=footOf(i,gait,s.phase);float x=b.x,y=b.y,flex=b.flex,z=side*beside(i);bool stance=b.stance;
  // Sideways and round, a foot lands ahead on that way too, and so the legs cross.
  const float along=clamp((s.lat+s.turn*home)*b.duty/most(.7f,s.rate),-.52f,.52f);
  z+=along*(stance?.5f-b.q/b.duty:ease(0,1,(b.q-b.duty)/(1-b.duty))-.5f);
  if(gait==0){x=home+side*(fore?.02f:-.02f);z=side*beside(i);y=flex=0;stance=true;}
  const bool planted=prev&bit;
  if(s.tick>0){
   const float a=w.oldU+ox*f.x+oz*f.z-s.u,c=w.oldV+oz*f.x-ox*f.z-s.v,oldX=a*dx+c*dz,oldZ=a*dz-c*dx;
   if(!stance||change)w.early&=~bit;
   // A foot that is left too far behind has to come up before its time.
   if(stance&&planted&&gait&&(size(oldX-home)>.80f||size(oldZ-side*beside(i))>.46f))w.early|=bit;
   if(w.early&bit)stance=false;
   // At a halt he stands as his last steps left him, and squares up only what is far off.
   if(gait==0&&planted&&size(oldX-x)<.14f&&size(oldZ-z)<.12f){f={oldX,0,oldZ,0};mask|=bit;w.bridge[i]=0;continue;}
   if((change&&(!planted||!stance))||(planted&&!stance)||(planted&&gait==0&&w.bridge[i]<=0)){
    w.span[i]=w.bridge[i]=(int)clamp(8+20*size(oldX-x),change?16.f:10.f,30);w.from[i]={f.x-x,f.y-y,oldZ-z,f.flex-flex};
   }
   if(w.bridge[i]>0){
    const int k=--w.bridge[i];const float h=ease(0,w.span[i],k);const Foot d=w.from[i];
    x+=h*d.x;z+=h*d.z;y=most(0,y+h*d.y);flex=most(0,flex+h*d.flex);
    if(k){stance=false;const float up=horse::wave(.5f*h);y=most(y,.05f*up);flex=most(flex,.25f*up);}
   }
   // However much comes together, no leg is quicker than this.
   if(!planted){x=f.x+clamp(x-f.x,-.16f,.16f);z=f.z+clamp(z-f.z,-.07f,.07f);}
  }
  if(stance){
   mask|=bit;y=flex=0;
   if(!planted||!s.tick){
    w.anchor[i][0]=s.u+dx*x+dz*z;w.anchor[i][1]=s.v+dz*x-dx*z;
    if(gait)emit(Footfall,s.speed,i,w.anchor[i][0],w.anchor[i][1]);
   }else{const float a=w.anchor[i][0]-s.u,c=w.anchor[i][1]-s.v;x=a*dx+c*dz;z=a*dz-c*dx;}
  }
  f={x,y,z,flex};
 }
 s.mask=mask;w.wasGait=gait;w.wasLead=s.lead;w.oldU=s.u;w.oldV=s.v;w.oldYaw=s.yaw;
}
// The trunk over one stride. Everything that changes with the gait goes over smoothly.
void trunk(){
 const float a=s.phase*2*pi,high=w.body.lofty;const int gait=(int)s.gait;
 const float h=gait==0?.004f*sine(s.tick*.02f):gait==1?.024f*sine(2*a):gait==2?-(.05f+.022f*high+.010f*clamp((s.speed-3.8f)/1.6f))*cosine(2*a-1.8f):-.078f*cosine(a-1.85f);
 // Gathered he sits: the croup sinks and the withers come up.
 const float sits=clamp((w.body.rear-.42f)/.12f),p=(gait>=3?(.044f+.014f*sits)*sine(a-1.2f):0)+.045f*sits;
 s.height=mix(s.height,h-.020f*sits,s.tick>0?.22f:1);s.pitch=mix(s.pitch,p,s.tick>0?.22f:1);
 s.roll=-.123f*clamp(s.turn*s.speed/3.4f,-1,1)*clamp(s.speed/6)-.03f*w.body.rib;
}

// ---- Calls from the page -------------------------------------------------
ABI int sim_create(){return 31;}
ABI void sim_destroy(){world={};ready=0;}
ABI float*sim_config(){return settings;}
ABI float*sim_course(){return course;}
ABI Input*sim_input(){return &input;}
ABI State*sim_get_state(){return &s;}
ABI Event*sim_read_events(){return events;}
ABI horse::Horse*sim_body(){return &w.body;}
ABI rider::Rider*sim_rider(){return &w.man;}
ABI float*sim_reports(){return report;}
ABI float*sim_knobs(){return knobs;}
ABI int sim_knob_count(){return 0;}
ABI const char*sim_knob_text(){return "none||";}
ABI float*sim_bed(){return bed;}
ABI int sim_bed_room(){return 0;}
ABI float*sim_corners(){return corners;}
ABI float*sim_rises(){return rises;}
ABI int sim_rises_room(){return 0;}
ABI over::Gate*sim_posts(){return posts;}
ABI float*sim_things(){return things;}
ABI int sim_things_room(){return 0;}
ABI int sim_snapshot(){copy=world;return sizeof(World);}
ABI World*sim_buffer(){return &copy;}
ABI int sim_restore(int bytes){
 if(bytes!=sizeof(World)||copy.hash!=settings[8]||!(copy.s.gait>=0&&copy.s.gait<=3))return 0;
 for(int i=0;i<192;i++)if(!sane(((float*)&copy.s)[i]))return 0;
 world=copy;count=0;return 1;
}
ABI int sim_load_course(int n,int version){
 ready=0;
 if(n<2||n>64||version!=31||settings[9]!=31||settings[4]!=1||settings[3]<0||settings[3]>3)return 0;
 for(float x:settings)if(!sane(x))return 0;
 for(int i=10;i<20;i++)if(settings[i]<0||settings[i]>1)return 0;
 world={};input={};count=0;w.hash=settings[8];
 s.u=settings[0];s.v=settings[1];s.yaw=settings[2];s.gait=s.target=settings[3];s.mode=1;s.limit=settings[5];s.grip=settings[18];
 static const float paces[]={0,1.5f,3.5f,5};
 horse::set(w.body,paces[(int)s.gait],1);w.body.gait=(int)s.gait;w.body.work=horse::ease_[(int)s.gait];w.body.spring=.48f;w.keeps=w.body.work;w.drive=.3f;
 s.speed=w.pace=w.went=paces[(int)s.gait];s.lead=1;s.air=s.focus=s.lookAt=s.left=s.start=-1;s.dist=999;s.next=1;s.dev[8]=s.dev[11]=-1;
 s.rate=s.gait?w.body.rate:0;s.stride=w.body.length;s.aids=2;s.balance=.80f;s.imp=.5f;s.frame=.45f;s.trust=settings[17];s.tank=1-clamp(settings[7]);s.fatigue=1-s.tank;s.seat=1;s.reinL=s.reinR=.3f;
 {const Nature n=nature();const float x=7.13f*n.power+5.37f*n.care+3.71f*n.temper+2.93f*n.scope,part=x-(float)(int)x;w.crooked=(part<.5f?-1:1)*(.15f+.7f*size(part-.5f));}
 w.wasGait=s.gait;w.wasLead=1;w.oldU=s.u;w.oldV=s.v;w.oldYaw=s.yaw;
 ready=1;trunk();w.rose=s.height;feet();count=0;return 1;
}
ABI int sim_step(){
 count=0;if(s.status||!ready)return 0;
 const float all=input.steer+input.pace+input.stride+input.collection+input.lateral+input.specialty+input.leg[0]+input.leg[1];
 if(input.tick!=s.tick+1||input.assist>47||input.actions>4095||!sane(all)||input.specialty<-5||input.specialty>8)return -1;
 s.tick++;const unsigned on=input.actions;const horse::Horse&b=w.body;
 const bool legs=input.leg[0]>0||input.leg[1]>0;
 if(helps(0)){if(on&1)s.target=least(3,s.target+1);if(on&2)s.target=most(0,s.target-1);if(on&4)s.target=0;s.stands=0;}
 else{
  // Nobody asks for a gait: it comes out of the leg, and out of the hand and the seat.
  if(on&1&&b.gait<1)w.body.ask[0]=1;
  if(on&4)s.stands=1;
  if(legs||on&1)s.stands=0;
  if(on&2)w.keeps=b.gait>=3?.45f:b.gait==2?.16f:.05f;
  if(b.gait<1&&legs&&w.keeps<.17f)w.keeps=.19f;
 }
 if(on&16)s.change=1;
 if(on&256)s.rein=least(2,s.rein+1);
 if(on&512)s.rein=most(-2,s.rein-1);
 if(on&1024)s.perch=least(3,s.perch+1);
 if(on&2048)s.perch=most(0,s.perch-1);
 w.rein=follow(w.rein,reach[(int)s.rein+2],.05f);w.high=follow(w.high,perch[(int)s.perch],.30f);
 weight();ride();boards();
 const float v=s.v,dx=sine(s.yaw),dz=cosine(s.yaw);
 s.u+=dt*(s.speed*dx+s.lat*dz);s.v+=dt*(s.speed*dz-s.lat*dx);
 // Through the entrance he goes in a straight line, and it is closed behind him. Where the boards
 // hold him the way ends, and the pace with it: nobody trots on the spot.
 const float u=s.u,z=s.v,side=v<0?1.4f:10.f;s.u=clamp(s.u,-side,side);s.v=clamp(s.v,v<0?-7.f:0.f,60);
 if(s.u!=u||s.v!=z){const float lost=((u-s.u)*dx+(z-s.v)*dz)/dt;if(lost>0){s.speed=most(0,s.speed-lost);if(w.body.speed>.9f)w.body.speed=most(.9f,w.body.speed-least(lost,.12f));}s.lat-=((u-s.u)*dz-(z-s.v)*dx)/dt;w.body.drift=follow(w.body.drift,s.lat,12);}
 if(s.start<0&&v<0&&s.v>=0){s.start=s.tick;emit(Start,s.tick);}
 if(s.start>=0)s.elapsed=(s.tick-s.start)*dt;
 trunk();feet();
 return count;
}
