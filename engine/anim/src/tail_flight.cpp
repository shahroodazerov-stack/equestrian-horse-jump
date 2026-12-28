#include "anim/tail_flight.h"
#include "anim/tail_ropes.h"

namespace eq::anim {
namespace {
// When: shares of the flight up to the landing, then seconds behind it.
constexpr f32 kAir[5] = {1, .78f, .52f, .25f, 0}, kGround[5] = {.13f, .27f, .42f, .60f, .85f}, kAt[4] = {0, .30f, .62f, 1};
// How the end of the dock, the first third, the middle and the ends point at each of these moments with a big jumper
// over a big fence. The player rides a horse's length behind and a little lower than a croup that flies: a dock at 35
// degrees with hair that fans out over it stood on his screen like a plume. It goes up to a little over level.
constexpr f32 kBig[10][4] = {{-.70f, -1.10f, -1.30f, -1.30f}, {-.02f, -.44f, -1.00f, -1.30f}, {.17f, -.30f, -.84f, -1.22f},
                             {.18f, -.26f, -.74f, -1.12f},    {.09f, -.32f, -.72f, -1.02f},   {.02f, -.14f, -.44f, -.78f},
                             {-.34f, -.44f, -.56f, -.74f},    {-.50f, -.92f, -.98f, -.72f},   {-.55f, -1.14f, -1.30f, -1.02f},
                             {-.55f, -1.12f, -1.32f, -1.34f}};
constexpr f32 kQuiet[4] = {-.50f, -1.05f, -1.25f, -1.32f};
// Each hank has the air under it in its own way: how high, how late in seconds and how far out it flies.
constexpr f32 kUnder[7][3] = {{0, 0, 0},         {.20f, .020f, -.8f},   {.46f, .034f, -.45f}, {.34f, .010f, .75f},
                              {-.36f, .040f, 1}, {-1.05f, .016f, .35f}, {-.62f, .046f, -.95f}};
} // namespace

f32 fenceIn(f32 touch, f32 flight, f32 prepare) {
  if (touch < 0) return ease((touch + .35f) / .3f) * ease((touch + flight) / .2f);
  return touch < 1.1f ? (1 - ease((touch - .5f) / .6f)) * (1 - ease((prepare - .2f) / .65f)) : 0;
}
void Flight::set(f32 touch, f32 flight, f32 prepare, f64 t, f32 drive, f32 carriage, f32 flag, f32 wet) {
  const bool flying = touch < 0 && flight > 0;
  press = drive * ease((prepare - .35f) / .6f), on = open = 0, touch_ = touch;
  turns = drive != 0 && (flying || touch < .85f), is = turns || press != 0;
  if (!turns) return;
  // It is nought on both sides of the moment in which the next jump begins, in the shortest double as well.
  const f32 go = flying ? ease((touch + flight) / min(.20f, .4f * flight)) : (1 - ease((touch - .40f) / .42f)) * (1 - ease((prepare - .15f) / .7f));
  on = go * drive;
  // A metre takes him .7 s, a metre and a half .87. One that carries his tail does it here as well.
  const f32 size = clamp(
      (.28f + .72f * ease((flight - .60f) / .22f)) * (1 + .55f * (carriage - .94f) + .22f * clamp(flag, -1.f, 1.f)) * (1 - .45f * wet), 0.f, 1.12f);
  for (int k = 0; k < keys; k++) {
    when_[k] = k < 5 ? -kAir[k] * flight : kGround[k - 5];
    for (int i = 0; i < places; i++) key_[k][i] = kQuiet[i] + (kBig[k][i] - kQuiet[i]) * size;
  }
  for (int k = 0; k < keys; k++)
    for (int i = 0; i < places; i++) slope_[k][i] = k && k < keys - 1 ? (key_[k + 1][i] - key_[k - 1][i]) / (when_[k + 1] - when_[k - 1]) : 0;
  // The wisps come together one after the other: shut as soon as the hind feet stood it was a brush.
  open = on * size * (1 - .7f * wet) *
         (flying ? ease((touch + flight) / (.55f * flight)) * (1 - .42f * ease((touch + .24f) / .24f))
                 : .58f * (1 - .45f * ease((touch - .06f) / .40f)) * (1 - ease((touch - .34f) / .44f)));
  press *= 1 - on;
  for (int i = 0; i < points - 1; i++) middle_[i] = angle(.185f + .815f * (f32(i) + .5f) / (points - 1), 0);
  // The second in which he lands belongs to this one fence and is the same before and after it, so it is asked how each
  // wisp flies this time. What all of them have in common is taken out again, or the fan leans.
  const f64 landed = t - f64(touch);
  f32 u = 0, s = 0, lot[hanks][2];
  for (int i = 0; i < hanks; i++) {
    lot[i][0] = sin(around(1.31 * landed + 2.4 * i)), lot[i][1] = sin(around(1.93 * landed + 3.1 * i + .7));
    u += lot[i][0] / hanks, s += (lot[i][1] * .50f + kUnder[i][2]) / hanks;
  }
  const f32 lean = .22f * sin(around(.83 * landed));
  for (int i = 0; i < hanks; i++) lift_[i] = kUnder[i][0] + .42f * (lot[i][0] - u), side_[i] = kUnder[i][2] + .50f * lot[i][1] - s + lean;
  waves_[0] = around(12 * t), waves_[1] = around(19 * t), waves_[2] = around(11 * t);
}
f32 Flight::angle(f32 f, f32 late) const {
  if (!turns) return 0;
  // What a link does the next one does a little later.
  const f32 x = touch_ - (.015f + .085f * f) - late * f;
  int k = 0, i = 0;
  while (k < keys - 2 && x > when_[k + 1]) k++;
  while (i < 2 && f > kAt[i + 1]) i++;
  const f32 h = when_[k + 1] - when_[k], u = saturate((x - when_[k]) / h), g = u * u, c = g * u;
  const f32 a = 2 * c - 3 * g + 1, b = h * (c - 2 * g + u), d = 3 * g - 2 * c, e = h * (c - g);
  const auto v = [&](int q) { return key_[k][q] * a + slope_[k][q] * b + key_[k + 1][q] * d + slope_[k + 1][q] * e; };
  return lerp(v(i), v(i + 1), ease((f - kAt[i]) / (kAt[i + 1] - kAt[i])));
}
void Flight::fan(int hank, f32 beat, f32 own, f32 pitch, f32 length, F4 to[points]) const {
  const f32 late = kUnder[hank][1], up = lift_[hank], side = side_[hank], step = length / (points - 1);
  // Four links at a time. What they add up to follows afterwards.
  f32 dx[points], dy[points], dz[points];
  for (int j = 0; j < points - 1; j += 4) {
    const F4 j4 = F4(f32(j)) + F4(0, 1, 2, 3), u = (j4 + F4(.5f)) * (1.f / (points - 1)), v = (j4 + F4(1.f)) * (1.f / (points - 1));
    F4 mid(0.f), line(0.f);
    for (int k = 0; k < 4 && j + k < points - 1; k++) mid.set(k, middle_[j + k]), line.set(k, angle(.185f + .815f * u[k], .6f * late + .02f * own));
    const F4 wave = u * on * (sin(F4(waves_[0] + 2.3f * beat) - u * 5.2f) * .15f + sin(F4(waves_[1] + 5 * own) - u * 8.f) * .10f);
    // It leaves the others soon, and then its own weight bends it down like them: a fan of bows and not of rays.
    const F4 parts = ease(u * (1 / .32f)) * (F4(1.f) - u * .62f);
    const F4 m = mid + F4(pitch),
             g = m + (line - mid) * on +
                 parts * open * (F4(.46f * up) + (F4(.6f) + u * .8f) * (.22f * own) + sin(u * 4.3f + F4(7 * own + beat * 2)) * .09f) + wave;
    const SinCos4 a = sincos(m), b = sincos(g);
    // Broader than the horse it hid from behind what his hind legs do over the fence. A hand's breadth to each side,
    // and one sees both of them.
    const F4 wide = v * sqrt(v) * (open * (.075f * side + .035f * own)) + v * sin(F4(waves_[2] + beat * 3 + 2 * own) - v * 3.6f) * (.018f * on);
    ((a.cos - b.cos) * step).store(dx + j), ((b.sin - a.sin) * step).store(dy + j), wide.store(dz + j);
  }
  F4 at(0.f);
  to[0] = at;
  for (int j = 1; j < points; j++) at = F4(at[0] + dx[j - 1], at[1] + dy[j - 1], dz[j - 1], 0), to[j] = at;
}
} // namespace eq::anim
