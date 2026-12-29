// Cloth: a flag on its mast, a rug on a back, the tails of a coat. It hangs, folds and flutters by itself, from its weight, its
// threads and the air.
//
// Positions are corrected and speeds follow from them (extended position based dynamics, M. Macklin and others, 2016) in many
// small steps with one round each ("Small steps in physics simulation", 2019). Threads hold their length, a fold costs
// what its sharpness costs (isometric bending, M. Bergou and others, 2006), and no place gets farther from where the cloth is
// held than its threads reach (T. Kim and others, "Long range attachments", 2012), so that a few steps are enough for a heavy one.
#pragma once
#include "anim/keeper.h"
#include "core/containers.h"
#include "soft/wind.h"

namespace eq::soft {
struct Fabric {
  f32 weight = .11f;            // kilograms a square metre. Flag .11, wool coat .35, fleece rug .3, felt .5
  f32 stretch = 2e-6f;          // how much a thread gives, in metres for a newton on a metre of it. 0 not at all
  f32 slant = 4e-5f;            // the same across the weave, where cloth gives most
  f32 fold = 4e-6f;             // how hard it is to fold, in newton metres: silk 5e-7, flag 4e-6, wool coat 2e-5, felt 2e-4, leather 2e-3
  f32 drag = 1.25f, lift = .9f; // of the air, on the face of the cloth
  f32 inner = .8f;              // of its own movement it loses this share in a second
  f32 thick = .0015f;           // it stays so far off what it lies on
  f32 rub = .4f;                // friction there
};
// What cloth may not go into, where it stands now and where it goes to within the step.
struct Round { // a bar with round ends, which may be thicker at one of them. The same place twice is a ball
  Vec3 a, b;
  f32 at, bt; // how thick at a and at b
};
struct Around {
  Vec3 gravity{0, -9.81f, 0};
  Wind wind;
  Span<const Round> rounds, before; // as they are at the end of the step, and as they were at its beginning. Empty: they stand still
  f32 ground = -1e9f;
  Vec3 up{0, 1, 0}; // the ground is where dot(up, place) is that much
  // For cloth that is worn: what is under each corner, and which way it looks there. Where it was at the beginning of the step as well. Or empty.
  Span<const Vec3> skin, skinBefore, out;
  Vec3 goes; // how fast that goes which it hangs on. What cloth loses of its movement in its own threads, it loses against this, and the ground goes
             // with it
  f32 fastest = 0; // metres a second against it, for cloth that somebody looks at from near: the hem of a stiff sheet cracks like a whip. 0: no limit
};
class Cloth {
 public:
  struct Made {
    Span<const Vec3> at;       // as it lies when nothing pulls at it
    Span<const u32> triangles; // three each
    Span<const u8> held;       // one for a corner that somebody holds, for every corner; or empty
    Fabric fabric;
  };
  static Cloth* make(Allocator& from, const Made& made); // null for a triangle that names no corner
  int corners() const { return count_; }
  Vec3 at(int i) const { return narrow(p_[i]); }
  Vec3 speed(int i) const { return narrow(v_[i]); }
  // A held corner goes there within the next step.
  void hold(int i, Vec3 to) { aim_[i] = wide(to); }
  // All of it, somewhere else and at rest.
  void put(Span<const Vec3> at);
  // All of it as fast as this.
  void go(Span<const Vec3> speed);
  // The same cloth counted from another place, for one that travels far.
  void shift(Vec3 by);
  // steps: how many small ones. 8 for a sixtieth of a second is good cloth.
  void step(f32 dt, int steps, const Around& around);
  void slopes(Span<Vec3> to) const;
  // The greatest stretch of any thread, as a share of its length. For tests, and to see that it holds together.
  f32 stretched() const;

  explicit Cloth(Allocator& from) : keep_(from) {}

 private:
  // Two corners that keep their distance, and four that keep flat, in groups of four that share no corner.
  struct Thread4 {
    i32 a[4], b[4];
    F4 length, give;
  };
  struct Fold4 {
    i32 of[4][4];
    F4 k[4], give;
  };
  struct Face4 {
    i32 of[3][4];
    F4 there;
  };
  struct Tether4 { // corner i is never farther from its hold than this
    i32 to[4];
    F4 length;
  };
  void ruffle();
  void blow(const Air& air, Vec3 gravity, f32 h);
  void collide(const Around& around, f32 from, f32 to, f32 h);

  anim::Keeper keep_;
  Fabric fabric_;
  int count_ = 0, threads_ = 0, folds_ = 0, faces_ = 0;
  F4 *p_ = nullptr, *v_ = nullptr, *was_ = nullptr, *aim_ = nullptr, *start_ = nullptr;
  // the fourth number of p: one by its mass, 0 when it is held
  Thread4* thread_ = nullptr;
  Fold4* fold_ = nullptr;
  Face4* face_ = nullptr;
  Tether4* tether_ = nullptr;
};
} // namespace eq::soft
