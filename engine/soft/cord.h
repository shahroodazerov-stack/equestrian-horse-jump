// A strap or a rope that nobody holds, or somebody only at its ends: the reins of a rider who is gone, a lead rope that trails in the grass.
// It has weight, does not stretch, bends as leather does, slides off what is round and lies on the ground.
//
// The same small steps as cloth.h. A chain passes a pull on from link to link, and a long one gave way like rubber for as long as that
// took. So in every step the links are gone through from both ends, and where an end is held no place gets farther from it than its
// length.
#pragma once
#include "soft/cloth.h"

namespace eq::soft {
struct Leather {
  f32 weight = .12f; // kilograms a metre. Rein .12, lunge .05, cotton lead rope .11
  f32 stiff = .004f; // newton metres to bend a metre of it to a radius of a metre: rein .004, rope .001
  f32 thick = .006f; // it stays so far off what it lies on, from its middle
  f32 rub = .35f;    // friction there. Leather on a summer coat .35, on grass .6
  f32 clings = .6f;
  f32 inner = 1.2f; // of its own movement it loses this share in a second, beside what the air takes
  f32 broad = .02f; // to the air
  f32 slips = 1;    // of what the air does across it, so much it does along it. A band of silk .1
};
// The whirls of around.wind are felt where its clock runs (seconds above nought): a rein is too heavy for them, a ribbon lives by them.
class Cord {
 public:
  // Through these places, as long as the way between them is.
  static Cord* make(Allocator& from, Span<const Vec3> at, const Leather& made);
  int places() const { return count_; }
  Vec3 at(int i) const { return p_[i]; }
  Vec3 speed(int i) const { return v_[i]; }
  // Which way its broad side looks: away from what it lies on, and between such places it turns as little as it can.
  Vec3 out(int i) const { return out_[i]; }
  // How long it is up to there.
  f32 along(int i) const { return run_[i]; }
  // The first or the last place goes there within the next step, or nobody has it any more.
  void hold(int end, Vec3 to) { aim_[end] = to, held_[end] = true; }
  void drop(int end) { held_[end] = false; }
  // All of it as fast as this, before the first step. None is at rest.
  void go(Span<const Vec3> speed);
  void step(f32 dt, int steps, const Around& around);
  // From here on this long, all of it alike: somebody lets rope run through the hand.
  void lengthen(f32 all);
  // The same cord counted from another place, for one that travels far.
  void shift(Vec3 by);

  explicit Cord(Allocator& from) : keep_(from) {}

 private:
  void collide(const Around& around, f32 h, f32 from, f32 to);
  void turn();

  anim::Keeper keep_;
  Leather made_;
  int count_ = 0;
  Vec3 *p_ = nullptr, *v_ = nullptr, *was_ = nullptr, *out_ = nullptr, *lies_ = nullptr;
  f32 *run_ = nullptr, *mass_ = nullptr, *easy_ = nullptr; // easy: one by the mass, 0 at an end that is held
  Vec3 aim_[2], start_[2];
  bool held_[2] = {};
};
} // namespace eq::soft
