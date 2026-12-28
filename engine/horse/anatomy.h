// How a horse is put together: bones, weight, how far each joint goes and how strong
// what moves it is. A warmblood of 1.65 m at the withers and 590 kg, as the riding knows him.
//
// He stands along -Z with every joint at nought, and each piece has the axes of the world
// then. A joint in the plane of a leg turns about +X: more is forward for what hangs down.
//
// Where numbers come from. Shares of weight: near Buchner, Savelberg, Schamhardt, Barneveld,
// "Inertial properties of Dutch Warmblood horses", J. Biomech. 30 (1997). Springs of the
// fetlock: McGuigan & Wilson, "The effect of gait and digital flexor muscle activation on limb
// compliance in the forelimb of the horse", J. Exp. Biol. 206 (2003). Only the summaries were at
// hand, so single values are estimates within them. Lengths are measured from side views.
#pragma once
#include "horse/habits.h"
#include "horse/tree.h"

namespace eq::horse {
enum Leg : u32 { kLeftHind, kLeftFore, kRightHind, kRightFore, kLegs };  // the order of the riding
EQ_INLINE constexpr bool isFore(u32 leg) { return leg & 1; }
EQ_INLINE constexpr f32 sideOf(u32 leg) { return leg & 2 ? 1.f : -1.f; }

// The pieces. A leg is a row of hinges, the first of them to the side.
enum Part : u32 { kChest, kPelvis, kNeck, kCrest, kHead, kFirstLeg };
enum ForeJoint : u32 { kBladeOut, kBlade, kShoulder, kElbow, kKnee, kForeFetlock, kForeCoffin, kForeJoints };
enum HindJoint : u32 { kHipOut, kHip, kStifle, kHock, kHindFetlock, kHindCoffin, kHindJoints };
inline constexpr u32 kMostJoints = 7;

struct Range {
  f32 least, most;             // radians from standing
  f32 back, forth;             // N m that muscle can hold when it does not move: towards less, and towards more
  f32 fast;                    // rad/s at which it has no strength left
  f32 stiff, damp;             // how firmly he holds a joint that he keeps still
};
struct Limb {
  u8 first, count;             // its links
  u8 dof;                      // the number of the first joint, the rest follow
  Vec3 root;                   // the blade or hip joint, from the root of the trunk, standing
  Vec3 toe, heel;              // of the sole, seen from the coffin joint
  f32 stands;                  // height of the hip or blade above the ground when he stands
};
// Where his hide comes to the ground when he is not on his feet: a ball under the skin.
struct Spot {
  Vec3 at;                     // on its link
  f32 round;                   // m
  u8 link;
};
inline constexpr u32 kSpots = 32;
struct Anatomy {
  Model model;
  Habits habits;
  Galloping gallop;
  Jumping jumping;
  Rolling rolling;
  Rising rising;
  Limb leg[kLegs];
  Spot spot[kSpots];
  u32 spots = 0;
  Range range[kMaxDofs];
  f32 fetlock[2][3];           // N m, N m/rad, N m/rad2 of the long sinews: hind, fore
  f32 height;                  // of the root above the ground when he stands
  Vec3 bind[kMaxLinks];        // where each link begins as he stands, from the ground under his middle
  Vec3 centre;                 // of all the weight, from the root, standing
  Vec3 saddle;                 // the deepest point of the seat, on the chest
  Vec3 mouth;                  // where the bit lies, on the head
  Vec3 poll;                   // on the head
  f32 inertia[3];              // of the whole horse about his middle as he stands: pitch about x, yaw y, roll z
};
// `size` 1 is 1.65 m at the withers. Weight goes with its third power, strength with the second.
void build(Anatomy& a, f32 size = 1, f32 mass = 590);
const Anatomy& warmblood();
// The state in which he stands, feet on the ground at height nought.
State standing(const Anatomy& a);
}  // namespace eq::horse
