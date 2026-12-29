// A thing that was drawn, as a few upright blocks. A wagon of four thousand triangles, a cask, a hanging log: what a leg
// runs into is how high it stands in each place. So it is looked at from above, and the largest block that fits into what is
// left is taken out, again and again, until what remains is less than anybody would feel.
//
//   Blocks b(memory::heap(MemTag::Physics));
//   b.begin(x0,z0,x1,z1);  b.surface(p,q,r);  n=b.finish(out,12);
//
// The space is that of the thing: y up from its foot. What hangs in the air is filled down to the ground.
#pragma once
#include "physics/math/vec.h"
#include "core/containers.h"
namespace eq::phys{
struct Fitted{f32 x,z,wide,deep,high;}; // the middle, half its sizes on the plan, and its top
class Blocks{
public:
 static constexpr f32 cell=.08f,fine=.04f,off=.06f,low=.15f; // metres: a square, a step of height, how far a block may be off, and what he steps over
 explicit Blocks(Allocator&a):high(a),done(a),sum(a),run(a){}
 void begin(f32 x0,f32 z0,f32 x1,f32 z1);
 void surface(V3 a,V3 b,V3 c);
 i32 finish(Fitted*out,i32 room);
 // How much of it is told wrong by more than `off` and a step of height, after finish(): 0 to 1.
 f32 wrong()const{return wrong_;}
private:
 Array<f32> high,done;Array<f32> sum;Array<i32> run;f32 x=0,z=0,wrong_=0;i32 wide=0,deep=0;
};
}
