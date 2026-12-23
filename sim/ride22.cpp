// The ride from version 22 on: arena, jump-off and country. One horse, one
// rider, 120 steps a second. The result follows from the course, the settings
// and the inputs alone. web/ride/core.ts is the only caller.
//
// The idea: the horse is an engine that is filled before the fence and spent
// over it. A jump is fixed at the moment both hind feet come under. From there
// on push, gravity and the fold of the legs decide, and each hoof that crosses
// a rail is measured where the player sees it.
#include <algorithm>
#include <array>
#include <cmath>
#include <cstdint>
#include <cstring>
#include "tuning.h"
#ifdef __EMSCRIPTEN__
#define ABI extern "C" __attribute__((used,visibility("default")))
#else
#define ABI extern "C"
#endif
using std::max;using std::min;
constexpr float dt=1.f/120.f,pi=3.141592654f,g0=9.81f;
float clamp(float x,float a=0,float b=1){return min(b,max(a,x));}
float ease(float a,float b,float x){float t=clamp((x-a)/(b-a));return t*t*(3-2*t);}
float mix(float a,float b,float t){return a+(b-a)*t;}
float follow(float v,float target,float rate){return v+clamp(target-v,-rate*dt,rate*dt);}
float wave(float x){return sinf(x*pi);}
float sq(float x){return x*x;}
// Smaller of two, with a round corner of width w.
float softmin(float a,float b,float w){float d=clamp(.5f+.5f*(b-a)/w);return mix(b,a,d)-w*d*(1-d);}
// From (0,a) with slope da to (T,b) with slope db.
float hermite(float a,float da,float b,float db,float T,float t){
 float u=clamp(t/T),v=1-u;
 return a*v*v*(1+2*u)+b*u*u*(1+2*v)+T*u*v*(da*v-db*u);
}

enum Kind{Plain,Pole,Water,Timber,Bank,Brush,Ditch};
enum Cause{None,Distance,Impulsion,Balance,Line,Fast,Slow,Tired,Aid,Ground,Height,Sight,Trust,Rider,Heat,Touch};
enum Ev{Footfall=1,Start,TakeOff,Over,Rub,Rail,Refusal,Wet,Finish,TimeFaults,Out,Landing,LeadChange,HorseFall,WrongFence,EarlyFinish,
 Look=20,Spook,Chip,LongSpot,RunOut,Stumble,Slip,StirrupLost,StirrupFound,Unseated,RiderFall,Buck,Jumped,Empty};
struct Gate{float u,v,dx,dv,width,h,depth,kind,number,part,alt,style;};
struct Event{float tick,type,index,value,limb,plane,u,v,cause,side,report,spare;};
struct Input{float tick,steer,pace,stride,collection,lateral;uint32_t actions,assist;float specialty;};
struct Foot{float x,y,z,flex;};
// One fence, as the page shows it. The order is that of reportNames in core.ts.
struct Report{float index,call,off,cause,forward,up,takeOff,landing,peak,top,fore,hind,impulsion,balance,landed,aid,strides,saved;};
struct State{
 float tick,u,v,yaw,speed,target,gait,phase,lead,stride,rate,balance,fatigue,collect,steer,mask; //0
 float height,lift,pitch,air,focus,dist,offset,request,next,start,elapsed,penalty,refusals,status,efforts,limit; //16
 float turn,ground,roll,reach,prep,pace,tempo,lat,mode,change,launch,flight,danger,spec,effort,alt; //32
 Foot foot[4]; //48, left hind, left fore, right hind, right fore
 float rails[64]; //64, when each pole left the cups, below 0 for the front one
 float imp,heat,trust,seat,lean,irons,lookAt,lookHow; //128
 float left,miss,rise,grip,tank,hand,down,downSide; //136
 float spot,off,can,need,will,doubt,under,push; //144, for the scripts, names in core.ts
 float spare[40]; //152
};
// One effort. All of it is fixed when the hind feet come under.
struct Arc{
 float push,fly,total,in,out,up;       // seconds, metres a second
 float nose,tail,swing;                // trunk at take-off, at landing, and how fast it turns
 float foldF,foldH,timeF,timeH,receive;// legs, and height of the body when the first forefoot lands
};
struct Traits{float power,scope,care,courage,temper,stamina,stride,trust;};
struct World{
 State s;Traits t;Arc a;Report report[2];
 float anchor[4][2],hash,seed,grip,deep;
 Foot from[4],vel[4],before[4],splice[4];
 float fromAt[4];              // phase or time at which a foot left its last contact
 int leg[4],bridge[4],span[4]; // leg: 0 on its way down, 1 stands, 2 flies
 int early,wasLead,wasBacking,wasGait;
 float oldU,oldV,oldYaw,oldGround;
 float bobFrom[2],bobVel[2],bobAt,bobSpan; // height and pitch carried over a change of clock
 float moving[2];              // how fast height and pitch change
 float time,travelled,recover; // seconds into the effort, metres of it, 1 to 0 after landing
 float asked,lengthen,under,tempo,chip,backed;
 float endTick,release,wait,stopRate;
 int active,hit,crossed,planes,signal,backing,combo,slot,jumped,sinceLanding,strides;
 int refTarget,chosen,waiting;
};
static_assert(sizeof(State)==192*4&&sizeof(Input)==36&&sizeof(Gate)==48&&sizeof(Event)==48&&sizeof(Report)==72);
static World world,copybuf;static World& w=world;static State& s=world.s;
static Gate gates[64],loadbuf[64];static int n;
static Event events[24];static int count;static Input input;
static Tuning tune;
// start u v yaw gait, mode, time allowed, -, strength spent, hash, version, eight traits, grip, deep, seed
static float settings[32];

void emit(int type,int id=-1,float value=0,int foot=-1,int plane=-1,float u=0,float v=0,int cause=0,float side=0,int report=-1){
 if(count<24)events[count++]={s.tick,(float)type,(float)id,value,(float)foot,(float)plane,u,v,(float)cause,side,(float)report,0};
}
// A number from 0 to 1 that belongs to this ride and this fence.
float chance(int i,int salt){
 uint32_t h=uint32_t(w.seed)*2654435761u^uint32_t(i+1)*73856093u^uint32_t(salt+1)*19349663u;
 h^=h>>15;h*=0x2c1b3c6du;h^=h>>12;h*=0x297a2d39u;h^=h>>15;
 return (h&0xffffff)/16777216.f;
}
float terrain(float x,float y){return s.mode==2?2.7f*sinf(x*.016f)*cosf(y*.011f)+1.9f*sinf(y*.022f)+.43f*sinf((x+y)*.045f):0;}
float along(const Gate&g,float u,float v){return (u-g.u)*g.dx+(v-g.v)*g.dv;}
float across(const Gate&g,float u,float v){return (u-g.u)*g.dv-(v-g.v)*g.dx;}
bool wet(const Gate&g){return g.kind==Water||g.kind==Ditch;}
float cross(const Gate&g,float u,float v,float a,float b){
 float d=along(g,u,v),e=along(g,a,b);
 if(d>=0||e<0||d==e)return -1;
 float t=d/(d-e);return fabsf(across(g,u+t*(a-u),v+t*(b-v)))<=g.width*.5f?t:-1;
}

