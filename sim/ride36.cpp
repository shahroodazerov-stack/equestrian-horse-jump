// The ride of version 36 (22 to 35 lie finished in sim/old): arena, jump-off and country. It is 35 with the
// fences of engine/physics: poles, cups, wings and flower pots have weight, and the page draws what falls here. One horse, one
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
#include "going.h"
#include "world/horse.h"
#include "world/doors.h"
#include "world/rider.h"
// sim/ride37.cpp is this file with RIDE 37. What it does otherwise stands between #if RIDE>36.
#ifndef RIDE
#define RIDE 36
#endif
#if RIDE>36
#include "world/saves.h"
#endif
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

enum Kind{Plain,Pole,Water,Timber,Bank,Brush,Ditch,Edge};
enum Cause{None,Distance,Impulsion,Balance,Line,Fast,Slow,Tired,Aid,Ground,Height,Sight,Trust,Rider,Heat,Touch,Leaning};
enum Happens{Footfall=1,Start,TakeOff,Over,Rub,Rail,Refusal,Wet,Finish,TimeFaults,Out,Landing,LeadChange,HorseFall,WrongFence,EarlyFinish,
 Look=20,Spook,Chip,LongSpot,RunOut,Stumble,Slip,StirrupLost,StirrupFound,Unseated,RiderFall,Buck,Jumped,Empty};
struct Gate{float u,v,dx,dv,width,h,depth,kind,number,part,alt,style;};
struct Event{float tick,type,index,value,limb,plane,u,v,cause,side,report,spare;};
struct Input{float tick,steer,pace,stride,collection,lateral;uint32_t actions,assist;float specialty,leg[2];}; // leg: left and right, 0 to 1
struct Foot{float x,y,z,flex;};
// One fence, as the page shows it. The order is that of reportNames in core.ts.
struct Report{float index,call,off,cause,forward,up,takeOff,landing,peak,top,fore,hind,impulsion,balance,landed,aid,strides,saved,fold,mouth;};
struct State{
 float tick,u,v,yaw,speed,target,gait,phase,lead,stride,rate,balance,fatigue,collect,steer,mask; //0
 float height,lift,pitch,air,focus,dist,offset,request,next,start,elapsed,penalty,refusals,status,efforts,limit; //16
 float turn,ground,roll,reach,prep,pace,tempo,lat,mode,change,launch,flight,danger,spec,effort,alt; //32
 Foot foot[4]; //48, left hind, left fore, right hind, right fore
 float rails[64]; //64, when each pole left the cups, below 0 for the front one
 float imp,heat,trust,seat,lean,irons,lookAt,lookHow; //128
 float left,miss,rise,grip,tank,hand,down,downSide; //136
 float spot,off,can,need,will,doubt,under,push; //144, for the scripts, names in core.ts
 float surface,depth;  //152, what the last hoof stood on, order of going::Surface, and how deep. -1 where nobody asked
 float slid,slider; //154, metres that a hoof has slipped over the ground so far, and which one: 0 to 3, or -1
 float flow; //156, how well he has found his rhythm over the last fences: 0 at the start, 1 when all goes by itself

 // The aids of the rider and what they make of the horse, all smooth: the contact of each
 // rein (0 lost, .5 soft, 1 hard), the leg, his weight (-1 behind the movement, 1 before
 // it), then the horse: collected, on the forehand, hanging to a side, against the hand,
 // and how well the last leg aid met the stride.
 float reinL,reinR,leg,weight,frame,forehand,hang,against,beat; //157
 float aids; //166, 1: in this riding leg, reins and weight are the rider's own, 2: and each leg and each rein too
 // What he has set while riding: how long the reins are, -2 to 2, 0 as they are at rest and
 // above it shorter, and how far out of the saddle he sits, 0 deep to 3. Then his two legs,
 // what the horse steps aside, and how far he bends round the inner leg, all to the right.
 float rein,perch; //167
 float legL,legR,bend,drift,length,mood; //169
 // What there was to feel before he stopped or ran past: strides since his first doubt (-1 without
 // one) and how far from the fence that was, whether he wavers under the rider now, 0 to 1, and
 // what he doubts, order of Cause.
 float dressage[7]; //175, empty here: version 28 has its states there
 float since,from,wavers,doubts; //182
 // Seconds since he changed the gait and out of which one, and how near the canter is to dying
 // under a rider who does not carry it, 0 to 1. A leg brings it back.
 float changed,before,fades; //186
 // How well this jump came together, 0 to 1: distance, balance, power, and a rider who goes with him
 // and gives. It stands from the take-off on, and rings out after the landing.
 float together; //189
 // The same two reins as they are at this moment. His head goes forward and back once in every stride, and a hand that stays
 // where it is feels it come and go. What the picture shows is the contact over a whole stride, reinL and reinR.
 float pullL,pullR; //190
};
// One effort. All of it is fixed when the hind feet come under.
struct Arc{
 float quick; // onto a step the forelegs stay bent until they are over the edge, 0 to 1
 float push,fly,total,in,out,up;       // seconds, metres a second
 float worth;                          // seconds of full thrust that the push is worth
 float nose,tail,swing;                // trunk at take-off, at landing, and how fast it turns
 float foldF,foldH,timeF,timeH,receive;// legs, and height of the body when the first forefoot lands
 float lost;                           // metres that a solid fence took off his way
};
struct Traits{float power,scope,care,courage,temper,stamina,stride,trust;};
struct Bump{float height,pitch,roll,at,span;};
// Sitting down in front of a fence. Where each foot goes for it is fixed when
// he begins: metres along his line, from where his body was then.
struct Halt{float time,span,step,speed,brake,u,v,lift[4],down[4],to[4],from[4],vel[4],high[4],rise[4],wide[4],out[4],flex[4];int foot[4];};
struct World{
 State s;Traits t;Arc a;Report report[2];
 float anchor[4][2],hash,seed,grip,deep;
 Foot from[4],vel[4],before[4],splice[4],swing[4];
 float fromAt[4];              // phase or time at which a foot left its last contact
 int leg[4],bridge[4],span[4]; // leg: 0 on its way down, 1 stands, 2 flies
 int early,wasLead,wasBacking,wasGait;
 float oldU,oldV,oldYaw,oldGround;
 float bobFrom[2],bobVel[2],bobAt,bobSpan; // height and pitch carried over a change of clock
 float tuck[2];                // forefeet held up before a fence
 float plain[2],moving[2];     // height and pitch without bumps, and how fast they change
 float time,travelled,recover,finding; // seconds into the effort, metres of it, 1 to 0 after landing: for the pose, for the pace
 float base,slope;             // height of the ground where he left it, and how steep it was
 float asked,lengthen,under,tempo,backed,rear;
 float full,size,quick;              // length of a whole stride at this canter, and what part of it this one is
 float endTick,wait,stopRate;
 float calm,fright,spareCare,search,slide,rush,steerWas,turned; // see where they are used
 Bump bumps[3];                // dips of the body that are under way
 float shyAt,shySide,shyHow,buckAt,duck,duckAt,slipSide,slipHow,slipDue,slipAt,slipFar;
 int active,hit,crossed,planes,signal,backing,combo,slot,jumped,sinceLanding,strides;
 int chosen,rubbed,looked,ducked,duckWhy,landLead,slipFoot,emptied,prompted;
 float asks;                   // how far he has folded over this fence by his own will, 0 to 1
 int bends;                    // the word for a change came from a bend, not from the rider
 float brakes,braked;          // metres a second that the landing still takes from him in the country, and since when
 int pair,pairLast;float pairAt,pairSays; // which legs of the help have spoken in this stride, since when, and how much each says
 float first;                  // the first stride after the last fence, as a share of a whole one
 float wet,passes,toGrip,toDeep;
 float bites;                  // long studs in firm ground: the foot stops dead, 0 to 1
 int placed;                   // the ground differs from place to place
 float late;                   // share of a stride by which the forefeet come later after a landing
 float loose,wary;             // seconds that he has been hanging on, and how carefully the horse lands
 float even;                   // strides a second without that slow start
 float narrow,strike;          // hind feet nearer together, 0 to 1, and what is left of the slow start of a canter
 int held,smooth;              // waits for the beat to change between trot and canter, and has changed on it
 Halt halt;                    // the stop in front of a fence
 float sit,sitting;            // how far he sits down for it, and how fast that changes
 int again;                    // stopped here and not yet far enough away to come again
 int sour,sourWhy;             // the fence he will not jump, decided a stride before he sits down, and why
 float cut;                    // the depth of the fence he is over, where he jumps it
 float fromOn[4];              // height of the ground under each foot when he landed
 float over[4];                // how much of the clearance over a step each foot on its way takes, see Swing
 float sends,closes;           // how well his rider's own leg sends him on, and how much of it came in the last stride, 0 to 1
 float gathers;                // whether his rider has lately taken him back with his own hand, 0 to 1
 float drive,dull,tapped,holds;       // what the leg aids have built up, how deaf they made him, seconds since the last,
                               // and the hand as his pace feels it, slower than his balance
 float took,holding,crooked,apart,both; // both reins together, how long they have been held, and the side he is born with
 float tight,along;                                    // a hand that pulled as he left the ground, and how far the rider went with him over the fence
 float sat,sinceSeat,ahead,behind,heavyFore,heavyHind; // where the rider sits, how his fold failed, metres the legs hang for it
 float spring;                 // his flow as his back shows it: it never stops from one moment to the next
 float shun,slow;              // how he turns to get round a thing by himself, and the pace at which he still can
 horse::Horse body;            // what the aids push on and what carries them both, see world/horse.h
 float gives,holdsOn;           // with the leg ridden for him: how much of it is still the rider's own, 0 to 1, and for how long he has held it
 // What his riders have taught him, and the answer to it: how far he lies on a hand that does not let go, how light he
 // still is since it did, how long the hand has been open, taken and been given, the short leg, and what of each answer lasts.
 float lies,light,open,kept,gave,tapFor,tapHow,calmed,woken;
 float sets;                    // seconds left in which he sets off, after a leg out of a halt
 int carried,rounded;          // the body goes by itself now, and has begun a stride in this tick
 float pulse;                  // his short and his quick strides, as a share of those of the body
 float hand[2],press[2],rein,high; // the hands, how long each leg has pressed, the length of the reins and the seat, on their way
 float met,given,said;         // how much of this press came at the right moment, and all of it, and seconds since the page heard of it
 float pace;                   // his speed over the last stride
 float mood,aside,idea,ideaPace,ideaSide;             // what he has in mind in this stride: forwards or not, and to which side
 int stands;                    // he is asked to halt
 float spin,spinTo,pivot,urged; // turning on the spot: radians a second and those he is on his way to, how far behind his middle he turns round, and what is left of the inside leg
 int spins,sided;               // he steps round in this tick, and the legs that were put on for it, as bits: they mean that until they are off again
 float sidedFor;                // seconds that such a leg has been on
 float word;                   // the rider asks for the other lead with everything he has, seconds left
 float wavers,fears;             // how far he is in it, and how much of it one can feel coming, long before the last strides
 float unsure,leansTo;          // how much he doubts this fence in this stride, and to which side he would run past it
 float used;                   // how much of what the ground can hold his feet ask of it
 float swung;                  // how he turns, without the swing of each stride
 int struck;float thrown,turns; // legs that a solid fence has caught in this flight, 1 fore and 2 hind, and what that did to rider and horse
 rider::Rider man;             // the body of the rider, see world/rider.h
 float heave,went,drops;       // how the saddle moved in the last tick, up and ahead, and how hard he fell into it over this fence
 uint64_t strewn;              // a bit for each fence that has cost its four faults
 float fresh,woke;             // what is left of the fire after a landing, and how awake a careless horse is since he touched a pole
 float knock,taken;            // the hardest blow of a leg over this fence, m/s, and the speed that went into the poles
};
static_assert(sizeof(State)==192*4&&sizeof(Input)==44&&sizeof(Gate)==48&&sizeof(Event)==48&&sizeof(Report)==80);
static World world;
// A snapshot: the horse and his round, and behind them the fences that he is at, as long as they need.
static struct Kept:World{alignas(16) unsigned char fences[240<<10];}copybuf;
static World& w=world;static State& s=world.s;
// Neither standing nor going on: he steps back, or round.
int stepping(){return w.backing|w.spins<<1;}
static short hangs[64][4];static Gate gates[64],loadbuf[64];static int n;static over::Gate posts[64];static rider::Move felt; // what the saddle did in the last tick, for the bench
// A corner in the country: a point on one flag, -1 on the right one and 1 on the left one, and
// the full depth on the other. `spreads` is that depth. gates[i].depth is what he has to jump
// where he comes to it.
static float corners[64],spreads[64];
// What he remembers of a fence like this one with this rider: -1 it went badly, 0 nothing, 1 it always went well.
static float known[64];
float dreads(int i){return min(1.f,1.5f*max(0.f,-known[i]));}
static float downhill[64]; // from the fence to the landing
struct Pool{int gate;float from,to;}; // water behind a fence in the country, metres after its front
static Pool pools[2];
// Steps in the ground of the country: `Step` in content/courses.ts, which has the
// same sums. `fallAt` is how much lower than in front of it he lands behind each
// fence because of them, `Lie` which ground is meant.
struct Rise{float u,v,dx,dv,wide,high,face,flat,back;};
static Rise rises[16];static int risen;static float fallAt[64];
// How much there is to read at a fence in the country, 0 to 1: a narrow one, a corner, a
// step, a drop, a ditch, a second part close behind. A gallop leaves him no time for it.
static float puzzle[64];
enum Lie{Exact,Body,Swing};
static Event events[24];static int count;static Input input;
static Tuning tune;
// start u v yaw gait, mode, time allowed, -, strength spent, hash, version, eight traits, grip, deep, seed,
// two waters of three numbers, how wet the ground is, how many horses went round before, how many
// things stand in the ring, half its width and how far up its far rail stands (0: 44 and 59 m).
// The seventh is the number of steps in the ground
// From 32 on what the rider has chosen: the bit, -1 mild to 1 sharp, the leathers, -1 long to
// 1 short, spurs 0 to 2, studs 0 to 2, and the notches of reins and seat he sets out with.
// 36: 1 when he shows his nature, see `Nature`. A ride from before it was there has 0.
static float settings[48];
// Hedges, tables and tubs of flowers: where, how big, and whether he ever minded it.
struct Thing{float u,v,r,met;};
static Thing things[640];static int stood;static float half,farRail;constexpr float gateEnd=59;
float railAt(float v){return v>0?farRail:gateEnd;}

void emit(int type,int id=-1,float value=0,int foot=-1,int plane=-1,float u=0,float v=0,int cause=0,float side=0,int report=-1){
 if(count<24)events[count++]={s.tick,(float)type,(float)id,value,(float)foot,(float)plane,u,v,(float)cause,side,(float)report,0};
}
// A number from 0 to 1 that belongs to this ride and this fence.
float chance(int i,int salt){
 uint32_t h=uint32_t(w.seed)*2654435761u^uint32_t(i+1)*73856093u^uint32_t(salt+1)*19349663u;
 h^=h>>15;h*=0x2c1b3c6du;h^=h>>12;h*=0x297a2d39u;h^=h>>15;
 return (h&0xffffff)/16777216.f;
}
// Exact: where a hoof stands. Body: his trunk is over the edge for as long as he
// stands before and behind it, so he goes up it like a ramp. Swing: a hoof that is on
// its way is high enough before it comes to the edge, and does not cut it.
constexpr float bodyLead=.75f,swingLead=1.1f;
float raised(float u,float v,Lie how=Exact){
 float sum=0;
 for(int i=0;i<risen;i++){
  const Rise&q=rises[i];const float x=u-q.u,y=v-q.v,a=x*q.dx+y*q.dv,b=fabsf(x*q.dv-y*q.dx),fall=1.5f*fabsf(q.high)+.3f,end=q.face+q.flat+q.back;
  const float from=how==Body?-bodyLead:how==Swing?(q.high>0?-swingLead:q.face):0,to=how==Body?q.face+bodyLead:how==Swing?(q.high>0?0:q.face+swingLead):q.face;
  if(a<=from||a>=end||b>=q.wide*.5f+fall)continue;
  const float up=min(1.f,(a-from)/(to-from)),down=min(1.f,(end-a)/q.back),side=min(1.f,(q.wide*.5f+fall-b)/fall);
  sum+=q.high*(how==Exact?up:up*up*(3-2*up))*down*down*(3-2*down)*side*side*(3-2*side);
 }
 return sum;
}
float hills(float x,float y){return s.mode==2?2.7f*sinf(x*.016f)*cosf(y*.011f)+1.9f*sinf(y*.022f)+.43f*sinf((x+y)*.045f):0;}
float terrain(float x,float y){return hills(x,y)+raised(x,y);}
float bearing(float x,float y){return hills(x,y)+raised(x,y,Body);} // the ground that carries his trunk
float along(const Gate&g,float u,float v){return (u-g.u)*g.dx+(v-g.v)*g.dv;}
float across(const Gate&g,float u,float v){return (u-g.u)*g.dv-(v-g.v)*g.dx;}
float deepAt(int i,float side){return spreads[i]*(1-fabsf(corners[i])*clamp(.5f-(corners[i]<0?-1:1)*side/gates[i].width));}
bool wet(const Gate&g){return g.kind==Water||g.kind==Ditch;}
float cross(const Gate&g,float u,float v,float a,float b){
 float d=along(g,u,v),e=along(g,a,b);
 if(d>=0||e<0||d==e)return -1;
 float t=d/(d-e);return fabsf(across(g,u+t*(a-u),v+t*(b-v)))<=g.width*.5f?t:-1;
}

void shake(float amount,int cause,float side,bool holds=false);
float sign(float x);
// ---- Judges --------------------------------------------------------------
float overtime(float t,float allowed,int mode){
 float excess=max(0.f,roundf(t*100)/100-allowed);
 return mode==2?.4f*ceilf(excess):ceilf(excess); // one for each second begun, as in the sport since 2022
}
void end(int code,float when){
 s.status=code;w.endTick=when;
 s.elapsed=s.start<0?0:(when-s.start)*dt;
 float late=overtime(s.elapsed,s.limit,(int)s.mode);
 if(late){s.penalty+=late;emit(TimeFaults,-1,late);}
 emit(code==1?Finish:Out,s.next,s.penalty);
}
void upset(float keeps);
void fault(int i,int kind,float amount,int foot=-1,int plane=-1,int cause=0,float side=0){
 upset(kind==Refusal?0:.4f);
 s.penalty+=amount;emit(kind,i,amount,foot,plane,0,0,cause,side);
}
// The fence stands again.
void builds(int i){s.rails[i]=0;w.strewn&=~(1ull<<i);doors::mend(i);}
// The step down from a bank.
bool downs(const Gate&g){return g.kind==Edge&&g.h<=.05f&&g.part>=2;}
void lead(int i){ // back to the first part of a combination
 // Who stands on top of a bank is asked again for the step down, as the rules allow: from there no way leads back.
 if(downs(gates[i]))return;
 if(gates[i].part>=2){
  while(s.next>1&&gates[int(s.next)].part>=2)s.next--;
  while(s.next>1&&gates[int(s.next)].alt)s.next--; // not to the first fence of the way round
  for(int j=s.next;j<=i;j++)builds(j);
 }
}
constexpr float restAt=1.30f; // metres from his middle to the rail when he stands before it
constexpr float closest=1.0f; // and when he walks up to it once more
void sitDown();
// Only the next fence can be refused. A stop before any other costs him nothing but the time.
void refuse(int i,int cause=0,float side=0,bool counts=false){
 if(w.wait>0)return;
 // Nor does a later part of it that he only comes past on his way back to the first.
 const Gate&asked=gates[int(s.next)];counts=counts||s.start<0||(gates[i].number==asked.number&&(gates[i].alt>0||gates[i].part<=asked.part));
 s.request=0;w.asked=-1;w.backing=0;w.combo=0;w.size=1;w.duck=0;w.backed=0;w.sour=0;s.will=1;
 if(side==0){
  w.wait=1.1f;s.target=0;
  w.stopRate=clamp(s.speed*s.speed/(2.f*max(.36f,s.dist-1.05f)),4.8f,24.f);
  if(!(w.jumped&&w.strides==0))sitDown(),w.again=i;
 }else{w.wait=.35f;s.target=2;w.stopRate=2.5f;}
 const int nth=counts?++s.refusals:0;
 fault(i,Refusal,!counts?0:s.mode==2?(nth==1?20:40):4,-1,-1,cause,side);
 if(counts)lead(i);
 s.trust=max(0.f,s.trust-.05f);
 if(nth>=(s.mode==2?3:2))end(2,s.tick);
 else if(side==0)shake(tune.seatStop*(.35f+.09f*s.speed),cause,0);
}
// He will not. Straight in front of the fence he stops. Where the way past it
// is shorter than the way to a halt, he ducks out.
bool room(const Gate&g,float align){
 const float point=corners[&g-gates]; // beside the point of a corner the way past it is short
 const float easy=ease(.97f,.80f,align)+1.2f*ease(.12f*g.width,.42f*g.width,fabsf(s.offset))+.5f*ease(4.f,2.6f,g.width)+.3f*ease(2.6f,1.6f,g.width)
  +1.1f*fabsf(point)*ease(-.05f*g.width,.35f*g.width,-sign(point)*s.offset)+.2f*w.t.temper;
 return easy>.62f&&s.dist>3.f+.5f*(g.width*.5f-fabsf(s.offset));
}
void balk(int i,float align,int cause){
 const Gate&g=gates[i];
 const float drift=w.leansTo!=0?w.leansTo:sinf(s.yaw)*g.dv-cosf(s.yaw)*g.dx; // to which side he already goes
 if(room(g,align)){
  w.duck=fabsf(s.offset)>(w.leansTo!=0?.3f:.12f)*g.width?sign(s.offset):sign(drift);
  w.duckAt=0;w.ducked=i;w.duckWhy=cause?cause:int(Line);w.asked=-1;
  emit(RunOut,i,0,-1,-1,0,0,cause,w.duck);
  shake(tune.seatStop*.4f,cause,-w.duck);
  return;
 }
 refuse(i,cause);
}

// ---- The arc -------------------------------------------------------------
// Where the feet stand under the body, forward of its middle.
constexpr float foreHome=.699f,hindHome=-.805f,wide=.167f,close=.125f;
// Half the distance between two feet. Behind he goes narrower than in front,
// except at the walk.
float beside(int i){return i%2?wide:mix(wide,close,w.narrow);}
// Share of the stride for which a foot stands at the canter. The faster, the
// shorter (docs/gaits.md, sources B and E).
float contact(float speed){
 static const float at[]={4.4f,5.8f,7.f,10.f,13.f},duty[]={.47f,.40f,.31f,.265f,.235f};
 if(speed<=at[0])return duty[0];
 for(int k=1;k<5;k++)if(speed<at[k])return mix(duty[k-1],duty[k],(speed-at[k-1])/(at[k]-at[k-1]));
 return duty[4];
}
constexpr float sweep=1.40f; // the longest way a standing foot goes back under the body
// Strides a second. Walk and trot get quicker and longer together.
float cadence(int gait,float speed){
 if(gait<3)return gait==0?0:gait==1?.78f*(.5f+.5f*speed/1.5f):1.32f*(.65f+.35f*speed/3.3f);
 return tune.cadence*(1-tune.strideLong*(w.t.stride-.5f))*(1+.176f*ease(7.1f,9.5f,speed));
}
// While he crosses a rail the folded feet are here.
constexpr float foreFolded=.50f,hindFolded=-1.33f,shoulder=.57f,croup=.71f;
constexpr float sole=.046f,lower=.11f; // hoof over the pole, front rail below the back one

float railOf(const Gate&g,int plane){return wet(g)?0:g.h-(plane==0&&g.depth>.01f&&g.kind==Pole?lower:0);}
int railsOf(const Gate&g){return g.kind==Edge?g.h>0:g.depth>.01f?2:1;}

