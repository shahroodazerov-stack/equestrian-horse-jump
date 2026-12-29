// The body of a horse that is ridden. A rider's hands, legs and weight push on it, his
// feet push on the ground, and only while they stand. What an aid does follows from
// that: nowhere is it written that this key gives that result.
//   He runs on four feet like a carriage on two axles: forehand and hindquarters each
// step in a direction and hold sideways as much as the weight on them and the ground
// allow. He can only be pushed sideways as far as he leans.
//   What the hind legs do in a stride is an amount of work. It goes forwards until the
// speed has used it up, and what the hand does not let out goes upwards. So leg into
// an open hand makes the stride long, leg into a closed one gathers him, and hand
// without leg lets him fall apart on his shoulders.
//   A foot changes its mind only in the air, so an aid shows in the next stride.
// The same rules as solid.h: only + - * / and the square root, a fixed order, one plain
// struct without pointers. Metres, kilograms, seconds, newtons, radians. Right is
// positive. One step is 1/120 s.
#pragma once
#include "solid.h"
namespace horse{
using solid::least;using solid::most;using solid::within;using solid::root;using solid::positive;
constexpr float dt=1.f/120,g=9.81f,mass=590,man=72,whole=mass+man;
constexpr float fore=.56f,hind=.66f,base=fore+hind; // from his middle to the feet
constexpr float tall=1.18f;                         // height of the middle of all the weight
inline float ease(float t){t=within(t,0,1);return t*t*(3-2*t);}
inline float bell(float t){return t>0&&t<1?4*t*(1-t):0;}
// Goes to a value like a well damped spring, `rate` times a second.
inline float toward(float x,float to,float rate){const float a=rate*dt;return x+(to-x)*(a/(1+a));}
// A sine good to a thousandth: u in whole turns.
inline float wave(float u){const int i=(int)u;u-=(float)(u<0?i-1:i);const float t=u<.5f?u:u-1,y=t*(8-16*positive(t));return y*(.775f+.225f*positive(y));}

struct Aids{
 float hand[2];                    // how far each hand is back, 0 to .08 m, left and right
 float rein;                       // how much shorter the reins are than at ease, -.06 to .04 m
 float leg[2],behind[2];           // newtons of each leg, and 1 where it lies behind the girth
 float ahead,side,up;              // the rider's weight: -.15 to .20, -.08 to .08, and 0 to .25 out of the saddle
 float look;                       // -1 to 1, where he looks and turns his shoulders
 float drive[2]={0,0};             // how much of each leg is one of a pair that sends him on: with the barrel as it swings, left and then right. It does not bend him
 float lift;                       // -1 to 1, the hip that goes forward: into the canter, or over to the other lead
};
struct Ground{float grip,slope,deep,water;};              // grip 1 is all that turf can hold; metres up for each metre ahead; metres of water over it
// `school` 0 is a horse who knows leg, rein and weight, 1 one who has learned dressage: he steps
// sideways, gathers himself down to the spot and waits for the hip before he canters.
struct Traits{float power,stride,forward,supple,crooked,school;};// 1 is the common horse; crooked: the side he bends to by himself, -1 to 1
struct Foot{float at,load,used;int down;};                // metres ahead of his middle where it landed, newtons, share of its hold

struct Horse{
 // Where he goes.
 float speed,drift,yaw,turn;       // ahead and to the side in his own frame, m/s; radians and radians a second
 float x,v;                        // on the course
 float lean;                       // into a turn to the right
 float phase,rate,length;          // through the stride, strides a second, metres
 int lead,gait;                    // 1 right, -1 left; 0 halt, 1 walk, 2 trot, 3 canter, 4 gallop
 float run;                        // from canter, 0, to gallop, 1: it takes him two or three strides
 float lofty;                      // a trot that goes up more than ahead: passage, and on the spot piaffe, 0 to 1
 float leans;                      // the bend of his ribs over a whole stride: to which side a leg sends him
 float round;                      // a pirouette: how much of his canter turns about the inner hind foot, 0 to 1
 float quiet;                      // how long no leg has asked anything, 0 to 1 within half a second
 float crossed;                    // 1 when he has changed in front and not behind, until he has sorted it out
 // How he goes.
 float work;                       // J for each kg and stride that the hind legs put in
 float wish;                       // how much he still wants to canter on, 1 after a leg that he understood
 float spring;                     // what of it goes upwards
 float under[2];                   // how far each hind foot comes under him, metres ahead of the hip
 float rear;                       // share of the weight on the hindquarters
 float out;                        // how far he falls out over the shoulder, 0 for a horse between both reins
 float neck,bend;                  // how far the mouth has come back, metres; and to which side it looks
 float hold;                       // both reins together, as he feels them over a stride
 float nod,rib;                    // the mouth in the beat, and the bend of the trunk
 float pull[2];                    // tension of each rein, newtons
 // What the rider gave since the feet last could answer.
 float ask[2],yield[2],wide;       // leg for each hind foot, the ribs away from it, the hindquarters to the right
 float beat;                       // how well the last leg met its foot, 0 to 1
 float gone,poise,wild;            // smoothed: the pace he has lost, how settled he is, how the leg disturbs him
 float push;                       // m/s upwards that the hind legs could give if he left the ground at this stride
 float before[2];                  // legs in the last tick
 Foot foot[4];                     // left hind, left fore, right hind, right fore
};

// When each foot comes down, as a share of the stride. Canter, counted for the right
// lead: left hind, then right hind with left fore, then right fore. Trot: in diagonal
// pairs. Walk: one after the other, the hind foot before the fore of its side.
// In a gallop the pair of the canter comes apart, hind foot first, and there are four beats.
inline float lands(const Horse&h,int k){
 const bool f=k%2,right=k/2==1;
 if(h.gait<2)return right?(f?.75f:.5f):(f?.25f:0);
 if(h.gait==2)return f==right?0:.5f;
 const bool out=right==(h.lead<0);return f?(out?.24f+.13f*h.run:.45f+.09f*h.run):(out?0:.21f-.04f*h.run);
}
inline float stays(const Horse&h){return h.gait<2?.62f:h.gait==2?within(.52f-.020f*h.speed,.36f,.50f)-.04f*h.lofty:within(.47f-.020f*h.speed,.215f,.44f);}
// The work a stride of each gait takes when he goes as he likes.
constexpr float ease_[5]={0,.19f,.53f,1.10f,1.50f};
// What the ground, the air and his own joints take out of a stride at this speed. In a gallop
// the back and the long sinews give a part of it back, so it costs less than so fast a canter.
inline float costs(const Horse&h,const Ground&e,float v){return (.0166f-.0048f*h.run+.010f*e.deep)*v*v+(.075f-.013f*h.run)*v;}
// To which lead everything points that he feels now: his bend, the weight, and most of all
// the outer leg behind the girth.
inline float points(const Horse&h,const Aids&a){return h.bend+4.5f*a.side+1.2f*h.rib+.75f*h.wide;}

inline void set(Horse&h,float speed,int lead){
 h=Horse{};h.gait=speed>8.6f?4:speed>4.2f?3:speed>2.3f?2:speed>.3f?1:0;h.run=h.gait>3?1:0;h.speed=speed;h.lead=lead<0?-1:1;h.rate=h.gait>2?1.7f:h.gait>1?1.38f:.9f;h.length=speed/h.rate;h.work=ease_[h.gait];h.wish=1;h.spring=.40f;h.under[0]=h.under[1]=.32f;h.rear=.45f;h.poise=1;h.beat=.5f;h.push=3.4f;
}

// He comes down from a jump: as fast as he now goes, on this lead, and `hard` metres a
// second downwards. The forehand takes it, and a rider who sits down too early or hangs
// before the horse makes it heavier.
inline void landed(Horse&h,float speed,int lead,float hard,float ahead){
 h.gait=3;h.wish=most(h.wish,.8f);h.lead=lead<0?-1:1;h.phase=0;h.speed=speed;h.drift*=.3f;h.turn*=.3f;
 const float jolt=within((hard-2.6f)/3,0,1)+most(0,ahead)*1.5f;
 h.rear=.36f-.03f*jolt;h.spring=within(h.spring-.18f-.20f*jolt,.08f,1);h.under[0]=h.under[1]=.24f;h.poise=within(1-.5f*jolt,0,1);h.work=most(.7f,h.work-.12f-.2f*jolt);
}

// How a jump ends where the ground is not where it began. `up` is his speed upwards at the
// take-off, `fall` how many metres lower than there he lands: above 0 for a drop, below 0 on
// a bank. `water` is how deep it is, `slope` how the ground goes on.
struct Landing{float speed,up,fall,water,slope,ahead,touched;int lead;};
struct Landed{
 float hard;                       // m/s with which the forelegs take him
 float speed;                      // ahead, once the first stride has begun
 float dive;                       // 0 to 1: how much of him goes over his forelegs, of which a stumble is made
 float throws;                     // 0 to 1: how much it throws a rider who sits as he sits now
};
inline Landed comes(Horse&h,const Landing&l){
 Landed o{};
 const float down=root(most(.04f,l.up*l.up+2*g*l.fall)),deep=within(l.water,0,1.2f);
 // Going down with the slope the ground gives way under him, up against it it comes to meet him.
 o.hard=within(down+l.slope*l.speed,.3f,12);
 const float steep=o.hard/most(2,l.speed);
 // Through water the legs are slowed before they find the ground.
 o.hard*=1-.32f*least(1,deep/.8f);
 // The steeper he comes down, the more the forelegs prop: what they take of the pace grows
 // with it. Up on a bank he has paid with pace for the height already, and must catch himself.
 const float prop=.05f*positive(steep)+.10f*most(0,steep-.8f)+.10f*within(-l.fall,0,1.5f);
 float v=l.speed*(1-within(prop,0,.45f));
 v/=1+.42f*deep*(1+.10f*v);        // and the water stops the legs
 o.speed=v*(1-.35f*within(l.touched,0,1));
 // Too steep, too deep, too much weight before him, not gathered: he pitches forward.
 const float carried=within((h.spring-.25f)/.45f,0,1);
 o.dive=within(.60f*most(0,steep-.58f)+.42f*deep*within(l.speed/8,0,1.3f)+(l.ahead>0?1.9f:.5f)*l.ahead+.55f*l.touched-.30f*carried-.18f*within(-l.slope,0,.4f)*2.5f,0,1);
 // Whoever leans back in time goes with him. Whoever does not is thrown forward, or left behind on a bank.
 const float lean=l.fall>0?within((o.hard-3)/4,0,1)*.11f:l.fall<0?-.10f*within(-l.fall,0,1):0,off=l.ahead+lean;
 o.throws=within(.10f*most(0,o.hard-3)+.5f*o.dive+3.4f*most(0,positive(off)-.03f),0,1);
 landed(h,o.speed,l.lead,o.hard,l.ahead);
 // What he has over for the next effort. On top of a bank his hind legs have just worked and
 // stand under him: a bounce goes well if he was gathered, and hardly at all if he was flat.
 if(l.fall<0){const float high=within(-l.fall,0,1.5f);h.rear=within(.40f+.05f*carried,.33f,.64f);h.under[0]=h.under[1]=.30f+.10f*carried;h.spring=within(h.spring+.10f*carried*high+.10f*high,.08f,1);h.work=within(h.work-.22f*high*(1-.6f*carried),.4f,2.3f);}
 h.poise=within(h.poise-.45f*o.dive,0,1);
 return o;
}

// A fence that does not fall. `low` is how far under its upper edge the limb meets it and
// `above` how high his middle is over that edge then, metres; `up` his speed upwards. `round`
// 1 for a log, over which a limb slides, 0 for a square edge. `gives` is the push after which
// a pin lets the fence go, newton seconds, 0 for one that never does. `fall` and `ahead` as above.
struct Solid{float speed,up,low,above,round,gives,fall,ahead;int hind;};
enum How{Rubs,Scrambles,Sits,Over};
struct Met{
 float hard;                       // m/s of his pace that the fence took in the blow
 float speed;                      // ahead, afterwards
 float turns;                      // 0 to 1: how far he goes over his head. From .7 on he does not come down on his feet
 float throws;                     // 0 to 1, for the seat of the rider
 int how,stays,broke;              // a How; 1 if a rider can stay on; 1 if the pin has let go
};
// He is stopped below his middle and goes on above it, so he turns about the limb that is
// caught. Whether that ends on his feet depends on how much pace is left in it and on how
// long he is in the air: a slow horse scrambles where a fast one turns over.
inline Met meets(Horse&h,const Solid&l){
 Met o{};const float carried=within((h.spring-.25f)/.45f,0,1);
 // A hoof folds away, a forearm less, a chest not at all. Hind legs trail and give.
 float caught=ease((l.low-.03f)/.37f)*(1-.38f*within(l.round,0,1))*(l.hind?.50f:1.f);
 float took=l.speed*caught*.62f;
 if(l.gives>0&&took*whole>l.gives){took=l.gives/whole;o.broke=1;}
 o.hard=took;
 // Can his middle still get over? Else he hangs on it with his breast or his belly and sits down.
 const float rises=l.above+(l.up>0?l.up*l.up/(2*g):0),deep=l.hind?0:ease((l.low-.26f)/.30f);
 if(!o.broke&&deep>.5f&&(rises<.28f+.25f*within((7-l.speed)/2.5f,0,1)||l.speed-took<1.6f)&&l.speed<7.5f){
  o.how=Sits;o.speed=0;o.hard=l.speed;o.turns=within(.10f*l.speed*l.above,0,.5f);o.throws=within(.13f*l.speed+2.2f*most(0,l.ahead),0,1);
 }else{
  // The push acts that far below his middle; his own body resists with a radius of .75 m.
  const float arm=most(.1f,l.above+l.low),spin=.78f*took*arm/.56f;
  const float down=l.above+most(0,l.fall)+.55f,time=(l.up+root(most(.01f,l.up*l.up+2*g*most(.05f,down))))/g;
  // Gathered he gets his forelegs out in time and holds against it.
  const float angle=most(0,spin*time*(1-.22f*carried)+.9f*most(0,l.ahead)-.10f);
  o.turns=within(angle/1.7f,0,1);o.how=o.turns>=.7f?Over:took>.35f?Scrambles:Rubs;
  o.speed=(l.speed-took)*(1-.45f*o.turns);if(o.how==Over)o.speed*=.3f;
  o.throws=within(.16f*took+.75f*o.turns+1.6f*most(0,l.ahead),0,1);
 }
 o.stays=o.how!=Over&&o.throws<.8f;
 h.poise=within(h.poise-.9f*o.turns-.12f*took,0,1);h.work=most(.05f,h.work-.16f*took);h.spring=within(h.spring-.10f*took,.08f,1.1f);h.wild=least(1,h.wild+.22f*took);
 return o;
}

inline void step(Horse&h,const Aids&a,const Ground&e,const Traits&t){
 const float speed=most(h.speed,.5f);
 // 1. The reins. The mouth goes forward and back once in a stride. A hand that stays
 // where it is feels that as a pull that comes and goes. The neck gives, the more
 // willingly the more he carries himself, and hangs on the hand if he does not.
 h.nod=.022f*wave(h.phase+.62f)*(.7f+.05f*speed);
 float both=0;
 for(int i=0;i<2;i++){
  const float side=i?1.f:-1.f,reach=a.hand[i]+a.rein+.012f+h.nod-h.neck-.115f*h.bend*side;
  const float to=reach>0?within(reach*(2300+5200*reach),0,320):0;
  h.pull[i]=toward(h.pull[i],to,38);both+=h.pull[i];
 }
 const float carried=within((h.spring-.25f)/.45f,0,1),soft=.45f+.55f*carried*t.supple;
 h.hold=toward(h.hold,both,3);
 h.neck=toward(h.neck,within(both*.00026f*soft,0,.075f),4.5f);
 const float across=h.pull[1]-h.pull[0];
 h.bend=toward(h.bend,within(across*.0052f*(.6f+.4f*soft)+.085f*t.crooked,-.75f,.75f),9);

 // 2. The legs of the rider. A hind foot can answer while it is about to leave the ground
 // or on its way. While it carries, the push only bothers him.
 const float stand=stays(h);
 for(int i=0;i<2;i++){
  const int k=i*2;float since=h.phase-lands(h,k)-stand;since-=(float)(since<-.5f?-1:since>.5f?1:0);
  // In a trot one of the two is always on its way, and any leg will do.
  const float beat=1-ease((positive(since-.155f)-.13f)/.15f),open=h.gait<3?most(beat,.80f):beat,n=a.leg[i],one=n*dt/45; // 45 Ns is a firm short aid
  if(n>0&&h.before[i]<=0)h.beat=open;
  h.before[i]=n;
  h.ask[i]+=one*(.08f+.92f*open)*(a.behind[i]>.5f?.6f:1);
  // At the girth he gives way with his ribs, behind it with the hindquarters.
  if(a.behind[i]>.5f)h.wide+=i?-one:one;else h.yield[i]+=(one-least(n,a.drive[i])*dt/45)*.35f;
  // Off the beat it takes more out of him than it gives: he tightens against it.
  const float off=(1-open)*(1-open)*(1-open);h.wild=least(1,h.wild+one*off*.52f);h.work=most(.05f,h.work-one*off*.28f*ease_[h.gait]);
  h.wish=least(1,h.wish+one*open*open*.9f);
 }
 h.wild=toward(h.wild,0,.8f);
 // The ribs give way to a leg: he bends round it, if the outer rein lets him no farther.
 const float girth=(h.yield[0]-h.yield[1]);
 h.rib=toward(h.rib,within(.30f*h.bend-1.05f*girth,-.34f,.34f)*(.6f+.4f*t.supple),10.f);

 // 3. The feet. A foot that lands takes with it all that was asked of it in the air.
 const float before=h.phase;if(h.gait>0)h.phase+=h.rate*dt;bool round=h.phase>=1;if(round)h.phase-=1;
 float weight=0,front=0,back=0,span=0;
 const float seat=1-2.4f*within(a.up,0,.25f); // how well he feels weight and back through the saddle
 for(int k=0;k<4;k++){
  Foot&f=h.foot[k];const float at=lands(h,k);float since=h.phase-at;if(since<0)since+=1;
  float was=before-at;if(was<0)was+=1;
  const bool rear=k%2==0;const int i=k/2;
  if(since<was&&h.gait>0){ // it lands
   if(rear){
    const float ask=least(h.ask[i],1.6f);
    // Carrying himself, and a push at the right moment, bring it farther under. A
    // weight over his shoulders or a stiff hand in his back keep it out behind.
    const float want=.20f+.12f*within(e.slope,-.1f,.3f)+.27f*h.spring+.13f*ask/(1+.45f*ask)-.34f*a.ahead-.10f*h.wild+.05f*seat*within(-a.ahead/.15f,0,1);
    h.under[i]+=(within(want,.06f,.62f)-h.under[i])*.62f;
    const float more=.46f*ask/(1+.08f*ask)*(h.gait>2?1.f:h.gait>1?.48f:.31f);
    h.work=within(h.work+more,.05f,(2.3f+.15f*h.run)*t.power);
    h.ask[i]=0;
   }
   f.at=rear?-hind+h.under[i]:fore+.10f+.03f*speed;
  }
  f.down=since<stand;f.load=0;
  if(f.down){span=bell(since/stand)*(rear?.95f:1.05f);f.load=span;(rear?back:front)+=span;weight+=span;}
 }
 // What he does by himself lasts a few strides and falls back to what he likes. A canter
 // that nobody asks for any more runs out, sooner in a lazy horse than in a keen one.
 h.wish=toward(h.wish,0,.36f*(1-.45f*h.run)*within(2.1f-1.1f*t.forward,.12f,2)); // who gallops likes to go on
 // A hand that only holds takes the wish to go out of him.
 const float likes=ease_[h.gait]*(h.gait>2?.42f+.58f*h.wish:1.f)*(.62f+.38f*t.forward)*(1-.25f*within(e.deep,0,1))*(1-.34f*ease((h.hold-40)/130));
 h.work=toward(h.work,likes,.58f+.5f*within(both/160,0,1)*(1-carried));
 // A schooled horse stops out of any gait within a few steps, when hand and seat ask for it
 // and the leg is quiet: he sets his hind feet under him and gives the pace up.
 h.quiet=toward(h.quiet,a.leg[0]+a.leg[1]>0?0:1,a.leg[0]+a.leg[1]>0?12:4);
 const float stops=t.school*ease((h.hold-60)/60)*ease((h.quiet-.70f)/.25f)*within(-a.ahead/.08f,0,1);
 h.work=toward(h.work,0,4.f*stops);
 for(int i=0;i<2;i++)h.yield[i]=toward(h.yield[i],0,3.f);
 h.wide=toward(h.wide,0,1.9f);

 // 4. Where the weight is. His own middle, his neck, the rider, and what a change of pace
 // throws forward or back.
 const float engaged=.5f*(h.under[0]+h.under[1]);
 // Uphill the weight goes to the hindquarters by itself. Downhill it falls on his shoulders,
 // unless he is held together and the rider stays behind.
 const float steady=within(1.6f*(h.spring-.30f)+within(-a.ahead/.12f,-1,1)*.45f+ease((h.hold-15)/70)*.35f,0,1);
 const float gain=h.gone,rearward=.405f+.17f*(engaged-.18f)+.55f*h.neck+man*(-a.ahead)*1.6f/(whole*base)+.62f*gain*tall/(g*base)+(e.slope<0?.55f-.40f*steady:.30f)*e.slope-.06f*h.run-.60f*h.out-.0009f*h.hold*(1-within((h.spring-.25f)/.45f,0,1));
 h.rear=toward(h.rear,within(rearward,.33f+.25f*within(e.slope,-.2f,0),.64f),7);

 // To lift himself eight metres in a hundred costs a galloping horse as much again as the way,
 // and he pays a part of it with pace.
 // 5. Ahead. Work that the hand lets out becomes speed, and air, joints and soil use it up:
 // more with the square of the speed. The hand asks the forelegs to hold back, and if
 // the hind feet are under him they do a part of it.
 const float slow=h.gait>2?1.f:h.gait>1?.80f:.55f; // the spring of a walk is another one
 // Beyond the longest step of a trot more leg only makes him tight.
 const float beyond=h.gait==2?t.school*most(0,speed-4.9f):0;
 const float used=costs(h,e,speed)*(1+(h.gait>2?2.4f:.6f)*within(e.slope,0,.4f))+.30f*beyond*beyond;
 const float closed=ease((h.hold-36)/190);
 // A schooled horse keeps back more of it the more he is gathered. In a trot that ends in the
 // passage, and in the piaffe if the hand lets nothing out at all.
 const float K=t.school,waits=K*ease((h.hold-80)/90)*carried;
 h.lofty=toward(h.lofty,h.gait==2?K*ease((h.hold-95)/45)*ease((h.work-.80f)/.40f):0,2.2f);
 const float out=h.work*(1-.52f*closed)*(1-.52f*waits)*(1-h.round*ease((speed-.8f)/1.4f))*(1-.45f*h.lofty)*(1-.90f*h.lofty*ease((h.hold-150)/45))*(h.gait==1?1-.45f*K*ease((speed-1.5f)/.9f):1);
 h.spring=toward(h.spring,within(.24f+.62f*(h.work-used*.86f)*within((h.work/most(ease_[h.gait],.1f))*1.65f-.62f,.2f,1.1f)*(2-slow)*(1-.30f*h.run)-.30f*h.wild-.35f*within(a.ahead/.2f,0,1),.08f,1.1f),2.6f);
 float ax=(out-used)*(h.gait>2?3.2f:h.gait>1?2.6f:3.8f)*h.rate-.0046f*both*(.55f+.45f*closed)*within(speed/5,0,1)-g*e.slope*(e.slope<0?.95f-.60f*steady:1.f);
 // Water holds each leg back, more with its depth and with the square of the pace. Beyond the
 // belly it holds the trunk as well.
 ax-=(.36f*least(e.water,.8f)+1.1f*positive(e.water>.8f?e.water-.8f:0))*speed*speed;
 ax-=2.1f*stops;ax-=.55f*within(-a.ahead/.15f,0,1)*seat;ax+=.35f*within(a.ahead/.2f,0,1);

 // 6. To the side. Where the forehand steps: to where the rider's weight goes, for a horse
 // steps under it; after his nose; and out over the shoulder if the neck is bent more
 // than the outer rein holds. The outer rein along the neck puts the shoulder in, if the
 // horse is bent the other way round the inner leg; else it only bends him outwards.
 const float s=h.bend+1.6f*h.rib<0?-1.f:1.f,outer=h.pull[s>0?0:1],held=within((outer-.45f*h.pull[s>0?1:0])/45,0,1.2f); // it holds only as far as the inner one does not pull against it
 const float bent=most(0,h.bend*s),escape=bent*(1-.85f*least(held,1))*(1.15f-.35f*carried);
 // Weight and eyes alone turn him a third of the way, and half as much look turns him half as far. Rein and
 // leg that bend him the same way make the look clearer. When two thirds of it hung on them, a small turn
 // came to nothing and a middle one to too much.
 const float to=a.side+.05f*a.look,asked_=most(0,(to<0?-1.f:1.f)*(2.2f*h.bend+5.5f*h.rib)),joined=within(asked_/.45f,0,1);
 const float tip=(.30f+.27f*joined)*a.side*seat+(.023f+.027f*joined)*a.look*(.5f+.5f*seat)+.13f*h.rib;
 // Sideways, for a horse who has learned it. Where the rider sits and looks into the bend, the
 // inner leg turns him. Where they sit still and look along the track, he goes away from it with
 // all four feet: leg yield without a bend, shoulder-in with one. The leg behind the girth sends
 // his quarters over, and with the weight on the other side the whole horse: travers and half-pass.
 h.leans=toward(h.leans,h.rib,2.2f);const float sends=h.leans-within(h.leans,-.02f,.02f);
 const float learnt=K*(.55f+.45f*carried)*ease((7-speed)/2.5f),into=within((a.side+.03f*a.look)*(h.rib<0?-1.f:1.f)/.035f,0,1);
 h.round=toward(h.round,h.gait==3?learnt*into*carried*ease((h.hold-115)/50)*ease((4.1f-speed)/1.3f)*within(positive(h.leans)*14,0,1):0,3);
 const float across_=within(learnt*(-4.6f*sends*(1-into)+.95f*h.wide*(.35f+.65f*within(a.side*(h.wide<0?-1.f:1.f)/.04f,0,1)))*(1-h.round),-.52f,.52f);
 // A small circle takes a light leg on him, where the common horse needs a strong rein.
 // In a half-pass eyes and weight say how much he turns with it.
 const float sent=within(positive(h.wide)*3,0,1),volte=learnt*(1-h.round)*(into*(1-sent)*(1.5f*h.leans+.5f*a.side)+sent*4.5f*(a.side-(h.wide<0?-.034f:.034f)));
 const float room=.42f+.40f*learnt*ease((3.6f-speed)/1.6f)+.35f*h.round;
 const float lead_=within(tip*1.15f+s*(.20f*bent-.30f*escape)+.60f*held*h.rib*(1-learnt*(1-into))+.10f*least(0,h.bend*s)*s+across_+h.round*(6.5f*h.leans+1.6f*a.side)+volte,-room,room)*(1+0.4f*h.run);
 // The hindquarters go out round the inner leg, until the outer rein or the outer leg
 // behind the girth keeps them on the line.
 const float guard=within(positive(h.wide)*2.2f+.85f*least(held,1),0,.9f);
 const float trail=within(-.30f*h.rib*(1-guard)+.10f*h.wide-s*.65f*escape+(.08f+.08f*joined)*a.side*seat+across_-.35f*learnt*sent*(1-h.round)*volte,-.30f-.25f*learnt,.30f+.25f*learnt);
 h.out=toward(h.out,escape,4);
 // How hard the feet stand together, so that the mean over a stride is his weight.
 const float mean=stand*4*(2.f/3),press=weight>0?whole*g/mean:0;
 const float nf=front*press*(1-h.rear)*2,nb=back*press*h.rear*2;
 // The trunk is not a stick. Shoulder and hip give, and what a foot pushes to the side
 // reaches the whole of him spread over the stride: only a little of it comes with the foot. With
 // a quarter of it he turned by 10 and by 38 degrees a second within one stride of a gallop.
 constexpr float each=.04f;
 const float ground_=weight>0&&h.gait>0?whole*g:0,mf=each*nf+(1-each)*ground_*(1-h.rear),mb=each*nb+(1-each)*ground_*h.rear;
 const float hold=.92f*e.grip;
 // He holds sideways as far as he leans: the push of the feet goes through his middle.
 // In a canter on the wrong lead he has no inner hind foot to lean on.
 const float wrong=h.gait>2&&h.lean*(float)h.lead<0?least(1,positive(h.lean)*8):0;
 const float reach=(.17f+.06f*carried)*(1-.35f*wrong-.3f*h.crossed)+.40f*learnt*ease((4.2f-speed)/1.8f);
 const auto grip=[&](float dir,float go,float n,float along,float firm){
  float q=firm*(dir-go/speed);q=within(q,h.lean-reach,h.lean+reach);
  const float most_=root(most(hold*hold-along*along,1e-6f));return within(q,-most_,most_)*n;
 };
 ax=within(ax,-hold*g,hold*g);
 const float along=ax/g;
 const float yf=grip(lead_,h.drift+h.turn*fore,mf,along,7.5f),yb=grip(trail,h.drift-h.turn*hind,mb,along,7.5f+7.5f*h.run);
 for(int k=0;k<4;k++){Foot&f=h.foot[k];const bool rear=k%2==0;const float n=rear?mb:mf,y=rear?yb:yf,c=rear?back:front;f.load*=press*2*(rear?h.rear:1-h.rear);f.used=c>0&&n>0?root(y*y/(n*n)+along*along)/hold:0;}
 // Turning him round costs the more the longer he is.
 const float inertia=whole*(.52f-.9f*h.neck-.06f*h.spring);
 // Stretched out he carries more in front, and the middle of all the weight lies nearer to the
 // forelegs. Without that a galloping horse who leans would spin round his shoulders.
 const float ahead_=fore+(h.rear*base-fore)*h.run,behind_=base-ahead_;
 h.turn+=((yf*ahead_-yb*behind_)/inertia-(.9f+1.2f*h.run)*h.turn)*dt;
 const float ay=(yf+yb)/whole;
 h.drift+=(ay-h.speed*h.turn)*dt;
 // In a bend a part of the push goes to the side, and he has to find it again.
 ax-=.17f*positive(ay)*(1.25f-.45f*carried);ax+=h.drift*h.turn;
 h.speed=h.gait>0?most(0,h.speed+ax*dt):0;h.gone=toward(h.gone,within(-ax,-4,4),5);
 // He leans until the push of his feet and his weight are in one line. The rider's weight
 // tips him, and the inner hind foot under him holds him up.
 // And a schooled one catches himself where he slips on to a side that nobody sent him to.
 const float strays=t.school*(h.drift-speed*.5f*(lead_+trail));
 const float need=within((h.speed*h.turn+3.2f*(lead_-h.lean*.12f)-2.2f*strays)/g,-.55f,.55f);
 h.lean=toward(h.lean,within(need+man*a.side*2.6f/(whole*tall),-.6f,.6f),7.5f+3.f*carried);
 h.poise=toward(h.poise,1-within(positive(h.lean-h.speed*h.turn/g)*2.2f*(1-.65f*learnt)+.45f*wrong+.6f*h.crossed+.9f*2.2f*escape+.35f*(1-learnt)*most(0,-s*h.drift-.12f),0,1),3);
 h.crossed=toward(h.crossed,0,1.1f*(1+carried));

 // 7. The stride: as long as the speed and the rate make it. Gathered he canters a little
 // slower, stretched he lengthens much more than he quickens.
 // From riding 38 on every horse canters in his own rhythm: who has long legs and a long back takes his time, a short one
 // is quick. Between the ten horses of the game lie three strides in ten seconds. Before, all of them went to one drum.
#if defined(RIDE)&&RIDE>37
 const float want=h.gait<2?.62f+.17f*h.speed:h.gait==2?1.16f+.062f*h.speed-.08f*(h.spring-.45f)-1.3f*(t.stride-1)-.36f*h.lofty:1.72f+.030f*(speed-5.8f)+.10f*ease((speed-7.5f)/4)-.10f*(h.spring-.45f)-1.8f*(t.stride-1);
#else
 const float want=h.gait<2?.62f+.17f*h.speed:h.gait==2?1.16f+.062f*h.speed-.08f*(h.spring-.45f)-.10f*(t.stride-1)-.36f*h.lofty:1.72f+.030f*(speed-5.8f)+.10f*ease((speed-7.5f)/4)-.10f*(h.spring-.45f)-.14f*(t.stride-1);
#endif
 // The gallop covers more ground with each stride. On a slope the steps grow shorter and come
 // quicker, down more than up, and in water he lifts his legs high and takes his time.
#if defined(RIDE)&&RIDE>37
 const float long_=1.67f+.062f*(speed-9)-1.8f*(t.stride-1);
#else
 const float long_=1.67f+.062f*(speed-9)-.14f*(t.stride-1);
#endif
 const float beat_=(want+(long_-want)*h.run)*(1+(e.slope<0?-.75f:.45f)*within(e.slope,-.35f,.35f))*(1-.20f*within(e.water/.6f,0,1));
 h.rate=toward(h.rate,beat_,2.5f);h.length=h.speed/h.rate;

 // 8. What he could give upwards. The hind legs push with what they carry, over a way that
 // is longer the farther they are under him, and turn a part of the speed upwards.
 const float way=.17f+.30f*engaged,force=(.98f+1.6f*h.rear+1.05f*h.spring)*t.power*g*(1-.22f*e.deep)*(.82f+.18f*least(1,e.grip*1.15f));
 const float lost=.55f*positive(h.lean)+.35f*h.wild+.25f*(1-h.poise);
 h.push=toward(h.push,root(most(0,2*(force-g)*way*(1-lost)+.075f*speed*speed*(.55f+engaged)*2)),6);

 h.yaw+=h.turn*dt;
 const float s_=wave(h.yaw*.15915494f),c_=wave(h.yaw*.15915494f+.25f);

 h.run=within(h.run+(h.gait==4?1.f:-1.f)*h.rate*dt/2.5f,0,1);

 // 9. The gait. He changes it when the one he is in does not fit any more what he does:
 // too much work for a trot becomes a canter, a canter that nobody carries falls apart.
 // It happens as a stride begins, for then all of his feet are free to come down anew.
 const float asked=h.ask[0]+h.ask[1],say=points(h,a),free=1.1f*within((a.up-.08f)/.12f,0,1)*within((100-h.hold)/60,0,1);
 if(h.gait==0){if(asked>.45f&&h.hold<70){h.gait=1;h.phase=0;h.work=.17f;h.speed=.35f;h.rate=.75f;}}
 else if(round){
  const int was=h.gait;
  if(h.gait==1){if(h.work>.33f+.10f*K&&!(K>.5f&&h.hold>150))h.gait=2;else if(h.speed<.45f&&h.hold>12)h.gait=0;}
  else if(h.gait==2){
   if(K>.5f?positive(a.lift)>.3f&&h.work>.50f:h.work>.84f||(h.work>.62f&&positive(say)>.30f&&h.speed>2.4f)){h.gait=3;h.wish=1;h.lead=say<-.02f?-1:say>.02f?1:t.crooked<0?-1:1;if(K>.5f)h.lead=a.lift<0?-1:1;}
   else if(h.speed<2.05f&&h.work<.42f)h.gait=K>.5f&&h.speed<1.3f&&h.hold>70&&h.quiet>.7f?0:1;
  }
  // Work that a canter cannot use at this pace any more stretches him into a gallop. A rider who
  // stands in the stirrups and leaves him his neck asks for it, and then he goes sooner.
  else if(h.gait==3&&h.speed>7.9f-free&&h.work>1.45f-.15f*free&&h.hold<120)h.gait=4;
  else if(h.gait==4){if(h.speed<7.3f-free||(h.speed<8.3f&&h.hold>95))h.gait=3;}
  // A schooled horse trots as soon as hand and seat hold him and no leg keeps the canter, with
  // all the spring that he had: that way he goes from the pirouette into the passage.
  else if(h.speed<2.3f-1.4f*K*carried||(stops>.45f&&h.speed<4.6f)||(h.work<.74f&&h.speed<5.2f)||(h.speed<3.5f&&h.spring<.42f&&h.work<.95f))h.gait=2;
  // The change of lead happens in the moment when no foot is down. It takes a clear
  // word, and enough spring for both ends to change together.
  else if(K>.5f?a.lift*(float)h.lead<-.3f:say*(float)h.lead<-.40f){h.lead=-h.lead;if(h.spring<.40f||h.speed<3.4f)h.crossed=1;}
  if(h.gait!=was&&h.gait<4&&was<4)h.work=h.gait==0?0:h.gait>was?most(h.work,ease_[h.gait]*.92f):least(h.work,ease_[h.gait]*1.05f);
 }
 if(h.gait==0){h.speed=h.drift=h.turn=h.work=0;h.spring=toward(h.spring,.4f,2);}
 h.x+=(h.speed*s_+h.drift*c_)*dt;h.v+=(h.speed*c_-h.drift*s_)*dt;
}
}
