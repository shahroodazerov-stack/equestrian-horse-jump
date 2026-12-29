#pragma once
#include "horse/body.h"
#include "horse/treads.h"

// The landing after a fence, by his own weight. The riding knows when he leaves the ground, how fast he goes and how hard he
// comes down. While he is in the air this body jumps such a fence beside it, out of sight, and waits a moment before the ground.
// From there both come down together: forefeet, hind feet, and the first stride or two of the canter. Then the riding has him again.
//
// Nothing hangs on it. If he does not stand it, the picture goes back to that of the riding, which has stood it.
namespace eq::horse {
struct Flight {
  f32 speed = 5.6f;            // m/s along his way
  f32 sinks = 2.8f;            // m/s towards the ground as his forefeet touch
  i32 lead = 1;
  phys::Footing on = phys::Footing::Fibre;
  f32 wet = .3f, studs = 0;
};
inline constexpr f32 kEven = .35f;   // so heavy most horses are
// What the riding does in a tick after that. `phase` and `rate` are those of its stride: he comes into step with it again.
struct Rides {
  f32 speed = 5.6f, turn = 0, phase = 0, rate = 2;
  i32 lead = 0;                // nought: the one he came with. The riding may change it as he touches
  bool soon = false;           // the next fence is near
  f32 deep = 0;                // m of water where he is
  // How he comes out of the air. Asked for once, before his forefeet touch.
  f32 heavy = kEven;           // 0 up in front and in balance, to 1 tired and on his forehand: he comes down steeper
  f32 left = 0;                // s until then
  f32 knock = 0;               // N s that poles took from his legs over this fence: they hold his feet back, so his nose goes down
};
// s before his forefeet touch, from when on the picture goes over to him. He comes down on bent legs, up to 14 cm lower than the riding has him: in half
// of the time he would drop into them five times as hard as a stone.
inline constexpr f32 kMeets = .24f;
enum class Lands : u8 { No, Jumps, Waits, Falls, Stands, Ebbs };
struct Landing {
  Body body;
  Treads treads;
  Flight flight;
  Lands part = Lands::No;
  u32 comes = 0;               // how far he has come into his canter before the jump that nobody sees
  f32 t = 0;                   // s in this part, on the ground from the first forefoot on
  f32 yaw = 0;                 // how far his way has turned since he touched
  f32 seen = 0, from = 0;      // how much of him the picture shows, and how much it did as that began to ebb
  f32 fades = 0;               // s that it takes
  bool lost = false;           // he has not stood it
  f32 haste = 1, hastens = 1;  // how much faster it goes than it set out to, and how fast it shall
  f32 leads = 0;               // s that he is shown before `then`
  f32 clock = 0, whole = kMeets;   // s since the picture began to show him, and until it shows nothing else
  State then;                  // how he will be so shortly before he touches that he may begin to look for the ground
  f32 deep = 0, wet = 0;       // m of water, and N of it against him
  Vec3 ride;                   // where the riding would have the middle of his trunk
  Vec3 off;                    // and where he is, from there: x to the right, z back
};
void jumps(Room& room, Landing& l, const Anatomy& a, const Flight& flight);
// One tick of the jump that nobody sees. False: he waits, or it came to nothing.
bool nears(Room& room, Landing& l, const Anatomy& a, f32 dt);
// One tick in step with the riding.
void lands(Room& room, Landing& l, const Anatomy& a, const Rides& ride, f32 dt);
// Something else has become of it. The picture goes back at once.
void leaves(Landing& l);
// How he is, put on ground that rises by so much a metre along his way and to its right. He himself lands on level ground: what has to be
// learned stays small, and on the slopes there are after a fence nobody sees a difference.
State stands(const Landing& l, f32 along, f32 across);
}  // namespace eq::horse