// ---- Judges --------------------------------------------------------------
float overtime(float t,float allowed,int mode){
 float excess=max(0.f,roundf(t*100)/100-allowed);
 return mode==2?.4f*ceilf(excess):ceilf(excess/(mode==3?1:4));
}
void end(int code,float when){
 s.status=code;w.endTick=when;
 s.elapsed=s.start<0?0:(when-s.start)*dt;
 float late=overtime(s.elapsed,s.limit,(int)s.mode);
 if(late){s.penalty+=late;emit(TimeFaults,-1,late);}
 emit(code==1?Finish:Out,s.next,s.penalty);
}
void fault(int i,int kind,float amount,int foot=-1,int plane=-1,int cause=0,float side=0){
 s.penalty+=amount;emit(kind,i,amount,foot,plane,0,0,cause,side);
}
void refuse(int i,int cause=0,float side=0){
 if(w.wait>0)return;
 w.wait=1.1f;s.target=0;s.request=0;w.asked=-1;w.backing=0;w.combo=0;w.chip=0;
 w.stopRate=clamp(s.speed*s.speed/(2.f*max(.36f,s.dist-1.05f)),4.8f,24.f);
 int nth=++s.refusals;
 fault(i,Refusal,s.mode==2?(nth==1?20:40):4,-1,-1,cause,side);
 if(gates[i].part>=2){
  while(s.next>1&&gates[int(s.next)].part>=2)s.next--;
  for(int j=s.next;j<=i;j++)s.rails[j]=0;
 }
 if(nth>=(s.mode==2?3:2))end(2,s.tick);
}

// ---- The arc -------------------------------------------------------------
// Where the feet stand under the body, forward of its middle.
constexpr float foreHome=.699f,hindHome=-.805f,wide=.167f;
// While he crosses a rail the folded feet are here.
constexpr float foreFolded=.50f,hindFolded=-1.40f,shoulder=.57f,croup=.71f;
constexpr float sole=.046f,lower=.11f; // hoof over the pole, front rail below the back one

float railOf(const Gate&g,int plane){return wet(g)?0:g.h-(plane==0&&g.depth>.01f&&g.kind==Pole?lower:0);}
int railsOf(const Gate&g){return g.depth>.01f?2:1;}

// Metres the body has moved since the hind feet came under.
float travel(const Arc&a,float t){
 if(t>=a.push)return a.push*.5f*(a.in+a.out)+a.out*(t-a.push);
 float u=t/a.push;return a.in*t+(a.out-a.in)*a.push*(u*u*u-.5f*u*u*u*u);
}
// The push grows and fades like one swing, so that neither the height nor its
// speed has a corner. Height gained for each metre a second at take-off:
float reachUp(const Arc&a,float t){
 if(t>=a.push)return .5f*a.push+(t-a.push);
 float u=t/a.push;return a.push*(.5f*u*u+(cosf(2*pi*u)-1)/(4*pi*pi));
}
float loft(const Arc&a,float t){float f=max(0.f,t-a.push);return a.up*reachUp(a,t)-.5f*g0*f*f;}
float climb(const Arc&a,float t){
 if(t>=a.push)return a.up-g0*(t-a.push);
 float u=t/a.push;return a.up*(u-sinf(2*pi*u)/(2*pi));
}
float tilt(const Arc&a,float t){
 return t<a.push?hermite(0,0,a.nose,a.swing,a.push,t):hermite(a.nose,a.swing,-a.tail,a.swing*1.15f,a.fly,t-a.push);
}
float whenAt(const Arc&a,float metres){
 float half=a.push*.5f*(a.in+a.out);
 if(metres>=half)return a.push+(metres-half)/a.out;
 return max(0.f,a.push*metres/half); // the speed changes by a few per cent only
}
// Everything that follows from the speed upwards.
void shape(Arc&a,float drop=0){
 float nose=.80f*atanf(a.up/max(2.f,a.out));
 a.nose=nose;a.tail=.62f*nose;
 a.receive=.085f+shoulder*sinf(a.tail)*.62f;
 float rise=.5f*a.push*a.up-a.receive+drop;
 a.fly=(a.up+sqrtf(max(.04f,a.up*a.up+2*g0*rise)))/g0;
 a.total=a.push+a.fly;
 a.swing=-.72f*(a.nose+a.tail)/a.fly;
}
constexpr float early=.10f; // the forefeet have left the ground this long before the push
float foreFold(const Arc&a,float t,float ahead){
 return a.foldF*ease(0,a.timeF,t+ahead)*(1-ease(a.total-.30f,a.total-.04f,t));
}
float hindFold(const Arc&a,float t){
 return a.foldH*ease(a.push-.02f,a.push+a.timeH,t)*(1-.45f*ease(a.total-.16f,a.total+.08f,t));
}
// Speed upwards that brings the feet over all rails with this much air, when
// the body is D metres before the front rail as the hind feet come under.
float needFore(const Arc&a,const Gate&g,float D,float align,float air){
 float most=0;
 for(int j=0;j<railsOf(g);j++){
  float t=whenAt(a,D+j*g.depth/align-foreFolded),f=max(0.f,t-a.push);
  float z=railOf(g,j)+sole+air-shoulder*sinf(tilt(a,t))-foreFold(a,t,early);
  most=max(most,(z+.5f*g0*f*f)/max(.004f,reachUp(a,t)));
 }
 return most;
}
float needHind(const Arc&a,const Gate&g,float D,float align,float air){
 float most=0;
 for(int j=0;j<railsOf(g);j++){
  float t=whenAt(a,D+j*g.depth/align-hindFolded),f=max(0.f,t-a.push);
  float z=railOf(g,j)+sole+air+croup*sinf(tilt(a,t))-hindFold(a,t);
  most=max(most,(z+.5f*g0*f*f)/max(.004f,reachUp(a,t)));
 }
 return most;
}
// Over water the forefeet must come down behind the far edge.
float needWide(const Arc&a,const Gate&g,float D,float align){
 float fly=(D+g.depth/align+.22f-foreHome-a.push*.5f*(a.in+a.out))/a.out;
 return max(0.f,.5f*g0*fly-.35f*a.push/max(.2f,fly));
}
float usual(const Gate&g){return wet(g)?2.35f:tune.habit+tune.habitRise*(g.h-1);}
// A first idea of the jump at this speed: the arc a fit horse would make.
Arc idea(const Gate&g,float speed,float under){
 Arc a{};const float high=clamp((g.h-.85f)/.8f);
 a.up=usual(g);a.in=speed;a.out=speed*(1-tune.rockBack*max(0.f,a.up-1.9f));
 float touch=hindHome+.5f*min(1.21f,.29f*speed/tune.cadence)+tune.underReach*under;
 a.push=min(tune.pushMost,(touch+tune.sweepEnd)/max(1.f,.5f*(a.in+a.out)));
 a.foldF=tune.foldFore+tune.foldForeHigh*high;a.foldH=tune.foldHind+tune.foldHindHigh*high;
 a.timeF=tune.foldTime;a.timeH=tune.foldTimeHind;
 shape(a);
 return a;
}
// The best spot: from there the fore and the hind feet ask for the same push.
// Closer the forehand is late, farther off the hind feet come down on the rail.
float bestSpot(const Gate&g,float speed,float align){
 Arc a=idea(g,speed,1);
 if(wet(g))return a.push*a.in+.42f;
 float lo=1.1f,hi=4.2f;
 for(int i=0;i<13;i++){float m=.5f*(lo+hi);if(needFore(a,g,m,align,.08f)>needHind(a,g,m,align,.08f))lo=m;else hi=m;}
 return .5f*(lo+hi);
}

