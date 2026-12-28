// The fences of a course as things with weight, in one World. Nothing holds a pole but the two cups it lies in, the
// cups hang on wings that stand on their own feet, a wall is a stack of blocks, a log of a cross country fence hangs
// in clips that break. What falls does so because something was pushed, and never because a rule says so.
//
//   Yard y;y.make(block,yardSize);                      // once
//   i32 f=y.build(w,plan,at);                           // the course is put up. Everything sleeps until it is touched
//   y.leg(w,i,foot,up,kg);                              // where each sole is at the end of this tick, and the way up the bone
//   y.step(w,1.f/120);                                  // finer near a leg, and no work at all where nothing happens
//   y.lies(w,f,rail)                                    // how many of its ends still lie in their cups
//   y.said                                              // what met what, for the ear and for the jury
//
// A fence has its own space: x to the right, y up, and the horse comes from +z and goes to -z, as everywhere in the
// engine. Its front plane is at z=0, the back one of a spread at z=-depth.
#pragma once
#include "physics/dynamics/world.h"
#include "physics/dynamics/joint.h"
namespace eq::phys{
// Who may meet whom.
enum:u32{IsGround=1,IsRail=2,IsStand=4,IsCup=8,IsBlock=16,IsLeg=32,IsBody=64,IsThing=128};

// Numbers with a source. A pole of 3.6 m weighs 12 to 15 kg. A cup is at most 18 mm deep under the back pole of a
// spread and 20 mm elsewhere, and what carries a plank is flat or at most 5 mm deep (FEI jumping rules, article 210).
// A safety cup lets go at about 140 kg downwards.
constexpr f32 poleRound=.051f,poleMetre=3.85f; // m, kg for each metre
constexpr f32 cupWide=.074f,cupWire=.003f,cupFront=.020f,cupBack=.018f,cupFlat=.005f,cupLets=1373;
constexpr f32 wingKg=38,wingFoot=.30f,wingHigh=1.65f;// judgement: a painted wooden wing with its feet

enum class Made:u8{Pole,Plank,Log};
enum class Held_:u8{Cups,Lies,Hook,Clips};// Lies: on the ground, or on whatever is there. Hook: only its end `a` lies in a cup. Clips: breaks loose, and stays on its ropes
struct RailPlan{
 Made made=Made::Pole;Held_ held=Held_::Cups;
 V3 a{-1.8f,1,0},b{1.8f,1,0};         // the middle of both ends
 f32 thick=2*poleRound,tall=.2f;      // of a pole or log how thick, of a plank how thin and how tall
 f32 kg=0;                            // 0: from its length
 f32 cup=cupFront,lets=huge;          // how deep it lies, and the newtons at which one cup lets go
 f32 breaks=0;                        // Clips: newtons at one end. 0: by plane, as the FEI standard asks
 i32 plane=0;                         // 0 front, 1 back, for the faults
};
struct StandPlan{V3 at{0,0,0};f32 turn=0,high=wingHigh,kg=wingKg,foot=wingFoot;f32 panel=.6f;bool post=false;};// where the upright stands. panel: how far the wing reaches outwards. post: driven into the ground
struct BlockPlan{V3 at{0,0,0},half{.2f,.1f,.12f};f32 kg=6,turn=0;u32 meets=~0u;};         // kg 0: does not give (the box of a wall, a cask, the rim of a liverpool)
struct FencePlan{
 static constexpr i32 rails=12,stands=6,blocks=48;
 Few<RailPlan,rails> rail;Few<StandPlan,stands> stand;Few<BlockPlan,blocks> block;
 f32 wide=3.5f;                       // between the uprights
};
// The usual ones.
FencePlan upright(f32 high,i32 poles,f32 wide=3.5f);
FencePlan oxer(f32 high,f32 deep,i32 front,i32 back,f32 wide=3.5f);
FencePlan planks(f32 high,i32 poles,i32 boards,f32 wide=3.5f);
FencePlan wallOf(f32 high,i32 poles,f32 wide=3.5f);
FencePlan cross(f32 high,f32 wide=3.5f);
FencePlan logs(f32 high,f32 deep,f32 thick=.25f,f32 wide=3.6f);// post and rail with clips, deep 0 for a single one
f32 clipFor(i32 plane);               // newtons, set so that the FEI pendulum tests come out right

struct Rail{i32 body=none,part=none,fence=none;RailPlan plan;i32 cup[2]={none,none},joint[2]={none,none},rope[2]={none,none};V3 home;i32 stood=99;u8 left=0,down=0;};// left: a bit for each cup that has let go or clip that broke. home: its middle as built, in the world
struct Cup{i32 stand=none,part[3]={none,none,none},rail=none,end=0;V3 seat;f32 lets=huge,load=0;bool gone=true;};// seat: in the space of the stand, where the middle of the rail lies
struct Stand{i32 body=none,fence=none;};
struct Fence{Pose at;i32 rail,stand,block;f32 wide,reach;V3 middle;bool used=false;i32 down;FencePlan plan;};// down: a bit for each plane that has lost its top rail
struct Leg{i32 body=none,part=none;V3 to,up,go{0,0,0};f32 kg;V3 got;f32 behind;i32 since=99;bool on=false,fresh=true,late=false;u8 met=0;};// go: how fast the horse moves it, m/s. late: a blow has put it behind, and it is not back on its way yet. met: what pushed it in the last tick, 1 a rail of the fence, 2 one that lies on the ground, 4 a block, 8 a wing. got: newton seconds that it got from fences in the last tick. behind: metres
struct Said{i32 what,with;V3 p;f32 speed,force;i32 fence;};// what: a rail. with: another one, or one of the numbers below
enum:i32{WithGround=-1,WithCup=-2,WithStand=-3,WithBlock=-4,WithLeg=-10};// -10-i: leg i

struct YardSize{i32 fences=24,rails=192,stands=96,blocks=384,legs=8,said=64;};
struct Yard{
 struct Head{YardSize room;i32 fences,rails,stands,blocks,saids;f32 muscle;i32 fine;}*h=nullptr;
 Fence*fence=nullptr;Rail*rail=nullptr;Cup*cup=nullptr;Stand*stand=nullptr;i32*block=nullptr;Leg*legs=nullptr;Said*said=nullptr;
 static usize bytes(const YardSize&s={});
 static Size world(const YardSize&s={});                   // the room that all of it needs in a World
 bool make(Block&b,const YardSize&s={});
 i32 build(World&w,const FencePlan&p,const Pose&at);
 void mend(World&w,i32 fence);                             // the builders put it up again
 void leg(World&w,i32 i,V3 foot,V3 up,f32 kg,bool on=true);
 void part(World&w,i32 rail);                              // both its clips break
 void step(World&w,f32 dt);
 i32 lies(const World&w,i32 rail)const;                    // 2, 1 or 0 of its ends in their cups. A rail without cups: 2 as long as nobody moved it
 bool down(const World&w,i32 fence,i32 plane)const;        // knocked down as the rules mean it (FEI article 217)
 V3 seatOf(const World&w,i32 rail,i32 end)const;
private:
 void place(World&w,i32 fence,const FencePlan&p);void judge(World&w);void listen(World&w,f32 from);void hang(World&w,i32 rail,i32 end,i32 stand);bool near(const World&w)const;void strain(World&w,f32 dt);
};
}
