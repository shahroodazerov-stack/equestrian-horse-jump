#include "ahead.h"

namespace eq::horse {
namespace {
constexpr u32 kSlices = 32, kKnobs = 5, kRows = 10;
// What each of the ten is measured in: a tenth of a radian counts as much as five centimetres.
constexpr f32 kHigh = .05f, kClimbs = .3f, kSpeed = .5f, kSide = .3f, kAngle = .1f, kSpin = .5f;
}  // namespace

void look(const Seer& he, const Goes& now, const Goes& then, f32 until, const Step* steps, u32 count, const Cares& cares, Better* out) {
  const f32 dt = until / f32(kSlices), weight = he.mass * kGravity;
  // Rows: up, climbs, ahead, aside, nose, noses, tips, tipping, yaws, yawing.
  alignas(16) f32 J[kMostSteps * kKnobs][kRows] = {};
  f32 at[kMostSteps], by[kMostSteps];
  bool down[kMostSteps];
  for (u32 k = 0; k < count; k++) at[k] = steps[k].on, by[k] = steps[k].aside, down[k] = steps[k].down;
  Goes is = now;
  f32 x = 0, z = 0;  // how far ahead and to the right he has come
  const f32 im = 1 / he.mass, in = 1 / he.inertia[0], iy = 1 / he.inertia[1], it = 1 / he.inertia[2];
  for (u32 i = 0; i < kSlices; i++) {
    const f32 t = (f32(i) + .5f) * dt, rest = until - t, high = he.tall + is.up;
    f32 up = -weight + (he.off.y - he.lifts) * he.mass, on = (he.off.z - he.drives) * he.mass, side = he.off.x * he.mass;
    f32 nose = (he.offTurn.x - he.noses) * he.inertia[0], tip = he.offTurn.z * he.inertia[2], yaw = he.offTurn.y * he.inertia[1];
    for (u32 k = 0; k < count; k++) {
      const Step& s = steps[k];
      if (t < s.from || t >= s.to) continue;
      if (!down[k]) down[k] = true, at[k] += x, by[k] += z;
      const f32 way = at[k] - x, off = by[k] - z;
      const f32 f = weight * s.bears * bearing((t - s.from) / (s.to - s.from)), up_ = f * (1 + s.more);
      f32 g = up_ * (s.drives - he.inward * (way - s.under) / he.tall) + f * s.moreOn, h = -up_ * off / high + f * s.moreAside;  // to the side it goes through his middle, or one foot alone would roll him over
      // No foot holds more than the ground does. The one that slips does next to nothing, and the others have to know it.
      const f32 most = s.grip * up_, much = g * g + h * h;
      if (much > most * most) { const f32 less = most / sqrt(much); g *= less, h *= less; }
      const f32 n = way * up_ + high * g, r = -(off * up_ + high * h), y = off * g - way * h;
      up += up_, on += g, side += h, nose += n, tip += r, yaw += y;
      const auto adds = [&](f32* j, f32 fu, f32 fo, f32 fs, f32 mn, f32 mt, f32 my) {
        const f32 a[5] = {fu * im * dt, 0, mn * in * dt, mt * it * dt, my * iy * dt};
        j[0] += a[0] * rest, j[1] += a[0], j[2] += fo * im * dt, j[3] += fs * im * dt;
        j[4] += a[2] * rest, j[5] += a[2], j[6] += a[3] * rest, j[7] += a[3], j[8] += a[4] * rest, j[9] += a[4];
      };
      f32(*const j)[kRows] = J + k * kKnobs;
      const f32 go = f * (s.drives - he.inward * (way - s.under) / he.tall), by_ = -f * off / high;
      adds(j[0], f, go, by_, way * f + high * go, 0, off * go - way * by_);
      adds(j[1], 0, f, 0, high * f, 0, off * f);
      adds(j[2], 0, 0, f, 0, -high * f, -way * f);
      if (s.down) continue;
      const f32 pulls = -up_ * he.inward / he.tall, back = -up_ / high;
      adds(j[3], 0, pulls, 0, up_ + high * pulls, 0, off * pulls - h);
      adds(j[4], 0, 0, back, 0, 0, g - way * back);
    }
    is.climbs += up * im * dt, is.ahead += on * im * dt, is.aside += (side * im - is.ahead * he.turn) * dt;
    is.noses += nose * in * dt, is.tipping += tip * it * dt, is.yawing += yaw * iy * dt;
    is.up += is.climbs * dt, is.nose += is.noses * dt, is.tips += is.tipping * dt, is.yaws += is.yawing * dt;
    x += is.ahead * dt, z += is.aside * dt;
  }
  const f32 cares_[kRows] = {cares.high / kHigh, cares.high / kClimbs, cares.goes / kSpeed, cares.side / kSide, cares.nose / kAngle,
                             cares.nose / kSpin, cares.tips / kAngle, cares.tips / kSpin, .5f * cares.tips / kAngle, .5f * cares.tips / kSpin};
  f32 r[kRows] = {then.up - is.up, then.climbs - is.climbs, then.ahead - is.ahead, then.aside - is.aside, then.nose - is.nose,
                  then.noses - is.noses, then.tips - is.tips, then.tipping - is.tipping, then.yaws - is.yaws, then.yawing - is.yawing};
  for (u32 i = 0; i < kRows; i++) r[i] *= cares_[i];
  // The smallest change of the knobs, each in its own measure, that comes near to it: (1 + J J') y = r, change = J' y.
  const f32 wide[kKnobs] = {cares.push, cares.along, cares.along, cares.place, cares.place};
  f32 A[kRows][kRows] = {}, sure[kMostSteps];
  for (u32 k = 0; k < count; k++) sure[k] = min(steps[k].grip * 1.6f, 1.f);
  for (u32 k = 0; k < count * kKnobs; k++) {
    for (u32 i = 0; i < kRows; i++) J[k][i] *= cares_[i] * wide[k % kKnobs] * (k % kKnobs == 1 || k % kKnobs == 2 ? sure[k / kKnobs] : 1.f);
    for (u32 i = 0; i < kRows; i++)
      for (u32 j = 0; j <= i; j++) A[i][j] += J[k][i] * J[k][j];
  }
  for (u32 i = 0; i < kRows; i++) {
    A[i][i] += 1;
    for (u32 j = 0; j <= i; j++) {
      for (u32 k = 0; k < j; k++) A[i][j] -= A[i][k] * A[j][k];
      A[i][j] = i == j ? sqrt(max(A[i][i], 1e-6f)) : A[i][j] / A[j][j];
    }
    for (u32 k = 0; k < i; k++) r[i] -= A[i][k] * r[k];
    r[i] /= A[i][i];
  }
  for (u32 i = kRows; i-- > 0;) {
    for (u32 k = i + 1; k < kRows; k++) r[i] -= A[k][i] * r[k];
    r[i] /= A[i][i];
  }
  for (u32 k = 0; k < count; k++) {
    f32 c[kKnobs];
    for (u32 n = 0; n < kKnobs; n++) {
      c[n] = 0;
      for (u32 i = 0; i < kRows; i++) c[n] += J[k * kKnobs + n][i] * r[i];
      c[n] *= wide[n] * (n == 1 || n == 2 ? sure[k] : 1.f);
    }
    out[k] = {clamp(c[0], -.8f, 1.2f), clamp(c[1], -.35f, .35f), clamp(c[2], -.35f, .35f), clamp(c[3], -.25f, .25f), clamp(c[4], -.25f, .25f)};
  }
}
}  // namespace eq::horse