// ---- The aid -------------------------------------------------------------
// What the aid is worth when the hind feet come under after this many seconds.
float worth(float early){
 if(early<0)return tune.underSelf;
 float late=tune.underSelf+(1-tune.underSelf)*ease(0,tune.aidRise,early);
 return late*(1-.55f*ease(0,1,(early-tune.aidHold)/tune.aidFade));
}
int eyeLevel(){return input.assist%3;}
bool helps(int bit){return (input.assist/3)>>bit&1;} // 0 take-off, 1 balance, 2 seat

void tell();
// ---- Take-off ------------------------------------------------------------
float thrust(){
 float a=mix(tune.thrustLow,tune.thrustHigh,w.t.power);
 a*=mix(tune.thrustEmpty,1,s.imp)*mix(tune.thrustTipped,1,s.balance);
 return a*(1-tune.thrustTired*sq(1-s.tank))*(1-tune.thrustSlip*(1-s.grip))*(1-.3f*tune.thrustSlip*w.deep);
}
void launch(int i,float off,float align,float will){
 if(w.jumped)tell();
 const Gate&g=gates[i];Arc&a=w.a;
 const float aid=w.asked,under=worth(aid)*(w.backed>0?.75f:1);
 const float own=w.t.care;
 a=idea(g,s.speed,under);
 // Off the spot he reaches out or rocks back, as far as his scope goes.
 const float scope=.6f+.8f*w.t.scope;
 a.out=s.speed*(1-tune.rockBack*max(0.f,a.up-1.9f)*(1-.7f*ease(0,1,off/scope))-.07f*ease(0,-.9f,off));
 const float tuck=tune.foldCare*(own-.5f)-tune.foldTipped*sq(1-s.balance)-.05f*(1-s.tank);
 a.foldF+=tuck;a.foldH+=tuck;
 const float air=mix(tune.marginLow,tune.marginHigh,own);
 const float half=1-tune.halfHeart*ease(.28f,0,will);
 const float can=thrust()*half*a.push;
 float need=usual(g)-.25f+.3f*own;
 for(int k=0;k<3;k++){
  float wish=wet(g)?needWide(a,g,s.dist,align):max(needFore(a,g,s.dist,align,air),needHind(a,g,s.dist,align,air));
  need=max(usual(g)-.22f+.25f*own,wish);
  a.up=softmin(need,can,.3f);
  shape(a);
 }
 s.can=can;s.need=need;s.under=under;s.push=a.push;s.off=off;s.will=will;

 Report&r=w.report[w.slot];r={};
 r.index=i;r.off=off;r.call=off<-.35f?0:off>.45f?2:1;
 r.forward=a.out;r.up=a.up;r.fore=r.hind=9;
 r.impulsion=s.imp;r.balance=s.balance;r.aid=aid<0?-9:aid;r.strides=w.strides;
 r.peak=.5f*a.push*a.up+a.up*a.up/(2*g0);
 r.top=travel(a,a.push+a.up/g0)-s.dist-.5f*g.depth/align;
 // The largest single loss against a good jump, in metres a second.
 const Arc good=idea(g,s.speed,1);
 const float best=wet(g)?needWide(good,g,s.dist,align):max(needFore(good,g,s.dist-off,align,air),needHind(good,g,s.dist-off,align,air));
 const float full=mix(tune.thrustLow,tune.thrustHigh,w.t.power)*a.push;
 const float loss[]={0,max(0.f,need-max(best,usual(g))),full*(1-tune.thrustEmpty)*max(0.f,.8f-s.imp),full*(1-tune.thrustTipped)*max(0.f,.9f-s.balance)*2,
  1.2f*(1-align),full*max(0.f,s.speed-6.3f)*.1f,max(0.f,5.4f-s.speed)*.5f,full*tune.thrustTired*sq(1-s.tank),full*.17f*max(0.f,.9f-under),
  full*tune.thrustSlip*(1-s.grip),max(0.f,best-full*.95f),0,full*(1-half),0,0,0};
 int c=0;for(int k=1;k<16;k++)if(loss[k]>loss[c]&&loss[k]>.06f)c=k;
 r.cause=c;

 s.air=0;s.launch=s.speed;s.effort=0;s.flight=a.total;
 s.danger=clamp(.3f*max(0.f,.04f-tuck)/.2f,0,.3f);
 const bool right=s.lead>0;
 for(int k=0;k<4;k++){
  // The feet were measured a tick ago. Carry them on to this one.
  const Foot f=s.foot[k],v=w.vel[k];
  w.from[k]={f.x+v.x*dt,max(0.f,f.y+v.y*dt),f.z+v.z*dt,max(0.f,f.flex+v.flex*dt)};
  w.leg[k]=k%2?2:0;w.fromAt[k]=0;
 }
 w.leg[right?0:2]=1; // the trailing hind foot comes down now
 w.time=0;w.travelled=0;
 for(int k=0;k<2;k++){w.bobVel[k]=w.moving[k];w.bobFrom[k]=(k?s.pitch:s.height)+w.moving[k]*dt;}
 w.bobAt=-dt;w.bobSpan=.17f;
 w.active=i;w.hit=w.planes=w.signal=0;
 r.takeOff=along(g,s.u,s.v)*-1-align*(right?s.foot[0].x:s.foot[2].x);
 s.request=0;w.asked=-1;w.chip=0;
 emit(TakeOff,i,s.dist,-1,-1,0,0,0,0,w.slot);
 if(r.off<-.55f||w.backed>0)emit(Chip,i,max(0.f,-off));
 else if(r.off>.62f)emit(LongSpot,i,off);
 w.backed=0;
}
// Once in every stride both hind feet come under. Only then can he leave the
// ground: now, one stride later, or after a short one.
void moment(int i,float align){
 const float off=s.dist-s.spot,st=s.stride;
 if(off-st>-tune.tooDeep)return;
 // An aid from the stride before is half forgotten.
 const float asked=w.asked<0?0:ease(1.35f,.75f,w.asked*s.rate);
 const float shorter=clamp(off+.6f,tune.chipShort*st,st),after=off-shorter;
 const float brave=1.3f-.6f*w.t.courage;
 float go=off<0?sq(off/tune.tooDeep):brave*sq(off/tune.tooLong),add=sq(after/tune.tooDeep)+.35f;
 go-=tune.askPull*asked;
 if(add<go&&s.dist-shorter>1.2f){
  w.chip=shorter/st;w.backed=1;
  s.imp*=.88f;s.balance-=.10f*(1-w.chip)/.28f;
  return;
 }
 const Gate&g=gates[i];
 Arc a=idea(g,s.speed,1);
 const float need=max(usual(g),wet(g)?needWide(a,g,s.dist,align):max(needFore(a,g,s.dist,align,0),needHind(a,g,s.dist,align,0)));
 const float high=need/max(.1f,thrust()*a.push);
 const float bold=tune.boldBase+tune.boldCourage*w.t.courage+tune.boldTrust*s.trust+tune.boldPower*s.imp+tune.boldLeg*max(0.f,s.pace)+tune.boldAsk*asked;
 s.doubt=tune.doubtHigh*ease(.85f,1.3f,high)+tune.doubtSpot*ease(.5f,1.7f,fabsf(off))+tune.doubtLine*ease(.93f,.70f,align)
  +tune.doubtSlow*ease(4.7f,3.5f,s.speed)+.4f*ease(g.width*.5f-.45f,g.width*.5f,fabsf(s.offset));
 const float will=bold-s.doubt;
 s.will=will;
 if(will<0||s.dist<1.f||s.start<0){refuse(i,s.doubt>0?Distance:0);return;}
 launch(i,off,align,will);
}

