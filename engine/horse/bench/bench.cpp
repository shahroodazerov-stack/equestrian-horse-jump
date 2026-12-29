// What a horse and his rider cost in a tick. ONLY=horse BENCH=1 bash engine/build.sh native | wasm
#include "core/test.h"
#include "horse/body.h"
#include <cstdio>
namespace eq::horse {
namespace {
Room room;
void row(const char* name, Gait gait, f32 speed, bool rides, f32 fence) {
  static Body b;
  static Rider r;
  static RiderAnatomy ra = usualRider();
  const Anatomy& a = warmblood();
  constexpr u32 ticks = 240;
  Order o;
  o.wish.gait = gait, o.wish.speed = speed;
  const f64 ms = test::measure([&] {
    if (gait == Gait::Halt) place(b, a, 0, 0, 0, {});
    else enter(room, b, a, o, 0, 0, {});
    Up up{r, ra, {}};
    if (rides) mount(r, ra, a, b.state, up.seat);
    for (u32 i = 0; i < ticks; i++) {
      o.fence = {};
      if (fence > 0 && i > 30 && b.leap.part == Air::None && b.leap.t == 0) o.fence.high = fence, o.fence.ahead = .01f;
      step(room, b, a, o, {}, 1.f / 120, nullptr, rides ? &up : nullptr);
    }
  });
  std::printf("%-34s %7.1f us a tick%s\n", name, ms * 1e3 / ticks, rides && !r.on ? ", he came off" : "");
}
}  // namespace
static int bench() {
  std::printf("horse %u bytes, rider %u, room %u\n", u32(sizeof(Body)), u32(sizeof(Rider)), u32(sizeof(Room)));
  row("stands", Gait::Halt, 0, false, 0);
  row("trots", Gait::Trot, 3.4f, false, 0);
  row("canters", Gait::Canter, 5.5f, false, 0);
  row("gallops", Gait::Gallop, 9, false, 0);
  row("canters and jumps", Gait::Canter, 5.8f, false, 1.1f);
  row("stands, with a rider", Gait::Halt, 0, true, 0);
  row("trots, with a rider", Gait::Trot, 3.4f, true, 0);
  row("canters, with a rider", Gait::Canter, 5.2f, true, 0);
  return 0;
}
}  // namespace eq::horse
int main() { return eq::horse::bench(); }
