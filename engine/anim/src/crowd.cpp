#include "anim/crowd.h"
#include "core/simd.h"
#include <cstring>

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
EQ_INLINE F4 unit(F4 v) { return v * (1 / sqrt(max(1e-12f, dot3(v, v)))); }
// The shortest turn from one direction to another, then what was there.
EQ_INLINE F4 swung(F4 q, F4 from, F4 to) {
  const F4 a = unit(from), b = unit(to), c = cross3(a, b);
  const f32 w = 1 + dot3(a, b);
  // Straight back there is no shortest way. No limb is asked for that.
  if (w < 1e-4f) return q;
  const F4 r = F4(c[0], c[1], c[2], w);
  return times(r * (1 / sqrt(dot4(r, r))), q);
}
EQ_INLINE F4 toward(F4 a, F4 b, f32 k) {
  const F4 m = a * (1 - k) + (dot4(a, b) < 0 ? -b : b) * k;
  return m * (1 / sqrt(dot4(m, m)));
}
EQ_INLINE F4 about(F4 axis, f32 angle) {
  const SinCos h = sincos(angle * .5f);
  const F4 v = axis * h.sin;
  return F4(v[0], v[1], v[2], h.cos);
}
// The turn that lays the axes x, y and x cross y of one frame on those of another. Both are of length one and at right angles.
F4 onto(F4 x0, F4 y0, F4 x, F4 y) {
  const F4 q = swung(F4(0, 0, 0, 1), x0, x), a = turned(q, y0);
  return times(about(x, atan2(dot3(cross3(a, y), x), dot3(a, y))), q);
}
// Where the middle joint of a limb goes: as near to `pole` as its two lengths allow. A limb is never quite straight.
F4 middle(F4 from, F4& to, f32 upper, f32 lower, F4 pole) {
  F4 way = to - from;
  const f32 far = sqrt(max(1e-8f, dot3(way, way))), most = (upper + lower) * .995f, start = most - .04f;
  const f32 d = far < start ? max(far, abs(upper - lower) + .02f) : most - .04f * exp((start - far) / .04f);
  way = way * (1 / far), to = from + way * d;
  const f32 along = (upper * upper - lower * lower + d * d) / (2 * d);
  return from + way * along + unit(pole - way * dot3(pole, way)) * sqrt(max(0.f, upper * upper - along * along));
}
// An arm and its hand, solved when its first bone comes.
struct Arm {
  F4 elbow, wrist, hand, palm, along;
};
Arm reach(const Bystander::Hold& h, const f32* joint, int i, F4 shoulder) {
  const auto rest = [&](int b) { return read3(joint + 3 * (b + i)); };
  const F4 grip = read3(h.at), stick = unit(read3(h.along)), pole = read3(h.elbow), fingers = rest(14) - rest(12), a0 = unit(fingers), side = rest(18) - rest(12);
  const F4 t0 = unit(side - a0 * dot3(side, a0));
  const f32 upper = sqrt(dot3(rest(10) - rest(8), rest(10) - rest(8))), lower = sqrt(dot3(rest(12) - rest(10), rest(12) - rest(10)));
  const f32 length = sqrt(dot3(fingers, fingers)) * (.95f - .25f * h.curl);
  Arm out = {};
  out.wrist = grip;
  // The hand follows the forearm as far as what it holds lets it, and the forearm goes to where that hand has its wrist.
  for (int k = 0; k < 3; k++) {
    out.elbow = middle(shoulder, out.wrist, upper, lower, pole);
    const F4 f = unit(grip - out.elbow) + read3(h.fingers), flat = f - stick * dot3(f, stick);
    out.along = unit(flat + pole * (-.15f * max(0.f, 1 - 4 * dot3(flat, flat))));
    out.along = unit(out.along - stick * dot3(out.along, stick));
    out.palm = cross3(out.along, stick) * (i ? -1.f : 1.f);
    out.wrist = grip - out.along * length - out.palm * (.034f * h.curl);
  }
  out.elbow = middle(shoulder, out.wrist, upper, lower, pole);
  out.hand = onto(a0, t0, out.along, stick);
  return out;
}
EQ_INLINE f32 heading(F4 q) { return atan2(2 * (q[0] * q[2] - q[3] * q[1]), 1 - 2 * (q[1] * q[1] + q[2] * q[2])); }
} // namespace

