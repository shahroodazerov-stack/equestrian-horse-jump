// A brush fence: birch twigs stuck upright, close together. A horse goes through the top of them. Each strip across the
// fence leans as one, springs back, and pushes as long as somebody leans on it, so a leg feels it get tighter lower down.
#pragma once
#include "physics/math/vec.h"
namespace eq::phys{
struct BrushPlan{Pose at=home;f32 wide=4,deep=.45f,high=1.2f,firm=.9f;f32 stiff=900,damped=60;};// firm: up to here it is packed or a rail, and that part belongs to the world. stiff: newtons for a metre of lean, for each metre across, where it is highest
struct Brush{
 static constexpr i32 strips=32;BrushPlan plan;f32 lean[strips],speed[strips],pressed[strips];bool awake;// lean: metres at the top, along -z of the fence
};
void grow(Brush&b,const BrushPlan&p);
// A bar from a to b, round, with the speeds of both ends. Gives the newtons against it and where they act. false: does not touch.
bool lean(Brush&b,V3 a,V3 to,f32 round,V3 va,V3 vb,V3*force,V3*at,f32 dt);
void settle(Brush&b,f32 dt);                 // after everybody has leaned
}