// ---- Feet ----------------------------------------------------------------
float beat(int gait,int leg,bool right){
 if(!right)leg=(leg+2)%4;
 static const float phases[][4]={{0,0,0,0},{0,.25,.5,.75},{0,.5,.5,0},{0,.235,.235,.48},{0,.38,.19,.575}};
 return phases[gait][leg];
}
void emitStep(int i,float x,float z,float dx,float dz){
 w.anchor[i][0]=s.u+dx*x+dz*z;w.anchor[i][1]=s.v+dz*x-dx*z;
 emit(Footfall,-1,s.speed,i,-1,w.anchor[i][0],w.anchor[i][1]);
}
// The pose of a foot in free flight, in the frame of the body.
Foot flying(int i,float t){
 const Arc&a=w.a;const bool fore=i%2;const float side=i<2?-1:1,first=side*s.lead<0;
 const float y=loft(a,t),p=tilt(a,t);
 Foot f;
 if(fore){
  const float fold=foreFold(a,t,early+(first?-.015f:.015f))/max(.1f,a.foldF),open=ease(a.total-.24f,a.total-.01f,t);
  f.x=mix(foreHome-.02f,foreFolded,fold)+open*(first?-.10f:.13f);
  // At the first contact the leg is long. The leading one still reaches.
  const float hang=a.receive-shoulder*sinf(a.tail);
  f.y=y+shoulder*sinf(p)+a.foldF*fold-open*(hang-(first?0:.13f));
  f.z=side*(wide+.018f*fold);f.flex=1.9f*fold*clamp(a.foldF/.8f)+(first?0:.18f)*open;
 }else{
  const float fold=hindFold(a,t)/max(.1f,a.foldH),back=ease(a.total-.14f,a.total+.10f,t);
  f.x=mix(-1.20f,hindFolded-.05f*(first?1:-1),ease(a.push,a.push+.22f,t))+.30f*back;
  f.y=y-croup*sinf(p)+a.foldH*fold+(first?-.02f:.02f)*fold;
  f.z=side*(wide+.03f*fold);f.flex=1.1f*fold;
 }
 return f;
}
Foot blend(Foot a,Foot v,Foot b,float T,float t){ // what is left of a difference a and of its speed v
 return {b.x+hermite(a.x,v.x,0,0,T,t),max(0.f,b.y+hermite(a.y,v.y,0,0,T,t)),b.z+hermite(a.z,v.z,0,0,T,t),max(0.f,b.flex+hermite(a.flex,v.flex,0,0,T,t))};
}
Foot minus(Foot a,Foot b){return {a.x-b.x,a.y-b.y,a.z-b.z,a.flex-b.flex};}
Foot times(Foot a,float k){return {a.x*k,a.y*k,a.z*k,a.flex*k};}
void airFeet(float dx,float dz){
 const Arc&a=w.a;const float t=w.time;const int prev=int(s.mask);
 s.mask=0;
 for(int i=0;i<4;i++){
  Foot&f=s.foot[i];const bool fore=i%2;const float side=i<2?-1:1;const bool first=side*s.lead<0;
  if(!fore&&w.leg[i]==0){
   // The leading hind foot comes down beside the other one at once.
   const int mate=i^2;const float T=.05f;
   const float x=w.from[mate].x+.05f-travel(a,T);
   const Foot v=w.vel[i];
   f={hermite(w.from[i].x,v.x,x,-a.in,T,t),max(0.f,hermite(w.from[i].y,v.y,0,-.5f,T,t)),hermite(w.from[i].z,v.z,side*wide,0,T,t),max(0.f,hermite(w.from[i].flex,v.flex,0,0,T,t))};
   if(t<T)continue;
   w.leg[i]=1;
  }
  if(!fore&&w.leg[i]==1){
   const float away=a.push-(first?.022f:0);
   if(t<away){
    s.mask+=1<<i;
    if(!(prev&(1<<i))){f.y=0;f.flex=0;emitStep(i,f.x,f.z,dx,dz);}
    const float u=w.anchor[i][0]-s.u,v=w.anchor[i][1]-s.v;
    f={u*dx+v*dz,0,u*dz-v*dx,0};
    continue;
   }
   w.leg[i]=2;w.fromAt[i]=away;
   const Foot b=flying(i,away),c=flying(i,away+dt);
   const float u=w.anchor[i][0]-s.u,v=w.anchor[i][1]-s.v,on=t-away;
   Foot stand={u*dx+v*dz+a.out*on,0,u*dz-v*dx,0};
   w.from[i]=minus(stand,b);w.vel[i]=minus({-a.out,0,0,2.f},times(minus(c,b),1/dt));
  }
  if(fore&&w.fromAt[i]==0){
   const Foot b=flying(i,0),c=flying(i,dt);
   w.from[i]=minus(w.from[i],b);w.vel[i]=minus(w.vel[i],times(minus(c,b),1/dt));w.fromAt[i]=1e-6f;
  }
  f=blend(w.from[i],w.vel[i],flying(i,t),fore?.17f:.20f,t-w.fromAt[i]);
  if(fore&&first&&t>=a.total){f.y=0;s.mask+=1<<i;emitStep(i,f.x,f.z,dx,dz);}
 }
}
void groundFeet(float dx,float dz){
 const int prev=int(s.mask),gait=int(s.gait);s.mask=0;
 const bool run=gait>=3,transfer=run&&w.wasGait>=3;
 const float open=run?ease(7.1f,7.86f,s.speed):0; // the diagonal parts as the stride opens
 float duty=std::array<float,5>{1,.63,.404,.295,.22}[gait],amp=std::array<float,5>{0,.115,.204,.25,.314}[gait];
 if(run){duty=.295f-.075f*open;amp=.25f+.064f*open;}
 if(w.backing){amp=.1f;duty=.65f;}
 const bool right=gait==1||s.lead>0;
 for(int i=0;i<4;i++){
  Foot&f=s.foot[i];const bool fore=i%2;const float side=i<2?-1:1;
  float from=beat(w.backing?2:gait,i,right);
  if(run)from=mix(beat(3,i,right),beat(4,i,right),open);
  float q=s.phase-from;if(q<0)q+=1;if(q>=1)q-=1;
  const float base=fore?foreHome:hindHome,home=base+(fore?0:tune.underReach*w.under);
  float reach=clamp(s.speed/max(.4f,s.rate)*duty,0,1.21f);
  if(w.backing)reach=-.545f;
  float x=home+reach*(.5f-clamp(q/duty)),y=0,flex=0,z=side*wide;
  bool stance=q<duty;
  const float curve=clamp(s.turn*home*duty/(2*max(.7f,s.rate)),-.124f,.124f);
  z+=curve*(stance?1.f:2*ease(0,1,(q-duty)/(1-duty))-1);
  if(!stance){
   const float t=(q-duty)/(1-duty);
   x=home+reach*(-.5f+ease(.05,.85,t)-.12f*wave(2*t));
   y=amp*wave(t)*(.95f+.15f*wave(2*t));
   flex=(fore?1.1f:.72f)*wave(t)*ease(.99,.35,t);
  }
  // Before a fence the forehand comes up and the forefeet do not reach out again.
  if(fore&&!stance&&s.prep>0){
   const float k=s.prep*ease(0,.06f,y);
   x+=.75f*k*(foreFolded-x);y+=k*max(0.f,.36f-y);flex+=k*max(0.f,.8f-flex);
  }
  if(gait==0&&!w.backing){x=home+side*(fore?.033f:-.035f);y=flex=0;stance=true;}
  if(w.leg[i]==2){
   // From the air back into the canter: straight to the next place it stands.
   const float at=w.fromAt[i],to=from>at?from:from+1,now=s.phase<at?s.phase+1:s.phase;
   if(now>=to||!run)w.leg[i]=1;
   else{
    const float T=(to-at)/s.rate,t=(now-at)/s.rate;
    const Foot v=w.vel[i];const float x1=home+.5f*reach;
    x=hermite(w.from[i].x,v.x,x1,-s.speed,T,t);y=max(0.f,hermite(w.from[i].y,v.y,0,-.5f,T,t));
    z=hermite(w.from[i].z,v.z,side*wide,0,T,t);flex=max(0.f,hermite(w.from[i].flex,v.flex,0,0,T,t));
    stance=false;
   }
  }
  const int bit=1<<i;const bool planted=prev&bit;
  if(s.tick>0){
   // Where the foot was a tick ago, seen from the body now.
   const float a=w.oldU+sinf(w.oldYaw)*f.x+cosf(w.oldYaw)*f.z-s.u,b=w.oldV+cosf(w.oldYaw)*f.x-sinf(w.oldYaw)*f.z-s.v;
   const float oldX=a*dx+b*dz,oldZ=a*dz-b*dx;
   const float oldY=f.y+w.oldGround-terrain(s.u+dx*oldX+dz*oldZ,s.v+dz*oldX-dx*oldZ);
   const bool change=(!transfer&&w.wasGait!=gait)||s.lead!=w.wasLead||w.wasBacking!=w.backing;
   if(!stance||change)w.early&=~bit;
   // A foot that is left too far behind has to come up before its time.
   if(stance&&planted&&gait&&(oldX<base-.704f||fabsf(oldZ-side*wide)>.39f))w.early|=bit;
   if(w.early&bit)stance=false;
   if((change&&(!planted||!stance))||(planted&&!stance)){
    w.span[i]=w.bridge[i]=change?16:12;
    w.splice[i]={oldX-x,max(0.f,oldY)-y,oldZ-z,f.flex-flex};
   }
   if(w.bridge[i]>0){
    const int k=--w.bridge[i];const float h=ease(0,w.span[i],k);const Foot d=w.splice[i];
    x+=h*d.x;z+=h*d.z;y=max(0.f,y+h*d.y);flex=max(0.f,flex+h*d.flex);
    if(k){stance=false;y=max(y,.064f*wave(h));flex=max(flex,.30f*wave(h));}
   }
   if(run&&!fore&&!planted&&w.wasGait>=3&&s.speed>6.8f&&w.leg[i]!=2)x=f.x+clamp(x-f.x,-.095f,.095f);
  }
  if(stance){
   s.mask+=bit;
   if(!planted||!s.tick){
    if(gait||w.backing)emitStep(i,x,z,dx,dz);
    else{w.anchor[i][0]=s.u+dx*x+dz*z;w.anchor[i][1]=s.v+dz*x-dx*z;}
   }else{
    const float a=w.anchor[i][0]-s.u,b=w.anchor[i][1]-s.v;
    x=a*dx+b*dz;z=a*dz-b*dx;
   }
   y=flex=0;
  }
  f={x,y,z,flex};
 }
}
void feet(){
 const float dx=sinf(s.yaw),dz=cosf(s.yaw);
 Foot last[4];memcpy(last,s.foot,sizeof(last));
 if(s.air>=0){w.bridge[0]=w.bridge[1]=w.bridge[2]=w.bridge[3]=0;w.early=0;airFeet(dx,dz);}
 else groundFeet(dx,dz);
 if(s.mode==2)for(auto&f:s.foot)f.y+=terrain(s.u+dx*f.x+dz*f.z,s.v+dz*f.x-dx*f.z)-s.ground;
 if(s.air<0)for(int i=0;i<4;i++)if(w.leg[i]!=2)w.vel[i]=times(minus(s.foot[i],last[i]),1/dt);
 w.wasGait=s.gait;w.wasLead=s.lead;w.wasBacking=w.backing;
 w.oldU=s.u;w.oldV=s.v;w.oldGround=s.ground;w.oldYaw=s.yaw;
}
// The hoof that the player sees, between the last tick and this one.
void judgeFoot(int i,const Gate&g,Foot old,Foot f,int leg,float pu,float pv,float dx,float dz){
 const float u0=pu+old.x*dx+old.z*dz,v0=pv+old.x*dz-old.z*dx,u1=s.u+f.x*dx+f.z*dz,v1=s.v+f.x*dz-f.z*dx;
 const float a=along(g,u0,v0),b=along(g,u1,v1);
 if(wet(g)){
  if(f.y<=.01f&&b>.02f&&b<g.depth-.02f&&!w.hit){w.hit=1;fault(i,Wet,g.kind==Water?4:20,leg,0);}
  return;
 }
 Report&r=w.report[w.slot];
 for(int j=0;j<railsOf(g);j++){
  const float plane=j?g.depth:0;
  if(a>=plane||b<plane)continue;
  const float t=(plane-a)/(b-a),toe=old.y+t*(f.y-old.y),gap=toe-railOf(g,j)-sole;
  float&least=leg%2?r.fore:r.hind;least=min(least,gap);
  if(gap>=0||w.planes&(1<<j))continue;
  w.planes|=1<<j;emit(Rub,i,-gap,leg,j);
  if(gap<-tune.cup&&!w.hit){
   w.hit=1;
   if(g.kind==Pole){s.rails[i]=s.tick*(j?1:-1);w.release=s.tick+35;w.refTarget=i;w.chosen=leg;w.waiting=j;}
   else if(g.kind!=Brush&&gap<-.23f){emit(HorseFall,i);end(5,s.tick);}
  }
 }
}