void lay(const Bystander& of, f32* laid, f32* where) {
  constexpr int n = Bystander::kBones;
  F4 q[n], at[n];
  Arm arm[2];
  F4 knee[2], ankle[2];
  const f32* const joint = of.joint;
  const bool walks = of.goes > 0, stands = of.legs > 0 && (of.bend > 0 || of.heel > 0 || of.over != 0 || of.rock != 0);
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
      const Bystander::Limbs& s = of.walk[b & 1];
      twist<2>(q[b], of.goes * (b < 10 ? s.upper : b < 12 ? s.elbow : b < 22 ? s.thigh : b < 24 ? -s.knee : s.foot - s.thigh + s.knee));
    }
    const int i = b & 1;
    if (b >= 8 && b < 20 && of.hold[i].with > 0) {
      const Bystander::Hold& h = of.hold[i];
      Arm& a = arm[i];
      if (b < 10) {
        a = reach(h, joint, i, at[b]);
        q[b] = toward(q[b], swung(q[b], turned(q[b], read3(joint + 3 * (b + 2)) - read3(joint + 3 * b)), a.elbow - at[b]), h.with);
      } else if (b < 12) {
        const F4 f = a.wrist - a.elbow, straight = swung(q[b], turned(q[b], read3(joint + 3 * (b + 2)) - read3(joint + 3 * b)), f);
        // Half of the turn of a hand is made in the forearm.
        const F4 r = times(a.hand, straight * signs<-1, -1, -1, 1>());
        const f32 roll = atan2(dot3(r, unit(f)), r[3]);
        q[b] = toward(q[b], times(about(unit(f), roll - (roll > kPi / 2 ? kPi : roll < -kPi / 2 ? -kPi : 0)), straight), h.with);
      } else if (b < 14) {
        q[b] = toward(q[b], a.hand, h.with);
      } else {
        const F4 bent = b < 18 ? about(cross3(a.along, a.palm), h.curl * (b < 16 ? 1.25f : 2.6f)) : about(a.along, (i ? 1.f : -1.f) * .75f * h.curl);
        q[b] = toward(q[b], times(bent, a.hand), h.with);
      }
    }
    if (b >= 20 && of.step[i].with > 0) {
      const Bystander::Step& s = of.step[i];
      if (b < 22) {
        const auto rest = [&](int k) { return read3(joint + 3 * (k + i)); };
        const F4 thigh = rest(22) - rest(20), shin = rest(24) - rest(22);
        const SinCos y = sincos(s.yaw);
        ankle[i] = read3(s.at);
        knee[i] = middle(at[b], ankle[i], sqrt(dot3(thigh, thigh)), sqrt(dot3(shin, shin)), F4(y.cos, 0, y.sin + (i ? s.knee : -s.knee), 0));
        q[b] = toward(q[b], swung(q[b], turned(q[b], thigh), knee[i] - at[b]), s.with);
      } else if (b < 24) {
        q[b] = toward(q[b], swung(q[b], turned(q[b], read3(joint + 3 * (b + 2)) - read3(joint + 3 * b)), ankle[i] - knee[i]), s.with);
      } else {
        q[b] = toward(q[b], times(about(F4(0, 1, 0, 0), -s.yaw), about(F4(0, 0, 1, 0), -s.pitch)), s.with);
      }
    }
    if (b != kNeck) write(b);
  }
  for (int b = 0; b < n; b++) where[3 * b] = at[b][0], where[3 * b + 1] = at[b][1], where[3 * b + 2] = at[b][2];
}

namespace {
EQ_INLINE void putDual(f32* dst, F4 q, F4 j, F4 a) {
  const F4 way = a - turned(q, j);
  const F4 dual = (lane<3>(q) * way + cross3(way, q)) * .5f;
  q.store(dst);
  dual.store(dst + 4);
  dst[7] = -.5f * dot3(way, q);
}

EQ_INLINE f32 part01(f32 x) { return x - floor(x); }
EQ_INLINE f32 die01(f32 x) { return part01(sin(x * 127.1f + 11.7f) * 43758.547f); }
}  // namespace

