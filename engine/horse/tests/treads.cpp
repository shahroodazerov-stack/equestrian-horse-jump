// The horse on real ground: engine/horse/treads.h.
#include "horse/treads.h"

#include <vector>

#include "core/hash.h"
#include "core/test.h"

namespace eq::horse {
namespace {
constexpr f32 kTick = 1.f / 120;
Room room;
Body b;
struct Went {
  bool down = false;
  f32 deep = 0, far = 0;      // m: the deepest hole of a toe, and how far he came
};
Went goes(phys::Footing on, f32 wet, Gait gait, f32 speed, f32 turn = 0) {
  Treads t;
  t.lies(on, wet);
  const Ground g = t.under({});
  Order o;
  o.wish.gait = gait, o.wish.speed = speed, o.turn = turn;
  enter(room, b, warmblood(), o, 0, 0, g);
  Went w;
  for (u32 i = 0; i < 600 && !w.down; i++) {
    o.yaw += o.turn * kTick;
    step(room, b, warmblood(), o, g, kTick);
    for (u32 k = 0; k < kLegs; k++) w.deep = max(w.deep, t.sole[k][0].deepest);
    w.down = b.fall.part != Feet::On;
  }
  w.far = length(b.state.p);
  return w;
}
}  // namespace

// What he learned on grass goes for sand and gravel as well, and each takes his hooves as deep as it should.
EQ_TEST(he_goes_on_every_ground) {
  using phys::Footing;
  for (Footing f : {Footing::Turf, Footing::Sand, Footing::Fibre, Footing::Strand, Footing::Track, Footing::Gravel})
    for (u32 n = 0; n < 3; n++) {
      const Went w = n == 0 ? goes(f, .3f, Gait::Walk, 1.7f) : n == 1 ? goes(f, .3f, Gait::Trot, 3.6f) : goes(f, .3f, Gait::Canter, 5.6f);
      EXPECT(!w.down);
      EXPECT(w.deep > .003f && w.deep < .045f);
    }
  const f32 hard = goes(Footing::Gravel, .1f, Gait::Trot, 3.6f).deep, dry = goes(Footing::Turf, .1f, Gait::Trot, 3.6f).deep, soaked = goes(Footing::Turf, .95f, Gait::Trot, 3.6f).deep, mud = goes(Footing::Mud, .5f, Gait::Trot, 3.6f).deep;
  EXPECT(hard < dry && dry < soaked && soaked < mud);
  EXPECT(mud > .04f && mud < .12f);
}
// Mud does not hold him in a turn that grass holds.
EQ_TEST(mud_does_not_hold_a_turn) {
  EXPECT(!goes(phys::Footing::Turf, .2f, Gait::Trot, 3.6f, .5f).down);
  EXPECT(goes(phys::Footing::Mud, 1, Gait::Canter, 6, .6f).down);
}
// He leaves his holes in the bed, one for each step.
EQ_TEST(his_hooves_leave_holes) {
  phys::Bed bed;
  const phys::BedSize size{256, 512};
  std::vector<u8> memory(phys::Bed::bytes(size) + 64);
  phys::Block block(memory.data(), memory.size());
  EXPECT(bed.make(block, size));
  bed.clear();
  Treads t;
  t.lies(phys::Footing::Sand, .3f), t.bed = &bed;
  const Ground g = t.under({});
  Order o;
  o.wish.gait = Gait::Trot, o.wish.speed = 3.6f;
  enter(room, b, warmblood(), o, 0, 0, g);
  static Work w;
  for (u32 i = 0; i < 480; i++) step(room, b, warmblood(), o, g, kTick), place(warmblood().model, b.state, w), t.leaves(b, warmblood(), w, 3.6f);
  const i32 prints = bed.h->prints;
  EXPECT(prints >= 16 && prints <= 26);
  f32 low = 0;
  for (i32 i = 0; i < prints; i++) low = min(low, bed.height(bed.print[i].x, bed.print[i].z)), EXPECT(eq::abs(bed.print[i].x) < .35f);
  EXPECT(low < -.004f);
}
EQ_TEST(ground_is_the_same_on_every_machine) {
  goes(phys::Footing::Sand, .4f, Gait::Canter, 5.6f, .2f);
  SAME_BITS("horse.ground", hashOf(b.state));
}
}  // namespace eq::horse
