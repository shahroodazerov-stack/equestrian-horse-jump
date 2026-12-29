// The horse in motion. In each tick he looks where his feet are, decides what pushes they
// have to give so that his trunk goes as the gait swings it, and asks his muscles for the
// torques that come to that. What then happens is up to weight, muscle and ground: a foot
// that slips, a knock or a leg that is too weak changes the movement, because nothing
// puts him where he should be.
//
// Whole-body control after Kim, Di Carlo, Katz, Bledt & Kim, "Highly dynamic quadruped
// locomotion via whole-body impulse control and model predictive control" (2019). Where a foot
// comes down: Raibert, "Legged Robots That Balance" (1986).
#pragma once
#include "horse/leap.h"
#include "horse/rider.h"

namespace eq::horse {
// The ground under a point of the world.
struct Turf {
  f32 height = 0;
  Vec3 normal = {0, 1, 0};
  f32 grip = .9f;              // friction
  f32 stiff = 6e5f, damp = 9e3f; // N/m and N s/m under one end of a hoof
};
// Something in his way: a log, a table, a wall. Or with `kg` a pole, a wing, a pot: that gives way, and he gets back what he gives it.
struct Block {
  Vec3 at;                     // its middle
  f32 yaw = 0;                 // the way through it, right is more
  Vec3 half;                   // m: across, up, and along that way
  f32 grip = .5f;
  f32 kg = 0;                  // nought: it does not give
  f32 round = 0;               // m: a bar along its own x, as thick as twice that. Nought: a box
  Quat lies;                   // how it is tipped, on top of `yaw`
  Vec3 goes, spins;            // m/s of its middle, rad/s
};
// What one of them got from him in a tick: N s, and at which place of the world.
struct Shoved { Vec3 push, at; };
struct Ground {
  void (*look)(const void* self, f32 x, f32 z, Turf& out) = nullptr;  // nought: level turf at height nought
  const void* self = nullptr;
  Span<const Block> blocks;
  Shoved* shoved = nullptr;    // as many as there are blocks, if somebody wants to know
  // Once a step for the toe (end 0) and the heels (1) of each hoof: what this end stands on. `t` comes as `look` gave it, `load`
  // is what the hoof carried in the last step. Nought: all of it is as `look` says. treads.h has real ground.
  void (*tread)(void* soles, u32 leg, u32 end, Vec3 at, f32 load, Turf& t) = nullptr;
  void* soles = nullptr;
  // Once a step: what stands or flows around him and is no hard thing pushes at his body, w as he is. through.h has water and brush.
  void (*holds)(void* self, const Anatomy& a, Work& w, f32 dt) = nullptr;
  void* around = nullptr;
  Turf at(f32 x, f32 z) const {
    Turf t;
    if (look) look(self, x, z, t);
    return t;
  }
};

// What is asked of him.
struct Order {
  Wish wish;
  f32 yaw = 0;                 // where he goes, right is more
  f32 turn = 0;                // rad/s to the right
  f32 drift = 0;               // m/s to the right of where he looks
  f32 lean = 0;                // rad to the right on top of what the turn needs
  f32 slope = 0;               // how the way goes up, metres a metre
  f32 phase = -1;              // of the riding, or below nought: his own
  f32 bend = 0;                // of the neck, right is more
  f32 frame = 0;               // -1 long and low, 1 collected
  bool led = false;            // `place` counts: he goes along a way and not only at a speed
  f32 x = 0, z = 0;            // where the middle of his trunk should be
  Fence fence;                 // out of the canter, over the next one
  Vec3 knock[kLegs];           // N s that each hoof gets in this tick from what it hits: a pole, a wall, another horse
  Vec3 shove;                  // and his trunk
};

struct Hoof {
  Vec3 at;                     // where it came down, or where it left the ground
  Vec3 off;                    // from the middle of his weight, when it left
  Vec3 to;                     // where it will come down
  f32 tilt = 0;                // of the sole when it left the ground
  f32 from = 0;                // how far on its way through the air it was when it left: a stride may change under him
  f32 pulls = 0;            // Nm that the sinews of the fetlock have to hold
  f32 since = 0;               // seconds since it came down or left
  f32 load = 0;                // N along the normal, over the last tick
  f32 slides = 0;              // m/s
  f32 holds = .9f;             // friction of what it stood on last
  f32 trip = 0;                // metres that he lifts it more, because it caught on something on its way
  bool down = false;           // it touches
  bool bears = false;          // it is meant to carry
  bool early = false;          // it has left before its time was over
  Vec3 push;                   // N, over the last tick
  Vec3 plan;                   // N, what he meant it to be
  f32 warm[2] = {};
  Vec3 rub[2];
};
// Not on his feet.
enum class Feet : u8 { On, Falls, Lies, Rolls, Rises };
struct Fall {
  Feet part = Feet::On;
  f32 t = 0;                   // s in this part
  f32 quiet = 0;               // s that he has lain still
  f32 side = 1;                // on which he lies: 1 the right
  f32 rests = 1.5f;            // s that he stays down
  f32 flies = 0;               // he falls out of a jump and has not come down yet: how much of him still reaches for the ground, 1 to 0
  f32 helps = 0;               // s for which he is still helped to stand, once he is up
  f32 tries = 0;               // how often he has tried to roll on to his breast and has not come round
  f32 yaw = 0, lean = 0;       // how he lay when he began to get up
  Vec3 from, planted[kLegs];   // where his trunk was then, and where each hoof goes from
};
// What he remembers of how it came out, so that what he sees ahead is right on this ground, with this rider and up this hill.
// To the right, up and ahead, as he looks.
struct Memory {
  Vec3 goes, turns;            // m/s and rad/s of all of him, a tick ago
  Vec3 gave, gaveTurn;         // m/s2 and rad/s2 that his feet were to give him, with his weight
  Vec3 off, offTurn;           // and how much more came of it, of late
  f32 more[kLegs][3] = {};     // what each leg has had to give beside its habit: more upwards, along his way and to the right
  f32 on[2] = {}, aside[2] = {};  // m that his forefeet (0) and hind feet have landed ahead of and to the right of where he saw them
  Vec3 at[kLegs];              // where he sees each foot land, before he puts it better
  bool has = false;            // he has gone on for a tick
};
// All of him. Plain data: a copy is a snapshot.
struct Body {
  State state;
  Hoof hoof[kLegs];
  f32 phase = 0;
  Leap leap;
  Fall fall;
  f32 pressed[kSpots] = {};    // N on each spot of his hide over the last tick
  Pace stride;                 // the one he is in, also between two gaits
  f32 want[kMaxDofs] = {}, goes[kMaxDofs] = {};   // the joints as he wants them, and how fast they get there
  f32 tone = 1;                // 1 awake and strong, 0 limp
  f32 x = 0, z = 0;            // the way he follows
  f32 yaw = 0, turns = 0;      // where that goes, and the turn he is in, rad/s: he comes into one more slowly than he is asked to
  f32 lags = 0;                // and how much slower than he means to
  f32 pace = 0;                // how fast he has gone of late, m/s along his way
  f32 dips = 0, rolls = 0;     // how far his nose and his right side have hung lower than they should, of late. He sets his feet there
  Memory saw;
  f32 runs = 0;                // 0 he does not gallop, 1 he does
  Gait gait = Gait::Halt;
  bool square = true;          // slow enough to stop
  i32 steps = -1;              // the foot that steps to a better place while he stands
  bool lifts = false;          // his weight is off it, and it goes
  f32 rests = 0;               // seconds that all four have carried
};
// What came of a tick, for the drawing, for sound and for tests. Worked out anew each time.
struct Told {
  Vec3 centre, goes;           // of all weight
  f32 off = 0;                 // how much of the wanted push the feet could not give, in weights
  f32 strain = 0;              // share of the joints that gave all they have
  u32 rounds = 0;
};

// He takes over from the drawing: the body as posed() in rig.h made it, with its speed, in the air or on the ground.
// tips: nought and he goes on, or he has lost and falls, over his right shoulder above nought and over his left below. In rad/s.
void take(Body& b, const Anatomy& a, const State& now, f32 tips);

// Room to work in, one for each thread that moves horses. Nothing in it lasts from one tick to the next.
struct alignas(16) Room { u8 bytes[80 << 10]; };

void place(Body& b, const Anatomy& a, f32 x, f32 z, f32 yaw, const Ground& g);
// Who sits on him.
struct Up { Rider& rider; const RiderAnatomy& anatomy; Seat seat; };
void step(Room& room, Body& b, const Anatomy& a, const Order& o, const Ground& g, f32 dt, Told* told = nullptr, Up* up = nullptr);
// He is there already, in the middle of the gait that is asked for, as if he had always gone so.
void enter(Room& room, Body& b, const Anatomy& a, const Order& o, f32 x, f32 z, const Ground& g);
// The same a few ticks at a time, from the first to before the last of kEnters: for whoever can wait and does not want to pay for all of it at once.
inline constexpr u32 kEnters = 240;
void enters(Room& room, Body& b, const Anatomy& a, const Order& o, f32 x, f32 z, const Ground& g, u32 from, u32 to);
inline constexpr u32 kSteps = 4;   // of the solver in one tick
}  // namespace eq::horse
