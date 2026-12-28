// The fences of a whole course for a riding: which ones the four feet of the ridden horse meet, what falls, and what he
// feels of it. It stands behind the same door as sim/world/over.h, which the ridings so far were ridden with: the same
// gates in, the same words out. So a new riding can take this one instead, and the page builds the gates for both.
//
//   Course c;c.make(state,scratch);
//   Told t=c.step(gates,n,ridden(s));      // once a tick
//   if(t.down)...                          // gate t.gate has lost a rail
//   n=c.keep(out);c.back(out);             // a snapshot, 36 bytes wherever no fence is near, 20 to 50 KB at one
//
// Only the fence that he is at is worked out, and the one before it as long as something of it still rolls. Each begins
// anew from its gate, so what happens at a fence hangs on nothing that was ridden before it.
//
// A riding that is finished must keep the engine that it was finished with, as it keeps its own numbers.
#pragma once
#include "physics/fence/fence.h"
#include "physics/field/blocks.h"
namespace eq::phys{
// Word for word over::Gate. x, v: the middle of the front plane on the plan of the course. dx, dv: the way he jumps.
struct Gate{f32 x,v,dx,dv,width,spread,height;i32 front,back;f32 room;i32 sand;f32 base;i32 hills;
 i32 hung;struct Board{f32 y,tall,thick,mass;}board[3];
 f32 bodyZ,bodyDeep,hard;i32 lying;f32 line[3][6];i32 whirls;};
static_assert(sizeof(Gate)==49*4);
FencePlan planOf(const Gate&g);           // the fence that stands there, x to the right of him and -z the way he goes
// A fence of the country does not fall. What of it stops a leg is told as blocks (content/fence-blocks.json, in metres), one row
// for each gate, and a gate without any has none. Then `touched` means the fence itself, and it is never down.
struct Solid{const Fitted*of;i32 n;};
constexpr i32 solidMost=12;

// The pots and boxes that the florist has set down beside a fence. They have the weight of their earth: a pole that comes down on
// one lies on it or tips it over, and so does a hoof. x to the right, z towards him who comes, half its sizes, its height and its turn.
struct Pot{f32 x,z,wide,deep,high,turn;};
struct Pots{const Pot*of;i32 n;};
constexpr i32 potMost=12;
constexpr f32 earth=900;                  // kg for a cubic metre of it with what grows there and air between. Judgement

struct Ridden{f32 x,v,yaw,land;struct Foot{V3 at,up;f32 kg;}foot[4];};// at: x to the right of the plan, height over the ground under him, -v. up: the way up the bone
Ridden ridden(const f32*s);               // from what the ridings write down in every tick
struct Told{
 i32 gate;                                // that he touched or that lost a rail in this tick, -1 none
 i32 down;                                // 1 the front plane, 2 the back one, 3 both: gone in this tick
 i32 touched;                             // a bit for each leg
 V3 blow;                                 // newton seconds that the horse gets back: x right, y up, z the way of the jump
 f32 hard,behind;                         // the fastest meeting of a leg and a pole, m/s. How far a leg has been put behind its way, m
 i32 low;                                 // a bit for each leg that met something on the ground and no pole of the fence
};
// What a picture and an ear need of a fence, in the space of the fence with z the way he jumps, which is how the page counts.
struct Shown{
 static constexpr i32 rails=FencePlan::rails,wings=4,knocks=32;
 i32 gate,ticks,rail,moves,knock,pot;         // gate -1: nobody is at a fence here. ticks: since it was begun, 1 in the first one. moves: 1 as long as a pole, a wing or a block is not at rest
 struct{V3 p;Quat q;}pose[rails];         // where its middle is, and how it is turned from lying along x
 struct{V3 by;Quat q;}wing[wings],pots[potMost];// left and right of the front, then of the back: how far its foot has slid from where it was put, and how it is turned from standing. Pots the same, in their order
 struct{f32 x,z,speed,kg;i32 what,with;}met[knocks];// with: another rail, 20 the ground, 21 a cup, 22 a wing, 23 a wall, from 30 on a leg
};
// One piece of a fence as somebody meets it who is no leg: a rider who comes off. In the space of the fence, x to the right of
// the jump, y up, -z the way he goes. what: a rail, from 20 on a wing, from 40 on a block or a pot. kg 0: it does not give.
struct Piece{i32 what;f32 kg,round;V3 half;V3 p;Quat q;V3 v,w;};// half.y 0: a round bar along x, `round` thick. Else a box
// A log of the country that hangs on clips. Nothing of it moves until a blow has broken them: then it falls into its ropes.
struct Hung{f32 thick,wide,high,deep;};       // the top of it over the ground at the middle of the fence, and how far behind the front its middle lies
struct Course{
 static constexpr i32 most_=2;            // poles of A may still roll when he comes to B
 struct One{i32 gate,down,ticks,alone;};  // gate from 1, 0 for none. alone: no leg meets it any more
 struct Head{One one[most_];i32 fallen[3];}*h=nullptr;
 World w[most_];Yard y[most_];u8*room[most_]={};u8*shared=nullptr,*blank=nullptr;// blank: a place without a fence. A snapshot holds only what differs from it
 static usize bytes(),scratch();
 bool make(Block&state,Block&scratch);
 void clear();
 usize keep(void*out)const;void back(const void*from);static usize keepMost();// keep() writes no more than keepMost()
 Told step(const Gate*g,i32 n,const Ridden&r,const Solid*solid=nullptr,const Pots*pots=nullptr);
 void breaks(i32 gate,const Gate&g,const Hung&log,V3 push);// newton seconds. x to the right, y up, z the way he jumps
 bool whole(i32 i)const{return !(h->fallen[i>>5]>>(i&31)&1);}
 void mend(i32 i);                        // the builders have put it up again
 i32 lost()const{i32 n=0;for(const World&W:w)n+=W.h->count.lost;return n;}// something had no room
 Shown shown(i32 k)const;                 // of place k, right after step()
 // For a course beside the ride, which only the picture sees: what of fence i is in the way, no more than `most`, and a push on one of
 // them in newton seconds. A fence that nobody was at is set up for it. None of one that had fallen before and is at rest.
 i32 pieces(const Gate*g,i32 i,const Solid*solid,const Pots*pots,Piece*out,i32 most_);
 void shove(i32 i,i32 what,V3 p,V3 j);
 i32 slot(i32 gate)const{for(i32 k=0;k<most_;k++)if(h->one[k].gate==gate+1)return k;return none;}
private:
 void begin(i32 k,const Gate&g,const Solid*solid,const Pots*pots,const FencePlan*own=nullptr);
 i32 room_()const;                        // the place that is free, or the one that has waited longest
};
}