void settleOne(const f32* laid, const f32* where, const CrowdSettleItem& item, f32* stage, f32* thenStage, u32 wideFloats, f32 now) {
  f32* const row = stage + usize(item.slot) * wideFloats;
  if (item.fit && item.bind) {
    // Scanned figure: remap all 26 bones into scan bind frame + 2 forearm twist half-angles in SIMD.
    F4 whole[Bystander::kBones];
    for (int b = 0; b < Bystander::kBones; b++) {
      const F4 q = times(F4::load(laid + 8 * b), F4::load(item.fit + 4 * b));
      whole[b] = q;
      putDual(row + 8 * b, q, read3(item.bind + 3 * b), read3(where + 3 * b));
    }
    for (int e = 0; e < 2; e++) {
      const int m = 10 + e, h = 12 + e;
      const F4 jM = read3(item.bind + 3 * m), jH = read3(item.bind + 3 * h);
      const F4 l = jH - jM;
      const f32 lenRaw = sqrt(dot3(l, l)), len = lenRaw > 0.f ? lenRaw : 1.f;
      // conj(whole[m]) * whole[h]
      const F4 r = times(whole[m] * signs<-1, -1, -1, 1>(), whole[h]);
      const f32 half = atan2(dot3(r, l) / len, r[3]);
      const f32 g = (half > kHalfPi ? half - kPi : half < -kHalfPi ? half + kPi : half) * .5f;
      const SinCos sc = sincos(g);
      const f32 s = sc.sin / len;
      const F4 t(l[0] * s, l[1] * s, l[2] * s, sc.cos);
      const F4 qOut = times(whole[m], t);
      putDual(row + (68 + 2 * e) * 4, qOut, jM, read3(where + 3 * m));
    }
  } else {
    std::memcpy(row, laid, sizeof(f32) * 8 * Bystander::kBones);
  }

  // Shadow-caster joint positions: elbows (10,11), wrists (12,13), head (5).
  static constexpr int kShadowJoints[5] = {10, 12, 11, 13, 5};
  for (int t = 0; t < 5; t++) {
    f32* dst = row + (58 + t) * 4;
    const f32* src = where + 3 * kShadowJoints[t];
    dst[0] = src[0];
    dst[1] = src[1] + (t == 4 ? .09f : 0.f);
    dst[2] = src[2];
  }

  // Eye gaze tracking (matching sight() in web/people/crowd-heads.ts).
  if (item.flags & 2u) {
    const f32 x = item.eyeX, z = item.eyeZ;
    const f32 up = 1.45f - item.py - where[16] * item.size;
    const F4 qHead(-laid[40], -laid[41], -laid[42], laid[43]);
    const F4 local = turned(qHead, F4(x, up, z, 0.f));
    const f32 ahead = local[0], upL = local[1], side = local[2];
    const f32 rest = .45f + 1.5f * part01(item.phase * 5.3f);
    const f32 k = floor(now / rest + item.phase * 13.f);
    const f32 a = die01(k + item.phase * 31.f), b = die01(k * 1.7f + item.phase * 17.f);
    const bool stray = die01(k * 2.3f + item.phase * 7.f) < .05f + .22f * (1.f - item.keen);
    const f32 yaw = ahead > .05f ? atan2(side, ahead) : (side > 0.f ? 1.4f : -1.4f);
    const f32 pitch = atan2(upL, max(.05f, sqrt(ahead * ahead + side * side)));
    const f32 each = 2.6f + 3.6f * part01(item.phase * 3.1f);
    const f32 tt = part01(now / each + item.phase * 7.7f) * each;
    f32 lid = tt < .17f ? 1.f - abs(tt - .075f) / .095f : 0.f;
    if (lid < 0.f) lid = 0.f;
    f32* dst = row + 67 * 4;
    dst[0] = clamp(yaw * item.keen + (stray ? .75f : .07f) * (a - .5f), -.36f, .36f);
    dst[1] = clamp(pitch * item.keen - item.busy + (stray ? .22f : .05f) * (b - .5f), -.42f, .26f);
    dst[2] = item.eyeM3;
    dst[3] = lid;
  }

  if ((item.flags & 1u) && thenStage) {
    std::memcpy(thenStage + usize(item.slot) * wideFloats, row, usize(wideFloats) * sizeof(f32));
  }
}
} // namespace eq::anim
