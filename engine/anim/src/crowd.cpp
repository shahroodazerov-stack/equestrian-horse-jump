#include "anim/crowd.h"
#include "core/simd.h"

namespace eq::anim {
namespace {
constexpr int kNeck = 4, kHead = 5;
// Which bone carries each: the order of web/people/crowd-pack.ts.
constexpr int kCarrier[Bystander::kBones] = {-1, 0, 1, 2, 3, 4, 3, 3, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 12, 13, 0, 0, 20, 21, 22, 23};
template <int X, int Y, int Z, int W>
EQ_INLINE F4 signs() {
  return F4(f32(X), f32(Y), f32(Z), f32(W));
}
// a, then b in the frame of a.
EQ_INLINE F4 times(F4 a, F4 b) {
  return lane<3>(a) * b + lane<0>(a) * shuffle<3, 2, 1, 0>(b) * signs<1, -1, 1, -1>() + lane<1>(a) * shuffle<2, 3, 0, 1>(b) * signs<1, 1, -1, -1>() +
         lane<2>(a) * shuffle<1, 0, 3, 2>(b) * signs<-1, 1, 1, -1>();
}
EQ_INLINE F4 turned(F4 q, F4 v) {
  const F4 c = cross3(q, v) * 2.f;
  return v + lane<3>(q) * c + cross3(q, c);
}
EQ_INLINE F4 read3(const f32* p) { return F4(p[0], p[1], p[2], 0); }
// About an axis of the whole body.
template <int Axis>
EQ_INLINE void twist(F4& q, f32 angle) {
  if (angle == 0) return;
  const SinCos h = sincos(angle * .5f);
  if constexpr (Axis == 0) q = q * h.cos + shuffle<3, 2, 1, 0>(q) * signs<1, -1, 1, -1>() * h.sin;
  if constexpr (Axis == 1) q = q * h.cos + shuffle<2, 3, 0, 1>(q) * signs<1, 1, -1, -1>() * h.sin;
  if constexpr (Axis == 2) q = q * h.cos + shuffle<1, 0, 3, 2>(q) * signs<-1, 1, 1, -1>() * h.sin;
}
EQ_INLINE f32 heading(F4 q) { return atan2(2 * (q[0] * q[2] - q[3] * q[1]), 1 - 2 * (q[1] * q[1] + q[2] * q[2])); }
// Four steps of a walk: the heel comes down, the foot rolls, the toes push, the knee swings through.
struct Stride {
  f32 thigh, knee, foot, upper, lower;
  explicit Stride(f32 at) {
    const f32 c = cos(at), push = max(0.f, -cos(at + .18f)), down = max(0.f, c);
    thigh = .42f * c + .06f, knee = .09f + .74f * pow(max(0.f, -sin(at + .55f)), 1.6f);
    foot = .20f * down * down * down - .52f * push * push * push * push * push - thigh + knee, upper = -.34f * c, lower = .20f - .16f * c;
  }
};
} // namespace

void lay(const Bystander& of, f32* laid, f32* where) {
  constexpr int n = Bystander::kBones;
  F4 q[n], at[n];
  const f32* const joint = of.joint;
  const bool walks = of.goes > 0, stands = of.legs > 0 && (of.bend > 0 || of.heel > 0 || of.over != 0 || of.rock != 0);
  const Stride stride[2] = {Stride(walks ? of.step : 0), Stride(walks ? of.step + kPi : 0)};
  const auto hang = [&](int b, int u, f32 much) { at[b] = at[u] + turned(q[u], (read3(joint + 3 * b) - read3(joint + 3 * u)) * much); };
  const auto write = [&](int b) {
    // The way that is left when the standing joint has been turned.
    const F4 p = q[b], way = at[b] - turned(p, read3(joint + 3 * b)), dual = (lane<3>(p) * way + cross3(way, p)) * .5f;
    p.store(laid + 8 * b), dual.store(laid + 8 * b + 4);
    laid[8 * b + 7] = -.5f * dot3(way, p);
  };
  for (int b = 0; b < n; b++) {
    const F4 first = F4::load(of.pose[0] + 4 * b);
    F4 sum = first * of.weight[0];
    for (int j = 1; j < of.count; j++) {
      const F4 t = F4::load(of.pose[j] + 4 * b);
      sum += t * (dot4(t, first) < 0 ? -of.weight[j] : of.weight[j]);
    }
    sum = sum * (1 / sqrt(dot4(sum, sum)));
    const int u = kCarrier[b];
    if (u < 0) {
      q[b] = sum, at[b] = read3(joint) + F4(of.forth, of.up, of.over, 0);
    } else {
      const F4 t = times(q[u], sum);
      q[b] = dot4(t, q[u]) < 0 ? -t : t;
      hang(b, u, 1);
    }
    if (b == 0) {
      // Turning to the right means less than nothing about the axis upwards.
      twist<1>(q[0], -of.swing), twist<2>(q[0], of.lean * .2f), twist<0>(q[0], of.sway * .6f);
    } else if (b >= 20) {
      if (stands) {
        // Even bones are those of the left leg. The one without weight bends a little, on its toes.
        const f32 free = of.over * (b & 1 ? 1.f : -1.f) < 0 ? of.idles : 0, tilt = of.over / of.leg, back = of.rock / of.leg;
        if (b < 22) {
          twist<2>(q[b], of.bend + .9f * free - back), twist<0>(q[b], tilt);
        } else if (b < 24) {
          twist<2>(q[b], -2 * of.bend - 1.8f * free);
        } else {
          twist<2>(q[b], of.bend + .9f * free + back - of.heel - .7f * free), twist<0>(q[b], -tilt);
        }
      }
    } else if (b < 4) {
      twist<1>(q[b], -of.shoulders * (b == 1 ? .3f : .35f));
      twist<2>(q[b], of.lean * .27f + (b == 3 ? .010f * of.breath + .030f * of.lift : 0));
      if (b != 2) twist<0>(q[b], (b == 1 ? -1.5f : .8f) * of.over);
    } else if (b == 8 || b == 9) {
      // One claps in front of the belt, the next before the face, and with arms in the air no two reach alike.
      F4& a = q[b];
      twist<2>(a, of.arm[b - 8]);
      // Somebody stands close beside: what is up goes straight up.
      if (const f32 close = of.close[b - 8]; close > 0) {
        const F4 v = read3(joint + 3 * (b + 2)) - read3(joint + 3 * b);
        twist<0>(a, (b == 8 ? .30f : -.30f) * max(0.f, turned(a, v)[1] / sqrt(dot3(v, v))) * close);
      }
    } else if (b == 6 || b == 7) {
      const f32 up = .012f * of.breath + .05f * max(0.f, of.lift) - .045f * max(0.f, -of.lift);
      twist<0>(q[b], b == 6 ? up : -up);
    } else if (b == kHead) {
      // The head looks where the card looks, or at a friend, and also down into the ring.
      const f32 is = heading(q[kHead]) - of.swing, k = of.pull;
      const f32 base = of.turned + min(1.02f, max(-1.02f, is - of.turned) * (1 - k) + (of.aim - of.turned) * k), left = of.aim - base;
      // What the eyes leave over the head takes on: nobody watches a horse out of the corner of an eye.
      const f32 most = base + (left - clamp(left, -.28f, .28f)) * of.eager;
      const f32 want = clamp(most * (1 - of.look) + of.looks * of.look, -1.35f, 1.35f), turn = clamp(want - is, -1.15f, 1.15f) * (1 - .88f * of.tied);
      const f32 down = clamp(atan2(1.55f - (of.y + at[kHead][1] * of.size), of.gap), -.42f, .12f) * .85f;
      f32 nod = ((down * (1 - of.look) + of.pitch) * of.free + .05f * max(0.f, of.lift)) * of.still;
      if (of.wrapped != 0) nod = max(-.13f, nod);
      // A third of it in the neck. The bodies stand like soldiers, with a long neck, and nobody sits like that: it goes
      // forward and the head sinks between the shoulders, with one more than with the other.
      twist<1>(q[kNeck], -turn * .4f), twist<2>(q[kNeck], nod * .35f - of.low);
      hang(kHead, kNeck, of.sunk);
      if (of.tip != 0) twist<0>(q[kHead], of.tip);
      twist<1>(q[kHead], -turn);
      const SinCos g = sincos(heading(q[kHead])), h = sincos(nod * .5f);
      q[kHead] = times(F4(-g.sin * h.sin, 0, g.cos * h.sin, h.cos), q[kHead]);
      write(kNeck);
    }
    if (walks && (b >= 20 || (b >= 8 && b < 12))) {
      const Stride& s = stride[b & 1];
      const bool arms = of.arms != 0;
      twist<2>(q[b], of.goes * (b < 10 ? (arms ? s.upper : 0) : b < 12 ? (arms ? s.lower : 0) : b < 22 ? s.thigh : b < 24 ? -s.knee : s.foot));
    }
    if (b != kNeck) write(b);
  }
  for (int b = 0; b < n; b++) where[3 * b] = at[b][0], where[3 * b + 1] = at[b][1], where[3 * b + 2] = at[b][2];
}
} // namespace eq::anim