// ---- Calls from the page -------------------------------------------------
ABI int sim_create(){return 22;}
ABI void sim_destroy(){world={};n=0;}
ABI float* sim_config(){return settings;}
ABI Gate* sim_course(){return loadbuf;}
ABI Input* sim_input(){return &input;}
ABI State* sim_get_state(){return &s;}
ABI Event* sim_read_events(){return events;}
ABI Report* sim_reports(){return w.report;}
ABI Tuning* sim_knobs(){return &tune;}
ABI int sim_knob_count(){return sizeof(Tuning)/4;}
// name, unit and feel of each knob, one line each
ABI const char* sim_knob_text(){
#define X(name,value,unit,feel) #name "|" unit "|" feel "\n"
 static const char text[]=KNOBS(X);
#undef X
 return text;
}
ABI int sim_snapshot(){copybuf=world;return sizeof(World);}
ABI World* sim_buffer(){return &copybuf;}
ABI int sim_restore(int bytes){
 const State&c=copybuf.s;
 if(bytes!=sizeof(World)||copybuf.hash!=settings[8]||copybuf.active>=n||copybuf.active< -1||copybuf.slot<0||copybuf.slot>1||
  !(c.next<=n&&c.next>=1&&c.gait>=0&&c.gait<=4)||(c.air>=0&&copybuf.active<0))return 0;
 for(int i=0;i<192;i++)if(!std::isfinite(((float*)&c)[i]))return 0;
 world=copybuf;count=0;return 1;
}
ABI int sim_load_course(int len,int version){
 if(len<2||len>64||version!=22)return 0;
 for(int i=0;i<len;i++){
  const Gate&g=loadbuf[i];
  for(int j=0;j<12;j++)if(!std::isfinite(((float*)&g)[j]))return 0;
  if(fabsf(g.dx*g.dx+g.dv*g.dv-1)>.003||g.width<=0||g.h<0||g.h>2.4f||g.kind<0||g.kind>6)return 0;
 }
 for(float x:settings)if(!std::isfinite(x))return 0;
 if(settings[9]<22||settings[9]!=int(settings[9]))return 0;
 if(settings[3]<0||settings[3]>4||!(settings[4]==0||settings[4]==2||settings[4]==3))return 0;
 for(int i=10;i<20;i++)if(settings[i]<0||settings[i]>1)return 0;
 n=len;memcpy(gates,loadbuf,len*sizeof(Gate));world={};input={};count=0;
 memcpy(&w.t,settings+10,sizeof(Traits));
 w.hash=settings[8];w.grip=settings[18];w.deep=settings[19];w.seed=settings[20];
 s.u=settings[0];s.v=settings[1];s.yaw=settings[2];s.gait=s.target=settings[3];s.mode=settings[4];s.limit=settings[5];
 if(settings[3]==1&&s.mode!=2){s.u=gates[0].u;s.v=-74;s.yaw=0;}
 s.speed=std::array<float,5>{0,1.5f,3.3f,tune.canter,tune.gallop}[int(s.gait)];
 s.air=s.focus=-1;s.lead=1;s.next=1;s.start=-1;s.dist=999;s.ground=terrain(s.u,s.v);s.rate=tune.cadence;
 s.balance=tune.poise;s.imp=mix(tune.ownLow,tune.ownHigh,w.t.temper);s.trust=w.t.trust;s.tank=1-clamp(settings[7]);s.fatigue=1-s.tank;
 s.seat=1;s.lookAt=s.left=-1;s.grip=w.grip;
 w.active=-1;w.asked=-1;w.wasGait=s.gait;w.wasLead=1;w.bobSpan=.1f;w.bobAt=1;
 feet();count=0;return 1;
}