// Metres the body has moved since the hind feet came under.
float travel(const Arc&a,float t){
 if(t>=a.push)return a.push*.5f*(a.in+a.out)+a.out*(t-a.push)+a.lost;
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
// The forehand is on its way up when the hind feet come under.
constexpr float rear=.13f,rearing=1.15f; // rad, rad a second
float tilt(const Arc&a,float t){
 return t<a.push?hermite(rear,rearing,a.nose,a.swing,a.push,t):hermite(a.nose,a.swing,-a.tail,a.swing*1.15f,a.fly,t-a.push);
}
float whenAt(const Arc&a,float metres){
 float half=a.push*.5f*(a.in+a.out);
 if(metres>=half)return a.push+(metres-half)/a.out;
 return max(0.f,a.push*metres/half); // the speed changes by a few per cent only
}
// How he comes down on ground that lies `drop` metres lower. Onto a step he lands
// with his forehand still up and his forelegs bent, and the hind legs follow. Down
// from one he comes steeper.
void meet(Arc&a,float drop){
 const float higher=max(0.f,-drop-.2f),lower=max(0.f,drop-.2f);
 a.quick=ease(0,.4f,higher);
 a.tail=.68f*a.nose-min(.70f,.95f*higher)+min(.26f,.22f*lower);
 a.receive=.12f+shoulder*sinf(a.tail)*.62f-min(.36f,.50f*higher);
}
// Everything that follows from the speed upwards.
void shape(Arc&a,float drop=0){
 a.nose=.80f*atanf(a.up/max(2.f,a.out));
 meet(a,drop);
 float rise=.5f*a.push*a.up-a.receive+drop;
 a.fly=(a.up+sqrtf(max(.04f,a.up*a.up+2*g0*rise)))/g0;
 a.total=a.push+a.fly;
 a.swing=-.72f*(a.nose+a.tail)/a.fly;
}
constexpr float landPhase=.43f; // where in the stride he is when the first forefoot touches down
constexpr float early=.17f; // the forefeet have left the ground this long before the push
float foreFold(const Arc&a,float t,float ahead){
 return a.foldF*ease(0,a.timeF,t+ahead)*(1-ease(a.total-mix(.30f,.16f,a.quick),a.total-mix(.04f,.01f,a.quick),t));
}
float hindFold(const Arc&a,float t){
 return a.foldH*ease(a.push-.02f,a.push+a.timeH,t)*(1-.5f*ease(a.total-.07f,a.total+.12f,t));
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
// Onto a step: his forefeet have to be over the edge when they come to it, and come
// down behind it. They open for the landing already on the way there, as in flying().
float needStep(const Arc&a,const Gate&g,float D,float align,float air){
 float t=whenAt(a,D/align-.6f),fold=0,open=0;
 for(int k=0;k<4;k++){
  fold=foreFold(a,t,early)/max(.1f,a.foldF);open=ease(a.total-mix(.24f,.13f,a.quick),a.total-.01f,t);
  t=whenAt(a,D/align-mix(foreHome-.02f,foreFolded,fold)-.05f*open);
 }
 const float hang=a.receive-shoulder*sinf(a.tail),f=max(0.f,t-a.push);
 const float over=(g.h+sole+air-shoulder*sinf(tilt(a,t))-a.foldF*fold+open*hang+.5f*g0*f*f)/max(.004f,reachUp(a,t));
 const float down=whenAt(a,D/align+.38f-foreHome),h=max(0.f,down-a.push);
 return max(over,(a.receive+g.h+.5f*g0*h*h)/max(.004f,reachUp(a,down)));
}
bool drop(const Gate&g){return g.kind==Edge&&g.h<=0;}
float usual(const Gate&g){return drop(g)?.75f:wet(g)?2.35f:tune.habit+tune.habitRise*(g.h-1);}
// A first idea of the jump at this speed: the arc a fit horse would make.
Arc idea(const Gate&g,float speed,float under){
 Arc a{};const float high=clamp((g.h-.85f)/.8f,0,1.5f);
 // Over a spread he keeps his speed and leaves his hind legs out longer.
 const float spread=wet(g)?0:clamp(g.depth/1.5f)*(.4f+1.2f*w.t.scope);
 a.up=usual(g);a.in=speed;a.out=speed*(1-tune.rockBack*max(0.f,a.up-1.9f)*(1-.7f*spread));
 // Going up a step costs him pace, whatever he does.
 if(g.kind==Edge)a.out=speed*(1-.17f*g.h);
 const float back=hindHome+tune.sweepEnd+tune.underReach*under,mean=max(1.f,.5f*(a.in+a.out));
 a.push=min(.28f,(back+.5f*min(sweep,contact(speed)*speed/cadence(3,speed)))/mean);
 // The longer he stands, the softer he pushes. What he can give is the same as
 // that of a hard push over .29 of a stride.
 a.worth=min(tune.pushMost,(back+.5f*min(1.21f,.29f*speed/tune.cadence))/mean);
 a.foldF=tune.foldFore+tune.foldForeHigh*high;a.foldH=tune.foldHind+tune.foldHindHigh*high+tune.scopeFold*spread;
 if(drop(g)){a.foldF*=.45f;a.foldH*=.45f;}
 a.timeF=tune.foldTime;a.timeH=tune.foldTimeHind;
 shape(a,g.kind==Edge?-g.h:0);
 return a;
}
// The best spot is where he needs the least push. Closer the forehand is late,
// farther off the hind feet come down on the rail. It lies a little on the far
// side, because there the gap closes more slowly.
float bestSpot(const Gate&g,float speed,float align){
 const Arc a=idea(g,speed,1);
 if(wet(g))return a.push*a.in+.42f;
 if(drop(g))return .92f+.045f*speed;
 const float bias=.08f+.42f*clamp(g.depth/1.5f);
 const auto cost=[&](float D){return g.kind==Edge?needStep(a,g,D,align,.08f):max(needFore(a,g,D,align,.08f)+bias,needHind(a,g,D,align,.08f));};
 float lo=1.f,hi=3.6f,c=lo+.381966f*(hi-lo),d=hi-.381966f*(hi-lo),at=cost(c),then=cost(d);
 for(int i=0;i<15;i++){
  if(at<then){hi=d;d=c;then=at;c=lo+.381966f*(hi-lo);at=cost(c);}
  else{lo=c;c=d;at=then;d=hi-.381966f*(hi-lo);then=cost(d);}
 }
 // Over a low fence there is room behind it: he likes to leave the ground a little sooner.
 return .5f*(lo+hi)+tune.spotLow*clamp((1.42f-g.h)/.32f,0,1.2f)*clamp(1-1.4f*g.depth);
}

// ---- The aid -------------------------------------------------------------
// What the aid is worth when the hind feet come under after this many seconds.
float worth(float early){
 if(early<0)return tune.underSelf;
 float late=tune.underSelf+(1-tune.underSelf)*ease(0,tune.aidRise,early);
 return late*(1-.55f*ease(0,1,(early-tune.aidHold)/tune.aidFade));
}
int eyeLevel(){return input.assist%3;}
// 0 take-off and leg, 1 balance and hand, 2 seat and fold. What the game rides itself it rides
// well, not perfectly.
bool helps(int bit){return (input.assist/3)>>bit&1;}

// ---- The rider -----------------------------------------------------------
float sign(float x){return x<0?-1:1;}
void bump(float height,float pitch,float roll,float seconds){
 // A slip can come before the stumble ahead of it is over. Both go on to their end.
 for(Bump&b:w.bumps)if(b.span<=0){b={height,pitch,roll,0,seconds};return;}
}
void fall(int cause,float side){
 if(s.down>0)return;
 s.down=dt;s.downSide=side;s.request=0;w.asked=-1;
 emit(RiderFall,-1,1,-1,-1,0,0,cause,side);
}
// He is thrown about. Whether a stirrup goes, or he does, follows from what is
// left of his balance.
void shake(float amount,int cause,float side,bool holds){
 if(s.down>0||amount<=0)return;
 amount*=(1+.3f*(s.irons>0))*(1+.6f*(1-s.seat)); // who sits loosely is thrown more
 // Short leathers carry him over a fence. On the flat a long leg lies round the horse and holds.
 amount*=1+settings[33]*(s.air>=0||holds||w.sinceSeat<.5f?-tune.leatherOver:tune.leatherFlat);
 if(side==0)side=chance(int(s.tick),7)<.5f?-1:1;
 // Nobody falls out of a clear sky. Until he has hung on with a stirrup gone for
 // a while, he gets hold of the mane. After that the next one can throw him.
 const bool ripe=s.irons>0&&w.loose>1.2f;
#if RIDE>36
 const float leant=s.lean,sat=s.seat; // how he sat before it, for the picture: a hard one leaves nothing of that behind
#else
 const float leant=0,sat=0;
#endif
 s.seat=max(helps(2)?.14f:holds?.03f:ripe?0:.05f,s.seat-amount);
 s.lean=clamp(s.lean+side*amount*1.7f,-1,1);
 if(amount>.13f)emit(Unseated,-1,clamp(amount*1.7f),-1,-1,leant,sat,cause,side);
 const int iron=side<0?1:2;
 if(s.seat<tune.ironSeat&&!(int(s.irons)&iron)&&amount>.08f){
  s.irons=int(s.irons)|iron;w.search=0;emit(StirrupLost,-1,1,-1,-1,0,0,cause,side);
 }
 if(s.seat<=.02f&&!holds)fall(cause,side);
}
// A few quiet strides and he sits again.
void sit(){
 w.loose=s.seat<.38f?w.loose+dt:s.seat>.6f?0:w.loose;
 const float quiet=1-.8f*clamp(fabsf(s.turn*s.speed)/6);
 s.seat+=dt*tune.seatBack*quiet*(s.irons>0?.55f:1)*(1-s.seat);
 s.lean=follow(s.lean,.10f*s.steer*clamp(s.speed/6),.9f);
 if(s.irons>0&&s.air<0&&s.seat>.5f){
  w.search+=dt*quiet;
  if(w.search>tune.ironBack){
   const int iron=int(s.irons)&1?1:2;
   s.irons=int(s.irons)&~iron;w.search=0;emit(StirrupFound,-1,1,-1,-1,0,0,0,iron==1?-1:1);
  }
 }
}
// How much of an aid arrives.
float firm(){return (.45f+.55f*ease(.05f,.65f,s.seat))*(s.irons==3?.75f:s.irons>0?.88f:1);}
// Fence after fence from a good spot, in balance and without a touch, and he loosens:
// more spring in the canter, more room in the turns, more courage and a little more
// height. One bad fence takes most of it away. Nothing shows it but the horse.
void upset(float keeps){s.flow*=keeps;}
#if RIDE>36
// Whether he finds his feet is up to them: world/saves.h. How hard a stumble of the hardest kind is there: newton seconds
// against the leg, and how fast his nose goes down; and what studs add to the friction.
static float hard[3]={56,1.8f,.1f};
float slope();
// How he sits: the faster, the lighter. In a stumble it is his weight that the horse has to carry up again, or that stays behind.
static saves::Sits astride(){
 const float rises=clamp(.25f+.07f*(s.speed-4)-.25f*s.collect,0,.9f),ahead=clamp(w.man.ahead,-.25f,.25f);
 return {s.seat,rises,.05f+.5f*rises+1.2f*ahead,max(0.f,-.4f*ahead),12+40*s.collect,int(s.irons)};
}
void trips(int limb,float back,float dives,float slides){
 if(s.down>0||s.status||s.speed<2.5f||saves::open())return;
 saves::trips({s.speed,s.turn,slope(),s.phase,int(s.surface),w.wet,hard[2]*settings[35],back,dives,0,slides,int(s.gait),int(s.lead),limb,sq(1-s.tank)},astride());
}
#endif
void stumble(float how,int limb,int cause){
 upset(.35f);
 emit(Stumble,-1,how,limb,-1,0,0,cause);
 s.balance=max(.12f,s.balance-.35f*how);s.imp*=1-.35f*how;w.turned=how; // see ride() for the pace it costs
 bump(-.15f*how,-.19f*how,0,.34f+.5f*how);
 shake(tune.seatTrip*how,cause,0);
#if RIDE>36
 trips(limb,hard[0]*how,hard[1]*how,0);
#endif
}

void tell();
// ---- His say -------------------------------------------------------------
// How much a fence frightens him before anybody rides at it.
float fright(int i){
 const Gate&g=gates[i];const bool splash=pools[0].gate==i||pools[1].gate==i;
 const float odd=.08f+.72f*sq(chance(i,2))+(wet(g)||splash?.34f:0)+(g.kind==Bank||g.kind==Edge?.12f:0)+.42f*ease(.3f,1.7f,fallAt[i])+(g.width<3.5f?.12f:0)+(i==1?.06f:0)+tune.knownFear*dreads(i);
 return clamp(odd*tune.look*(1.15f-.75f*w.t.courage-.35f*s.trust)-.12f);
}
struct Doubt{float sum;int cause;};
// Over a pole on the ground he goes at any pace and from any distance.
Doubt doubts(const Gate&g,float high,float off,float align){
 // Far away the rider still has time to bring him to the middle. What counts is where he goes, and
 // where he is: a nose that points past the flag for a moment is no way past it yet.
 const float beside=w.carried?fabsf(.55f*s.offset+.45f*across(g,s.u,s.v))*(1-.75f*ease(5.f,17.f,s.dist)):fabsf(s.offset);
 const float skinny=ease(4.2f,2.4f,g.width);
 const float part[]={tune.doubtHigh*ease(.86f,1.35f,high),tune.doubtSpot*ease(.55f,1.8f,fabsf(off)),
  tune.doubtLine*(ease(.96f,.62f,align)+(.6f+.5f*skinny+.4f*ease(2.4f,1.6f,g.width))*ease(g.width*.24f,g.width*.5f,beside)),
  tune.doubtSlow*ease(4.7f,3.4f,s.speed),tune.doubtLook*s.lookHow*(1+tune.knownDoubt*dreads(int(&g-gates))),
  tune.doubtFast*puzzle[&g-gates]*ease(6.9f,9.3f,s.speed)};
 static const int names[]={Height,Distance,Line,Slow,Sight,Fast};
 // A fence that has always gone well with this rider is an old friend.
 const float old=1-tune.knownLike*max(0.f,known[&g-gates]);
 float sum=0;int most=0;
 for(int k=0;k<6;k++){sum+=part[k];if(part[k]>part[most])most=k;}
 sum*=old;
 if(!wet(g)&&g.kind!=Bank&&g.kind!=Edge)sum*=ease(.2f,.7f,g.h);
 return {sum,sum<.04f?0:names[most]==Sight&&s.trust<.4f?int(Trust):names[most]};
}
// The first stride after a fence is short, because he still finds his feet, and
// the last one before it too, because his hind legs come under. The one between
// is a little longer. The higher the fence, the shorter all three. A spread wants
// him to come on.
float above(const Gate&g){return clamp(g.h-1.25f,-.35f,.4f);}
float lastPart(const Gate&g){return 1-(wet(g)?.12f:clamp(tune.lastShort+tune.lastHigh*above(g)-tune.lastWide*g.depth,.03f,.36f));}
float longPart(const Gate&g){return 1+tune.longBefore*(1+(wet(g)?0:.8f*g.depth-1.2f*above(g)));}
float firstPart(const Gate&g){return 1-(wet(g)?tune.firstShort:tune.firstShort+tune.firstHigh*above(g)-tune.firstWide*g.depth);}
// In the country he steadies himself by this much on the way to a fence.
float check(float left){return tune.ownCheck*(1-.6f*s.heat*w.t.temper)*(1-.5f*max(0.f,s.pace))*ease(5.5f,2.f,left);}
struct Ahead{float now;int k;float miss;}; // metres to the end of this stride, whole strides after it, miss then
Ahead ahead(float way,const Gate&g){
 const bool landed=w.strides==0&&w.jumped;
 const float st=max(.1f,w.full),now=(1-s.phase)*st*(landed?.57f:w.size),x=way-now;
 const float one=1-lastPart(g)+(landed?1-w.first:0); // so much shorter are the strides to come, in strides
 float more=one+1-longPart(g);
 int k=max(2,(int)roundf(x/st+more));
 if(s.mode==2&&s.target>3&&!w.carried){
  // The strides to come are shorter than this one. A good eye counts that in.
  const float here=check(k+now/st);
  for(int j=0;j<min(k,6);j++)more+=max(0.f,check(j+.5f)-here);
  k=max(2,(int)roundf(x/st+more));
 }
 Ahead best{now,k,x-(k-more)*st};
 const float single=x-(1-one)*st;
 if(fabsf(single)<fabsf(best.miss))best={now,1,single};
 if(fabsf(x)<fabsf(best.miss))best={now,0,x};
 return best;
}
// What sets one horse apart from the others so far that a rider knows him after three fences.
// Everything here is nought for the common horse and begins well away from the middle.
//  hot      runs on behind a fence, and boils when a leg goes on or a hand holds him for long
//  lazy     lets a weak leg pass and stops cantering on his own. A leg that means it gets him
//  shy      looks at everything until his rider has brought him well to a few fences
//  careless leaves his legs hanging, and is awake for the next fences once he has touched a pole
//  large, small  the canter covers more ground than anybody expects, or less
constexpr float closesRound=.06f; // metres
struct Nature{float hot,lazy,shy,careless,large,small;};
Nature nature(){
 const float on=settings[36];if(!on)return {};
 return {on*ease(.64f,.90f,w.t.temper),on*ease(.17f,.07f,w.t.temper),on*ease(.42f,.26f,w.t.courage)*ease(.80f,.92f,w.t.care),
  on*ease(.44f,.34f,w.t.care),on*ease(.78f,.88f,w.t.stride),on*ease(.34f,.24f,w.t.stride)};
}
// In tune with the leg, light in the hand and upright in the turns: what a rider has made of him, 0 to 1. Such a horse
// carries himself, so he comes to a fence rounder and folds more over it. For the others see taught().
float wellRidden(){return (max(0.f,settings[38])+max(0.f,settings[39])+max(0.f,settings[40]))/3;}
float boldness(float asked){
 return .05f*wellRidden()+tune.boldBase+tune.boldCourage*w.t.courage+tune.boldTrust*s.trust+tune.boldPower*(helps(0)?max(.9f,s.imp):s.imp)+.10f*s.flow+firm()*(tune.boldLeg*max(0.f,s.pace)+tune.boldAsk*asked)-.10f*(1-s.seat);
}

// ---- Take-off ------------------------------------------------------------
// He runs uphill already, or down, and the jump comes on top of that. So all of
// it is measured from the slope he stands on, drawn on as a straight line.
float slope(){
 if(s.mode!=2)return 0;
 const float dx=.8f*sinf(s.yaw),dz=.8f*cosf(s.yaw);
 return (hills(s.u+dx,s.v+dz)-hills(s.u-dx,s.v-dz))/1.6f;
}
float hump(const Gate&g){return s.mode==2?terrain(g.u,g.v)-s.ground-slope()*s.dist:0;} // how far the fence stands above that line
// Acceleration upwards that the quarters can give over the push.
float full(){return mix(tune.thrustLow,tune.thrustHigh,w.t.power)*(s.mode==2?tune.fieldThrust:1);}
float thrust(){
 float a=full();
 a*=mix(tune.thrustEmpty,1,s.imp)*mix(tune.thrustTipped,1,s.balance);
 a*=1-tune.thrustBend*ease(.15f,.9f,fabsf(s.turn));
 return a*(1+tune.flowPower*s.flow)*(1-tune.thrustTired*sq(1-s.tank))*(1-tune.thrustSlip*(1-s.grip)-tune.thrustDeep*w.deep)*(1-.12f*(1-s.seat));
}
// The forelegs turn some of a high speed upwards, like a pole vaulter's pole.
float vault(float speed){return tune.vault*max(0.f,speed-6.4f);}
float needs(const Arc&a,int i,float D,float align,float air){
 const Gate&g=gates[i];
 return drop(g)?0:wet(g)?needWide(a,g,D,align):g.kind==Edge?needStep(a,g,D,align,air):max(needFore(a,g,D,align,air),needHind(a,g,D,align,air));
}
void launch(int i,float off,float align,float will,int why){
 if(w.jumped)tell();
 const Gate&g=gates[i];Arc&a=w.a;
 const float aid=w.asked,under=worth(aid)*(w.backed>0?.75f:1);
 const Nature is=nature();const float own=clamp(w.t.care+is.careless*(.62f*w.woke-.24f));
 a=idea(g,s.speed,under);
 // Off the spot he reaches out or rocks back, as far as his scope goes.
 const float scope=.6f+.8f*w.t.scope;
 // Too close he sits down and goes up instead of ahead, as well as his balance lets him. Who has
 // brought it about with his own reins has a horse in front of him that does more with it.
 const float poised=ease(.55f,.85f,s.balance),his=helps(1)?0:poised;
 a.out=mix(a.out,s.speed,.7f*ease(0,1,off/scope))-s.speed*(tune.rocks*(.6f+.6f*poised)+.04f*his)*ease(0,-.9f,off);
 const float tuck=tune.foldCare*(own-.5f)-tune.foldTipped*sq(1-s.balance)-.05f*(1-s.tank);
 // Who is full and in balance folds his legs over a high fence, an empty horse hangs them.
 const float folds=tune.foldFull*(.3f+.7f*clamp(g.h-.85f))*(.75f*(s.imp-.62f)+.25f*(s.balance-.75f));
 // The leg that closes in the last stride keeps his hind legs under him: he rounds himself, and folds more.
 const float follows=closesRound*w.closes+.035f*wellRidden();
 a.foldF+=tuck+folds+follows;a.foldH+=tuck+folds+follows;
 const float air=mix(tune.marginLow,tune.marginHigh,own)+tune.flowAir*s.flow+hump(g);
 const float half=1-tune.halfHeart*ease(.28f,0,will);
 // Whoever folds before he goes lies on the shoulders that have to come up, and a hand that
 // still holds keeps the head from going out.
 w.tight=settings[36]>0&&!helps(1)&&!helps(2)?ease(.50f,.95f,w.took):0;w.along=w.asks=0;w.ahead=helps(2)?.06f:clamp((w.sat-.30f)/.6f);w.behind=w.heavyFore=w.heavyHind=0;
 const float can=thrust()*half*a.worth*(1-tune.foldEarly*w.ahead-(helps(1)?0:.05f*w.took))+vault(s.speed);
 const float least=usual(g)-.16f+.25f*own;
 w.base=s.ground;w.slope=slope();
 float need=least,extra=0;
 for(int k=0;k<4;k++){
  // He knows the usual jump well and judges the unusual one only in part.
  const float plain=needs(a,i,s.dist-off,align,air),real=needs(a,i,s.dist,align,air);
  // Far below his limit he has the time and the power to improvise.
  const float read=mix(tune.readLow,tune.readHigh,w.t.scope)+(1-mix(tune.readLow,tune.readHigh,w.t.scope))*tune.readOwn*his,spare=ease(1.f,.74f,plain/max(.1f,can));
  need=max(least,plain+(read+(1-read)*tune.readSpare*spare)*(real-plain));
  a.up=softmin(need,can,.3f);
  // A careful horse finds a little more when the rider got it wrong. Not twice.
  const float gap=need-a.up-.12f;
  extra=clamp(gap,0,w.spareCare*tune.save*ease(.5f,.95f,own)*(.4f+.6f*s.balance));
  a.up+=extra;
  // He lands on whatever ground lies there.
  float far=travel(a,a.total)+.6f;
  if(g.kind==Edge)far=max(far,s.dist+g.depth/align+.2f); // never on the near side of the edge
  shape(a,k||g.kind==Edge?w.base+w.slope*far-terrain(s.u+sinf(s.yaw)*far,s.v+cosf(s.yaw)*far):0);
 }
 w.spareCare=max(0.f,w.spareCare-extra*3.2f);
 s.can=can;s.need=need;s.under=under;s.push=a.push;s.off=off;s.will=will;
 s.together=s.gait<3?0:ease(.60f,.03f,fabsf(off))*ease(.56f,.94f,s.balance)*ease(helps(0)?.35f:.50f,.87f,s.imp)*ease(.30f,0,w.ahead);

 Report&r=w.report[w.slot];r={};
 r.index=i;r.off=off;r.call=off<-.35f?0:off>.45f?2:1;
 r.forward=a.out;r.up=a.up;r.fore=r.hind=9;r.saved=extra>.07f;
 r.impulsion=s.imp;r.balance=s.balance;r.aid=aid<0?-9:aid;r.strides=w.strides;
 r.peak=.5f*a.push*a.up+a.up*a.up/(2*g0);
 r.top=travel(a,a.push+a.up/g0)-s.dist-.5f*g.depth/align;
 // The largest single loss against a good jump, in metres a second.
 const Arc good=idea(g,s.speed,1);
 const float best=needs(good,i,s.dist-off,align,air),full=::full()*a.worth;
 float loss[16]={};
 // Over water every metre from the far edge has to be flown, and pace is what carries him.
 const bool water=wet(g);const float metre=.5f*g0/max(4.f,a.out);
 loss[Distance]=water?metre*max(0.f,off):max(0.f,need-max(best,usual(g)));
 loss[Impulsion]=full*(1-tune.thrustEmpty)*max(0.f,.8f-s.imp);
 loss[Balance]=full*(1-tune.thrustTipped)*max(0.f,.9f-s.balance)*2;
 loss[Line]=1.2f*(1-align)+full*tune.thrustBend*ease(.15f,.9f,fabsf(s.turn));
 loss[Fast]=water?0:full*max(0.f,s.speed-6.4f)*.12f-vault(s.speed);
 loss[Slow]=max(0.f,(water?6.4f:5.3f)-s.speed)*(water?.55f*metre:.45f);
 loss[Tired]=full*tune.thrustTired*sq(1-s.tank);
 loss[Aid]=full*.17f*max(0.f,.9f-under);
 loss[Ground]=full*(tune.thrustSlip*(1-s.grip)+tune.thrustDeep*w.deep);
 loss[Height]=max(0.f,best-full*.95f);
 loss[Rider]=full*.12f*(1-s.seat);
 if(why)loss[why]+=full*(1-half);
 int c=0;for(int k=1;k<16;k++)if(loss[k]>loss[c]&&loss[k]>.05f)c=k;
 r.cause=c;

 s.air=0;s.launch=s.speed;s.effort=0;s.flight=a.total;
 s.danger=clamp(-1.2f*tuck,0,.3f);
 // Out of a trot he pushes off from the hind foot that is under him.
 if(s.gait<3)s.lead=s.foot[0].x>s.foot[2].x?1:-1;
 const bool right=s.lead>0;
 for(int k=0;k<4;k++){
  // The feet were measured a tick ago. Carry them on to this one.
  const Foot f=s.foot[k],v=w.vel[k];
  w.from[k]={f.x+v.x*dt,f.y+v.y*dt+w.oldGround-w.base-w.slope*f.x,f.z+v.z*dt,max(0.f,f.flex+v.flex*dt)};
  w.leg[k]=k%2?2:0;w.fromAt[k]=0;
 }
 w.leg[right?0:2]=1; // the trailing hind foot comes down now
 w.time=0;w.travelled=0;w.landLead=s.lead;
 for(int k=0;k<2;k++){w.bobVel[k]=w.moving[k]-(k?rearing:0);w.bobFrom[k]=w.plain[k]-(k?rear:0)+w.moving[k]*dt;}
 w.bobAt=-dt;w.bobSpan=.17f;
 w.active=i;w.hit=w.planes=w.signal=0;w.knock=w.taken=w.drops=w.thrown=w.turns=0;w.struck=0;w.cut=gates[i].depth;
 r.takeOff=along(g,s.u,s.v)*-1-align*(right?s.foot[0].x:s.foot[2].x);
 s.request=0;w.asked=-1;w.size=1;
 emit(TakeOff,i,s.dist,-1,-1,0,0,0,0,w.slot);
 if(r.off<-.55f||w.backed>0)emit(Chip,i,max(0.f,-off));
 else if(r.off>.62f)emit(LongSpot,i,off);
 // The rider goes with him when he asked for it. Otherwise he is left behind.
 shake(tune.seatSpot*(ease(.35f,1.5f,off)*(1.35f-under)+.7f*ease(.35f,1.2f,-off))+(aid<0?.05f:0),off>0&&aid<0?Aid:Distance,0,true);
 w.backed=0;
}
// In a gallop everything has more room: the arc is long and flat, and a metre is a sixth of a stride.
float roomy(){return w.carried?max(1.f,s.speed/6.4f):1;}
// From this far off, does he go, or put in a short one first, down to half a
// stride? The length of that stride, or 0. An aid makes him go.
float extra(float off,float st,float most,float deep,float asked,bool water){
 const float shorter=clamp(off+.86f*deep,tune.chipShort*st,most),after=off-shorter,brave=1.3f-.6f*w.t.courage;
 const float go=(off<0?sq(off/deep):brave*sq(off/(tune.tooLong*roomy())))-tune.askPull*asked,add=sq(after/deep)+.25f+.4f*(1-shorter/st);
 return add<go&&s.spot+after>(water?.6f:1.1f)?shorter:0; // the edge of the water may be close
}
// The way past a fence is shut by the rein and the leg of that side: how far they do it, 0 to 1.
float closes(const Gate&g){
 if(!w.carried)return 0;
 if(helps(1))return .5f;
 const int to=w.leansTo>0?1:0;
 return clamp(1.8f*(w.hand[1-to]-.6f*w.hand[to]))*.6f+.4f*clamp(1.3f*(to?s.legR:s.legL)+.5f*max(0.f,s.pace));
}
// He says before he does it. In the strides in which he doubts he sucks back behind the leg and
// falls to the side where he would run past. Who feels it and answers can still talk him over.
void wavers(int i,float will,int cause){
 const Gate&g=gates[i];
 w.unsure=ease(.22f,-.12f,will)*ease(26.f,20.f,s.dist);
 if(w.unsure>.05f){
  if(s.since<0){s.since=0;s.from=s.dist;s.doubts=cause;}else s.since+=1;
  if(w.leansTo==0)w.leansTo=fabsf(s.offset)>.10f*g.width?sign(s.offset):chance(i,46)<.5f?-1:1;
 }else if(s.since>=0)s.since+=1;
}
// What he would say to this fence if he had to say it now, as he is and as he comes, with a good spot in front of
// it. In the hand and in the back one feels it five strides away, when there is still time to put him in front of
// the leg, to straighten him or to steady him. He decides later, and this has no part in it.
float foresees(){
 if(s.focus<0||s.air>=0||s.gait<=0||w.duck!=0||s.start<0||s.dist>26||s.status)return 0;
 const int i=int(s.focus);const Gate&g=gates[i];
 const float align=max(0.f,sinf(s.yaw)*g.dx+cosf(s.yaw)*g.dv);
 const Arc a=idea(g,s.speed,1);
 // In a canter the last three strides are laid out already. What is left over is a bad spot,
 // and a slow canter has nothing to make it up with.
 float off=0;
 if(s.gait>=3&&!downs(g)){
  const float st=max(1.6f,w.full),comes=s.dist-(1-s.phase)*st*w.size-s.spot,more=floorf(max(0.f,comes)/st+.5f);
  if(more<3)off=clamp(comes-more*st,-1.6f,1.6f)*(more<1?1.f:more<2?.8f:.5f)*ease(4.7f,3.8f,s.speed);
 }
 const float high=max(usual(g),needs(a,i,max(.6f,s.spot+off),max(.5f,align),hump(g)))/max(.1f,thrust()*a.worth+vault(s.speed)),will=boldness(0)-doubts(g,high,off,align).sum+tune.closes*closes(g);
 // Slower than this he does not come to a jump at all.
 const float dies=downs(g)?0:(s.gait<3?ease(3.9f,3.1f,s.speed)*ease(22.f,15.f,s.dist):ease(3.3f,2.6f,s.speed)*ease(14.f,8.f,s.dist));
 return max(ease(.22f,-.12f,will),dies)*ease(26.f,21.f,s.dist);
}
// Once in every stride both hind feet come under. Only then can he leave the
// ground: now, one stride later, or after a short one.
#if RIDE>36
// So near and so fast that he would slide into it, however hard he sits down: harder than one and a half g nobody brakes.
bool tooLate(const Gate&g){return s.gait>=3&&s.speed*s.speed/30>-along(g,s.u,s.v)-closest+.35f;}
#endif
void moment(int i,float align){
 const Gate&g=gates[i];
 if(w.sour==i){refuse(i,w.sourWhy);return;}
 // In a trot a hind foot comes under twice in a stride, and all steps are alike.
 const bool trot=s.gait<3;
 const float off=s.dist-s.spot,st=w.full*(trot?.5f:1);
 if(off>2.3f*st)return;
 const float ends=trot?1:lastPart(g),before=trot?1:longPart(g);
 // An aid from the stride before is half forgotten.
 const float asked=w.asked<0?0:ease(1.35f,.75f,w.asked*s.rate);
 // Under a wide fence there is no room for a deep spot, and none before a low
 // one, where the best spot is near already.
 float deep=tune.tooDeep*(1-.45f*clamp(g.depth/1.5f)*(1-wet(g)))*(1-(wet(g)?0:clamp(1.08f-g.h,0,.35f)));
#if RIDE>37
 // Who lands far from it with each stride has to be sure: a long horse who comes too close has no room to fold his legs.
 if(!trot)deep*=1-1.3f*max(0.f,w.t.stride-.5f);
#endif
 // Before a pole he goes a little early rather than end with his toes at it.
 if(g.kind==Pole&&g.h<.6f)deep=min(deep,max(.2f,s.spot-.98f));
 const float next=st*w.size*ends;
 const bool wait=off-next>-deep,last=off-next-st*ends<=-deep;
 // The help asks at every fence. Only a rider who asks means that he shall go from here.
 const float urged=asked*(1-w.prompted);
 // What he thinks of is the spot he will get, be it one stride away or two, or after a short one.
 float longer=w.size*before,then=!wait?off:last?off-next:off-st*(longer+ends);
 const float added=trot?0:extra(then,st,st*ends,deep,wait?0:urged,wet(g));
 if(wait&&!last&&added>0)longer=w.size;
 then-=added;
 const Arc a=idea(g,s.speed,1);const float above=hump(g);
 const float plain=needs(a,i,s.spot,align,above),real=min(plain+1,needs(a,i,s.spot+then,align,above));
 const float high=max(usual(g),mix(plain,real,.4f))/max(.1f,thrust()*a.worth+vault(s.speed));
 const Doubt d=doubts(g,high,then/roomy(),align);
 const float will=boldness(asked)-d.sum-(helps(2)?0:.12f*clamp((w.sat-.30f)/.6f))+tune.closes*closes(g);
 s.will=will;s.doubt=d.sum;wavers(i,will,d.cause);
 if(wait){
  // One more whole stride. An aid now makes a hot horse rush and leaves a cold one unmoved.
  if(asked>0){w.rush=asked*w.t.temper*(helps(0)?1:.25f);w.asked+=.35f*(1-w.t.temper);}
  if(!trot)w.size=last?w.size*ends:longer;
  // To get past it he has to begin early. For a stop he can wait.
  if(will<-.05f&&(last||(!w.carried&&room(g,align))||will<-.55f)){
   // He has a stride left. In it he comes back to himself, and sits down at the end.
   const float left=(s.dist-restAt-.75f)/st;
   if(s.gait>=3&&!room(g,align)&&left>.42f){w.sour=i;w.sourWhy=d.cause;w.size=min(1.f,left);}
   else balk(i,align,d.cause);
  }
  return;
 }
 // Or a short one, so that he is not under the fence.
 const float shorter=trot?0:extra(off,st,next,deep,urged,wet(g));
 if(shorter>0){
  w.size=shorter/st;w.backed=1;
  s.imp*=1-.4f*(1-w.size);s.balance-=.34f*(1-w.size);
  return;
 }
 bool no=will<0||s.start<0;
#if RIDE>36
 // He would rather not, and can't stop any more. He goes, with half a heart.
 if(no&&s.start>=0&&tooLate(g))no=false;
#endif
 if(no){balk(i,align,d.cause);return;}
 launch(i,off,align,will,d.cause);
}

// ---- Feet ----------------------------------------------------------------
float beat(int gait,int leg,bool right){
 if(!right)leg=(leg+2)%4;
 static const float phases[][4]={{0,0,0,0},{0,.25,.5,.75},{0,.5,.5,0},{0,.235,.235,.48},{0,.38,.19,.575}};
 return phases[gait][leg];
}
// What a hoof meets. Studs give back most of what wet grass takes, and a horse
// feels only a part of the depth. Where nobody told us of rain or of horses
// before him this costs nothing and the whole round has one ground.
void tread(float u,float v,float share){
 if(!w.placed)return;
 const going::Feel f=going::at(u,v,w.wet,w.passes);
 w.toGrip=mix(w.toGrip,1-(1-(float)f.grip)*(1-min(.95f,tune.studs*(.4f+.6f*settings[35]))),share);w.bites=max(0.f,settings[35]-1)*ease(.80f,.97f,(float)f.grip);w.toDeep=mix(w.toDeep,(float)f.depth*tune.sink,share);
 s.surface=f.surface;s.depth=f.depth;
}
void emitStep(int i,float x,float z,float dx,float dz){
 w.anchor[i][0]=s.u+dx*x+dz*z;w.anchor[i][1]=s.v+dz*x-dx*z;
 tread(w.anchor[i][0],w.anchor[i][1],.5f);
 emit(Footfall,-1,s.speed,i,-1,w.anchor[i][0],w.anchor[i][1]);
}
// The pose of a foot in free flight, in the frame of the body.
Foot flying(int i,float t){
 const Arc&a=w.a;const bool fore=i%2;const float side=i<2?-1:1;
 // Which leg comes first can change in the air: he lands on the lead of the next bend.
 const float left=side*s.lead<0,then=side*w.landLead<0,first=mix(left,then,ease(.36f,.68f,t/a.total));
 const float y=loft(a,t),p=tilt(a,t);
 Foot f;
 if(fore){
  const float fold=foreFold(a,t,early+.02f-.04f*first)/max(.1f,a.foldF),open=ease(a.total-mix(.24f,.13f,a.quick),a.total-.01f,t);
  f.x=mix(foreHome-.02f,foreFolded,fold)+open*mix(.16f,.02f,first);
  // At the first contact the leg is long. The leading one still reaches.
  const float hang=a.receive-shoulder*sinf(a.tail);
  f.y=y+shoulder*sinf(p)+a.foldF*fold-open*(hang-.13f*(1-first));
  f.y-=w.heavyFore*fold;
  f.z=side*(beside(i)+.018f*fold);f.flex=1.9f*fold*clamp(a.foldF/.8f)+.18f*(1-first)*open;
 }else{
  const float fold=hindFold(a,t)/max(.1f,a.foldH),back=ease(a.total-.14f,a.total+.10f,t);
  f.x=mix(-1.20f,hindFolded+.05f-.10f*left,ease(a.push,a.push+.22f,t))+.30f*back;
  f.y=y-croup*sinf(p)+a.foldH*fold+(.02f-.04f*left)*fold;
  f.y-=w.heavyHind*fold;
  f.z=side*(beside(i)+.03f*fold);f.flex=1.1f*fold;
 }
 return f;
}
Foot blend(Foot a,Foot v,Foot b,float T,float t){ // what is left of a difference a and of its speed v
 return {b.x+hermite(a.x,v.x,0,0,T,t),b.y+hermite(a.y,v.y,0,0,T,t),b.z+hermite(a.z,v.z,0,0,T,t),max(0.f,b.flex+hermite(a.flex,v.flex,0,0,T,t))};
}
Foot minus(Foot a,Foot b){return {a.x-b.x,a.y-b.y,a.z-b.z,a.flex-b.flex};}
Foot times(Foot a,float k){return {a.x*k,a.y*k,a.z*k,a.flex*k};}
// How far the ground under a foot lies above the ground under the body.
float step(const Foot&f,float dx,float dz){return s.mode==2?terrain(s.u+dx*f.x+dz*f.z,s.v+dz*f.x-dx*f.z)-s.ground:0;}
void airFeet(float dx,float dz){
 // The arc is measured from the ground where he took off, the feet from the
 // ground that is under him now.
 const Arc&a=w.a;const float t=w.time,level=w.base+w.slope*w.travelled-s.ground;const int prev=int(s.mask);
 s.mask=0;
 for(int i=0;i<4;i++){
  Foot&f=s.foot[i];const bool fore=i%2;const float side=i<2?-1:1;const bool first=side*s.lead<0;
  if(!fore&&w.leg[i]==0){
   // The leading hind foot comes down beside the other one at once.
   const int mate=i^2;const float T=clamp((w.from[mate].x+.05f-w.from[i].x)/11,.03f,.11f);
   const float x=w.from[mate].x+.05f-travel(a,T);
   const Foot v=w.vel[i];
   f={hermite(w.from[i].x,v.x,x,-a.in,T,t),0,hermite(w.from[i].z,v.z,side*beside(i),0,T,t),max(0.f,hermite(w.from[i].flex,v.flex,0,0,T,t))};
   const float ground=step(f,dx,dz);f.y=ground+max(0.f,hermite(w.from[i].y+w.slope*w.from[i].x-ground,v.y,0,-.5f,T,t));
   if(t<T)continue;
   w.leg[i]=1;
  }
  if(!fore&&w.leg[i]==1){
   const float away=a.push-(first?.022f:0);
   if(t<away){
    s.mask+=1<<i;
    if(!(prev&(1<<i)))emitStep(i,f.x,f.z,dx,dz);
    const float u=w.anchor[i][0]-s.u,v=w.anchor[i][1]-s.v;
    f={u*dx+v*dz,0,u*dz-v*dx,0};f.y=step(f,dx,dz);
    continue;
   }
   w.leg[i]=2;w.fromAt[i]=away;
   const Foot b=flying(i,away),c=flying(i,away+dt);
   const float u=w.anchor[i][0]-s.u,v=w.anchor[i][1]-s.v,on=t-away;
   Foot stand={u*dx+v*dz+a.out*on,0,u*dz-v*dx,0};stand.y=step(stand,dx,dz)-level-w.slope*stand.x;
   w.from[i]=minus(stand,b);w.vel[i]=minus({-a.out,0,0,2.f},times(minus(c,b),1/dt));
  }
  if(fore&&w.fromAt[i]==0){
   const Foot b=flying(i,0),c=flying(i,dt);
   w.from[i]=minus(w.from[i],b);w.vel[i]=minus(w.vel[i],times(minus(c,b),1/dt));w.fromAt[i]=1e-6f;
  }
  f=blend(w.from[i],w.vel[i],flying(i,t),fore?.17f:.20f,t-w.fromAt[i]);
  f.y=max(f.y+level+w.slope*f.x,step(f,dx,dz));
  if(fore&&side*w.landLead<0&&t>=a.total){f.y=step(f,dx,dz);s.mask+=1<<i;emitStep(i,f.x,f.z,dx,dz);}
 }
}
// One foot over a stride, on level ground, with the horse going straight.
struct Beat{float x,y,flex,from,q,duty;bool stance;};
Beat footOf(int i,int gait,float phase,float rate,bool right){
 const bool fore=i%2,run=gait>=3;
 const float open=run?ease(7.1f,7.86f,s.speed):0; // the diagonal parts as the stride opens
 float duty=run?contact(s.speed):gait==2?fore?.49f:.40f:gait==1?.63f:1,amp=run?.25f+.064f*open:gait==2?.204f:gait==1?.115f:0;
 if(w.backing){amp=.1f;duty=.65f;}
 if(w.spins){amp=.085f;duty=.68f;}
 float from=run?mix(beat(3,i,right),beat(4,i,right),open):beat(w.spins?1:w.backing?2:gait,i,right);
 // Before a fence the second hind foot hurries, so that both push together.
 if(run&&!fore&&from>0)from*=1-.75f*s.prep;
 // And after one the forefeet, which took the landing, come later than usual.
 if(run&&fore)from+=w.late;
 float q=phase-from;if(q<0)q+=1;if(q>=1)q-=1;
 const float home=fore?foreHome:hindHome+tune.underReach*w.under;
 const float reach=w.backing?-.545f:clamp(s.speed/max(.3f,rate)*duty,0,sweep);
 if(q<duty)return {home+reach*(.5f-q/duty),0,0,from,q,duty,true};
 const float t=(q-duty)/(1-duty); // a hind foot reaches out and comes back a little, a foreleg is not that long
 return {home+reach*(-.5f+ease(.05,.85,t)-(fore&&t>.5f?.03f:.12f)*wave(2*t)),amp*wave(t)*(.95f+.15f*wave(2*t)),(fore?1.1f:.72f)*wave(t)*ease(.99,.35,t),from,q,duty,false};
}
bool rightFirst(int gait){return gait==1||s.lead>0;}
// When the gait changes he goes on from the moment of the new stride that is
// closest to how his feet are now.
float carryOn(int gait){
 const float rate=gait?cadence(gait,s.speed):1;
 float best=s.phase,least=1e9f;
 for(int k=0;k<32;k++){
  float cost=0;
  for(int i=0;i<4;i++){
   const Beat b=footOf(i,gait,k/32.f,rate,rightFirst(gait));
   cost+=sq(b.x-s.foot[i].x)+2*sq(b.y-s.foot[i].y)+(int(s.mask)>>i&1&&!b.stance?.12f:0);
  }
  if(cost<least){least=cost;best=k/32.f;}
 }
 return best;
}
// The next hind foot that comes down slides away from the bend, 10 to 25 cm in
// a tenth of a second or two, until it bites. The quarters go down with it.
void slip(int i){
 const float how=w.slipHow=w.slipDue;w.slipDue=0;w.slipAt=0;w.slipFoot=i;w.slipSide=-sign(s.turn);w.slipFar=.10f+.15f*how;
 emit(Slip,-1,how,i,-1,w.anchor[i][0],w.anchor[i][1],Ground,w.slipSide);
 s.balance=max(.12f,s.balance-.22f*how);w.turned=max(w.turned,.35f*how);s.imp*=1-.2f*how;
 bump(-.02f-.07f*how,.02f+.06f*how,(.03f+.11f*how)*w.slipSide,.42f);
 shake(tune.seatTrip*.6f*how,Ground,w.slipSide);
#if RIDE>36
 trips(i,0,0,.12f+.08f*how); // as long as in slither()
#endif
}
void slither(float dx,float dz){
 s.slid=0;s.slider=-1;
 if(w.slipHow<=0){if(w.slipFoot>=0&&!(int(s.mask)>>w.slipFoot&1))w.slipFoot=-1;return;}
 const float T=.12f+.08f*w.slipHow,was=ease(0,T,w.slipAt);
 w.slipAt+=dt;
 if(w.slipAt>=T+dt||!(int(s.mask)>>w.slipFoot&1)){w.slipHow=0;return;}
 // Most of it goes outwards, and a little of it on, the way he was going.
 const float now=ease(0,T,w.slipAt),far=(now-was)*w.slipFar,out=far*.95f*w.slipSide,on=far*.31f;
 w.anchor[w.slipFoot][0]+=dx*on+dz*out;w.anchor[w.slipFoot][1]+=dz*on-dx*out;
 s.slid=now*w.slipFar;s.slider=w.slipFoot;
}
void groundFeet(float dx,float dz){
 slither(dx,dz);
 const int prev=int(s.mask),gait=int(s.gait);s.mask=0;
 const bool run=gait>=3,transfer=run&&w.wasGait>=3;
 const bool right=rightFirst(gait);
 for(int i=0;i<4;i++){
  Foot&f=s.foot[i];const bool fore=i%2;const float side=i<2?-1:1;
  const Beat b=footOf(i,gait,s.phase,w.even,right);
  const float from=b.from,q=b.q,duty=b.duty,planX=b.x,planY=b.y,base=fore?foreHome:hindHome,home=base+(fore?0:tune.underReach*w.under);
  const float reach=w.backing?-.545f:clamp(s.speed/max(.3f,w.even)*duty,0,sweep);
  float x=b.x,y=b.y,flex=b.flex,z=side*beside(i);bool stance=b.stance,arrives=false;
  const float curve=clamp(s.turn*home*duty/(2*max(.7f,s.rate)),-.124f,.124f);
  z+=curve*(stance?1-2*q/duty:2*ease(0,1,(q-duty)/(1-duty))-1);
  // Before a fence the forehand comes up and the forefeet do not reach out again.
  if(fore){
   float&k=w.tuck[i/2];
   // When he puts in one more stride instead, they have to be down in time.
   k=stance?0:run&&s.phase>from?follow(k,s.prep*ease(0,.42f,(q-duty)/(1-duty)),6):follow(k,0,max(6.f,1.3f*k*s.rate/max(.01f,.97f-q)));
   x+=.75f*k*(foreFolded-x);y+=k*max(0.f,.36f-y);flex+=k*max(0.f,.8f-flex);
  }
  if(w.spins){
   // Round the pivot each foot goes a piece of a circle. While it stands the body turns past it, so it is set down ahead by half of that.
   const float half=w.spin*duty/(2*max(.7f,s.rate)),on=stance?1-2*q/duty:2*ease(0,1,(q-duty)/(1-duty))-1;
   z=side*beside(i)+clamp(half*(home+w.pivot),-.25f,.25f)*on;x-=half*side*beside(i)*on;
   // The outer foreleg steps in front of the inner one, not into it.
   if(fore&&side*w.spin<0)x+=.15f*min(1.f,fabsf(w.spin))*(stance?1:ease(0,.6f,(q-duty)/(1-duty)));
  }
  if(gait==0&&!stepping()){x=home+side*(fore?.033f:-.035f);y=flex=0;stance=true;}
  // The forefeet that took the landing stay down until the body has passed.
  if(fore&&s.tick>0&&w.jumped&&w.strides==0&&prev&(1<<i)&&f.x>base-.62f)stance=true;
  const float swung=(q-duty)/(1-duty);
  w.over[i]=stance?0:ease(0,.22f,swung)*ease(1,.78f,swung);
  if(w.leg[i]==2){
   // From the air back into the canter: straight to the next place it stands.
   const float at=w.fromAt[i],to=from>at?from:from+1,now=s.phase<at?s.phase+1:s.phase;
   if(now>=to||!run){w.leg[i]=1;if(stance)arrives=true;}
   else{
    const float T=(to-at)/s.rate,t=(now-at)/s.rate;
    // As far forward as he can still bring it in the time that is left.
    const Foot v=w.vel[i];const float rolls=w.from[i].x+.5f*(v.x-s.speed)*T,can=40*T*T,x1=clamp(home+.5f*reach,rolls-can,rolls+can);
    x=hermite(w.from[i].x,v.x,x1,-s.speed,T,t);y=max(0.f,hermite(w.from[i].y,v.y,0,-.5f,T,t));
    if(risen&&fabsf(fallAt[w.active])>.1f){
     // Over a step it goes straight to the height of the place where it will stand.
     const float far=x1+s.speed*(T-t),there=terrain(s.u+dx*far+dz*z,s.v+dz*far-dx*z);
     y=max(0.f,hermite(w.from[i].y+w.fromOn[i]-there,v.y,0,-.5f,T,t)+there-terrain(s.u+dx*x+dz*z,s.v+dz*x-dx*z));
    }
    z=hermite(w.from[i].z,v.z,side*beside(i),0,T,t);flex=max(0.f,hermite(w.from[i].flex,v.flex,0,0,T,t));
    stance=false;w.over[i]=ease(1,.75f,t/T);
   }
  }
  const int bit=1<<i;const bool planted=prev&bit;
  if(s.tick>0){
   // Where the foot was a tick ago, seen from the body now.
   const float a=w.oldU+sinf(w.oldYaw)*f.x+cosf(w.oldYaw)*f.z-s.u,b=w.oldV+cosf(w.oldYaw)*f.x-sinf(w.oldYaw)*f.z-s.v;
   const float oldX=a*dx+b*dz,oldZ=a*dz-b*dx;
   const float oldY=f.y+w.oldGround-terrain(s.u+dx*oldX+dz*oldZ,s.v+dz*oldX-dx*oldZ);
   const bool change=(!transfer&&w.wasGait!=gait)||s.lead!=w.wasLead||w.wasBacking!=stepping();
   if(!stance||change)w.early&=~bit;
   // A foot that is left too far behind has to come up before its time.
   if(stance&&planted&&gait&&(oldX<base-.74f||fabsf(oldZ-side*wide)>(i==w.slipFoot?.60f:.39f)))w.early|=bit;
   if(w.early&bit)stance=false;
   // The hind foot on which the gait changes is just coming down. It stays.
   const bool lands=change&&w.smooth&&w.bridge[i]==0&&stance&&!planted&&q<.1f&&fabsf(oldX-x)<.12f&&oldY<.05f;
   // It stands where it comes down, not where the plan of the new gait has it.
   if(lands){x=oldX;z=oldZ;}
   // Out of the air each foot has its own way down. He may land in another gait than he left in.
   const bool comes=w.leg[i]==2&&fabsf(oldX-x)<.10f&&fabsf(oldY-y)<.12f;
   if((change&&!comes&&(!planted||!stance)&&!lands)||(planted&&!stance)){
    // The farther it has to go, the longer it takes.
    w.span[i]=w.bridge[i]=clamp(6+17*fabsf(oldX-x),change?16:12,28);
    // It was moving, too: both ways of going are carried on from a tick ago, and
    // what is left of the old one is gone in a twelfth of a second.
    const float ahead=s.phase+w.even*dt;const Beat n=footOf(i,gait,ahead<1?ahead:ahead-1,w.even,right);
    const float goes=n.x-planX,rises=n.y-planY;
    // How high it is over the ground under itself: the height of that ground comes on top again at the end.
    w.splice[i]={f.x-x+goes,max(0.f,oldY)-y+rises,oldZ-z,f.flex-flex};
    w.swing[i]={w.vel[i].x-goes/dt,planted?0:w.vel[i].y-rises/dt,0,0};
   }
   if(w.bridge[i]>0){
    const int k=--w.bridge[i];const float h=ease(0,w.span[i],k);const Foot d=w.splice[i];
    const float t=(w.span[i]-k)*dt;const Foot&v=w.swing[i];
    x+=h*d.x+hermite(0,v.x,0,0,.085f,t);z+=h*d.z;y=max(0.f,y+h*d.y+hermite(0,v.y,0,0,.085f,t));flex=max(0.f,flex+h*d.flex);
    if(k){stance=false;y=max(y,.064f*wave(h));flex=max(flex,.30f*wave(h));}
   }
   if(run&&!fore&&!planted&&w.wasGait>=3&&s.speed>6.8f&&w.leg[i]!=2)x=f.x+clamp(x-f.x,-.095f,.095f);
   // However much comes together, no leg is quicker than this, and in a walk that ends at a
   // fence they do not fly to where they stand.
   if(!planted){const float most=run?.18f:.03f+.032f*s.speed;x=f.x+clamp(x-f.x,-most,most);}
   // Out of the air it stands where it comes down, not where it would have come later.
   if(arrives)x=f.x-s.speed*dt;
  }
  if(stance){
   s.mask+=bit;
   if(!planted||!s.tick){
    if(gait||stepping())emitStep(i,x,z,dx,dz);
    if(!fore&&run&&w.slipDue>0&&fabsf(s.turn)>.05f)slip(i);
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
// He will not jump. The forefeet prop, both hind feet jump under him, and he
// sits: one last step for each foot, to the place where it stands in the end.
// He brakes with .7 to 1.5 g, as hard as the way to the fence asks for.
void sitDown(){
 Halt&h=w.halt;const float v=max(.6f,s.speed),far=clamp(s.dist-restAt,v*v/30,v*v/13);
 h.time=0;h.speed=v;h.brake=v*v/(2*far);h.span=v/h.brake;h.u=s.u;h.v=s.v;
 // No leg is thrown about because the way is short, and out of a walk he just stands.
 const int mask=int(s.mask);const bool right=s.lead>0;const float T=h.step=max(.42f,h.span),hard=ease(1.f,3.4f,v);
 for(int i=0;i<4;i++){
  const bool fore=i%2;const float side=i<2?-1:1;const bool first=(i<2)==right;
  const Foot f=s.foot[i];const bool stands=mask>>i&1;
  h.from[i]=f.x;h.vel[i]=stands?0:w.vel[i].x+v;h.high[i]=stands?0:max(0.f,f.y-step(f,sinf(s.yaw),cosf(s.yaw)));h.rise[i]=stands?0:w.vel[i].y;h.flex[i]=f.flex;h.out[i]=f.z;
  h.to[i]=fore?min(far+mix(foreHome+(first?-.02f:.03f),first?.80f:.90f,hard),max(far+.35f,s.dist-(first?.24f:.17f))):far+mix(hindHome,first?-.46f:-.38f,hard);h.wide[i]=side*(fore?wide+.02f:close+.04f);
  h.down[i]=T*(fore?first?.36f:.54f:first?.84f:.95f);h.lift[i]=T*(fore?.06f:first?.34f:.42f);
  h.foot[i]=stands?1:0;
  if(!stands){
   h.lift[i]=0;
   // The hind feet come down first where they are about to, and jump on from there.
   if(!fore&&f.y<.3f&&s.gait>=3&&hard>.5f){h.foot[i]=2;h.down[i]=clamp(.02f+.35f*h.high[i],.02f,.24f*T);h.to[i]=f.x+clamp(h.vel[i]*h.down[i]*.6f,0.f,.45f);}
  }else if(fabsf(h.to[i]-f.x)<mix(.55f,.12f,hard))h.foot[i]=3;
  w.leg[i]=1;w.bridge[i]=0;
 }
 w.early=0;
}
// foot: 0 on its way to the last place, 1 stands and will step once more, 2 on
// its way to a place in between, 3 stands for good.
void haltFeet(float dx,float dz){
 Halt&h=w.halt;const int prev=int(s.mask);s.mask=0;
 const float gone=(s.u-h.u)*dx+(s.v-h.v)*dz,far=h.speed*h.span*.5f;
 for(int i=0;i<4;i++){
  Foot&f=s.foot[i];const bool fore=i%2,first=(i<2)==(s.lead>0);
  if(h.foot[i]==1&&h.time>=h.lift[i]){
   h.foot[i]=0;h.from[i]=(w.anchor[i][0]-h.u)*dx+(w.anchor[i][1]-h.v)*dz;h.out[i]=(w.anchor[i][0]-h.u)*dz-(w.anchor[i][1]-h.v)*dx;h.vel[i]=h.high[i]=h.rise[i]=h.flex[i]=0;
   if(fabsf(h.to[i]-h.from[i])<.12f)h.foot[i]=3;
  }
  if(h.foot[i]==0||h.foot[i]==2){
   const float T=max(.03f,h.down[i]-h.lift[i]),t=h.time-h.lift[i],u=clamp(t/T);
   if(t<T){
    const float lift=clamp(.30f*fabsf(h.to[i]-h.from[i]),.03f,fore?.20f:.12f);
    f={hermite(h.from[i],h.vel[i],h.to[i],0,T,t)-gone,max(0.f,hermite(h.high[i],h.rise[i],0,-.4f,T,t)+(h.high[i]>.1f?0:lift*wave(u)*wave(u))),mix(h.out[i],h.wide[i],ease(0,1,u)),max(0.f,h.flex[i]*(1-ease(0,1,u))+(h.high[i]>.1f?0:.7f*wave(u)*wave(u)))};
    continue;
   }
   f.x=h.to[i]-gone;f.z=mix(h.out[i],h.wide[i],1);
   if(h.foot[i]==2){h.foot[i]=1;const float T=h.step;h.lift[i]=max(h.down[i]+.06f*T,T*(first?.34f:.42f));h.down[i]=T*(first?.84f:.95f);h.to[i]=far+(first?-.46f:-.38f);}
   else h.foot[i]=3;
   s.mask+=1<<i;emitStep(i,f.x,f.z,dx,dz);f.y=f.flex=0;
   continue;
  }
  if(!(prev>>i&1))emitStep(i,f.x,f.z,dx,dz);
  s.mask+=1<<i;
  const float a=w.anchor[i][0]-s.u,b=w.anchor[i][1]-s.v;f={a*dx+b*dz,0,a*dz-b*dx,0};
 }
}
// How far he sits down: as he brakes, and up again when he stands.
void sits(){
 const Halt&h=w.halt;const bool down=h.time>=0&&h.time<h.span+.10f;
 const float to=down?ease(1.f,3.8f,h.speed):0,pull=down?clamp(5.f/h.span,9.f,16.f):4.5f;
 w.sitting+=dt*(pull*pull*(to-w.sit)-2*pull*w.sitting);w.sit+=dt*w.sitting;
}
void feet(){
 w.spring=follow(w.spring,s.flow,1.5f);
 const float dx=sinf(s.yaw),dz=cosf(s.yaw);
 Foot last[4];memcpy(last,s.foot,sizeof(last));
 if(s.air>=0){w.slipHow=w.slipDue=s.slid=0;s.slider=-1;w.bridge[0]=w.bridge[1]=w.bridge[2]=w.bridge[3]=0;w.early=0;airFeet(dx,dz);}
 else if(w.halt.time>=0&&w.wait>0)haltFeet(dx,dz);
 else groundFeet(dx,dz);
 if(s.mode==2&&s.air<0)for(int i=0;i<4;i++){
  Foot&f=s.foot[i];const float u=s.u+dx*f.x+dz*f.z,v=s.v+dz*f.x-dx*f.z,exact=terrain(u,v);
  if(risen&&w.over[i]>0){const float edge=hills(u,v)+raised(u,v,Swing)-exact;f.y=max(f.y,w.over[i]*(edge+min(.09f,.4f*edge)));}
  f.y+=exact-s.ground;
 }
 if(s.air<0)for(int i=0;i<4;i++)if(w.leg[i]!=2)w.vel[i]=times(minus(s.foot[i],last[i]),1/dt);
 w.wasGait=s.gait;w.wasLead=s.lead;w.wasBacking=stepping();
 w.oldU=s.u;w.oldV=s.v;w.oldGround=s.ground;w.oldYaw=s.yaw;
}
// Newton seconds at which both clips of a hanging log break. The FEI standard for frangible devices (March 2025) asks that
// 250 J of a swinging weight of 40 kg do it from the front: that weight comes at 3.5 m/s.
constexpr float clipHolds=142;
// A leg against a fence that does not give way. It is stopped, and the horse goes on above it: a
// hoof only rubs, a forearm turns him, and with his breast against it he hangs there. How that
// ends is worked out in world/horse.h. Brush lets a leg through down to the frame inside it.
void strikes(int i,float gap,int leg){
 const Gate&g=gates[i];const float low=-gap-(g.kind==Brush?.28f:0);
 if(low<.03f||s.air<0||s.status)return;
 const bool hung=hangs[i][0]>0;if(hung&&s.rails[i])return; // it hangs in its ropes already
 const int bit=leg%2?1:2;if(w.struck&bit)return;w.struck|=bit;
 const horse::Solid l={s.speed,s.rise,low,s.ground+s.height+horse::tall-terrain(g.u,g.v)-g.h,g.kind==Timber?.8f:g.kind==Brush?.6f:.15f,hung?clipHolds:0,fallAt[i],w.man.ahead,leg%2==0};
 const horse::Met o=horse::meets(w.body,l);
 if(o.broke){
  // The rule of the sport: eleven, and he goes on.
  const float push[3]={0,-.25f*clipHolds,clipHolds};doors::breaks(i,hangs[i],push);s.rails[i]=-s.tick;fault(i,Rail,11,leg,0);
 }
 // What it took from him he does not have for the rest of the flight.
 const float took=min(s.speed-.4f,s.speed-o.speed);
 if(took>0&&w.time>w.a.push){w.a.lost+=took*(w.time-w.a.push)+.5f*w.a.push*took;w.a.out-=took;}
 w.thrown=max(w.thrown,o.throws);w.turns=max(w.turns,o.turns);
 if(o.how==horse::Over){emit(HorseFall,i);end(5,s.tick);}
}
// A table is solid all the way across. Who comes too short over its front edge does not fall into
// it: he puts his feet down on the top and pushes himself off again. That costs pace, and a rider
// who is not with him feels it.
void banks(int i,float dx,float dz){
 const Gate&g=gates[i];if(g.kind!=Bank||g.depth<.4f||w.time<w.a.push)return;
 const float top=g.h+terrain(g.u,g.v)-s.ground;
 for(int j=0;j<4;j++){
  Foot&f=s.foot[j];const float u=s.u+f.x*dx+f.z*dz,v=s.v+f.x*dz-f.z*dx,a=along(g,u,v),low=top-f.y;
  if(low<=0||a<.05f||a>g.depth||fabsf(across(g,u,v))>g.width*.5f)continue;
  f.y=top;
  const int bit=1<<(4+j);
  if(w.planes&bit)continue;
  w.planes|=bit;emit(Rub,i,low,j,1);
  if(low<.06f)continue;
  const float hard=ease(.05f,.45f,low)*(j%2?1.f:.6f),took=min(s.speed-2.5f,.9f*hard);
  if(took>0){w.a.lost+=took*(w.time-w.a.push)+.5f*w.a.push*took;w.a.out-=took;}
  w.thrown=max(w.thrown,.55f*hard);w.turns=max(w.turns,.30f*hard);w.hit=1;
 }
}
// The hoof that the player sees, between the last tick and this one.
void judgeFoot(int i,const Gate&g,Foot old,Foot f,int leg,float pu,float pv,float below,float dx,float dz){
 const float u0=pu+old.x*dx+old.z*dz,v0=pv+old.x*dz-old.z*dx,u1=s.u+f.x*dx+f.z*dz,v1=s.v+f.x*dz-f.z*dx;
 if(drop(g))return;
 const float a=along(g,u0,v0),b=along(g,u1,v1),base=terrain(g.u,g.v);
 old.y+=below-base;f.y+=s.ground-base;
 Report&r=w.report[w.slot];
 if(wet(g)){
  // There is no rail. What counts is how far behind the far edge each foot comes down.
  if(!(int(s.mask)>>leg&1)||b<.02f)return;
  float&past=leg%2?r.fore:r.hind;past=min(past,b-g.depth);
  if(b>g.depth-.02f||w.hit)return;
  w.hit=1;
  if(g.kind==Water)fault(i,Wet,4,leg,0);
  else if(s.down<=0)stumble(clamp(.35f+.5f*min(b,g.depth-b)),leg,Ground); // a foot in the ditch
  return;
 }
 for(int j=0;j<railsOf(g);j++){
  const float plane=j?g.depth:0;
  if(a>=plane||b<plane)continue;
  const float t=(plane-a)/(b-a),toe=g.kind==Edge?max(old.y,min(f.y,g.h)-.05f*(old.y<g.h)):old.y+t*(f.y-old.y),gap=toe-railOf(g,j)-sole;
  float&least=leg%2?r.fore:r.hind;least=min(least,gap);
  // What a leg does to a pole is worked out in poles().
  if(gap>=0||g.kind==Pole)continue;
  // Each of the four can touch each rail once.
  const int bit=1<<(4*j+leg);
  if(w.planes&bit)continue;
  w.planes|=bit;emit(Rub,i,-gap,leg,j);
  if(gap>-tune.cup*(1-tune.cupFlat*ease(1.35f,1.60f,g.h)))continue;
  w.hit=1;
  if(s.mode==2)strikes(i,gap,leg);
 }
}

// The poles lie in their cups by their own weight. The legs of this tick meet them, and what
// falls is a fault of the fence he jumps. One that he kicks down as he stops costs nothing
// more, and the builders put it up again behind him.
void poles(){
 const over::Told t=doors::step(posts,n,(const float*)&s);
 if(t.gate>=0){
  const int i=t.gate;const bool his=(s.air>=0||w.jumped)&&i==w.active;
  if(t.touched&&his){
   const Report&r=w.report[w.slot];
   for(int k=0;k<4;k++)if(t.touched>>k&1){
    if(!(w.planes>>k&1)){w.planes|=1<<k;emit(Rub,i,max(.002f,-(k%2?r.fore:r.hind)),k,w.rubbed=along(gates[i],s.u,s.v)>gates[i].depth*.5f);}
    w.chosen=k;
   }
   w.knock=max(w.knock,t.hard);
   // A pole takes a little of his way, and he feels it in the leg.
   const float a=t.blow.z/590;if(s.air>=0)w.taken+=min(0.f,a);
  }
  // Something on the ground is no fault of the fence. It holds him up, like the pole does.
  if(t.low&&!t.touched&&his&&s.air>=0)w.taken+=min(0.f,t.blow.z/590);
  if(t.down){
   const int back=t.down>>1&1;if(!s.rails[i])s.rails[i]=s.tick*(back?1:-1);
   if(his)w.hit=1;
   if((his||i<s.next)&&!(w.strewn>>i&1)&&!s.status){w.strewn|=1ull<<i;fault(i,Rail,4,his?w.chosen:-1,back);}
  }
 }
 for(int i=s.next;i<n;i++)if(s.rails[i]&&!(w.active==i&&(s.air>=0||w.jumped))&&sq(s.u-gates[i].u)+sq(s.v-gates[i].v)>14*14)builds(i);
}

// The rider over the fence. He folds as the forehand comes up, gives both reins, and sits
// up again as it goes down. Who is left behind hangs on the mouth and the hind legs drop.
void fold(){
 const bool own=!helps(2),rein=!helps(1);const float x=s.air;Report&r=w.report[w.slot];
 const float took=rein?w.took:0;
 if(own)w.along=max(w.along,w.man.ahead);
 if(own)w.asks=max(w.asks,input.lateral);
 if(own&&x<.8f)w.behind=max(w.behind,clamp((-w.man.ahead-tune.leftFree)/tune.leftFar));
 w.drops=max(w.drops,w.man.thump);
 const float mouth=clamp(max(took*ease(0,.15f,x),own?(w.man.hang-15)/170:0)),soon=own&&x>.3f?clamp(w.drops/1.8f):0;
 // Off a drop he does right who stays behind. Anywhere else a back that nobody frees stays flat.
 // Who folds and is thrown back all the same did not sit there: that costs by how far he hangs behind.
 const bool falls=fallAt[w.active]>.3f,sat=own&&!falls&&x>.3f&&w.along<=.03f&&w.asks<.3f,with=own&&(falls||w.along>.03f||w.asks>=.3f)&&w.behind<.12f&&w.ahead<.12f&&took<.12f&&w.tight<=0;
 w.heavyHind=follow(w.heavyHind,with?-tune.foldRight:.06f*w.tight+tune.foldLate*max(w.behind,sat?.5f:0.f)+.13f*soon,1.1f);
 w.heavyFore=follow(w.heavyFore,with?-tune.foldRight:.03f*w.tight+.12f*took+.05f*w.behind+.05f*w.ahead,1.1f);
 s.together=min(s.together,ease(.55f,.12f,max(own?w.behind:0.f,mouth)));
 // Who only sat there has not been thrown, and still he has not gone with him: the report says so.
 const float left=sat&&x>.8f?max(w.behind,.36f):w.behind;
 r.mouth=max(r.mouth,mouth);r.fold=w.ahead>left?w.ahead:-left;
}
struct Bob{float height,pitch;};
// The trunk over one stride, and how it sinks before a fence.
Bob bob(float phase){
 const float a=phase*2*pi;const int gait=int(s.gait);
 // The canter is highest at 7 m/s (docs/gaits.md, source I).
 const float high=(.075f+.020f*ease(5.4f,7.f,s.speed)-.015f*ease(7.2f,9.5f,s.speed))*(1+tune.flowSpring*w.spring);
 const float sit=w.sit;
 return {-.06f*sit+(gait==0?.005f*sinf(s.tick*.02f):gait==1?.024f*sinf(a*2):gait==2?-.05f*cosf(a*2-1.8f):-high*cosf(a-1.85f))-.037f*s.prep,
  .13f*sit+.03f*s.prep+(gait>=3?.044f*sinf(a-1.2f):0)+w.rear};
}

// ---- Calls from the page -------------------------------------------------
ABI int sim_create(){return RIDE;}
ABI void sim_destroy(){world={};n=0;}
ABI float* sim_config(){return settings;}
ABI Gate* sim_course(){return loadbuf;}
ABI Input* sim_input(){return &input;}
ABI State* sim_get_state(){return &s;}
ABI Event* sim_read_events(){return events;}
ABI horse::Horse* sim_body(){return &w.body;}
ABI rider::Rider* sim_rider(){return &w.man;}
ABI rider::Move* sim_felt(){return &felt;}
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
// The numbers of going.h for this course, filled before the course is loaded.
ABI double* sim_bed(){return going::data;}
ABI int sim_bed_room(){return going::room;}
// For the test: surface, grip and depth at one place.
ABI double* sim_going(double u,double v,double wet,double passes){static going::Feel f;f=going::at(u,v,wet,passes);return &f.surface;}
ABI float* sim_corners(){return corners;}
ABI float* sim_known(){return known;}
ABI Rise* sim_rises(){return rises;}
// The poles of the course, as web/physics/over.ts writes them: filled before the course is loaded.
ABI over::Gate* sim_posts(){return posts;}
// The pots beside one fence, six numbers for each: written here, then told to the engine after the course is loaded.
static short pots[72];
ABI short* sim_pots(){return pots;}
ABI void sim_set_pots(int i,int k){doors::beside(i,pots,k);}
// The logs of the country that hang on clips, four numbers for each fence as sim/world/doors.h has them, thickness 0 for none.
// Written after the course is loaded.
ABI short* sim_hangs(){return hangs[0];}
ABI int sim_rises_room(){return sizeof rises/sizeof*rises;}
ABI Thing* sim_things(){return things;}
ABI int sim_things_room(){return sizeof things/sizeof*things;}
#if RIDE>36
// Behind the fences lies he who looks for his feet, and last of all how long that is.
ABI int sim_snapshot(){
 (World&)copybuf=world;unsigned char*at=copybuf.fences+doors::keep(copybuf.fences);
 const int k=saves::keep(at);memcpy(at+k,&k,4);return int(at+k+4-(unsigned char*)&copybuf);
}
static bool finds(int bytes){
 const unsigned char*from=(const unsigned char*)&copybuf+bytes;int k;memcpy(&k,from-4,4);
 if(k<4||k>saves::most()||from-4-k<copybuf.fences)return false;
 saves::back(from-4-k);return true;
}
ABI float* sim_hard(){return hard;} // for the scripts that weigh it
ABI const void* sim_footing(){return saves::shown();} // `Shown` in world/saves.h
#else
ABI int sim_snapshot(){(World&)copybuf=world;return int(copybuf.fences-(unsigned char*)&copybuf)+doors::keep(copybuf.fences);}
#endif
// What the page draws of the fence at place 0 or 1, right after a step. See `Shown` in engine/physics/fence/course.h.
ABI const void* sim_shown(int place){return doors::shown(place);}
// Once the rider is off, the page keeps a second ride beside this one, in which he falls onto the fences with his weight. Nothing of
// it comes back into the ride. It sets the state of each tick, and only the fences go on from there.
static int found;static float shoved[6];
ABI const void* sim_pieces(int i){return doors::pieces(posts,i,&found);}
ABI int sim_found(){return found;}
ABI float* sim_shoved(){return shoved;} // where, and newton seconds
ABI void sim_shove(int i,int what){doors::shove(i,what,shoved,shoved+3);}
ABI void sim_alone(){const over::Told t=doors::step(posts,n,(const float*)&s);if(t.gate>=0&&t.down&&!s.rails[t.gate])s.rails[t.gate]=s.tick*(t.down>>1&1?1:-1);}
ABI World* sim_buffer(){return &copybuf;}
ABI int sim_restore(int bytes){
 const State&c=copybuf.s;
 if(bytes<copybuf.fences-(unsigned char*)&copybuf||copybuf.hash!=settings[8]||copybuf.active>=n||copybuf.active< -1||copybuf.slot<0||copybuf.slot>1||
  !(c.next<=n&&c.next>=1&&c.gait>=0&&c.gait<=4)||(c.air>=0&&copybuf.active<0))return 0;
 for(int i=0;i<192;i++)if(!std::isfinite(((float*)&c)[i]))return 0;
#if RIDE>36
 if(!finds(bytes))return 0;
#endif
 world=copybuf;doors::back(copybuf.fences);count=0;for(int i=0;i<n;i++)gates[i].depth=spreads[i];if(w.active>=0)gates[w.active].depth=w.cut;return 1;
}
ABI int sim_load_course(int len,int version){
 if(len<2||len>64||version!=RIDE)return 0;
 for(int i=0;i<len;i++){
  const Gate&g=loadbuf[i];
  for(int j=0;j<12;j++)if(!std::isfinite(((float*)&g)[j]))return 0;
  if(fabsf(g.dx*g.dx+g.dv*g.dv-1)>.003||g.width<=0||g.h<0||g.h>2.4f||g.kind<0||g.kind>7)return 0;
 }
 for(float x:settings)if(!std::isfinite(x))return 0;
 if(settings[9]!=RIDE)return 0;
 if(settings[3]<0||settings[3]>4||!(settings[4]==0||settings[4]==2||settings[4]==3))return 0;
 for(int i=10;i<20;i++)if(settings[i]<0||settings[i]>1)return 0;
 const bool placed=settings[27]>0||settings[28]>0;
 if(placed&&!going::prepare())return 0;
 if(settings[29]<0||settings[29]>sizeof things/sizeof*things||(settings[30]&&settings[30]<20)||(settings[31]&&settings[31]<20))return 0;
 if(settings[6]<0||settings[6]>sizeof rises/sizeof*rises)return 0;
 risen=settings[6];
 for(int i=0;i<risen;i++){const Rise&q=rises[i];if(!std::isfinite(q.u+q.v+q.dx+q.dv+q.wide+q.high+q.flat)||!(q.face>=.1f)||!(q.back>=.5f)||q.flat<0||fabsf(q.high)>2.6f||fabsf(q.dx*q.dx+q.dv*q.dv-1)>.003f)return 0;}
 stood=settings[29];half=settings[30]?settings[30]:44;farRail=settings[31]?settings[31]:59;
 for(int i=0;i<stood;i++){Thing&o=things[i];if(!std::isfinite(o.u+o.v+o.r)||o.r<=0||o.r>8)return 0;o.met=0;}
 for(int i=0;i<len;i++)if(!(fabsf(corners[i])<=1&&fabsf(known[i])<=1))return 0;
 n=len;memcpy(gates,loadbuf,len*sizeof(Gate));world={};input={};count=0;memset(hangs,0,sizeof hangs);doors::clear();if(doors::most()>(int)sizeof copybuf.fences)return 0;
#if RIDE>36
 saves::clear();if(doors::most()+saves::most()+4>(int)sizeof copybuf.fences)return 0;
#endif

 memcpy(&w.t,settings+10,sizeof(Traits));
 w.hash=settings[8];w.grip=settings[18];w.deep=settings[19];w.seed=settings[20];
 s.u=settings[0];s.v=settings[1];s.yaw=settings[2];s.gait=s.target=settings[3];s.before=min(3.f,s.gait);s.changed=9;s.mode=settings[4];s.limit=settings[5];
 if(settings[3]==1&&s.mode!=2){s.u=gates[0].u;s.v=-74;s.yaw=0;}
 s.speed=std::array<float,5>{0,1.5f,3.3f,tune.canter,tune.gallop}[int(s.gait)];
 s.air=s.focus=-1;s.lead=1;s.next=1;s.start=-1;s.dist=999;s.ground=bearing(s.u,s.v);s.rate=s.gait?cadence(int(s.gait),s.speed):tune.cadence;
 s.aids=2;s.balance=tune.poise;s.imp=mix(tune.ownLow,tune.ownHigh,w.t.temper);s.trust=w.t.trust;s.tank=1-clamp(settings[7]);s.fatigue=1-s.tank;
 s.since=-1;s.seat=s.will=1;s.lookAt=s.left=s.surface=s.slider=-1;w.slipFoot=-1;w.wet=settings[27];w.passes=settings[28];w.placed=placed;
 if(placed){tread(s.u,s.v,1);w.grip=w.toGrip;w.deep=w.toDeep;}
 s.grip=w.grip;
 {const float x=7.13f*w.t.power+5.37f*w.t.care+3.71f*w.t.temper+2.93f*w.t.scope,part=x-floorf(x);w.crooked=tune.crooked*(part<.5f?-1:1)*(.35f+1.3f*fabsf(part-.5f));}
 s.reinL=s.reinR=.42f;s.frame=.4f;w.tapped=9;w.sinceSeat=9;
 w.slow=99;w.size=w.quick=1;w.active=w.looked=-1;w.asked=-1;w.landLead=1;w.spareCare=1;
 for(int i=0;i<n;i++){
  const Gate&g=gates[i];spreads[i]=g.depth;
  const float past=g.depth+2.6f;
  downhill[i]=hills(g.u,g.v)-hills(g.u+past*g.dx,g.v+past*g.dv);
  fallAt[i]=raised(g.u,g.v)-raised(g.u+past*g.dx,g.v+past*g.dv);
 }
 if(s.mode==2)for(int i=1;i<n-1;i++){
  const Gate&g=gates[i];float sum=.55f*ease(3.6f,1.8f,g.width)+.35f*fabsf(corners[i])+(g.kind==Edge?.5f*ease(.3f,1.1f,g.h):0)+.5f*ease(.3f,1.5f,fallAt[i])+(g.kind==Ditch?.25f:0);
  for(int j=1;j<n-1;j++)if(j!=i&&gates[j].alt==g.alt){const float far=along(g,gates[j].u,gates[j].v);if(far>1&&far<16&&fabsf(across(g,gates[j].u,gates[j].v))<6)sum+=.35f*ease(16,9,far);}
  puzzle[i]=clamp(sum);
 }
 for(int k=0;k<2;k++){
  const float*p=settings+21+3*k;pools[k]={0,p[1],p[2]};
  for(int i=1;i<n-1;i++)if(p[0]>0&&gates[i].number==p[0]&&!gates[i].alt)pools[k].gate=i;
 }
 w.narrow=s.gait>=2;w.even=s.rate;w.first=1;w.halt.time=-1;
 w.wasGait=s.gait;w.wasLead=1;w.bobSpan=.1f;w.bobAt=1;
 const Bob b=bob(0),c=bob(s.rate*dt);
 s.height=w.plain[0]=b.height;s.pitch=w.plain[1]=b.pitch;w.moving[0]=(c.height-b.height)/dt;w.moving[1]=(c.pitch-b.pitch)/dt;
 feet();count=0;return 1;
}

// ---- One step ------------------------------------------------------------
// How deep he stands in water behind a fence in the country, 0 to 1.
float wade(){
 float in=0;
 if(s.mode==2)for(const Pool&p:pools)if(p.gate){
  const Gate&g=gates[p.gate];const float a=along(g,s.u,s.v);
  if(fabsf(across(g,s.u,s.v))<g.width*.5f+3)in=max(in,min(ease(p.from-.3f,p.from+1.2f,a),ease(p.to+.6f,p.to-.9f,a)));
 }
 return in;
}
// Pace, bend and the stores: impulsion, balance, heat and strength.
// Seconds until he meets something on an arc, at most T.
float freeFor(float turn,float v,float T,const int*by,int b,const int*at,int g){
 float x=s.u,z=s.v,yaw=s.yaw;const bool ring=s.mode!=2&&s.v>-gateEnd-.5f; // outside the gate there is no rail yet
 int past=0; // fences he stands in, or that he comes to rightly on this way
 for(int k=0;k<g;k++){const Gate&q=gates[at[k]];const float in=along(q,x,z);if(in>-.5f&&in<q.depth+.5f&&fabsf(across(q,x,z))<q.width*.5f+.7f)past|=1<<k;}
 for(float t=.1f;t<=T;t+=.1f){
  if(fabsf(yaw-s.yaw)<2.4f)yaw+=turn*.1f;
  const float dx=sinf(yaw),dz=cosf(yaw);x+=dx*v*.1f;z+=dz*v*.1f;
  for(int k=0;k<b;k++){
   // Where he is close already he only has to come no closer.
   Thing&o=things[by[k]];const float a=o.u-x,c=o.v-z,from=sqrtf(sq(o.u-s.u)+sq(o.v-s.v)),reach=max(o.r+.35f,min(o.r+.6f,from-.1f));
   if(a*a+c*c<reach*reach&&a*dx+c*dz>0){o.met=1;return t;}
  }
  if(ring&&((fabsf(x)>max(half-.8f,min(half-.05f,fabsf(s.u)+.25f))&&x*dx>0)||(fabsf(z)>max(railAt(z)-.8f,min(railAt(z)-.05f,(z*s.v>0?fabsf(s.v):0)+.25f))&&z*dz>0)))return t;
  for(int k=0;k<g;k++)if(!(past>>k&1)){
   const Gate&q=gates[at[k]];const float in=along(q,x,z),off=fabsf(across(q,x,z)),to=dx*q.dx+dz*q.dv;
   if(in<-.5f||in>q.depth+.5f||off>q.width*.5f+.7f)continue;
   if(to>=.42f&&in<.4f&&off<q.width*.5f+.43f){if(k<31)past|=1<<k;continue;}
   return t;
  }
 }
 return T;
}
// Nobody rides a horse through a hedge, along the inside of a rail or through the
// side of a fence. He takes the smallest turn that gets him round by himself.
// Where there is none he slows down until there is, or stands.
float around(float turn){
 w.slow=99;
 if(w.duck!=0||s.down>0||stepping()){w.shun=follow(w.shun,0,9);return turn+w.shun;}
 const float v=max(1.3f,s.speed),T=clamp(5/v,1.2f,2.f),sees=v*T+1.4f;int by[32],b=0,at[16],g=0;
 for(int i=0;i<stood&&b<32;i++)if(sq(things[i].u-s.u)+sq(things[i].v-s.v)<sq(sees+things[i].r))by[b++]=i;
 for(int i=1;i<n-1&&g<16;i++){const Gate&q=gates[i];if(i!=int(s.focus)&&sq(q.u-s.u)+sq(q.v-s.v)<sq(sees+q.width*.5f+q.depth))at[g++]=i;}
 const float most=max(1.f,1.35f*tune.turnGrip/v),side=fabsf(w.shun)>.05f?sign(w.shun):turn<0?-1:1;
 float best=-1,goes=0;
 static const float ways[]={0,.2f,.45f,.75f,1.1f,1.6f,2.2f};
 for(float way:ways)for(int k=0;k<(way?2:1);k++){
  const float add=k?-side*way:side*way,full=clamp(turn+add,-most,most);
  if(way&&fabsf(full-turn)<way-.24f)continue;
  const float free=freeFor(full,v,T,by,b,at,g);
  if(free>best+.05f){best=free;goes=full-turn;}
  if(free>=T)goto found;
 }
 w.slow=sqrtf(2*tune.pullUp*max(0.f,best*v-.5f));
 if(best<.6f){
  // He stands right in front of it, and turns away on his hind legs.
  float a=0,c=0,least=1e9f;const float dx=sinf(s.yaw),dz=cosf(s.yaw);w.slow=min(w.slow,.45f);
  for(int k=0;k<b;k++){Thing&o=things[by[k]];const float x=s.u-o.u,z=s.v-o.v,far=sqrtf(x*x+z*z)-o.r;if(far<least&&x*dx+z*dz<0){least=far;a=x;c=z;o.met=1;}}
  if(s.mode!=2){
   if(half-fabsf(s.u)<least&&s.u*dx>0){least=half-fabsf(s.u);a=-s.u;c=0;}
   if(railAt(s.v)-fabsf(s.v)<least&&s.v*dz>0){a=0;c=-s.v;}
  }
  const float to=a*dz-c*dx;goes=(fabsf(w.shun)>.4f?sign(w.shun):to<0?-1:1)*1.1f-turn;
 }
 found:
 w.shun=follow(w.shun,goes,9);
 return turn+w.shun;
}
// The leg. He takes it when a hind foot is on its way forward: a tap just before they
// land drives him on, anywhere else it says little, and a leg that never lets go or
// nags says less every time.
constexpr float legEarly=.17f; // seconds before the hind feet come under
void legs(bool tap){
 const float calm=1.35f-.6f*w.t.temper;
 w.drive=max(0.f,w.drive*(1-dt*tune.legFades*calm));w.dull=max(0.f,w.dull-.16f*dt);w.tapped+=dt;
 s.leg=follow(s.leg,0,2.2f);
 if(!tap||helps(0))return;
 const float half=s.gait==2?.5f:1,to=(half-fmodf(s.phase,half))/max(.6f,s.rate),from=fmodf(s.phase,half)/max(.6f,s.rate);
 const float miss=min(fabsf(to-legEarly),from+legEarly),nags=ease(.75f,.45f,w.tapped*max(1.f,s.rate)/half*1.f);
 s.beat=s.air>=0?0:(1-.85f*ease(.08f,.24f,miss))*(1-.6f*nags);
 w.drive+=(1-w.drive)*tune.legTap*s.beat*(1-.7f*w.dull)*firm();
 w.dull=clamp(w.dull+.05f+.16f*(1-s.beat));
 // What the leg sends forward stays in him when a hand is there that catches it.
 if(s.gait>=3)s.imp+=(1-s.imp)*tune.legFills*s.beat*(1-.7f*w.dull)*(.45f+.9f*min(.6f,s.collect))*(1-.6f*s.against)*firm()*(1-.5f*sq(1-s.tank));
 s.leg=1;w.tapped=0;
}
// Where he sits. The hands and knees of the player say where he wants to be. Where he is,
// his own weight decides: the horse goes up without him and comes down before him.
constexpr float onNeck=.32f; // metres in front of his balance: there the crest holds him, rider.h
void weight(){
 float to=clamp(input.lateral,-1,1);
 if(helps(2)){
  if(s.air>=0)to=.72f*ease(.04f,.36f,s.air)*(1-ease(.64f,1.f,s.air));
  else if(w.sinceSeat<.5f)to=min(to,-.35f);
 }
 if(s.down>0)to=0;
 const float up=(w.moving[0]-w.heave)/dt,on=(s.speed-w.went)/dt;w.heave=w.moving[0];w.went=s.speed;
 rider::Move m{};
 m.pitch=clamp(s.pitch,-.5f,.6f);m.lean=clamp(w.body.lean,-.5f,.5f);
 if(s.air>=0){
  // The hind feet push him forward and up, and then he falls like a stone, nose up or down.
  const float a=clamp(up,-14.f,24.f);
  if(a>0){m.az=a;m.ax=.24f*a;}else{m.az=a*rider::cosine(m.pitch);m.ax=a*rider::sine(m.pitch);}
  m.lean=0;
 }else{m.az=clamp(up,-9.f,20.f);m.ax=clamp(on,-9.f,9.f);m.ay=clamp(s.turn*s.speed,-9.f,9.f);}
 felt=m;rider::Want q{};
 q.ahead=to>0?.17f*to:.13f*to;q.side=.08f*s.steer;q.up=w.high+.11f*max(0.f,to);
 q.grip=helps(2)?1:(s.irons==3?.1f:s.irons>0?.55f:1)*ease(.05f,.4f,s.seat);
 if(!(w.man.mass>0))rider::set(w.man);
 if(s.down>0)rider::set(w.man);else rider::step(w.man,q,m);
 // He stops dead in front of the fence and the rider goes on, as far as the neck. Who sits up as
 // soon as he feels it stays on it. Who still leans over the fence that never came goes over
 // the neck. With the seat ridden for him nobody does.
 if(!helps(2)&&s.air<0&&s.down<=0&&w.halt.time>tune.seatWakes&&w.wait>0&&w.halt.speed>tune.seatOver&&w.man.ahead>onNeck&&input.lateral>.35f)fall(Leaning,s.lean<0?-1:1);
 // Who was thrown on to the neck pushes himself up again with both hands, and who hangs beside
 // the saddle steps into the outer stirrup and pulls himself back by the mane.
 if(s.air<0&&s.down<=0){
  const float side=w.man.side,out=max(0.f,fabsf(side)-.17f);
  if(w.sinceSeat>.6f)w.man.vx-=max(0.f,w.man.ahead-.12f)*45*dt;
  w.man.vy-=(side<0?-1.f:1.f)*min(14.f,90*out)*dt;if(out>0)w.man.vy*=1-3*dt;
 }
 w.sat=w.man.ahead>0?w.man.ahead/.17f:w.man.ahead/.13f;
 s.weight=follow(s.weight,clamp(w.sat,-1,1),12);
 w.sinceSeat=s.air>=0?0:w.sinceSeat+dt;
}
// The hand. It takes and gives. Held on, he leans against it, and in the end he pulls.
void reins(){
 const bool own=!helps(1);
 const float take=own?clamp(input.collection):0;
 w.apart=follow(w.apart,own?clamp(input.stride,-1,1):0,8);
 const bool held=w.both>.30f;
 w.took=follow(w.took,take,take>w.took?7.f:9.f);
 // One rein alone, and be it for a whole turn, is not what he leans against.
 w.both=max(0.f,w.took-.5f*fabsf(w.apart));
 // A half-halt is worth something at the moment it is let go: he sits down behind.
 if(held&&w.both<=.30f&&w.holding>.12f&&s.air<0&&s.gait>=3)s.balance+=tune.gives*(1-s.balance)*ease(.12f,.3f,w.holding)*(1-ease(.15f,.6f,s.against));
 w.holding=w.both>.30f?w.holding+dt:max(0.f,w.holding-2.6f*dt);
 const float push=w.both>.30f?tune.against*(w.both-.12f)*ease(.40f,.95f,w.holding)*(1.35f-.7f*w.t.trust+.4f*s.heat*w.t.temper):-1.25f;
 s.against=clamp(s.against+dt*push);
 // What he feels in each hand: the soft weight of the bit, the squeeze, and his own neck.
 const float leans=.22f*ease(.8f,.4f,s.balance)+.30f*s.against+.25f*s.heat*w.t.temper,slack=clamp(max(0.f,w.sat)*(s.air>=0?1.f:.55f)),soft=.42f*(1-.9f*slack);
 const float turn=.22f*s.steer+.4f*w.apart,both=own?w.took:.8f*s.collect;
 s.reinL=follow(s.reinL,clamp(soft+(leans+.5f*both)*(1-.8f*slack)-turn),6);
 s.reinR=follow(s.reinR,clamp(soft+(leans+.5f*both)*(1-.8f*slack)+turn),6);
}
// Over the fence the horse stretches his neck and needs the rein. Who folds for himself gives it
// for himself too: what the hand still holds as he goes up catches him in the mouth.
void gives(){
 if(settings[36]<=0||helps(1)||helps(2))return;
 const float to[]={clamp(input.collection-.5f*input.stride),clamp(input.collection+.5f*input.stride)};
 for(int i=0;i<2;i++)w.hand[i]=follow(w.hand[i],to[i],to[i]>w.hand[i]?12.f:15.f);
 w.took=.5f*(w.hand[0]+w.hand[1]);w.apart=w.hand[1]-w.hand[0];
 s.reinL=follow(s.reinL,clamp(.12f+w.hand[0]),6);s.reinR=follow(s.reinR,clamp(.12f+w.hand[1]),6);
 s.pullL=follow(s.pullL,s.reinL,9);s.pullR=follow(s.pullR,s.reinR,9);
}
// ---- The rider on the horse -----------------------------------------------
// Hands, legs and weight do not say what happens. They push on the body of world/horse.h,
// and what he makes of it happens: from version 26 on. What the game rides for a rider goes
// through the same hands and legs, given as an ordinary rider gives them.
constexpr float reach[]={-.055f,-.025f,0,.020f,.038f},perch[]={0,.07f,.14f,.22f}; // metres
bool turns(){return input.assist>=24;} // his turns are ridden for him
bool carries(){return s.air<0&&s.down<=0&&w.duck==0&&!w.sour&&!w.backing&&s.gait>0&&!(w.again&&s.dist<4)&&w.slow>1.5f;}
// Where a hind foot is in its stride: 0 as it leaves the ground.
float gone(int i){const horse::Horse&b=w.body;float x=b.phase-horse::lands(b,2*i)-horse::stays(b);x-=floorf(x);return x>.6f?x-1:x;}
// The leg is heard while both hind feet are on their way, from the third beat on: who presses when he feels it is in time.
float opens(int i){return w.body.gait<3?.8f:1-ease(.13f,.28f,fabsf(gone(i)-.155f));}
// What a stride costs at this speed, in the measure of `work`.
float costs(float v){return horse::costs(w.body,{s.grip,0,w.deep,0},v);}
constexpr float ford=.45f; // metres of water over the ground of a hollow and of a ditch behind a fence
// What his riders have taught him, each from -1 to 1. 0 rides as before. The numbers and their meaning are those
// of web/career/hand/habit.ts: the right end of leg, hand and turn is the good one. The fifth, 0 to 1, is a horse
// who has been kicked and now expects it: a firm leg sends him off.
struct Taught{float pace,leg,hand,turn,sharp;};
// Who has legs or hands ridden for him gets a third of it.
Taught taught(){const float k=helps(0)||helps(1)?.33f:1;return {k*settings[37]*(1-ease(.1f,.5f,w.calmed)),k*settings[38]*(settings[38]<0?1-ease(.1f,.5f,w.woken):1),k*settings[39]*(settings[39]<0?w.lies:1.f),k*settings[40],k*max(0.f,settings[41])};}
constexpr float leansOn=.36f; // balance that a horse loses who lies on the hand
// Every habit has one right answer, the one that a good rider gives, and it holds for a few strides.
//  rushes  take him back early on the way to the fence, and let go again
//  waits, dead to the leg  one short leg that means it, in the beat, three to ten strides out
//  sharp   a soft leg, for a firm one is what he expects
//  leans   give with both reins for a moment, again and again: he cannot lean on nothing
void answers(){
 const float hand=max(w.hand[0],w.hand[1]),leg=max(input.leg[0],input.leg[1]);const bool near=s.left>=2.5f&&s.left<11.f;
 w.calmed=s.air>=0?0:max(0.f,w.calmed-.04f*dt);w.woken=max(0.f,w.woken-.04f*dt);
 w.kept=near&&hand>.45f?w.kept+dt:hand<.15f?0:w.kept;
 if(settings[37]>0){if(near&&hand>.45f&&w.kept>.12f)w.gave=1;if(w.gave>0&&hand<.22f){w.calmed=1;w.gave=0;}if(!near)w.gave=0;}
 // One short leg that means it: full within the beat, and off again.
 if(leg>.05f){w.tapFor+=dt;w.tapHow=max(w.tapHow,leg*max(opens(0),opens(1)));}
 else{if(near&&w.tapHow>.85f&&w.tapFor>.05f&&w.tapFor<.17f){w.woken=1;if(settings[37]<0)w.calmed=1;}w.tapFor=w.tapHow=0;}
 if(s.air>=0)w.woken=0;
 w.open=min(w.hand[0],w.hand[1])<.10f?w.open+dt:0;w.light=w.open>.12f?1:max(0.f,w.light-.28f*dt);w.lies=clamp(w.lies+dt*(w.open>.12f?-9.f*w.lies:(1-w.light)*(1-w.lies)/1.5f));
}
// The leg. How long it presses is how strong it is. One that stays on goes dead, and one that
// comes while the hind foot stands only bothers him: he stops listening.
void pressing(horse::Aids&a){
 if(settings[37]||settings[38]||settings[39])answers();
 // Beside the leg that the help gives, his own is only a word more: what it adds is power (carry()).
 const bool aided=helps(0)&&s.mode!=2;
 const float strong=(aided?60.f:250.f)*(1-.14f*settings[33])*(1+.16f*settings[34])*firm()*(1-.65f*w.dull);const Nature is=nature();
 for(int i=0;i<2;i++){
  const float l=clamp(input.leg[i]);
  if(l>0&&w.press[i]<=0&&(i==0||w.press[0]<=0||w.press[0]>.12f))w.met=w.given=w.said=0;
  w.press[i]=l>0?w.press[i]+dt:0;
  // The lazy one lets a leg pass that asks nicely, the hot one goes before it has closed.
  const float heard=aided?1.f:1-is.lazy*mix(.42f,-.12f,ease(.45f,.80f,l))+.12f*is.hot+(taught().leg<0?.26f*taught().leg:0)+.36f*ease(.35f,.75f,l)*taught().sharp;
  const float n=l*heard*strong*ease(.25f,.17f,w.press[i]),open=opens(i),one=n*dt/45;
  a.leg[i]=n;
  if(l>0){
   w.given+=one;w.met+=one*open;s.beat=w.met/max(.001f,w.given);
   if(!aided)w.dull=clamp(w.dull+one*(.03f+.34f*(1-open))*(1+.5f*settings[34]));
   s.heat=clamp(s.heat+one*(tune.spurHeat*settings[34]*w.t.temper+.012f*is.hot*(aided?0:l)));
  }
 }
 // A leg of his own, given in the beat, sends the horse on. One beside the beat only bothers him.
 if(!aided){
  const float good=max(a.leg[0]*opens(0),a.leg[1]*opens(1))/45,bad=max(a.leg[0]*(1-opens(0)),a.leg[1]*(1-opens(1)))/45;
  w.sends=clamp(w.sends+dt*(.5f*(1-w.sends)*good-w.sends*(.45f+.8f*bad)));
  w.closes=clamp(w.closes+dt*(1.6f*(1-w.closes)*good-2.6f*w.closes));
  w.gathers=clamp(w.gathers+dt*(1.5f*(1-w.gathers)*max(0.f,max(w.hand[0],w.hand[1])-.10f)-.07f*w.gathers));
 }
 // The page hears of a leg when it has done its work or lets go, and `beat` says how good it
 // was. One that stays on is heard again and again, and is worth nothing.
 const float on=max(w.press[0],w.press[1]);
 if(w.said>0)w.said=on>0?w.said+dt:w.said;
 else if(w.given>0&&(on<=0||on>=.15f)){w.said=dt;s.leg=1;}
 if(w.said>.6f){w.met=w.given=s.beat=0;w.said=on>0?dt:0.f;if(on>0)s.leg=1;}
}
// How the help rides across the country: he runs where there is room, and comes back in time for
// what lies in front of him, more for a narrow fence, a corner, a step or a drop. W and S say
// how bold that is.
struct Going{float speed,room;};
Going across(){
 const int i=int(s.next);const Gate&g=gates[i];const float pace=helps(0)?clamp(input.pace,-1,1):0;
 const float u=g.u-s.u,v=g.v-s.v,far=max(0.f,sqrtf(u*u+v*v)-1);const bool home=i>=n-1;
 const float hard=(g.width<2.4f?1.f:0.f)+(corners[i]?.8f:0.f)+(g.kind==Edge?1.3f:0.f)+(g.kind==Bank?.4f:0.f)+(g.part>0?.9f:0.f);
 const float most=tune.helpGallop*(1+.06f*pace),comes=max(6.4f,8.9f-1.1f*hard)*(1+.08f*pace);
 // The way to it is an arc: as fast as that lets him.
 auto apart=[](float x){return cosf(x)<0?1.f:fabsf(sinf(x));};
 const float way=atan2f(u,v),bent=max(.05f,max(apart(way-s.yaw),apart(atan2f(g.dx,g.dv)-way)));
 const float bend=home?99.f:max(6.4f,sqrtf(tune.helpBend*max(14.f,far)/(2*bent)));
 const float turn=clamp(fabsf(s.turn));
 return {min(bend,min(most-3.6f*ease(.25f,.9f,turn),home?most:sqrtf(comes*comes+2*1.3f*max(0.f,far-32)))),home?99.f:far};
}
// A turn, half-halts and the leg as the help gives them.
void helped(horse::Aids&a,float wanted){
 const horse::Horse&b=w.body;const float r=max(.6f,b.rate),turn=fabsf(wanted);const int in=wanted>0?1:0,out=1-in;
#if RIDE>37
 // Who has long strides is held a little shorter, and a short one sent on a little, so that the strides fit between the fences. A rider
 // who has the pace himself finds that out by himself.
 const float fits=1-.09f*(w.t.stride-.5f);
#else
 const float fits=1;
#endif
 if(helps(0)){
  // Pace: W and S say how much.
  static const float usual[]={0,1.5f,3.4f,0,0};
  const float pace=clamp(input.pace,-1,1);
  const float want=s.target>=4?across().speed:s.target>=3?tune.canter*fits*(1.03f+.20f*pace):usual[int(s.target)];
  const bool up=b.gait<min(3.f,s.target);
  const float need=up?.9f:costs(want)*(1+.25f*w.took)-b.work+.05f+.12f*(want-b.speed),x=clamp(need/.19f,0,1.15f),u=x/(1-.5f*x);
  // Both legs of a stride say the same, whatever he asks for in between: one that says more than the other bends him, and he leaves the line.
  w.pairAt+=dt;if(w.pairAt>1)w.pair=0;
  for(int i=0;i<2;i++){
   const float q=gone(i);
   if(q<=.03f||q>=.16f){if(w.pair==3&&w.pairLast==i)w.pair=0;continue;}
   if(!w.pair){w.pairSays=b.speed<want+.5f?u:0;w.pairAt=0;}
   if(!(w.pair>>i&1)){w.pair|=1<<i;w.pairLast=i;}
   // And they are a pair. The hind feet leave the ground one after the other, so the legs close one after the other too, and a
   // horse who yields to each of them swings from side to side: after every landing, and whenever he was sent on.
   if(w.pairSays>0){const float n=firm()*w.pairSays*45*r/.13f;a.leg[i]=max(a.leg[i],n);a.drive[i]=n;}
  }
 }
 if(helps(1)){
  static const float usual[]={0,1.5f,3.4f,0,0};
  const float pace=helps(0)?clamp(input.pace,-1,1):0,want=s.target>=4?across().speed+.1f:s.target>=3?tune.canter*fits*(1.06f+.2f*pace):usual[int(s.target)];
  const float beat=b.phase>.08f&&b.phase<.55f?1.f:0.f;
  float hand=.10f+.62f*w.took;
  if(b.speed>want+.25f&&!(helps(0)&&b.gait<s.target))hand+=beat*clamp((b.speed-want)*.55f,.2f,.7f);
  if(b.gait>=3)hand+=beat*.45f*clamp((.70f-s.balance)*3);
  for(int i=0;i<2;i++)a.hand[i]=max(a.hand[i],.075f*min(.95f,hand));
 }
 // Small corrections in full, and a whole turn no harder than he can take it. Without that he drifted wide in every turn and came to the next fence too close.
 if(turns()){const float says=wanted*(1.7f-.55f*turn);a.look=says;a.side=.08f*says;}
 if(turns()&&turn>.03f){
  // The inner rein opens the turn, and the outer one takes over as he comes round.
  const float still=clamp(1.2f*turn-(wanted>0?b.turn:-b.turn)/.65f,0,1);
  // Out of a halt it only shows him the way, or he would be held where he stands.
  const float goes=.2f+.8f*ease(.4f,2.4f,b.speed);
  // Light while he keeps the pace of a course, and firmer the more he runs through the turn. Across
  // the country there is no such pace, and the rein is the same at every one.
  const bool field=s.mode==2;
  // Who sends him on with his own leg, and takes him back with his own hand when it is needed, gets most of
  // that pace. Whoever only gives the leg does not have him in hand yet, and the rein keeps helping him.
  // A horse that runs away by himself is taken back.
  const float let=helps(0)?0:.7f*ease(.10f,.35f,w.sends)*ease(.10f,.35f,w.gathers)*(1-clamp(1.6f*s.heat*w.t.temper))*(1-s.against);
  const float runs=field?0:ease(tune.canter-.30f,tune.canter+.30f,b.speed)*(1-let),lays=field?.036f:mix(.031f,.085f,runs);
  a.hand[out]=max(a.hand[out],goes*lays*turn*(1-.7f*still));a.hand[in]=max(a.hand[in],goes*(lays*turn+(field?.045f:mix(.041f,.075f,runs))*still));
  // The inner leg bends him and gives back what this rein takes. Where the rider has the leg himself it
  // gives a little more, or a press that comes late would cost him the time in every turn.
  const float q=gone(in),lost=clamp((costs(b.speed)-b.work)/.19f+tune.legKeeps,.35f,.9f)*(1-.8f*max(w.hand[0],w.hand[1]));
  if(q>.03f&&q<.16f)a.leg[in]=max(a.leg[in],firm()*lost*turn*(helps(0)||field?45.f:mix(75.f,30.f,runs))*r/.13f);
 }
}
// The word for the other lead: weight, and the outer leg behind the girth.
void changing(horse::Aids&a){
 const horse::Horse&b=w.body;
 if(s.change){w.word=1.3f;w.bends=0;s.change=0;}
 // Not for the swing that a bend leaves in him, and not in the last strides, where he looks at the fence.
 w.swung=follow(w.swung,s.turn,1.6f);
 if((turns()||helps(0))&&w.word<=0&&b.gait>=3&&s.lead*w.swung<-.26f&&s.lead*s.turn<-.20f&&!(s.left>=0&&s.left<2.5f)){w.word=.8f;w.bends=1;}
 // What a bend has asked for ends with the bend. Else he would change when he is back on the old one.
 if(w.bends&&s.lead*s.turn>=0)w.word=0;
 if(w.word<=0)return;
 w.word=max(0.f,w.word-dt);
 const int out=s.lead>0?1:0;a.side-=.05f*s.lead;a.behind[out]=1;a.behind[1-out]=0;
 if(gone(out)>-.05f&&gone(out)<.3f)a.leg[out]=max(a.leg[out],260.f);
}
// How he feels in this stride, for no two are alike: he hurries and dawdles, leans to one
// side and then to the other, goes slower away from the gate and faster towards it.
void minds(){
 const int k=w.strides+37*int(s.next);const float wild=(.45f+.75f*w.t.temper)*(1-.4f*s.flow);
 // Now and then he has an idea of his own: he runs on, or he sucks back and falls to one side.
 // Close to a fence he leaves that, for there he looks at the fence.
 if(w.idea<=0&&!(s.left>=0&&s.left<2.5f)&&chance(k,42)<tune.ideas*(.5f+w.t.temper)*(1-.6f*s.flow)){
  w.idea=2;w.ideaPace=chance(k,43)<.25f+.6f*w.t.temper?1.f:-1.f;w.ideaSide=2*chance(k,44)-1;
 }
 const bool own=w.idea>0;w.idea-=1;
 w.mood=mix(w.mood,own?1.7f*w.ideaPace:wild*(2*chance(k,40)-1),own?.8f:.55f);
 w.aside=mix(w.aside,own?1.6f*w.ideaSide:wild*(2*chance(k,41)-1),own?.7f:.45f);
}
// An honest horse locks on to the fence that he is shown, and holds the line by himself for the
// last strides: the more, the more he trusts this rider, and not while he doubts it.
float locks(){
 if(s.mode!=2||s.air>=0||s.focus<0||s.focus!=s.next||s.dist<1.2f||w.duck!=0)return 0;
 const Gate&g=gates[int(s.focus)];
 return -clamp(s.offset/(.4f*min(3.f,g.width)),-1,1)*(helps(0)?ease(34.f,20.f,s.dist)*(1-.5f*clamp(2.5f*w.wavers)):ease(20.f,13.f,s.dist)*clamp(.15f+.85f*s.trust)*(1-clamp(2.5f*w.wavers)))*(1-.7f*s.against);
}
void carry(float wanted){
 horse::Horse&b=w.body;
 if(!w.carried){
  const horse::Horse old=b;
  horse::set(b,s.speed,s.lead);b.gait=int(s.gait);b.run=b.gait>3?1:0;b.phase=s.phase;b.turn=s.turn;b.rate=max(.5f,s.rate);
  b.spring=.12f+.5f*s.imp;b.work=max(horse::ease_[b.gait],costs(s.speed));
  if(old.neck>0){b.neck=old.neck;b.pull[0]=old.pull[0];b.pull[1]=old.pull[1];b.hold=old.hold;}
  w.carried=1;w.pulse=1;w.pace=s.speed;
 }
 const float pull=s.heat*w.t.temper,water=wade(),hill=slope(),before=max(0.f,w.sat);
 horse::Aids a{};
 // The hands. A sharp bit makes more of the same hand.
 const float left=clamp(input.collection-.5f*input.stride),right=clamp(input.collection+.5f*input.stride);
 const float sharp=1+.25f*settings[32],hold=firm();
 for(int i=0;i<2;i++){
  const float to=helps(1)?0:i?right:left;w.hand[i]=follow(w.hand[i],to,to>w.hand[i]?12.f:15.f);
  a.hand[i]=.075f*w.hand[i]*sharp*hold*(1+.62f*min(0.f,taught().hand));
 }
 a.rein=w.rein-.030f*before;
 // The weight, the seat, and where he looks. The outer leg lies behind the girth.
 s.steer=follow(s.steer,wanted,10.f*(1-.5f*w.recover)*(.5f+.5f*hold));
 w.wavers=follow(w.wavers,w.unsure,2.5f);{const float fear=foresees();w.fears=follow(w.fears,fear,fear>w.fears?6.f:2.f);}
 // Where he stands it is over, and it leaves him gently.
 {const float now=s.speed>.8f?max(w.wavers,w.fears):0;s.wavers=now>s.wavers?now:follow(s.wavers,now,3.f);}
 // The look and the seat tell him where to. Reins and legs are what turns him.
 const float line=(s.mode==2&&helps(0)?1.7f:1.f)*tune.locks*locks();if(helps(1)||turns())s.steer=clamp(s.steer+dt*4*line,-1,1);
 a.look=tune.lookTurns*s.steer+line;a.side=tune.seatTurns*s.steer+.06f*line;a.ahead=w.sat>0?.17f*w.sat:.13f*w.sat*(1-.35f*settings[33]);a.up=w.high;
 // Two legs that do the same drive. One that does more bends him, and then the outer one goes behind the girth.
 if(fabsf(s.steer)>.35f&&(turns()||fabsf(input.leg[0]-input.leg[1])>.12f))a.behind[s.steer>0?0:1]=1;
 pressing(a);helped(a,s.steer);changing(a);
 // One leg is enough for a horse that stands: he walks on by himself, in his own beat, until a hand says no.
 if(w.sets>0&&b.gait<2&&b.speed<1.4f&&w.hand[0]+w.hand[1]<.4f)for(int i=0;i<2;i++){const float q=gone(i);if(q>.03f&&q<.16f)a.leg[i]=max(a.leg[i],firm()*45*max(.6f,b.rate)/.13f);}
 if(w.stands||(helps(0)&&s.target==0)){a.leg[0]=a.leg[1]=0;for(float&h:a.hand)h=max(h,.055f);a.ahead=min(a.ahead,-.06f);}
 // The horse as he is today, and in this stride.
 const float straight=turns()||helps(1)?.25f:1,home=s.mode==2?0:clamp((s.v+gateEnd)/90,0,1),x=-s.u,z=-gateEnd-s.v,far=sqrtf(x*x+z*z)+.1f;
 const float to=(x*sinf(s.yaw)+z*cosf(s.yaw))/far,over=(x*cosf(s.yaw)-z*sinf(s.yaw))/far; // to the gate, and on which side it lies
 horse::Traits t{};const Nature is=nature();w.fresh=max(0.f,w.fresh-dt*(.45f+.35f*max(0.f,.4f-w.both)));
 t.power=.90f+.20f*w.t.power;t.stride=.93f+.14f*w.t.stride+.035f*is.large-.030f*is.small;t.supple=(.75f+.5f*w.t.scope)*(1-.45f*s.against);
 t.forward=.55f+.50f*w.t.temper+1.1f*pull+.5f*s.against+.60f*w.mood+.25f*home*to*w.t.temper+(helps(0)?.3f:1.f)*(is.hot*(.03f+.45f*w.fresh)-.42f*is.lazy*(1-w.drive))
  -1.1f*w.wavers-1.6f*s.lookHow*(1-.6f*s.pace)-.8f*sq(1-s.tank)+(s.mode==2&&s.target>3?1.f:0.f)-(helps(0)&&s.target<b.gait?2.f:0.f)
  +(taught().pace>0?1.3f:.95f)*taught().pace*(s.left>=0?ease(6.5f,3.f,s.left):0);
 t.crooked=straight*(1-.5f*max(0.f,taught().turn))*(clamp(w.crooked/tune.crooked,-1,1)*(1.4f-.5f*s.tank)+.7f*w.aside+1.5f*w.wavers*w.leansTo+.5f*home*over*(1-.5f*s.trust))
  +1.9f*min(0.f,taught().turn)*sign(s.steer)*ease(.12f,.45f,fabsf(s.steer))*ease(5.2f,6.3f,w.pace);
 const horse::Ground e={s.grip,hill,w.deep,ford*water};
 const int was=b.gait,lead=b.lead;const float phase=b.phase,work=b.work;
 // Short and quick strides, before a fence and after it, are strides of the same body.
 const float own=b.rate,now=own*w.pulse,part=2.5f*dt/(1+2.5f*dt);
 b.rate=now;horse::step(b,a,e,t);b.rate=own+(b.rate-now+part*(now-own)); // his own beat goes on underneath
 // With the fence right in front of him he leaves the ground as he came to it, and changes nothing any more.
 if(s.left>=0&&s.left<.5f&&was>=3&&(b.gait<was||b.lead!=lead)){b.gait=was;b.lead=lead;b.work=max(b.work,work);}
 if(w.brakes>0){
  constexpr float lasts=.26f;const float from=min(w.braked,lasts),to=min(w.braked+dt,lasts);
  b.speed=max(1.5f,b.speed-w.brakes*.5f*(cosf(3.14159f*from/lasts)-cosf(3.14159f*to/lasts)));
  w.braked=to;if(to>=lasts)w.brakes=0;
 }
 w.pace=mix(w.pace,b.speed,3.5f*dt);
 w.rounded=b.phase<phase;
 // What throws him out of his stride: a stumble, a short one before the fence, a fright.
 if(w.turned>0||w.backed>0||s.speed>w.slow){
  const float most=b.speed*(1-.45f*w.turned)*(w.backed>0?.5f+.5f*w.size:1);
  b.speed=follow(b.speed,min(most,w.slow),3.5f+5*w.turned);
 }
 w.turned=follow(w.turned,0,1.1f);w.rush=follow(w.rush,0,1.f);
 if(w.rounded)minds();
 if(b.gait!=was)w.smooth=b.gait>was;
 if(b.lead!=lead&&b.gait>=3){s.lead=b.lead;if(was>=3)emit(LeadChange);w.word=0;}
 const float dies=b.gait==3&&s.changed>.8f&&!(s.left>=0&&s.left<1.5f)?ease(.94f,.76f,b.work)*ease(5.8f,5.2f,b.speed):0;
 s.fades=follow(s.fades,dies,dies>s.fades?5.f:2.5f);
 s.gait=b.gait;s.phase=b.phase;
 if(!helps(0))s.target=max(1.f,s.gait); // nobody asks for a gait: it comes out of the leg
 s.speed=b.speed;s.turn=b.turn;s.lat=b.drift;
 // What the rest of the ride and the page read of him.
 const float leg=clamp(max(a.leg[0],a.leg[1])/220);
 s.leg=helps(0)?follow(s.leg,.7f*leg,4):follow(s.leg,0,2.2f);s.legL=follow(s.legL,clamp(a.leg[0]/260),14);s.legR=follow(s.legR,clamp(a.leg[1]/260),14);
 w.drive=max(0.f,w.drive*(1-dt*.55f));w.drive+=(1-w.drive)*clamp((a.leg[0]*opens(0)+a.leg[1]*opens(1))*dt/45*.55f);
 s.pace=follow(s.pace,min(1.f,1.25f*w.drive),2.f);
 s.collect=follow(s.collect,clamp((b.hold-48)/150),3.f);w.holds=s.collect;
 w.took=helps(1)?follow(w.took,clamp(input.collection),2.f):.5f*(w.hand[0]+w.hand[1]);w.apart=w.hand[1]-w.hand[0];
 s.bend=b.bend;s.drift=b.drift;s.length=b.length;s.mood=w.mood;
 w.dull=max(0.f,w.dull-.16f*dt);
 const bool held=w.both>.30f;
 w.both=clamp((b.hold-70)/170-.21f*taught().hand);w.holding=held?w.holding+dt:max(0.f,w.holding-2.6f*dt);
 // Against the hand, if it takes and does not give.
 const float push_=held?tune.against*(w.both-.12f)*ease(.40f,.95f,w.holding)*(1+.45f*settings[32])*(1.35f-.7f*w.t.trust+.4f*pull):-1.25f;
 s.against=clamp(s.against+dt*(helps(1)?-1.25f:push_));
 // Within a stride the reins tighten and give. What the hands hold over the whole of it is the contact.
 s.pullL=1-expf(-b.pull[0]/95);s.pullR=1-expf(-b.pull[1]/95);
 s.reinL=follow(s.reinL,clamp(b.pull[0]/95),1.1f);s.reinR=follow(s.reinR,clamp(b.pull[1]/95),1.1f);
 // What his hind legs could give now: how much weight they carry, how far they are under him.
 const float under=.5f*(b.under[0]+b.under[1]),quarters=(1.6f*b.rear+1.05f*b.spring-.02f)*(.17f+.30f*under)*(1-.35f*b.wild)*(b.gait<3?.6f:1);
 // The help keeps him cantering. What a big fence takes beyond that comes from the rider's own
 // leg in the last strides, or in part from W. A leg that never lets go gives nothing more.
 float full=1;
 if(helps(0)&&s.mode!=2){
  const float own=max(clamp(max(input.leg[0],input.leg[1])),.6f*clamp(1.4f*input.pace));
  w.holdsOn=own>.2f?w.holdsOn+dt:max(0.f,w.holdsOn-1.4f*dt);
  w.gives=follow(w.gives,own*ease(4.2f,2.4f,w.holdsOn),own>.2f?tune.helpTakes:tune.helpFades);
  full=mix(tune.helpFill,1.f,w.gives);
 }
 // Dead to the leg: he keeps his strength to himself until one comes that means it.
 if(taught().leg<0)full*=1+.34f*taught().leg;
 // Who has learned that a leg comes in his beat and means something keeps himself going.
 s.imp=follow(s.imp,min(1.f,(1+.10f*max(0.f,taught().leg))*full*clamp((quarters-tune.quartersLow)/(tune.quartersHigh-tune.quartersLow))),full<1?3.2f:1.6f);
 // Going downhill the weight falls forward.
 const float poise=clamp(tune.poise+tune.poiseCarried+3.2f*(b.rear-.40f)-.50f*(1-b.poise)-.45f*b.wild-tune.poiseFast*max(0.f,s.speed-6.6f)*(s.mode==2?.4f:1.f)-.12f*(1-s.tank)-tune.poiseHill*max(0.f,-hill)-.14f*water-.12f*pull-.12f*before-.20f*s.against-leansOn*max(0.f,-taught().hand)
  +.06f*max(0.f,taught().hand)+.05f*max(0.f,taught().turn)*ease(.1f,.5f,fabsf(s.turn)));
 s.balance=clamp(s.balance+dt*(tune.regain+tune.regainHand*s.collect)*(1+1.5f*max(0.f,-taught().hand))*(1-.35f*pull)*(1+tune.flowPoise*s.flow)*(poise-s.balance),.12f,1);
 s.hand=follow(s.hand,clamp(b.hold/190),2.5f);
}
// Jumping aside, and going round what stands in his way: that is his own.
void aside(){
 if(w.shyHow>0){
  w.shyAt+=dt;const float x=w.shyAt/.5f;
  if(x>=1)w.shyHow=0;
  else{s.lat+=w.shySide*w.shyHow*1.5f*wave(x)*wave(x);s.turn+=w.shySide*w.shyHow*.9f*wave(2*x);}
 }
 s.turn=around(s.turn);
 s.yaw+=dt*s.turn;
}
// Without a rider, in front of a stop, stepping back and out of a halt he goes as he always did.
void alone(float&leg,float&hand,float&both,float&falls){
 const bool xc=s.mode==2,riderless=s.down>0;w.carried=0;
 const float hold=riderless?0:firm();
 float collection=clamp(input.collection),pace=clamp(input.pace,-1,1),wanted=clamp(input.steer,-1,1);
 // Sits up for the rider, but later and less than a good one would.
 if(helps(0))s.leg=follow(s.leg,.7f*max(0.f,s.pace),4);
 if(helps(1)&&s.gait>=3)collection=max(collection,.55f*max(ease(.25f,.6f,fabsf(s.turn)),.8f*ease(.75f,.5f,s.balance)));
 const bool legs=!helps(0),hands=!helps(1);
 const float before=max(0.f,w.sat),deep=max(0.f,-w.sat);
 if(hands){
  // A squeeze that is let go again works better than any hand that is held, and with a
  // deep seat behind it better still.
  collection=tune.takes*w.took*(1-.85f*s.against)*(1+.25f*deep)*(1-.5f*before);
  s.collect=follow(s.collect,min(1.f,collection)*hold,collection>s.collect?3.4f:1.3f);
 }else s.collect=follow(s.collect,.9f*collection*hold,1.6f);
 if(legs)s.pace=follow(s.pace,min(1.f,w.drive)*hold-.25f*deep,1.1f);
 else s.pace=follow(s.pace,pace>0?.92f*pace*hold:pace,1.8f);
 w.holds=hands?follow(w.holds,s.collect,.7f):s.collect; // a half-halt that is let go again leaves the pace as it was
 // His weight goes before the horse and the stride opens, or behind and it comes back.
 const float open=(hands?0:clamp(input.stride,-1,1))+(s.air<0?w.sat:0);
 w.lengthen=follow(w.lengthen,clamp(open,-1,1)*hold,1.8f);
 // A hot horse pulls through the hand, and takes the pace he likes.
 const float pull=s.heat*w.t.temper;leg=max(0.f,s.pace);hand=s.collect*(1-tune.heatDeaf*pull);
 const float build=1+tune.strideTrait*(w.t.stride-.5f);
 if(riderless){
  s.target=min(s.target,3.f);
  // On his own he keeps clear of the fences and of the boards.
  wanted=0;
  if(s.focus>=0&&s.dist<14)wanted=s.offset>=0?.8f:-.8f;
  const float ahead=s.u+9*sinf(s.yaw),beyond=s.v+9*cosf(s.yaw);
  if(!xc&&(fabsf(ahead)>38||fabsf(beyond)>53))wanted=sign(sinf(atan2f(-s.u,-s.v)-s.yaw));
 }
 float speed=std::array<float,5>{0,1.5f,3.3f,tune.canter,tune.gallop}[int(s.target)]*build;
 speed*=1+tune.flowPace*s.flow*leg+tune.paceLeg*s.pace-tune.paceHand*w.holds*(1-tune.heatDeaf*pull)+.5f*tune.lengthen*w.lengthen+tune.seatPace*w.sat;
 // After a stop he turns away in a walk or a slow trot, or he has no room.
 if(s.target>=2&&w.again&&int(s.focus)==w.again&&s.dist<4)speed=min(speed,s.dist<2.2f?.8f:1.7f);
 if(s.target>=3){
  speed*=1+tune.landFast*(1-s.balance)-.05f*w.deep+tune.heatPull*pull+.10f*w.rush;
  // He looks and backs off. The rider's leg takes that away again.
  speed*=1-tune.lookBack*s.lookHow*(1-.6f*leg)-(s.focus>=0&&s.left<4?.10f*ease(.25f,-.1f,s.will):0);
  // He has made up his mind not to jump.
  if(w.sour)speed*=.56f;
  // An empty horse can't hold a gallop.
  speed*=1-tune.emptySlow*ease(.30f,0,s.tank);
 }
 // Nobody has to tell him that a fence at full gallop is dangerous.
 if(xc&&s.target>3&&s.focus>=0&&s.left>=0)speed*=1-check(s.left);
 // Water holds his legs. He canters through it higher and slower.
 const float water=wade();
 speed*=1-tune.wade*water;
 speed*=1-.45f*w.turned;
 if(riderless)speed*=max(.45f,1-.18f*s.down);
 if(w.backed>0)speed*=.5f+.5f*w.size;
 w.turned=follow(w.turned,0,1.1f);w.rush=follow(w.rush,0,1.f);
 s.speed=follow(s.speed,speed,s.speed>speed?(tune.steady*(.55f+.5f*s.balance)+5*w.turned+3.5f*water)*(1-.35f*pull):tune.quicken*(.6f+.4f*ease(0,.3f,s.tank))*(1-.7f*w.finding)*(w.held?.35f:1));
 if(s.speed>w.slow)s.speed=follow(s.speed,w.slow,tune.pullUp);
 // He keeps a gait a little past the pace at which he would choose the other.
 const int was=int(s.gait);
 for(int k=0;k<4;k++){
  static const float from[]={.04f,2.24f,4.32f,7.7f};
  if(k==0)s.gait=0;
  if(s.speed>=from[k]*(was>k?.965f:was==k&&k?1.03f:1))s.gait=k+1;
 }
 const bool cantering=(w.jumped&&w.strides==0)||((w.backed>0||w.sour)&&s.speed>2);
 if(cantering)s.gait=max(3.f,s.gait); // he lands in a canter, however slow, and a short stride is one too
 // He strikes off, and falls back into the trot, as the outside hind foot comes
 // down. It lands in both gaits, so the beat runs on and the stride is a whole one.
 w.held=0;w.smooth=(was==1&&s.gait==2)||(was==2&&s.gait==1);
 if(was>=2&&s.gait>=2&&(was==2)!=(s.gait==2)&&!cantering){
  const float then=s.phase+dt*s.rate;const bool on=then>=1,half=was==2&&s.phase<.5f&&then>=.5f;
  if(was==2){
   // At 0 it is the foot for the lead he has, at .5 the one for the other. On a
   // straight line he takes the first that comes.
   const bool other=s.change||s.lead*s.turn<-.12f,either=!s.change&&fabsf(s.turn)<.12f;
   if(on?either||!other:half&&(either||other)){if(half)s.lead*=-1;s.phase=.9999f;s.change=0;w.smooth=w.strike=1;}
  }else if(on){s.phase=.9999f;w.smooth=1;}
  if(!w.smooth){s.gait=was;w.held=1;}
 }
 w.narrow=follow(w.narrow,s.gait>=2&&s.speed>2?1:0,1.4f);

 // The inside rein bends his neck, the outside rein holds his shoulder and turns him.
 // Without it he looks where he is asked to go and goes on outwards.
 const float apart=hands&&!riderless?w.apart:0,outside=clamp(-sign(s.steer)*apart)*ease(.05f,.3f,fabsf(s.steer)),inside=clamp(sign(s.steer)*apart);
 const float shoulders=hands?clamp(.30f+1.1f*s.collect+.25f*deep+.75f*outside-.8f*inside):1;falls=(1-shoulders)*fabsf(s.steer);
 if(hands&&!riderless)wanted*=1-tune.shoulder*(1-shoulders);
 if(w.duck!=0){wanted=w.duck*1.5f;w.duckAt+=dt;}
 s.steer=follow(s.steer,wanted,(w.duck!=0?9:5.4f)*(1-.6f*w.recover)*(.5f+.5f*(w.duck!=0?1:hold+riderless)));
 s.turn=s.steer*min(1.21f,tune.turnGrip*(.55f+.45f*s.grip)/max(1.f,s.speed))*ease(.02,.72,s.speed);
 // Jumping aside: the shoulder goes first, then the rest of him.
 s.lat=-sign(s.steer)*.55f*falls*ease(3.5f,6.5f,s.speed);
 // No horse is straight. To one side he always goes a little, more when nobody holds him
 // and when he is tired.
 s.turn+=w.crooked*(hands?1-.65f*min(1.f,2.5f*w.took):.2f)*(1.6f-.6f*s.tank)*ease(2.f,5.f,s.speed)*(1-min(1.f,2*fabsf(s.steer)))*(riderless?0:1);
 s.turn+=tune.oneRein*apart*ease(2.f,5.f,s.speed)*(1-min(1.f,2*fabsf(s.steer)));
 aside();

 const float side=fabsf(s.turn*s.speed);both=min(1.f,leg*1.35f)*(hands?min(1.f,tune.handFills*hand):hand);
 const float wobble=fabsf(s.steer-w.steerWas)/dt;w.steerWas=s.steer;
 const float own=mix(tune.ownLow,tune.ownHigh,w.t.temper)+tune.heatOwn*pull+tune.ownGallop*ease(7.4f,9.2f,s.speed);
 const bool moving=s.gait>=3;
 s.imp+=dt*(both*tune.fill*(1.02f-s.imp)*(1-.6f*sq(1-s.tank))
  +(1-both)*(s.imp<own?tune.refill:tune.fade+(tune.loose-tune.fade)*leg*(1-hand))*(own+.12f*leg-.08f*hand-s.imp)
  -s.imp*(tune.turnLeak*side*.4f+tune.deepLeak*(w.deep+.8f*water)*.4f+.10f*s.lookHow));
 if(!moving)s.imp+=dt*.6f*(.8f*own-s.imp);
 s.imp=clamp(s.imp);
 // Going downhill the weight falls forward.
 const float hill=slope();
 const float fast=xc?tune.poiseField/tune.poiseFast*max(0.f,s.speed-7.4f):max(0.f,s.speed-6.4f);
 const float poise=clamp(tune.poise+tune.poiseHand*hand-tune.poiseLeg*leg*(1-hand)-tune.poiseFast*fast-.12f*(1-s.tank)-tune.poiseHill*max(0.f,-hill)-.14f*water-.12f*pull-.12f*before+.05f*deep-.20f*s.against);
 s.balance=clamp(s.balance+dt*((tune.regain+tune.regainHand*hand)*(1-.35f*pull)*(1+tune.flowPoise*s.flow)*(poise-s.balance)-tune.turnTip*(1-.5f*tune.flowPoise*s.flow)*side*(s.lead*s.turn<-.15f?1.5f:1)-tune.wobble*wobble),.12f,1);
 s.hand=follow(s.hand,riderless?0:clamp(.22f+.45f*s.collect+.2f*(1-s.balance)+.35f*pull-.15f*leg*(1-s.collect)),2.5f);

}
void ride(){
 const bool xc=s.mode==2,riderless=s.down>0,hands=!helps(1);
 float leg=0,hand=0,both=0,falls=0;
 if(carries()){
  carry(clamp(input.steer,-1,1));aside();
  leg=max(0.f,s.pace);hand=s.collect;both=min(1.f,1.2f*leg)*min(1.f,1.7f*hand);
 }else alone(leg,hand,both,falls);
 const float pull=s.heat*w.t.temper,water=wade(),hill=slope(),before=max(0.f,w.sat),side=fabsf((w.carried?w.swung:s.turn)*s.speed);const bool moving=s.gait>=3;
 // Heat rises with every fence and when he is held with leg and hand for long.
 s.heat=clamp(s.heat+dt*(w.t.temper*(tune.heatHold*both*(1+.15f*nature().hot)+.002f)-tune.heatCool*(1-w.t.temper*.7f)*(1-.6f*both)*s.heat));
 // Strength goes with pace, with holding him together, uphill and in deep ground.
 const float lasts=1+tune.staminaTrait*(.5f-w.t.stamina)*2;
 // On the new body it goes with what he really does: a hill, water and every new start after a
 // hard check cost him more than an even gallop.
 const float even=s.air<0?w.body.work/costs(9.5f):s.speed/9.5f;
 const float work=!xc?tune.tireCanter*sq(s.speed/6):tune.tireGallop/max(60.f,s.limit)*(w.carried?sq(even):sq(sq(s.speed/9.5f)));
 s.tank=clamp(s.tank-dt*lasts*(moving?work*(1+tune.studTires*w.bites-tune.leatherLight*settings[33]+.6f*w.deep+(xc&&w.carried?tune.climbTires*max(0.f,hill):1.4f*water+tune.tireHill*max(0.f,hill)))+tune.tireFill*(hands?.8f*min(1.f,leg*1.35f)*hand:both)*(xc?.1f:1):s.speed<3?-.004f:0));
 s.fatigue=1-s.tank;
 if(s.tank<.22f&&!w.emptied){w.emptied=1;emit(Empty,-1,s.tank);}

 // A foot slides when the turn asks for more hold than the ground gives.
 const float held=tune.turnGrip*(.30f+.86f*s.grip)*(.84f+.18f*s.balance);
 // Near the limit now and then a little, far beyond it at once.
 // Across the country the feet of the body say it themselves: how much of their hold they use.
 float used=0;for(const horse::Foot&f:w.body.foot)used=max(used,f.down?f.used:0.f);
 w.used=w.carried?mix(w.used,used,5*dt):0;
 const float over=xc&&w.carried?1.4f*(w.used-.88f):side/held-tune.slipFrom;
 w.slide=w.slide<0?min(0.f,w.slide+dt*(.5f+1.5f*max(0.f,over))):max(0.f,w.slide+dt*over*4);
 if(w.slide>.5f&&moving&&w.slipHow<=0){
  w.slide=-2;w.slipDue=clamp(.12f+1.1f*over); // for some seconds he takes care where he steps
 }
 if(!riderless)sit();
 s.frame=follow(s.frame,clamp(.25f+.55f*s.collect+.45f*(s.imp-.45f)-.5f*s.against-.35f*max(0.f,w.lengthen)),1.2f);
 s.forehand=follow(s.forehand,clamp(1.25f*(.84f-s.balance)+.18f*before),1.6f);
 s.hang=follow(s.hang,clamp(w.crooked/max(.01f,tune.crooked)*.55f*(hands?1-.65f*min(1.f,2.5f*w.took):.2f)-1.2f*falls*sign(s.steer),-1,1),1.6f);
 // Bucks come one or two strides after a fence, from a fresh and heated horse.
 if(w.buckAt>0){
  w.buckAt-=dt;
  if(w.buckAt<=0&&moving){
   const float how=clamp(.35f+.5f*pull+.3f*(s.imp-.5f));
   emit(Buck,-1,how);bump(.07f*how,-.20f*how,0,.5f);w.turned=max(w.turned,.15f*how);
   shake(tune.seatTrip*.7f*how,Heat,0);
  }
 }
}
// What he looks at on the way to a fence. It shows before it costs anything.
void look(){
 float how=0;
 if(s.focus>=0&&s.gait>=3&&s.left>=0){
  const int i=int(s.focus);
  if(w.looked!=i&&s.left<6.3f){
   w.looked=i;w.calm=0;w.fright=fright(i);
   if(w.fright>.2f)emit(Look,i,w.fright);
  }
  if(w.looked==i){
   // Leg, and both aids together, tell him that it is all right.
   w.calm+=dt*(tune.calmLeg*max(0.f,s.pace)*firm()+.10f*s.trust+.05f);
   how=max(0.f,w.fright*(1-w.calm))*ease(6.4f,4.5f,s.left);
   s.lookAt=how>.05f?i:-1;
  }
 }
 s.lookHow=follow(s.lookHow,how,1.8f);
 if(s.lookHow<=0)s.lookAt=-1;
}
// Cadence, and how the horse finds a distance by himself.
void canter(const Gate*g,float runway,float align){
 s.rate=w.carried?w.body.rate:cadence(int(s.gait),s.speed);
 if(s.gait>=3&&!w.carried)s.rate*=(1+.066f*s.pace-.084f*s.collect-.5f*tune.lengthen*w.lengthen);
 if(w.backing)s.rate=1.11f;
 if(w.spins)s.rate=1.f+.9f*min(1.f,fabsf(w.spin)); // the faster, the quicker he steps, and the wider
 float adjust=0;s.left=-1;s.miss=0;
 if(g&&s.gait>=3){
  w.full=(w.carried?w.pace:s.speed)/s.rate; // over a whole stride: within it he pushes and holds
  const Ahead a=ahead(runway-s.spot,*g);
  s.miss=a.miss-.10f;s.left=a.k+a.now/w.full;
  // At a gallop between trees a horse sees his own stride. He has to.
  // Up there no help replaces the eye of a rider: at 1.55 m less than half of it is left.
  const float up=1-tune.eyeHigh*ease(1.15f,1.55f,g->h),most=max(s.mode==2&&s.down<=0?tune.fieldEye:tune.eyeOff,std::array<float,3>{0,tune.eyeLittle,tune.eyeFull}[s.down>0?0:eyeLevel()]*up);
  // Between two parts of one fence nobody has time to say much. There he looks for himself.
  const float within=g->part>=2&&w.jumped+w.strides<4?tune.eyeWithin*(.7f+.6f*w.t.scope):0;
  // A horse in balance, who is not held and trusts the hand, looks for his own stride. One who is run off his feet does not.
  // At a gallop he has longer strides to play with, and if his head is left alone he plays with them.
  const float own=max(within,w.carried?(s.mode==2?tune.eyeGallop*ease(.38f,.68f,s.balance):(helps(1)?tune.eyeOwn:tune.eyeReins*(1-.7f*ease(1.35f,1.6f,g->h)))*ease(.60f,.88f,s.balance))*(1-min(1.f,s.against))*(.5f+.5f*s.trust)*(1-.6f*w.dull):0);
  // The help with the distance sees well, not perfectly, and leaves him a hand more room: he comes straighter and so a little sooner.
  const float aim=eyeLevel()==2?.08f+tune.eyeError*(2*chance(g-gates,1)-1):0;
  if(a.k>0&&s.left<7){
   // What a horse on his rider's own reins finds comes on top of what the help does.
   const float share=helps(1)||s.mode==2?max(most,own):most+own;
   adjust=-clamp((s.miss-aim)/((a.k-.1f)*w.full),-share,share);
  }
 }
 w.tempo=follow(w.tempo,adjust,eyeLevel()==2?3*tune.eyeSoon:tune.eyeSoon);s.tempo=w.tempo;s.rate*=1+w.tempo;
 w.full=s.rate?(w.carried?w.pace:s.speed)/s.rate:0;
 // Quicker feet for a short stride and for finding them again after a fence.
 w.quick=follow(w.quick,s.gait<3?1:w.jumped&&w.strides==0?1.75f:1/w.size,11);
 s.rate*=w.quick;
 w.late=w.jumped&&w.strides==0?follow(w.late,.10f,.6f):follow(w.late,0,.18f);
 // The first beat of a canter takes longer: the diagonal pair is still far behind.
 w.even=follow(w.even,s.rate,5);
 if(w.strike>0){s.rate*=1-.42f*w.strike;if(s.phase>.2f)w.strike=max(0.f,w.strike-6*dt);if(s.gait<3)w.strike=0;}
 s.stride=s.rate?s.speed/s.rate:0;
 if(w.carried)w.pulse=s.rate/max(.1f,w.body.rate);
}
void land(){
 const int at=w.active;const Gate&g=gates[at];const Arc&a=w.a;Report&r=w.report[w.slot];
 const float dx=sinf(s.yaw),dz=cosf(s.yaw);
 const int first=w.landLead>0?1:3;
 r.landing=along(g,s.u+dx*s.foot[first].x,s.v+dz*s.foot[first].x)-g.depth;
 const float effort=clamp(a.up/max(.5f,s.can));
 s.air=-1;s.phase=landPhase;w.recover=1;w.finding=1;w.quick=1.75f;
 for(int i=0;i<4;i++){
  if(i==first){w.leg[i]=1;continue;}
  const Foot b=flying(i,w.time),c=flying(i,w.time-dt);
  w.vel[i]=times(minus(b,c),1/dt);w.from[i]=s.foot[i];w.fromOn[i]=step(s.foot[i],dx,dz);w.from[i].y-=w.fromOn[i];w.fromOn[i]+=s.ground;w.leg[i]=2;w.fromAt[i]=landPhase;
 }
 w.bobFrom[0]=w.plain[0];w.bobVel[0]=climb(a,w.time)+(w.slope-slope())*s.speed-(raised(s.u+.05f*dx,s.v+.05f*dz,Body)-raised(s.u-.05f*dx,s.v-.05f*dz,Body))*10*s.speed;
 w.bobFrom[1]=w.plain[1];w.bobVel[1]=a.swing*1.15f;w.bobAt=-9;w.bobSpan=.26f;
 if(w.landLead!=s.lead){s.lead=w.landLead;w.wasLead=s.lead;emit(LeadChange);}
 // What the fence took.
 // Who went with him over the fence lands on a horse that goes on as before.
 const float with=helps(2)?.6f:1-ease(.08f,.5f,max(fabsf(r.fold),r.mouth));
 s.imp=clamp(s.imp*(1-tune.spend*(1.25f-.6f*with)*effort*effort));s.balance+=.10f*with*(1-s.balance);
 const float fell=max(0.f,fallAt[at]),hard=clamp((fell>0?sqrtf(a.up*a.up+2*g0*fell):a.up)/3.4f),touched=clamp(-min(0.f,min(r.fore,r.hind))*5);
 s.balance=clamp(s.balance-(tune.landTip+tune.landTipDrop*(hard+clamp(g.depth/1.6f))+.15f*touched)*(1.4f-s.balance)-.5f*max(0.f,downhill[at])-tune.dropTip*fell,.12f,1);
 r.landed=s.balance;
 s.tank=clamp(s.tank-tune.tireJump*(1+tune.staminaTrait*(.5f-w.t.stamina)*2)*(.4f+effort*effort)*(1+w.deep)*(s.mode==2?.6f:1));
 s.fatigue=1-s.tank;
 s.heat=clamp(s.heat+tune.heatJump*w.t.temper*w.t.temper*(1+.5f*effort));
 w.spareCare=min(1.f,w.spareCare+.05f);w.fresh=1;
 s.will=1; // he has not thought about the next one yet
 w.jumped=1;w.sinceLanding=0;w.strides=0;w.first=firstPart(g);
 horse::Landed down{};
 if(w.body.rate>0){
  const horse::Horse was=w.body;const float keeps=tune.landKeeps*with*(1-.6f*touched);
  s.speed=max(1.5f,s.speed+w.taken);
  if(s.mode==2){
   // Off a drop, onto a bank, into water and on a slope he comes down as the ground lets him.
   const horse::Landing l={s.speed,a.up+w.slope*s.speed,w.base-s.ground,ford*wade(),slope(),helps(2)?(fell>.3f?-.07f:0):w.man.ahead,touched,int(s.lead)};
   down=horse::comes(w.body,l);
   // What the ground, the water and the forelegs take from him they take over the first stride, not in one blow.
   w.brakes=max(0.f,s.speed-max(1.5f,down.speed));w.braked=0;w.body.speed=s.speed;
  }else horse::landed(w.body,s.speed,s.lead,fell>0?sqrtf(a.up*a.up+2*g0*fell):a.up,helps(2)?0:w.sat);
  w.body.spring=mix(w.body.spring,was.spring,keeps);w.body.work=mix(w.body.work,was.work,keeps);w.body.wild=0;w.body.ask[0]=w.body.ask[1]=0;
  w.body.phase=s.phase;w.body.rate=max(1.2f,w.body.rate);w.body.x=w.body.v=0;w.carried=1;w.pulse=1.75f;w.pace=s.speed;
 }
 emit(Landing,at);
 if(!w.signal){refuse(at);return;}
 // A tipped, tired horse or one that hit the fence goes down on his knees.
 // Most of them catch themselves, and all of them take care after they have tripped.
 const float dice=chance(at,9),luck=(.32f+.88f*dice*dice*dice)*(1-.5f*w.wary);w.wary*=.5f;
 // A solid fence gives nothing back. Whoever hangs a leg on it lands on his nose:
 // pace, strength and the seat of the rider go with it.
 const float knock=s.mode==2?max(w.turns*1.3f,down.dive-.30f):0;
 const float trip=s.mode==2?0:tune.trip*luck*(ease(.48f,.12f,s.balance)+.35f*touched+.25f*w.deep+.30f*fell*ease(6.8f,9.2f,a.out)+.2f*(1-s.tank))-.46f;
 if(knock>tune.knock&&s.down<=0){
  const float how=clamp(.25f+1.2f*knock);
  w.wary=1;s.tank=clamp(s.tank-.04f*how);stumble(how,first,w.turns>.1f?Touch:fell>.3f?Rider:Balance);
 }else if(trip>.1f&&s.down<=0)w.wary=1,stumble(clamp(trip),first,touched>.4f?Touch:w.deep>.5f?Ground:s.tank<.35f?Tired:Balance);
 else shake(tune.seatLand*(1.1f-s.balance)*(.4f+.6f*hard)*(1.3f-s.seat),Balance,0);
 // Long studs in firm ground: the foot cannot give, and the leg takes the whole blow.
 if(w.bites>0){s.balance=max(.12f,s.balance-tune.studJars*w.bites*(.5f+.5f*hard));s.tank=clamp(s.tank-.004f*w.bites);}
 // Still folded as the forefeet land, he falls onto the neck. And the horse remembers a hand
 // that caught him in the mouth.
 const float over=helps(2)?0:max(0.f,w.sat-.32f);
 if(over>0){if(s.mode!=2)shake(tune.seatFold*over,Rider,0);s.balance=max(.12f,s.balance-.16f*over);}
 if(r.mouth>.22f){s.trust=max(0.f,s.trust-.035f*r.mouth);s.against=max(s.against,.7f*r.mouth);upset(1-.45f*r.mouth);}
 if(w.behind>.5f)shake(tune.seatFold*.5f*w.behind,Rider,0);
 // Down a step the rider has to sit back. Who holds him together does.
 if(s.mode==2)shake(.75f*max(0.f,max(down.throws-.16f,w.thrown-.05f)),w.thrown>down.throws?Touch:Rider,0);
 else if(fell>.3f)shake(tune.seatDrop*fell*(1.15f-.8f*s.collect),Rider,0);
 if(wade()>.1f||(s.mode==2&&(pools[0].gate==at||pools[1].gate==at))){
  // The water takes the speed off his legs and the rider goes on.
  s.balance=max(.12f,s.balance-.10f);shake(tune.seatTrip*.5f*ease(5.5f,10.f,a.out),Ground,0);
 }
 // Something to be glad about.
 if(chance(at,4)<tune.buckOften*(1-.6f*nature().hot)*w.t.temper*s.heat*(1.2f-w.t.trust)&&s.imp>.3f)w.buckAt=.7f+.6f*chance(at,5);
 // And something behind the next corner that he does not like.
 if(chance(at,3)<tune.shyOften*(1.25f-w.t.courage)*(1.2f-.7f*s.trust)*(.6f+.8f*w.t.temper)){w.shyAt=-(1.1f+.8f*chance(at,6));w.shyHow=-1;}
}
// One stride later everybody knows how it was.
void tell(){
 if(!w.jumped)return;
 Report&r=w.report[w.slot];const float gap=min(r.fore,r.hind);
 const float good=clamp(.5f+3*clamp(gap,-.1f,.12f)+.3f*(r.landed-.6f)-.3f*fabsf(r.off));
 if(gap>.04f&&fabsf(r.off)<.35f)r.cause=0;
 if(w.hit)r.saved=0; // he tried, but it fell
 const Nature is=nature();w.woke=gap<0?1:w.woke*.62f;
 // Whoever brings a shy horse well to a fence has a friend. Whoever lets him hit it has to begin again.
 if(is.shy>0)s.trust=clamp(s.trust+is.shy*(gap<0?-.08f:gap>.03f&&fabsf(r.off)<.5f&&r.mouth<.22f?.055f:0));
 // A careful horse takes a hard knock to heart.
 s.trust=clamp(s.trust+(gap<0?-.09f*w.t.care*clamp(-gap*6):.012f)-(fabsf(r.off)>.9f?.012f:0));
 const float off=fabsf(r.off);
 if(gap<0)upset(.75f);
 else if(off>.55f||r.landed<.42f)upset(off>.9f?.6f:.85f);
 else s.flow+=(1-s.flow)*(.20f+.16f*ease(.35f,.12f,off)+(!helps(2)&&fabsf(r.fold)<.15f&&r.mouth<.15f?.08f:0));
 emit(Jumped,r.index,good,-1,-1,0,0,r.cause,0,w.slot);
 w.jumped=0;w.slot^=1;
}

// ---- Round on the spot ----------------------------------------------------
// He stands, and one rein is taken. It leads his nose and his shoulders round, and he follows as well as he can: slowly,
// round his middle, with his weight in front. The leg on the same side at that moment sends his hindquarters under him
// instead of sending him on, and he turns round his hind feet, up to 60 degrees a second. A leg that stays on says less
// and less, as everywhere: one press for every step or two. The other leg, or both, still send him forward.
constexpr float round_=.13f,full_=.55f; // how much of the rein begins it and asks for all of it
// Fences are solid from every side: what still hangs between the wings, the wings always, and what is built in the country. Three rounds stand for
// him, his breast, his girth and his croup. He goes no further into a fence than he is, and along it nothing holds him. What he jumps he meets
// in the air, and out of a landing he only goes away from it.
constexpr float wingFrom=.06f,wingTo=.74f,wingPast=.35f,wingDeep=.10f;
void besideFences(float dx,float dz,float v){
 static constexpr float round[3][2]={{.55f,.25f},{0,.27f},{-.62f,.26f}}; // how far before his middle, and how wide
 for(int i=1;i<n-1;i++){
  const Gate&g=gates[i];const bool wild=g.kind==Timber||g.kind==Brush;if(!(wild?g.h>.4f&&!s.rails[i]:g.kind==Pole)||sq(g.u-s.u)+sq(g.v-s.v)>sq(g.width*.5f+g.depth+2))continue;
  const float to=dx*g.dx+dz*g.dv,off=dx*g.dv-dz*g.dx,half_=g.width*.5f,ends=wild?.12f:wingTo;const bool hangs=wild||!s.rails[i];
  // Who has come down on top of it goes on over it, for there is no other way.
  const float over=along(g,s.u,s.v);if(hangs&&over>-wingDeep&&over<g.depth+wingDeep&&fabsf(across(g,s.u,s.v))<half_)continue;
  for(const auto&r:round){
   const float a=along(g,s.u,s.v)+r[0]*to,b=across(g,s.u,s.v)+r[0]*off;
   // How this part of him moves in the space of the fence: on, and round his middle.
   const float turns=s.turn*r[0],goA=v*to-turns*off,goB=v*off+turns*to;
   for(int k=0;k<(hangs?1:4);k++){
    const float a0=hangs?-wingDeep:k<2?-wingDeep:g.depth-wingDeep,a1=hangs?g.depth+wingDeep:a0+2*wingDeep,b0=hangs?-half_-ends:k&1?half_+wingFrom:-half_-wingTo,b1=hangs?half_+ends:b0+wingTo-wingFrom;
    if(k>1&&g.depth<.3f)break;
    const float x=a-clamp(a,a0,a1),y=b-clamp(b,b0,b1),far=sqrtf(x*x+y*y);float na,nb,in;
    if(far>1e-4f){if(far>=r[1])continue;na=x/far;nb=y/far;in=r[1]-far;}
    else{
     const float d[4]={a-a0,a1-a,b-b0,b1-b};int e=0;for(int j=1;j<4;j++)if(d[j]<d[e])e=j;
     na=e==0?-1.f:e==1?1.f:0.f;nb=e==2?-1.f:e==3?1.f:0.f;in=r[1]+d[e];
    }
    if((over>=a1&&na<0)||(over<=a0&&na>0))continue; // what he drags over it behind him does not hold him back
    const float into=-(goA*na+goB*nb);if(into<=0)continue;
    in=min(in,into*dt+.002f);s.u+=in*(na*g.dx+nb*g.dv);s.v+=in*(na*g.dv-nb*g.dx);
    const float head=-(to*na+off*nb);if(v<=0||head<=0)continue;
    // With his breast against it he stands, and waits to be turned. Half a ton takes a tenth of a second for that.
    s.speed=max(0.f,s.speed-min(into*head,45*dt));
    // At the outer end of a wing there is a way: he shoulders past it.
    const float end=fabsf(b)-half_-(wild?-.10f:wingPast);
    if(end>0&&(a<a0||a>a1)){const float slip=(b<0?-1.f:1.f)*.6f*dt*min(1.f,end/.1f);s.u+=slip*g.dv;s.v-=slip*g.dx;s.speed=max(s.speed,.35f);continue;}
    if(head>.6f){s.target=0;s.gait=min(s.gait,s.speed<.2f?0.f:s.speed<2.24f?1.f:s.speed<4.32f?2.f:3.f);}
   }
  }
 }
}
bool stood_(){return s.gait==0&&s.target==0&&s.air<0&&s.down<=0&&w.wait<=0&&w.duck==0;}
int inner(){return input.steer>0?1:0;}
bool asksRound(){return stood_()&&fabsf(input.steer)>round_;}
void pivots(){
 for(int i=0;i<2;i++)if(input.leg[i]<=0)w.sided&=~(1<<i);
 w.sidedFor=w.sided?w.sidedFor+dt:0;
 const bool can=asksRound()&&!w.backing;const float leg=can?helps(0)?1.f:clamp(input.leg[inner()]):0;
 const float now=helps(0)?leg*.75f:leg*(.30f+.70f*ease(1.5f,.3f,w.sidedFor));
 w.urged=can?max(now,w.urged-.7f*dt):max(0.f,w.urged-3*dt);
 const float rein=ease(round_-.06f,full_,fabsf(input.steer)),well=ease(0,.7f,w.urged)*firm();
 const float want=can?sign(input.steer)*rein*(.36f+.69f*well)*(.8f+.2f*s.trust):0;
 w.spinTo=follow(w.spinTo,want,3.6f);w.spin+=(w.spinTo-w.spin)*min(1.f,13*dt);
 if(want==0&&fabsf(w.spin)<.012f)w.spin=w.spinTo=0;
 w.pivot=follow(w.pivot,mix(.12f,.65f,ease(0,.3f,w.urged)),3.f);
 w.spins=w.spin!=0&&s.gait==0&&!w.backing;
}

ABI int sim_step(){
 count=0;
 if(s.status||n==0)return 0;
 if(input.tick!=s.tick+1||input.assist>47||input.actions>4095||!std::isfinite(input.steer+input.pace+input.stride+input.collection+input.lateral+input.specialty+input.leg[0]+input.leg[1]))return -1;
 s.tick++;const float had=s.gait;
 const unsigned buttons=input.actions;const bool xc=s.mode==2;
 if(s.down<=0&&buttons&1){s.target=min(xc?4.f:3.f,s.target+1);w.backing=0;}
 if(buttons&2)s.target=max(0.f,s.target-1);
 if(buttons&4)s.target=0;
 if(buttons&8)w.asked=0,w.prompted=0;else if(w.asked>=0){w.asked+=dt;if(w.asked>1.25f)w.asked=-1;}
 if(buttons&16)s.change=1;
 // Reins and seat are set while riding, a notch at a time, and the hands take a moment for it.
 if(buttons&256)s.rein=min(2.f,s.rein+1);if(buttons&512)s.rein=max(-2.f,s.rein-1);
 if(buttons&1024)s.perch=min(3.f,s.perch+1);if(buttons&2048)s.perch=max(0.f,s.perch-1);
 // Who has the leg ridden for him is taken up into the stirrups and down again as well.
 if(s.mode==2&&helps(0)&&s.air<0){const bool runs=s.target>=4&&across().room>(s.perch>2?50:62);s.perch=runs?3:1;s.rein=runs?-1:0;}
 w.rein=follow(w.rein,reach[int(s.rein)+2],.07f);w.high=follow(w.high,perch[int(s.perch)],.30f);
 // Beside a rein, the leg of that side turns him where he stands and does not send him on.
 if(asksRound()&&!helps(0)&&input.leg[inner()]>0&&input.leg[1-inner()]<=0)w.sided|=1<<inner();
 if(input.leg[0]>0&&input.leg[1]>0)w.sided=0;
 const bool pressed=(input.leg[0]>0&&w.press[0]<=0&&!(w.sided&1))||(input.leg[1]>0&&w.press[1]<=0&&!(w.sided&2));
 if(pressed&&!helps(0))w.asked=w.prompted=0;
 if(pressed&&s.speed<1.2f)w.sets=1.8f;else w.sets=max(0.f,w.sets-dt);
 w.rounded=0;
 if(pressed&&!helps(0)&&!w.carried&&s.air<0&&!w.backing)s.target=min(3.f,s.target+1);
 if(pressed||s.gait==0)w.stands=0;
 if(buttons&4)w.stands=1;
 weight();if(!w.carried){legs(buttons&8);reins();}else if(s.air>=0)gives();
 w.backing=(buttons&64)&&s.gait==0&&s.target==0;
 pivots();
 w.finding=max(0.f,w.finding-1.3f*dt); // he finds his feet before he picks up speed again
 w.recover=w.recover>0?max(0.f,w.recover-3.2f*dt):0;w.wait=max(0.f,w.wait-dt);
 const float u=s.u,v=s.v,below=s.ground;
 if(w.placed){s.grip=w.grip=follow(w.grip,w.toGrip,1.5f);w.deep=follow(w.deep,w.toDeep,1.5f);}
 if(s.air>=0){
  w.time+=dt;
  if(w.landLead==s.lead&&w.time>.32f*w.a.total&&w.time<=.32f*w.a.total+dt&&fabsf(input.steer)>.28f&&s.down<=0)w.landLead=sign(input.steer);
  const float at=travel(w.a,w.time);s.speed=(at-w.travelled)/dt;w.travelled=at;
 }else if(w.wait<=0)ride();
 else if(w.halt.time>=0){
  s.speed=max(0.f,w.halt.speed-w.halt.brake*(w.halt.time+dt));s.turn=0;
  if(s.speed<.25f)s.gait=0;
 }else{
  s.speed=follow(s.speed,s.target==2?3.3f:0,w.stopRate);s.gait=min(max(1.f,s.gait),s.speed<.07f?0.f:s.speed<2.24f?1.f:s.speed<4.32f?2.f:3.f);
  if(w.jumped&&w.strides==0)s.gait=3; // came down in front of the rails: the stride he lands in comes first
  if(s.target==0)s.turn=0;
  w.carried=0; // his body still has the pace of the landing: it begins again from how he goes by then
 }
 if(w.halt.time>=0){w.halt.time+=dt;if(w.halt.time>w.halt.span+1.2f&&w.wait<=0)w.halt.time=-1;}
 if(w.spin!=0&&s.air<0){s.turn+=w.spin;s.lat+=w.spin*w.pivot;s.yaw+=dt*w.spin;}
 sits();
 const float dx=sinf(s.yaw),dz=cosf(s.yaw),velocity=w.backing?-.92f:s.speed;
 const float ownU=s.u+dt*velocity*dx,ownV=s.v+dt*velocity*dz;
 s.u+=dt*(velocity*dx+s.lat*dz);s.v+=dt*(velocity*dz-s.lat*dx);
 if(!xc){
  const bool passage=settings[3]==1&&s.start<0&&s.v< -gateEnd;
  if(passage)s.u=clamp(s.u,gates[0].u-2.21f,gates[0].u+2.21f);
  s.u=clamp(s.u,-half,half);s.v=clamp(s.v,passage?-78.f:-gateEnd,farRail);
 }
 if(s.air<0)for(int i=0;i<stood;i++){
  // Closer than that nobody comes, however he got there.
  Thing&o=things[i];const float a=s.u-o.u,b=s.v-o.v,far=sqrtf(a*a+b*b),in=min(o.r+.4f-far,s.speed*dt);
  if(far>.01f&&in>0){o.met=1;s.u+=in*a/far;s.v+=in*b/far;}
 }
 if(w.again&&s.air<0){
  // The fence he stopped at is still there. In a walk nobody gets through it, and
  // coming at it faster he pulls up in time.
  const Gate&g=gates[w.again];const float near=along(g,s.u,s.v),in=near+closest,to=sinf(s.yaw)*g.dx+cosf(s.yaw)*g.dv;
  if(in<closest+.6f&&fabsf(across(g,s.u,s.v))<g.width*.5f+.15f){
   if(to>.2f){
    // Half turned away he walks on along the rails: nothing holds him there.
    const float most=max(to<.62f?1.2f:0.f,.15f+sqrtf(2*tune.pullUp*max(0.f,-in))/to);
    if(s.speed>most){s.speed=max(most,s.speed-30*dt);if(to>=.62f)s.target=0;s.gait=min(s.gait,s.speed<.2f?0.f:s.speed<2.24f?1.f:s.speed<4.32f?2.f:3.f);}
   }
   const float step=min(in,near-along(g,u,v));
   if(step>0){s.u-=step*g.dx;s.v-=step*g.dv;}
  }
 }
 if(s.air<0)besideFences(dx,dz,velocity);
 // What pushes him aside while he stops takes the steps he has planned with it.
 if(w.halt.time>=0){w.halt.u+=s.u-ownU;w.halt.v+=s.v-ownV;}
 s.ground=bearing(s.u,s.v);
 if(s.start<0){
  const float t=cross(gates[0],u,v,s.u,s.v);
  if(t>=0){s.start=s.tick-1+t;emit(Start,0,s.start);}
 }
 if(s.start>=0)s.elapsed=(s.tick-s.start)*dt;
 // The fence he is running to.
 s.focus=-1;s.dist=999;s.offset=0;s.spot=0;
 float align=1,runway=999;
 if(s.air<0&&w.wait<=0&&w.duck==0){
  float best=xc?48:30;
  for(int i=1;i<n-1;i++){
   const Gate&g=gates[i];const float near=along(g,s.u,s.v);
   if(fabsf(near)>best)continue;
   const float toward=dx*g.dx+dz*g.dv;
   if(toward<-.28f&&near>=g.depth&&near<g.depth+.3f&&fabsf(across(g,s.u,s.v))<g.width*.5f+.28f&&s.speed>.7f){
    emit(WrongFence,i);
    // Who has the leg ridden for him is stopped there and shown the way. It costs the four faults of a stop and does not count as one.
    if(s.start>=0&&!helps(0))end(3,s.tick);else{if(!xc)s.refusals--;refuse(i,0,0,true);}
    break;
   }
   if(toward<.42f||near>.05f||(g.kind==Edge&&w.jumped&&w.signal&&i==w.active))continue; // with his forefeet up a step he has done it
   const float d=-near/toward,off=across(g,s.u+dx*d,s.v+dz*d);
   if(d>best||fabsf(off)>g.width*.5f+.43f)continue;
   best=d;s.dist=d;s.focus=i;s.offset=off;align=toward;
  }
  if(s.focus>=0){
   const Gate&g=gates[int(s.focus)];
   if(corners[int(s.focus)]&&!(w.jumped&&int(s.focus)==w.active))gates[int(s.focus)].depth=deepAt(int(s.focus),s.offset);
   // On a bend the way there is an arc to the middle part of the fence.
   const float side=clamp(s.offset,-g.width*.2f,g.width*.2f),x=g.u+side*g.dv-s.u,y=g.v-side*g.dx-s.v,chord=sqrtf(x*x+y*y);
   const float sine=clamp(fabsf(x*dz-y*dx)/max(.01f,chord),0,.85f),arc=chord*(sine<.001f?1:asinf(sine)/sine);
   runway=mix(s.dist,arc,ease(5,14,s.dist));
   s.spot=bestSpot(g,max(4.f,s.speed),align);
  }
 }
 if((s.focus<0||s.focus!=w.sour)&&s.air<0)w.sour=0;
 if((s.focus<0&&w.wait<=0&&w.duck==0)||s.air>=0){s.since=-1;w.unsure=w.leansTo=0;}
 // On top of a bank there is less room.
 if(w.again&&sq(gates[w.again].u-s.u)+sq(gates[w.again].v-s.v)>(downs(gates[w.again])?10.f:36.f))w.again=0;
 if(s.focus<0&&s.air<0)w.backed=0; // he turned away before the short stride was over
 bool under=false;
 if(s.air<0&&w.halt.time>=0&&w.wait>0){
  // The stride he was in runs out with him, and no new one is counted.
  s.rate=s.gait?follow(s.rate,1.7f*sqrtf(clamp(s.speed/w.halt.speed)),22):0;w.even=max(.7f,s.rate);s.stride=s.rate?s.speed/s.rate:0;
  s.phase+=dt*s.rate;if(s.phase>=1)s.phase-=1;s.left=-1;s.miss=0;look();
 }else if(s.air<0){
  if(w.wasGait!=int(s.gait)&&!w.carried){
   if(s.gait>0&&w.wasGait>0&&min(3,w.wasGait)!=min(3.f,s.gait)&&!w.smooth)s.phase=carryOn(int(s.gait));
  }
  canter(s.focus>=0&&w.wait<=0?&gates[int(s.focus)]:nullptr,runway,align);
  look();
  // The body has counted this tick already.
  const float then=w.carried?s.phase+(w.rounded?1:0):s.phase+dt*s.rate,before=then-dt*s.rate;
  if(s.gait==2&&before<.5f&&then>=.5f)under=true; // in a trot the other hind foot
  s.phase=then;
  if(s.phase>=1){
   s.phase-=1;under=true;w.strides++;
   w.size=w.strides==1&&w.jumped?w.first:1;
   // The rider asks for the other lead, or the bend does.
   const bool wrong=!w.carried&&s.gait>=3&&s.lead*s.turn<-.3f&&!w.duck;
   if((s.change&&!w.carried)||wrong){s.lead*=-1;s.change=0;emit(LeadChange);}
   if(w.jumped&&++w.sinceLanding>=2)tell();
  }
 }
 // Will he go at the end of this stride? Then he gathers for it, and the hind
 // feet reach farther under the body.
 float gather=0;
 if(s.focus>=0&&s.gait>=3&&s.air<0&&!s.status){
  const float now=(1-s.phase)*w.full*(w.jumped&&w.strides==0?.57f:w.size),off=s.dist-now-s.spot;
  const bool last=off-w.full*lastPart(gates[int(s.focus)])<-tune.tooDeep*.8f&&off<1.5f*tune.tooLong;
  // He came round a corner and the fence is nearer than the end of the stride.
  if(s.dist-now<1.15f&&w.strides>0)w.size=follow(w.size,clamp((s.dist-1.2f)/max(.05f,(1-s.phase)*w.full),.42f,w.size),9);
  if(last||w.sour)gather=ease(2.2f,.1f,now);
  if(last&&!w.sour&&helps(0)&&s.down<=0&&w.asked<0&&now/s.speed<.115f&&off>-1.f)w.asked=0,w.prompted=1; // asks for him, a little late
 }
 s.prep=follow(s.prep,gather,5);
 w.under=follow(w.under,gather*(w.sour?1.f:w.asked>=0?worth(w.asked+.02f):tune.underSelf),6);
 if(s.air>=0||w.recover>.2f)w.under=0;
 w.rear=follow(w.rear,(rear+.012f)*gather*ease(.70f,1.f,s.phase),1.7f);
 if(s.air>=0)w.rear=0;
 s.request=w.asked<0?0:max(0.f,1.02f-w.asked);
 if(under&&s.focus>=0&&s.speed>(downs(gates[int(s.focus)])?1.5f:2.6f)&&!s.status&&s.down<=0){
  moment(int(s.focus),align);
 }
 if(s.air<0&&w.wait<=0&&s.focus>=0&&s.dist<(w.again==int(s.focus)?closest+.12f:downs(gates[int(s.focus)])&&s.speed>1.5f?.45f:.86f+(s.speed<=2.6f?s.speed*s.speed/13:0))&&s.speed>.2f&&!s.status&&s.down<=0){
  // Until he has turned away from a stop it is still the same one.
  if(w.again==int(s.focus)){w.wait=.4f;s.target=0;sitDown();}
  else refuse(int(s.focus),Distance);
 }
 if(w.duck!=0&&s.air<0&&!s.status){
  const Gate&g=gates[w.ducked];const float near=along(g,s.u,s.v),toward=dx*g.dx+dz*g.dv;
  if(near>-.4f||toward<.35f||w.duckAt>1.2f)refuse(w.ducked,w.duckWhy,w.duck);
 }
 if(w.shyHow<0&&s.air<0){
  // It begins with a look at something beside the track.
  w.shyAt+=dt;
  if(w.shyAt>=0){
   w.shyHow=0;
   if(s.gait>=3&&(s.focus<0||s.dist>9)){
    w.shyHow=clamp(.35f+.6f*chance(w.active,8)*(1.3f-s.trust));w.shySide=chance(w.active,9)<.5f?-1:1;w.shyAt=0;
    emit(Spook,-1,w.shyHow,-1,-1,0,0,Sight,w.shySide);
    s.heat=clamp(s.heat+.08f);s.balance=max(.12f,s.balance-.15f*w.shyHow);
    shake(tune.seatTrip*.8f*w.shyHow,Sight,-w.shySide);
   }
  }
 }
 if(s.down>0){
  s.down+=dt;
  // Alone he goes on for a while, then he drops into a trot and a walk, and he
  // stops before a fence. The ride is over when the rider sits up again and has
  // been clapped at, or as soon as the player has seen enough.
  if(s.down>2)s.target=min(s.target,s.down>3.6f?1.f:2.f);
  if(s.focus>=0&&s.dist<3.2f&&s.air<0)s.target=0;
  if(!s.status&&(s.down>=6.5f||(s.down>1.5f&&buttons)))end(8,s.tick);
 }
 // Height and tilt of the body.
 Foot old[4];memcpy(old,s.foot,sizeof(old));
 const float wasHeight=w.plain[0],wasPitch=w.plain[1];
 if(s.air>=0){
  s.air=min(1.f,w.time/w.a.total); // the last tick runs on to its end, so nothing is cut off
  s.lift=w.base+w.slope*w.travelled+loft(w.a,w.time)-s.ground;
  fold();
  if(fallAt[w.active]>-.1f)s.lift=max(0.f,s.lift); // coming up a step he is lower than he stands up there
  s.rise=climb(w.a,w.time)+w.slope*s.speed;s.pitch=tilt(w.a,w.time);
  s.height=s.lift;
 }else{
  const Bob b=bob(s.phase);
  s.lift=0;s.rise=0;s.height=b.height;s.pitch=b.pitch;
  if(w.bobAt<-1){
   w.bobAt=0;
   // The first step on the ground again. Carry on from the end of the flight.
   const Bob c=bob(s.phase+s.rate*dt);
   w.bobFrom[0]-=2*b.height-c.height;w.bobVel[0]-=(c.height-b.height)/dt;
   w.bobFrom[1]-=2*b.pitch-c.pitch;w.bobVel[1]-=(c.pitch-b.pitch)/dt;
  }else if(min(3.f,s.gait)!=min(3,w.wasGait)){
   w.bobFrom[0]=wasHeight+w.moving[0]*dt-s.height;w.bobFrom[1]=wasPitch+w.moving[1]*dt-s.pitch;
   const Bob c=bob(s.phase+s.rate*dt);
   w.bobVel[0]=w.moving[0]-(c.height-b.height)/dt;w.bobVel[1]=w.moving[1]-(c.pitch-b.pitch)/dt;w.bobAt=-dt;w.bobSpan=.2f;
  }
 }
 w.bobAt+=dt;
 if(w.bobAt<w.bobSpan){
  const float h=hermite(w.bobFrom[0],w.bobVel[0],0,0,w.bobSpan,w.bobAt);
  s.height+=h;s.pitch+=hermite(w.bobFrom[1],w.bobVel[1],0,0,w.bobSpan,w.bobAt);
  if(s.air<0&&w.recover>0)s.lift=max(0.f,h);
 }
 w.moving[0]=(s.height-wasHeight)/dt;w.moving[1]=(s.pitch-wasPitch)/dt;w.plain[0]=s.height;w.plain[1]=s.pitch;
 s.roll=-.123f*s.steer*clamp(s.speed/6);
 for(Bump&b:w.bumps)if(b.span>0){
  b.at+=dt;const float x=b.at/b.span;
  if(x>=1)b.span=0;
  else{const float h=sq(wave(x));s.height+=h*b.height;s.pitch+=h*b.pitch;s.roll+=h*b.roll;}
 }

s.reach=s.air<0?0:wave(s.air);
 feet();
#if RIDE>36
 // The horse who has only his legs to stand on. What he loses of his pace the ride loses with him, and if he goes down, that is it.
 if(s.air>=0&&!s.status)saves::clear();
 if(saves::open()&&!s.status){
  const saves::Goes g=saves::step(s.speed,s.turn,astride());
  if(g.off&&!helps(2))fall(Balance,float(g.off));
  if(g.ends==saves::Fell){emit(HorseFall,-1);end(5,s.tick);}
  else if(g.pace+.1f<s.speed){s.speed=max(1.5f,follow(s.speed,g.pace+.1f,7));if(w.carried)w.body.speed=min(w.body.speed,s.speed);}
 }
#endif
 // Feet are measured in the air, and after a landing on top of the fence
 // until the hind feet have passed it too.
 if((s.air>=0||w.jumped)&&!s.status){
  const int i=w.active;const Gate&g=gates[i];
  if(s.air>=0&&s.mode==2)banks(i,dx,dz);
  for(int j=0;j<4;j++)judgeFoot(i,g,old[j],s.foot[j],j,u,v,below,dx,dz);
 }
 if(s.mode!=1)poles();
 if(s.air>=0&&!s.status){
  const int i=w.active;const Gate&g=gates[i];
  // He is up a step as soon as his forefeet are.
  const bool on=s.air>=1&&g.kind==Edge&&along(g,s.u+.62f*dx,s.v+.62f*dz)>0;
  if(!w.signal&&(on||cross(g,u,v,s.u,s.v)>=0)){
   w.signal=1;s.efforts++;s.effort=i;
   if(g.number!=gates[int(s.next)].number||g.part!=gates[int(s.next)].part){
    // Who still has the leg or the turns ridden for him pays for it and may go on.
    if(helps(0)||turns())fault(i,WrongFence,s.mode==2?20:8);else{emit(WrongFence,i);end(3,s.tick);}
   }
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
 if(s.air<0)s.together=max(0.f,s.together-dt*(s.rails[w.active>=0?w.active:0]?2.f:.4f));
 // The gallop is a fast canter: nothing changes there. A ride begins with a gait he has had for long.
 if(min(3.f,s.gait)!=min(3.f,had)){s.before=min(3.f,had);s.changed=0;}else s.changed+=dt;
 return count;
}
