#include "anim/blend.h"
#include "anim/clip.h"
#include "anim/ik.h"
#include "anim/skin.h"
#include "core/hash.h"
#include "kit.h"

namespace eq::anim {
using kit::Figure;
EQ_TEST(turns_go_the_shorter_way_at_an_even_pace) {
  Random r(3);
  for (int n = 0; n < 2000; n++) {
    const Quat a = kit::turnBy(r, kPi), b = n & 1 ? -kit::turnBy(r, kPi) : kit::turnBy(r, kPi);
    const f32 t = r.between(0, 1);
    const Quat m = lane(mix(spread(a), spread(b), F4(t)), 2);
    const auto angle = [](Quat p, Quat q) {
      const Quat d = conjugate(p) * q;
      return 2 * atan2(length(Vec3(d.x, d.y, d.z)), abs(d.w));
    };
    EXPECT_NEAR(angle(a, m), t * angle(a, b), .003);
  }
  const Q4 q = spread(kit::turnBy(r, 2)), back = fromTurn(turnOf(q));
  EXPECT_NEAR(abs(dot(q, back)[0]), 1, 1e-6);
}
EQ_TEST(a_skeleton_knows_its_joints) {
  Figure f;
  const Skeleton& s = *f.s;
  EXPECT(s.count == 17);
  EXPECT(s.find("HandR") == 10);
  EXPECT(s.find("Wing") == kNoJoint);
  EXPECT(s.mirror[5] == 8 && s.mirror[8] == 5 && s.mirror[4] == 4);
  f32 under[17];
  s.below(5, under);
  EXPECT(under[5] == 1 && under[7] == 1 && under[8] == 0 && under[2] == 0);
  const JointOf wrong[] = {{"A", 1, {}}, {"B", -1, {}}};
  EXPECT(Skeleton::make(f.heap, wrong) == nullptr);
  ScratchScope scratch;
  Pose p = poseIn(scratch, s);
  Frame at[17], skin[17];
  toFigure(s, p, at), toSkin(s, at, skin);
  EXPECT_NEAR(at[7].at.y, 1 + .2 + .2 + .15 - .3 - .25, 1e-6);
  for (const Frame& k : skin) EXPECT(distance(k.at, {}) < 1e-6f && distance(k.x, {1, 0, 0}) < 1e-6f);
}
EQ_TEST(four_figures_at_once_are_four_figures) {
  Figure f;
  const Skeleton& s = *f.s;
  ScratchScope scratch;
  Pose p[4];
  Joint4 all[17];
  Frame4 at[17];
  for (Pose& q : p) q = poseIn(scratch, s), kit::any(q, s, f.r);
  for (int j = 0; j < s.count; j++)
    for (int k = 0; k < 4; k++) setLane(all[j], k, p[k].get(j));
  toFigures(s, all, at);
  for (int k = 0; k < 4; k++) {
    Frame own[17];
    toFigure(s, p[k], own);
    for (int j = 0; j < s.count; j++) EXPECT(distance(lane(at[j], k).at, own[j].at) < 1e-6f);
  }
}
EQ_TEST(a_mirror_changes_the_hands) {
  Figure f;
  const Skeleton& s = *f.s;
  ScratchScope scratch;
  Pose p = poseIn(scratch, s), m = poseIn(scratch, s), back = poseIn(scratch, s);
  kit::any(p, s, f.r);
  mirrored(s, p, m), mirrored(s, m, back);
  Frame a[17], b[17];
  toFigure(s, p, a), toFigure(s, m, b);
  for (int i = 0; i < s.count; i++) {
    Vec3 at = a[s.mirror[i]].at;
    at.z = -at.z;
    EXPECT(distance(at, b[i].at) < 2e-6f);
  }
  EXPECT(kit::apart(s, p, back) < 5e-6f);
}
EQ_TEST(blending_goes_from_one_to_the_other) {
  Figure f;
  const Skeleton& s = *f.s;
  ScratchScope scratch;
  Pose a = poseIn(scratch, s), b = poseIn(scratch, s), c = poseIn(scratch, s), d = poseIn(scratch, s);
  kit::any(a, s, f.r), kit::any(b, s, f.r);
  blend(c, a, b, 0);
  EXPECT(kit::apart(s, a, c) < 2e-6f);
  blend(c, a, b, 1);
  EXPECT(kit::apart(s, b, c) < 2e-6f);
  // Only the left arm goes over.
  Mask m = maskIn(scratch, s);
  maskBelow(m, s, s.find("ArmL"));
  blend(c, a, b, 1, m);
  for (int i = 0; i < s.count; i++) EXPECT(abs(abs(dot(c.get(i).q, (i >= 5 && i <= 7 ? b : a).get(i).q)) - 1) < 1e-6f);
  // Many at once: the same as two, and nobody at all is the rest.
  Mixer mix_(c);
  mix_.add(a, .75f), mix_.add(b, .25f), mix_.done(s);
  blend(d, a, b, .25f);
  EXPECT(kit::apart(s, c, d) < .012f);
  Mixer none(c);
  none.done(s), toRest(d, s);
  EXPECT(kit::apart(s, c, d) == 0);
  // A difference put on where it came from is the movement again.
  Pose by = poseIn(scratch, s);
  difference(by, b, a), copy(c, a), addOn(c, by, 1);
  EXPECT(kit::apart(s, c, b) < 5e-6f);
  copy(c, a), addOn(c, by, 0);
  EXPECT(kit::apart(s, c, a) < 2e-6f);
}
EQ_TEST(a_change_of_movement_has_no_jerk) {
  Figure f;
  const Skeleton& s = *f.s;
  ScratchScope scratch;
  // He swings his arms, and in the middle of a swing he is asked to stand.
  Pose p[3], aim = poseIn(scratch, s), was = poseIn(scratch, s);
  for (Pose& q : p) q = poseIn(scratch, s);
  const auto swing = [&](Pose q, f32 t) {
    toRest(q, s);
    for (int i : {5, 6, 8, 9}) {
      Transform j = q.get(i);
      j.q = Quat::around({0, 0, 1}, .8f * sin(5 * t + f32(i))), q.set(i, j);
    }
  };
  constexpr f32 dt = 1 / 60.f;
  swing(p[0], .1f - dt), swing(p[1], .1f);
  Inertia in;
  in.init(f.heap, s);
  const f32 pace = kit::apart(s, p[0], p[1]);
  copy(was, p[1]), toRest(aim, s);
  const f32 far = kit::apart(s, was, aim);
  in.begin(p[1], p[0], dt, aim, .4f);
  f32 most = 0;
  int n = 0;
  for (bool on = true; on && n < 60; n++) {
    toRest(p[2], s);
    on = in.onto(p[2], dt);
    most = max(most, kit::apart(s, was, p[2]));
    copy(was, p[2]);
  }
  EXPECT(n >= 23 && n <= 25);
  EXPECT(kit::apart(s, was, aim) < 1e-5f);
  EXPECT(far > .15f);
  EXPECT(most < 1.6f * max(pace, far / 14)); // it goes on at the pace it had, and never leaps
  EXPECT(!in.live());
}
EQ_TEST(a_packed_clip_is_small_and_exact) {
  Figure f;
  const Skeleton& s = *f.s;
  constexpr int frames = 61;
  ScratchScope scratch;
  Span<Transform> all = scratch.make<Transform>(usize(frames * s.count));
  Pose p = poseIn(scratch, s), q = poseIn(scratch, s);
  const auto at = [&](f32 t, Pose to) {
    toRest(to, s);
    Transform root = to.get(0);
    root.p.y += .04f * sin(4 * kPi * t), root.q = Quat::around({0, 1, 0}, .1f * sin(2 * kPi * t)), to.set(0, root);
    for (int i : {5, 6, 8, 9, 11, 12, 14, 15}) {
      Transform j = to.get(i);
      j.q = Quat::around(eq::normalize(Vec3(.2f, .1f, 1)), .7f * sin(2 * kPi * t + f32(i))), to.set(i, j);
    }
  };
  for (int k = 0; k < frames; k++) {
    at(f32(k) / (frames - 1), p);
    for (int j = 0; j < s.count; j++) all[usize(k * s.count + j)] = p.get(j);
  }
  const Mark marks[] = {{1, .2f}, {2, .9f}};
  Clip* c = pack(f.heap, s, {all, 60, true, marks, {}});
  EXPECT(c != nullptr);
  EXPECT(c->off <= .0005f);
  EXPECT(c->bytes < all.bytes() / 7);
  f32 most = 0;
  for (int k = 0; k <= 200; k++) {
    const f32 t = f32(k) / 200;
    at(t, p), sample(*c, t + 3, q);
    most = max(most, kit::apart(s, p, q));
  }
  EXPECT(most < .0012f); // with what lies between two frames
  EXPECT(isClip({reinterpret_cast<const u8*>(c), c->bytes}, s));
  Clip bad = *c;
  bad.frameBits = 1u << 30;
  EXPECT(!isClip({reinterpret_cast<const u8*>(&bad), sizeof bad}, s));
  Mark found[8];
  EXPECT(marksBetween(*c, .1f, .3f, found) == 1 && found[0].name == 1);
  EXPECT(marksBetween(*c, .85f, 1.25f, found) == 2 && found[1].name == 1);
  EXPECT_NEAR(found[1].at, 1.2, 1e-5);
  EXPECT(marksBetween(*c, 5.85f, 6.25f, found) == 2);
  sample(*c, .37f, q);
  SAME_BITS("anim clip", hash64(q.joint, sizeof(Joint4) * usize(q.blocks)));
  unpack(f.heap, c);
}
EQ_TEST(a_limb_reaches_and_keeps_its_length) {
  Figure f;
  const Skeleton& s = *f.s;
  ScratchScope scratch;
  Pose p = poseIn(scratch, s);
  Frame at[17];
  const Limb leg{s.find("ThighR"), s.find("ShinR"), s.find("FootR"), {0, 0, 1}};
  Random r(5);
  for (int n = 0; n < 500; n++) {
    kit::any(p, s, r, .5f), toFigure(s, p, at);
    const Vec3 hip = at[leg.upper].at, dir = eq::normalize(Vec3(r.between(-.7f, .7f), -1, r.between(-.5f, .5f)));
    const Vec3 aim = hip + dir * r.between(.3f, .82f);
    const Quat lay = kit::turnBy(r, 1);
    const f32 left = reach(s, p, at, leg, {aim, lay, 1, 1});
    EXPECT(left < 2e-5f);
    EXPECT_NEAR(distance(at[leg.upper].at, at[leg.lower].at), .45, 1e-5);
    EXPECT_NEAR(distance(at[leg.lower].at, at[leg.end].at), .42, 1e-5);
    EXPECT_NEAR(abs(dot(toQuat({{at[leg.end].x, at[leg.end].y, at[leg.end].z}}), lay)), 1, 1e-5);
    Frame again[17];
    toFigure(s, p, again);
    for (int i = 0; i < 17; i++) EXPECT(distance(again[i].at, at[i].at) < 1e-6f);
  }
  // Too far away it goes nearly all of the way and the knee does not snap: a step of a centimetre moves it by little.
  f32 knee = 0, most = 0;
  for (int n = 0; n < 60; n++) {
    const Bent b = bend(Vec3(), Vec3(0, -.70f - .005f * f32(n), 0), Vec3(1, 0, 0), .45f, .42f);
    if (n) most = max(most, abs(b.middle.x - knee));
    knee = b.middle.x;
    EXPECT(eq::length(b.end) < .87f);
  }
  EXPECT(most < .012f);
}
EQ_TEST(a_neck_looks_at_things_and_no_farther_than_it_may) {
  Figure f;
  const Skeleton& s = *f.s;
  ScratchScope scratch;
  Pose p = poseIn(scratch, s);
  Frame at[17];
  toFigure(s, p, at);
  Row row;
  for (const char* n : {"Chest", "Neck", "Head"})
    row.joints[row.count] = s.find(n), row.share[row.count] = n[0] == 'C' ? .2f : .6f, row.most[row.count++] = n[0] == 'C' ? .2f : .7f;
  EXPECT(face(s, p, at, row, {.08f, .1f, 0}, {1, 0, 0}, {2, 1.9f, 1.5f}, 1, 8) < .01f);
  const Vec3 way = turn(at[4], {1, 0, 0}), wish = eq::normalize(Vec3(2, 1.9f, 1.5f) - apply(at[4], {.08f, .1f, 0}));
  EXPECT(dot(way, wish) > .9999f);
  toRest(p, s), toFigure(s, p, at);
  EXPECT(face(s, p, at, row, {}, {1, 0, 0}, {-3, 1.7f, .1f}, 1, 12) > .8f);
  for (int i = 0; i < row.count; i++) {
    const Quat q = p.get(row.joints[i]).q;
    EXPECT(2 * atan2(eq::length(Vec3(q.x, q.y, q.z)), abs(q.w)) < row.most[i] + 1e-4f);
  }
  toRest(p, s), toFigure(s, p, at);
  EXPECT(bring(s, p, at, row, {.1f, .1f, 0}, {.17f, 1.76f, .05f}, 6) < .002f);
}
EQ_TEST(a_foot_stays_where_it_came_down) {
  Planted feet;
  const auto flat = [](f32 x, f32) { return Planted::Ground{.1f * x, eq::normalize(Vec3(-.1f, 1, 0))}; };
  Vec3 last, down;
  f32 most = 0;
  for (int n = 0; n < 120; n++) {
    // The body goes on evenly, and the movement lets the foot slide by a third of that.
    const f32 t = f32(n) / 60;
    const bool stands = n >= 20 && n < 60;
    const f32 x = stands ? 1.f + .3f * (t - 20 / 60.f) : n < 20 ? 1.f - 2 * (20 / 60.f - t) : 1.2f + 2 * (t - 1);
    Planted::Asked a{spread(Vec3(x, stands ? .1f : .2f, 0)), F4(stands ? 1.f : 0.f), .02f};
    const Vec3 p = lane(feet.to(a, 1 / 60.f, flat), 1);
    if (n == 20) down = p, EXPECT_NEAR(p.y, .1 * p.x + .02, 1e-6);
    if (n > 20 && n < 60) EXPECT(distance(p, down) < 1e-6f);
    if (n > 60) most = max(most, distance(p, last) - 2 / 60.f);
    last = p;
  }
  EXPECT(most < .05f);
  EXPECT_NEAR(last.x, 1.2 + 2 * (119 / 60.f - 1), 1e-3);
}
EQ_TEST(two_ways_to_skin) {
  Random r(9);
  Frame b[4];
  for (Frame& f : b) f = frameOf(kit::turnBy(r, .1f), {r.between(-.01f, .01f), 0, 0});
  constexpr int n = 500;
  f32 place[3 * n], a[3 * n], c[3 * n];
  i8 slope[4 * n] = {}, u[4 * n] = {}, v[4 * n] = {};
  u8 bones[4 * n], weights[4 * n];
  for (int i = 0; i < n; i++) {
    for (int k = 0; k < 3; k++) place[3 * i + k] = r.between(-.1f, .1f);
    const Vec3 d = rotate(kit::turnBy(r, 3), {0, 1, 0}) * 127;
    slope[4 * i] = i8(int(d.x)), slope[4 * i + 1] = i8(int(d.y)), slope[4 * i + 2] = i8(int(d.z));
    bones[4 * i] = 0, bones[4 * i + 1] = 1, bones[4 * i + 2] = 2, bones[4 * i + 3] = 3;
    weights[4 * i] = 120, weights[4 * i + 1] = 80, weights[4 * i + 2] = 55, weights[4 * i + 3] = 0;
  }
  const Skin s{n, place, slope, bones, weights};
  skinned(s, b, 0, n, a, u), skinnedRound(s, b, 0, n, c, v);
  for (int i = 0; i < 3 * n; i++) EXPECT(abs(a[i] - c[i]) < 1e-3f);
  for (int i = 0; i < 4 * n; i++) EXPECT(abs(int(u[i]) - int(v[i])) <= 2);
  const Vec3 p{place[0], place[1], place[2]};
  const Vec3 q = apply(b[0], p) * (120 / 255.f) + apply(b[1], p) * (80 / 255.f) + apply(b[2], p) * (55 / 255.f);
  EXPECT(distance(q, {a[0], a[1], a[2]}) < 1e-6f);
  // Half a turn between two bones: the mean of the matrices has no thickness left, the mean of the movements keeps it.
  const Frame twist[2] = {{}, frameOf(Quat::around({1, 0, 0}, 3.0f), {})};
  const f32 arm[] = {0, .04f, 0};
  const u8 two[] = {0, 1, 0, 0}, half[] = {128, 127, 0, 0};
  f32 flat[4], round[4];
  const Skin fore{1, arm, nullptr, two, half};
  skinned(fore, twist, 0, 1, flat, nullptr), skinnedRound(fore, twist, 0, 1, round, nullptr);
  EXPECT(eq::sqrt(flat[1] * flat[1] + flat[2] * flat[2]) < .005f);
  EXPECT_NEAR(eq::sqrt(round[1] * round[1] + round[2] * round[2]), .04, 1e-6);
  SAME_BITS("anim skin", hash64(a, sizeof a) ^ hash64(c, sizeof c));
}
} // namespace eq::anim