// ---- One step ------------------------------------------------------------
// Pace, bend and the three stores: impulsion, balance and strength.
void ride(unsigned buttons){
 const bool xc=s.mode==2;
 const float leg=max(0.f,s.pace);
 float collection=clamp(input.collection);
 // Sits up for the rider, but later and less than a good one would.
 if(helps(1)&&s.gait>=3)collection=max(collection,.55f*max(ease(.25f,.6f,fabsf(s.turn)),.8f*ease(.75f,.5f,s.balance)));
 s.collect=follow(s.collect,collection,1.6f);
 s.pace=follow(s.pace,clamp(input.pace,-1,1),1.8f);
 w.lengthen=follow(w.lengthen,clamp(input.stride,-1,1),1.8f);
 const float build=1+tune.strideTrait*(w.t.stride-.5f);
 float speed=std::array<float,5>{0,1.5f,3.3f,tune.canter,tune.gallop}[int(s.target)]*build;
 speed*=1+tune.paceLeg*s.pace-tune.paceHand*s.collect+.5f*tune.lengthen*w.lengthen;
 if(s.target>=3)speed*=1+.05f*(1-s.balance)-.05f*w.deep;
 if(w.chip>0)speed*=.86f;
 s.speed=follow(s.speed,speed,(s.speed>speed?tune.steady*(.6f+.45f*s.balance):tune.quicken));
 s.gait=s.speed<.04f?0:s.speed<2.24f?1:s.speed<4.32f?2:s.speed<7.7f?3:4;
 s.steer=follow(s.steer,clamp(input.steer,-1,1),5.4f*(1-.6f*w.recover));
 s.turn=s.steer*min(1.21f,tune.turnGrip*(.55f+.45f*s.grip)/max(1.f,s.speed))*ease(.02,.72,s.speed);
 s.yaw+=dt*s.turn;

 const float side=fabsf(s.turn*s.speed),hand=s.collect,both=min(1.f,leg*1.35f)*hand;
 const float own=mix(tune.ownLow,tune.ownHigh,w.t.temper);
 const bool moving=s.gait>=3;
 s.imp+=dt*(both*tune.fill*(1.02f-s.imp)*(1-.6f*sq(1-s.tank))
  +(1-both)*(tune.fade+(tune.loose-tune.fade)*leg*(1-hand))*(own+.12f*leg-.08f*hand-s.imp)
  -s.imp*(tune.turnLeak*side*.4f+tune.deepLeak*w.deep*.4f));
 if(!moving)s.imp+=dt*.6f*(.8f*own-s.imp);
 s.imp=clamp(s.imp);
 const float poise=clamp(tune.poise+tune.poiseHand*hand-tune.poiseLeg*leg*(1-hand)-tune.poiseFast*max(0.f,s.speed-6.4f*(xc?1.4f:1))-.12f*(1-s.tank));
 s.balance=clamp(s.balance+dt*((tune.regain+tune.regainHand*hand)*(poise-s.balance)-tune.turnTip*side),.15f,1);
 s.hand=follow(s.hand,clamp(.25f+.45f*hand+.2f*(1-s.balance)),2.5f);
 // Strength goes with pace, with holding him together and with deep ground.
 const float lasts=1+tune.staminaTrait*(.5f-w.t.stamina)*2;
 s.tank=clamp(s.tank-dt*lasts*(moving?tune.tireCanter*sq(s.speed/6)*(1+.6f*w.deep)+tune.tireFill*both:s.speed<3?-.004f:0));
 s.fatigue=1-s.tank;
}
// Cadence, and how the horse finds a distance by himself.
void canter(const Gate*g,float runway,float align){
 const float base=tune.cadence*(s.gait==4?1.1f:1);
 s.rate=std::array<float,5>{0,.946f,1.38f,base,base}[int(s.gait)];
 if(s.gait>=3)s.rate*=1+.066f*s.pace-.084f*s.collect-.5f*tune.lengthen*w.lengthen;
 if(w.backing)s.rate=1.11f;
 float adjust=0;s.left=-1;s.miss=0;
 if(g&&s.gait>=3){
  const float st=s.speed/s.rate;
  // A stride that was cut short at landing is over sooner.
  const float now=(1-s.phase)*st*(w.recover>0?.74f:w.chip>0?w.chip:1);
  const float far=(runway-s.spot-now)/st,k=max(0.f,roundf(far));
  s.miss=(far-k)*st;s.left=k+now/st;
  const float most=std::array<float,3>{tune.eyeOff,tune.eyeLittle,tune.eyeFull}[eyeLevel()];
  // The help with the distance sees well, not perfectly.
  const float aim=eyeLevel()==2?tune.eyeError*(2*chance(g-gates,1)-1):0;
  if(k>0&&far<6.5f)adjust=-clamp((s.miss-aim)/(k*st),-most,most);
 }
 w.tempo=follow(w.tempo,adjust,.5f);s.tempo=w.tempo;s.rate*=1+w.tempo;
 s.stride=s.rate?s.speed/s.rate:0;
 if(w.recover>0)s.rate*=1+.55f*ease(0,.3f,w.recover);
 if(w.chip>0){s.rate/=w.chip;}
}
void land(){
 const Gate&g=gates[w.active];const Arc&a=w.a;Report&r=w.report[w.slot];
 const float dx=sinf(s.yaw),dz=cosf(s.yaw);
 const int first=s.lead>0?1:3;
 r.landing=along(g,s.u+dx*s.foot[first].x,s.v+dz*s.foot[first].x)-g.depth;
 const float effort=clamp(a.up/max(.5f,s.can));
 s.air=-1;s.phase=.38f;w.recover=1;
 for(int i=0;i<4;i++){
  if(i==first){w.leg[i]=1;continue;}
  const Foot b=flying(i,a.total),c=flying(i,a.total-dt);
  w.vel[i]=times(minus(b,c),1/dt);w.from[i]=s.foot[i];w.leg[i]=2;w.fromAt[i]=.38f;
 }
 w.bobFrom[0]=s.height;w.bobVel[0]=climb(a,a.total);
 w.bobFrom[1]=s.pitch;w.bobVel[1]=a.swing*1.15f;w.bobAt=0;w.bobSpan=.26f;
 // What the fence took.
 s.imp=clamp(s.imp*(1-tune.spend*effort*effort));
 const float hard=clamp(a.up/3.4f);
 s.balance=clamp(s.balance-(tune.landTip+tune.landTipDrop*(hard+clamp(g.depth/1.6f))*(1.4f-s.balance)),.15f,1);
 r.landed=s.balance;
 s.tank=clamp(s.tank-tune.tireJump*(1+tune.staminaTrait*(.5f-w.t.stamina)*2)*(.4f+effort*effort)*(1+w.deep));
 s.fatigue=1-s.tank;
 w.jumped=1;w.sinceLanding=0;w.strides=0;
 emit(Landing,w.active);
 if(!w.signal)refuse(w.active);
}
// One stride later everybody knows how it was.
void tell(){
 if(!w.jumped)return;
 Report&r=w.report[w.slot];const float gap=min(r.fore,r.hind);
 const float good=clamp(.5f+3*clamp(gap,-.1f,.12f)+.3f*(r.landed-.6f)-.3f*fabsf(r.off));
 if(gap>.04f&&fabsf(r.off)<.35f)r.cause=0;
 emit(Jumped,r.index,good,-1,-1,0,0,r.cause,0,w.slot);
 w.jumped=0;w.slot^=1;
}
struct Bob{float height,pitch;};
// The trunk over one stride, and how it sinks before a fence.
Bob bob(float phase){
 const float a=phase*2*pi;const int gait=int(s.gait);
 return {(gait==0?.005f*sinf(s.tick*.02f):gait==1?.024f*sinf(a*2):gait==2?-.05f*cosf(a*2-1.8f):-.075f*cosf(a-1.85f))-.037f*s.prep,
  .03f*s.prep+(gait>=3?.044f*sinf(a-1.2f):0)};
}
ABI int sim_step(){
 count=0;
 if(s.status||n==0)return 0;
 if(input.tick!=s.tick+1||input.assist>23||input.actions>255||!std::isfinite(input.steer+input.pace+input.stride+input.collection+input.lateral+input.specialty))return -1;
 s.tick++;
 const unsigned buttons=input.actions;const bool xc=s.mode==2;
 if(buttons&1){s.target=min(xc?4.f:3.f,s.target+1);w.backing=0;}
 if(buttons&2)s.target=max(0.f,s.target-1);
 if(buttons&4)s.target=0;
 if(buttons&8)w.asked=0;else if(w.asked>=0){w.asked+=dt;if(w.asked>1.25f)w.asked=-1;}
 if(buttons&16)s.change=1;
 w.backing=(buttons&64)&&s.gait==0&&s.target==0;
 w.recover=w.recover>0?max(0.f,w.recover-3.2f*dt):0;w.wait=max(0.f,w.wait-dt);
 const float u=s.u,v=s.v;
 if(s.air>=0){
  w.time+=dt;
  const float at=travel(w.a,w.time);s.speed=(at-w.travelled)/dt;w.travelled=at;
  w.time=min(w.time,w.a.total);
 }else if(w.wait<=0)ride(buttons);
 else{s.speed=follow(s.speed,0,w.stopRate);s.gait=s.speed>.07f?s.speed>3?3:1:0;s.turn=0;}
 const float dx=sinf(s.yaw),dz=cosf(s.yaw),velocity=w.backing?-.92f:s.speed;
 s.u+=dt*velocity*dx;s.v+=dt*velocity*dz;
 if(!xc){
  const bool passage=settings[3]==1&&s.start<0&&s.v< -59;
  if(passage)s.u=clamp(s.u,gates[0].u-2.21f,gates[0].u+2.21f);
  s.u=clamp(s.u,-44,44);s.v=clamp(s.v,passage?-78.f:-59.f,59.f);
 }
 s.ground=terrain(s.u,s.v);
 if(s.start<0){
  const float t=cross(gates[0],u,v,s.u,s.v);
  if(t>=0){s.start=s.tick-1+t;emit(Start,0,s.start);}
 }
 if(s.start>=0)s.elapsed=(s.tick-s.start)*dt;
 if(w.release&&s.tick>=w.release){fault(w.refTarget,Rail,4,w.chosen,w.waiting);w.release=0;}
 // The fence he is running to.
 s.focus=-1;s.dist=999;s.offset=0;s.spot=0;
 float align=1,runway=999;
 if(s.air<0&&w.wait<=0){
  float best=xc?48:30;
  for(int i=1;i<n-1;i++){
   const Gate&g=gates[i];const float near=along(g,s.u,s.v);
   if(fabsf(near)>best)continue;
   const float toward=dx*g.dx+dz*g.dv;
   if(toward<-.28f&&near>=g.depth&&near<g.depth+1.8f&&fabsf(across(g,s.u,s.v))<g.width*.5f+.28f&&s.speed>.7f){
    emit(WrongFence,i);if(s.start>=0)end(3,s.tick);else refuse(i);break;
   }
   if(toward<.42f||near>.05f)continue;
   const float d=-near/toward,off=across(g,s.u+dx*d,s.v+dz*d);
   if(d>best||fabsf(off)>g.width*.5f+.43f)continue;
   best=d;s.dist=d;s.focus=i;s.offset=off;align=toward;
  }
  if(s.focus>=0){
   const Gate&g=gates[int(s.focus)];
   // On a bend the way there is an arc to the middle part of the fence.
   const float side=clamp(s.offset,-g.width*.2f,g.width*.2f),x=g.u+side*g.dv-s.u,y=g.v-side*g.dx-s.v,chord=sqrtf(x*x+y*y);
   const float sine=clamp(fabsf(x*dz-y*dx)/max(.01f,chord),0,.85f),arc=chord*(sine<.001f?1:asinf(sine)/sine);
   runway=mix(s.dist,arc,ease(5,14,s.dist));
   s.spot=bestSpot(g,max(4.f,s.speed),align);
  }
 }
 bool under=false;
 if(s.air<0){
  if(w.wasGait!=int(s.gait)){
   // Keep the feet that stand when the gait changes.
   const int load=int(s.mask);
   if(s.gait==3&&w.wasGait==2&&load)s.phase=(s.lead>0?load&8:load&2)?.485f:.24f;
   if(s.gait==2&&w.wasGait==3&&load)s.phase=(load&9)?.02f:.52f;
  }
  canter(s.focus>=0&&w.wait<=0?&gates[int(s.focus)]:nullptr,runway,align);
  s.phase+=dt*s.rate;
  if(s.phase>=1){
   s.phase-=1;under=true;w.strides++;
   if(s.change){s.lead*=-1;s.change=0;emit(LeadChange);}
   if(w.jumped&&++w.sinceLanding>=2)tell();
  }
 }
 // Will he go at the end of this stride? Then he gathers for it, and the hind
 // feet reach farther under the body.
 float gather=0;
 if(s.focus>=0&&s.gait>=3&&s.air<0&&!s.status){
  const float now=(1-s.phase)*s.stride*(w.chip>0?w.chip:1),off=s.dist-now-s.spot;
  const bool last=off-s.stride<-tune.tooDeep&&off<1.5f*tune.tooLong;
  if(last)gather=ease(2.2f,.1f,now);
  if(last&&helps(0)&&w.asked<0&&now/s.speed<.115f&&off>-1.f)w.asked=0; // asks for him, a little late
 }
 s.prep=follow(s.prep,gather,5);
 w.under=follow(w.under,gather*(w.asked>=0?worth(w.asked+.02f):tune.underSelf),6);
 if(s.air>=0||w.recover>.2f)w.under=0;
 s.request=w.asked<0?0:max(0.f,1.02f-w.asked);
 if(under&&s.focus>=0&&s.speed>2.6f&&!s.status){
  w.chip=0;moment(int(s.focus),align);
 }
 if(s.air<0&&w.wait<=0&&s.focus>=0&&s.dist<1.02f&&s.speed>.2f&&!s.status)refuse(int(s.focus));
 // Height and tilt of the body.
 Foot old[4];memcpy(old,s.foot,sizeof(old));
 const float wasHeight=s.height,wasPitch=s.pitch;
 if(s.air>=0){
  s.air=w.time/w.a.total;
  s.lift=loft(w.a,w.time);s.rise=climb(w.a,w.time);s.pitch=tilt(w.a,w.time);
  s.height=s.lift;
 }else{
  const Bob b=bob(s.phase);
  s.lift=0;s.rise=0;s.height=b.height;s.pitch=b.pitch;
  if(w.bobAt==0){
   // The first step on the ground again. Carry on from the end of the flight.
   const Bob c=bob(s.phase+s.rate*dt);
   w.bobFrom[0]-=2*b.height-c.height;w.bobVel[0]-=(c.height-b.height)/dt;
   w.bobFrom[1]-=2*b.pitch-c.pitch;w.bobVel[1]-=(c.pitch-b.pitch)/dt;
  }else if(s.gait!=w.wasGait&&w.bobAt>=w.bobSpan){
   w.bobFrom[0]=wasHeight-s.height;w.bobFrom[1]=wasPitch-s.pitch;w.bobVel[0]=w.bobVel[1]=0;w.bobAt=-dt;w.bobSpan=.14f;
  }
 }
 w.bobAt+=dt;
 if(w.bobAt<w.bobSpan){
  const float h=hermite(w.bobFrom[0],w.bobVel[0],0,0,w.bobSpan,w.bobAt);
  s.height+=h;s.pitch+=hermite(w.bobFrom[1],w.bobVel[1],0,0,w.bobSpan,w.bobAt);
  if(s.air<0&&w.recover>0)s.lift=max(0.f,h);
 }
 w.moving[0]=(s.height-wasHeight)/dt;w.moving[1]=(s.pitch-wasPitch)/dt;
 s.roll=-.123f*s.steer*clamp(s.speed/6);s.reach=s.air<0?0:wave(s.air);
 feet();
 // Feet are measured in the air, and after a landing on top of the fence
 // until the hind feet have passed it too.
 if((s.air>=0||w.jumped)&&!s.status){
  const int i=w.active;const Gate&g=gates[i];
  for(int j=0;j<4;j++)judgeFoot(i,g,old[j],s.foot[j],j,u,v,dx,dz);
 }
 if(s.air>=0&&!s.status){
  const int i=w.active;const Gate&g=gates[i];
  if(!w.signal&&cross(g,u,v,s.u,s.v)>=0){
   w.signal=1;s.efforts++;s.effort=i;
   if(g.number!=gates[int(s.next)].number||g.part!=gates[int(s.next)].part){emit(WrongFence,i);end(3,s.tick);}
   else{
    s.alt=g.alt;emit(Over,i,g.alt);s.next++;
    while(s.next<n-1&&gates[int(s.next)].alt)s.next++;
    w.combo=gates[int(s.next)].part>=2?s.next:0;
   }
  }
  if(s.air>=1)land();
 }
 if(s.start>=0&&!s.status){
  const float t=cross(gates[n-1],u,v,s.u,s.v);
  if(t>=0&&s.next==n-1){tell();end(1,s.tick-1+t);}
  else if(t>=0)emit(EarlyFinish,n-1);
  if(s.elapsed>2*s.limit&&!s.status)end(4,s.tick);
 }
 return count;
}
