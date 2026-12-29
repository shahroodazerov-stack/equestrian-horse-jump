// Loose mane and forelock, lock by lock: some 200 lines of 7 to 11 links that grow from the crest and lie down over the skin.
//
// First every line is laid from the root to its end as it would lie if the horse stood in this pose for good: on the skin that
// has moved, pulled by its weight, in the air it is ridden through, over the reins and round the fists. Script does that as well
// (web/horse/mane-strands.ts), and there the swing on top of it is a formula of the stride. Here the hair has weight instead.
// Each link hangs on that shape as on a spring that is stiff at the root and at the end as slow as a pendulum of its length, and it
// moves in the world while the horse goes on under it. So it floats when he falls away from it, claps on the neck as he lands and
// swings on when he stops, whatever he does, and nobody had to think of it before.
//
// A picture that does not follow on the one before (a replay that jumps) begins with the formula of script, so
// it looks the same however one got there.
#pragma once
#include "anim/keeper.h"
#include "core/math.h"

namespace eq::soft {
struct Mane {
  // What a lock is, in own[4 * lock + 3].
  enum Kind { crest_, brow_, stray_, brush_, left_ };
  struct Now {
    f32 speed, sweep, wet;
    f32 few;                                    // only the forelock is wanted
    f32 held;                                   // 1 a rein to the right, 2 one to the left
    f32 riding;                                 // whether there is a stride. In the yard there is none
    f32 ground, touch, flight, bounce, strides; // as in web/horse/hair-swing.ts
    f32 stride[2][4];                           // phase, walk, trot, canter
    f32 free;                                   // whether it may move by itself
    // Off his feet: which way the ground looks where he lies, in the world, and how far over the place of the horse it is.
    // Nought as long as he stands, when no hair gets there.
    f32 floor[4];
  };
  int rows, crest, n, bones, strings;
  f32 hangs[2], air, pace;
  // Of the standing horse, by lock or by joint.
  f32 *step, *own, *half, *room, *share;
  Vec3 *at, *skin, *out;
  u16* bone;
  u8* string;
  // Of this picture.
  f64* seconds;
  Now* now;
  Mat4 *joint, *world;
  Vec3 *line, *fist; // 21 places of each rein, right and left, and the two hands
  Vec3* p;           // where every joint is
  Vec3 *skinNow, *outNow;
  f32* curves; // for the graphics card: place and half width, then the way the skin looks, 2 * (n + 1) of four in a row

  explicit Mane(Allocator& from) : keep(from) {}
  anim::Keeper keep;

  int knots() const { return rows * (n + 1); }
  void ready(); // once at and own are filled in
  void lay();

 private:
  friend Mane* maneMake(Allocator&, int, int, int, int);
  void carry();
  f32 share_();
  void turn(int lock, Mat3& to) const;
  void swing();
  void solve(f32 t, bool swings, Vec3* to);
  void stringUp(Vec3* to) const;
  Vec3 aside(int kind, Vec3 v) const; // over a rein and round a fist
  void move(f32 dt);
  void lands();                                  // finds the ground in the frame of the horse
  void rest(Vec3* to) const;                      // no joint below it
  f32 rests(int lock) const;

  Vec3 *lies_, *middle_, *face_, *by_, *goal_, *goalWas_, *speed_, *mirror_, *dirs_, *pace_, *push_;
  f32 *up_, *here_, *grew_, *far_, *seat_, *floor_, *slow_, *loose_;
  Mat3* turns_;
  Vec3* cord_;
  f32* many_;
  Mat4 worldWas_;
  f64 was_ = -1e30;
  bool fresh_ = true; // it has a place but no speed yet
  Vec3 ground_;
  f32 low_ = 0; // the ground is where dot(ground_, x) is this much
  bool grounded_ = false;
};
Mane* maneMake(Allocator& from, int rows, int crest, int n, int bones);
} // namespace eq::soft
