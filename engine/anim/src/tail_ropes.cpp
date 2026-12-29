#include "anim/tail_ropes.h"

namespace eq::anim {
namespace {
using R = Hanging;
constexpr int N = R::points;
constexpr f32 kSide[8][2] = {{1, 0}, {.7071f, .7071f}, {0, 1}, {-.7071f, .7071f}, {-1, 0}, {-.7071f, -.7071f}, {0, -1}, {.7071f, -.7071f}};
// What differs from rope to rope, in lanes. The last block repeats the last rope.
struct Lanes {
  F4 side[R::blocks], up[R::blocks], share[R::blocks], hold[R::blocks], firm[R::blocks], thick[R::blocks];
  Lanes() {
    for (int b = 0; b < R::blocks; b++)
      for (int k = 0; k < 4; k++) {
        const int r = min(4 * b + k, R::ropes - 1);
        side[b].set(k, r ? kSide[r - 1][0] : 0), up[b].set(k, r ? .8f * kSide[r - 1][1] : 0);
        share[b].set(k, r ? r % 2 ? .94f : 1.f : .97f), hold[b].set(k, r ? .085f : .045f);
        firm[b].set(k, r ? .05f : .08f), thick[b].set(k, r ? .008f : .022f);
      }
  }
};
struct Dock {
  Vec3 at, along, up;
};
EQ_INLINE Vec3 unit(Vec3 a) {
  const f32 l = length(a);
  return l > 1e-6f ? a * (1 / l) : Vec3(0, -1, 0);
}
// Where a rope leaves the dock. The outer ones stand around it, a finger from the middle.
EQ_INLINE V3x4 leaves(const Dock& d, Vec3 side, Vec3 up, const Lanes& L, int b, int j, F4 link) {
  const F4 w(.016f + .010f * f32(j));
  return spread(d.at) + spread(d.along) * (link * f32(j)) + spread(side) * (w * L.side[b]) + spread(up) * (w * L.up[b]);
}
// A tail at rest: it leaves the dock and hangs down from there.
void hang(R::Hair& t, const R::Hold& h, const Lanes& L, f32 length) {
  const Dock d{h.at, h.along, h.up};
  const Vec3 side = unit(cross(d.along, d.up)), up = cross(side, d.along);
  for (int b = 0; b < R::blocks; b++) {
    const F4 link = L.share[b] * (length / (N - 1));
    Vec3 way = d.along;
    for (int j = 0; j < N; j++) {
      if (j < 2) t.p[b][j] = leaves(d, side, up, L, b, j, link);
      else way = unit(way + Vec3(0, -.55f, 0)), t.p[b][j] = t.p[b][j - 1] + spread(way) * link;
      t.v[b][j] = spread(Vec3());
    }
  }
}
struct Step {
  Vec3 went; // how far he has gone, in his frame of now
  f32 c, s;  // by how much he has turned to the right
  Vec3 wind; // the air over the ground in his frame
  f32 length;
};
// Goes on by so many ticks. The dock and the legs move evenly from where they were to where they are now.
void step(R::Hair& t, const R::Hold& old, const R::Hold& in, const Step& s, const Lanes& L, int ticks) {
  constexpr int parts = 4;
  constexpr f32 h = 1.f / (120 * parts), g = 9.81f, rubbing = 1.5f * h / (1 + 1.5f * h);
  const int n = ticks * parts;
  const f32 one = 1 / f32(n);
  // The frame has moved on under the hair. Turned to the right means that what stood ahead now stands to the left.
  const auto turned = [&](Vec3 a) { return Vec3(a.x * s.c + a.z * s.s, a.y, a.z * s.c - a.x * s.s); };
  const auto turned4 = [&](V3x4 a) { return V3x4{a.x * s.c + a.z * s.s, a.y, a.z * s.c - a.x * s.s}; };
  // One frame that stands still: the place where he was at the start, and the way he looks now.
  for (int b = 0; b < R::blocks; b++)
    for (int j = 0; j < N; j++) t.v[b][j] = turned4(t.v[b][j]), t.p[b][j] = turned4(t.p[b][j]);
  const Dock from{turned(old.at), turned(old.along), turned(old.up)};
  R::Round was[R::rounds];
  for (int i = 0; i < R::rounds; i++) was[i] = {turned(old.round[i].a), turned(old.round[i].b), old.round[i].half};
  const Vec3 speed = s.went * (120.f / f32(ticks));
  const V3x4 speed4 = spread(speed), wind = spread(s.wind);
  F4 link[R::blocks], inverse[R::blocks];
  for (int b = 0; b < R::blocks; b++) link[b] = L.share[b] * (s.length / (N - 1)), inverse[b] = F4(1.f) / link[b];
  const F4 tiny(1e-6f), nought = F4::zero(), whole(1.f), half(.5f);
  const bool grounded = dot(in.ground, in.ground) > 0;
  const V3x4 floor = spread(in.ground);
  const F4 low(in.low + dot(in.ground, s.went));
  const f32 swing = min(1.f, abs(in.swing)) * sign(in.swing) * 1.3f;
  struct Ball {
    V3x4 a, d;
    F4 over, half;
  };
  for (int k = 1; k <= n; k++) {
    const f32 w = f32(k) * one;
    const auto mix = [&](Vec3 a, Vec3 b) { return a + (b + s.went - a) * w; };
    Dock d{mix(from.at, in.at), unit(from.along + (in.along - from.along) * w), unit(from.up + (in.up - from.up) * w)};
    // His own swing: the muscles of the dock throw the root to one side.
    d.along = unit(d.along + unit(cross(d.along, d.up)) * swing);
    const Vec3 side = unit(cross(d.along, d.up)), up = cross(side, d.along);
    Ball ball[R::rounds];
    for (int i = 0; i < R::rounds; i++) {
      const Vec3 a = mix(was[i].a, in.round[i].a), l = mix(was[i].b, in.round[i].b) - a;
      const f32 l2 = dot(l, l);
      ball[i] = {spread(a), spread(l), F4(l2 > 1e-9f ? 1 / l2 : 0.f), F4(in.round[i].half)};
    }
    V3x4 before[R::blocks][N];
    for (int b = 0; b < R::blocks; b++)
      for (int j = 0; j < N; j++) {
        V3x4 &p = t.p[b][j], &v = t.v[b][j];
        before[b][j] = p;
        if (j < 2) {
          p = leaves(d, side, up, L, b, j, link[b]);
          continue;
        }
        const f32 f = f32(j) / (N - 1);
        // The air takes the light ends along sooner than the heavy middle.
        const V3x4 u = wind - v;
        const F4 a = (L.hold[b] * (1 + 1.5f * f * f) * length(u) + F4(.4f)) * h;
        v = v + u * (a / (whole + a));
        v.y -= F4(g * h);
        // Strands rub on each other. That stills the tail as he sees it, however fast he goes.
        v = v + (speed4 - v) * rubbing, p = p + v * h;
      }
    // The ropes are one tail: each holds on to the middle one, less and less to the ends.
    for (int j = 2; j < N; j++) {
      const f32 f = f32(j) / (N - 1);
      const F4 room(.022f + .075f * f), near = room * .45f;
      Vec3 heart(t.p[0][j].x[0], t.p[0][j].y[0], t.p[0][j].z[0]);
      const V3x4 middle = spread(heart);
      Vec3 pulled;
      for (int b = 0; b < R::blocks; b++) {
        V3x4& p = t.p[b][j];
        const V3x4 e = p - middle;
        const F4 l = length(e), safe = max(l, F4(1e-5f));
        const B4 far = l > room, close = (l < near) & (l > F4(1e-5f));
        const V3x4 m = e * select(far, (l - room) / safe * (.10f - .06f * f), nought);
        p = p - m + e * select(close, (near - l) / safe * .02f, nought);
        const int lanes = b == R::blocks - 1 ? 1 : 4;
        for (int q = 0; q < lanes; q++) pulled += Vec3(m.x[q], m.y[q], m.z[q]);
      }
      heart = heart + pulled * .125f;
      t.p[0][j].x.set(0, heart.x), t.p[0][j].y.set(0, heart.y), t.p[0][j].z.set(0, heart.z);
    }
    for (int b = 0; b < R::blocks; b++) {
      V3x4* p = t.p[b];
      // It bends stiffly at the root, where the hair is short and thick, and freely below.
      for (int j = 2; j < N; j++) {
        const f32 f = f32(j - 1) / (N - 2), firm = (1 - f) * (1 - f);
        // Three points that want to lie in one line. What moves one of them moves the others the other way, or the
        // tail would swing by itself for ever. A thick tail also resists a sharp fold, everywhere.
        const V3x4 kink = p[j] - p[j - 1] * 2.f + p[j - 2];
        const F4 sharp = clamp(length(kink) * inverse[b] - F4(.15f), nought, F4(.7f));
        const V3x4 m = kink * (L.firm[b] * (firm * firm) + F4(.004f) + sharp * .20f);
        p[j] = p[j] - m;
        if (j > 2) p[j - 1] = p[j - 1] + m * 2.f;
        if (j > 3) p[j - 2] = p[j - 2] - m;
      }
      for (int pass = 0; pass < 3; pass++) {
        for (int j = 2; j < N; j++) {
          const V3x4 e = p[j] - p[j - 1];
          const F4 l = max(length(e), tiny);
          const V3x4 m = e * ((l - link[b]) / l);
          // The root does not give way. Below it both ends share.
          if (j == 2) p[j] = p[j] - m;
          else p[j] = p[j] - m * half, p[j - 1] = p[j - 1] + m * half;
        }
        for (int j = 2; j < N; j++)
          for (const Ball& o : ball) {
            const V3x4 q = o.a + o.d * saturate(dot(p[j] - o.a, o.d) * o.over), away = p[j] - q;
            const F4 room = o.half + L.thick[b], l2 = dot(away, away);
            const B4 hit = l2 < room * room;
            if (!any(hit)) continue;
            const F4 l = sqrt(l2);
            const B4 out = l > F4(1e-5f);
            const F4 by = room / max(l, F4(1e-5f));
            const V3x4 to = q + select(out, away * by, V3x4{-room, nought, nought});
            p[j] = select(hit, to, p[j]);
          }
        // On the ground it stays where it came down, until he drags it along.
        if (grounded)
          for (int j = 2; j < N; j++) {
            const F4 deep = dot(floor, p[j]) - low - L.thick[b];
            const B4 hit = deep < nought;
            if (!any(hit)) continue;
            const V3x4 over = p[j] - floor * deep, slid = over - before[b][j];
            p[j] = select(hit, over - (slid - floor * dot(floor, slid)) * .3f, p[j]);
          }
      }
      // Hair does not stretch: whatever is still too long is taken in from the root on.
      for (int j = 2; j < N; j++) {
        const V3x4 e = p[j] - p[j - 1];
        const F4 l = length(e), full = link[b] * 1.01f;
        p[j] = select(l > full, p[j - 1] + e * (full / max(l, tiny)), p[j]);
      }
      V3x4* v = t.v[b];
      for (int j = 0; j < N; j++) {
        const V3x4 u = (p[j] - before[b][j]) * (1 / h);
        v[j] = u * min(whole, F4(40.f) / max(length(u), tiny));
      }
      // Neighbours in one strand rub too, which takes the tremble out of it.
      V3x4 last = v[0];
      for (int j = 1; j < N; j++) {
        const V3x4 is = v[j], to = j < N - 1 ? (last + v[j + 1]) * half : last;
        last = is, v[j] = is + (to - is) * (j < N - 1 ? .08f : .04f);
      }
    }
  }
  const V3x4 went = spread(s.went);
  for (int b = 0; b < R::blocks; b++)
    for (int j = 0; j < N; j++) t.p[b][j] = t.p[b][j] - went;
}
const Lanes& lanes() {
  static const Lanes L;
  return L;
}
// From one picture to the next. What has turned that far was put somewhere else.
R::Hold between(const R::Hold& a, const R::Hold& b, f32 f) {
  if (abs(a.yaw - b.yaw) > 2) return b;
  R::Hold o;
  o.at = lerp(a.at, b.at, f), o.along = lerp(a.along, b.along, f), o.up = lerp(a.up, b.up, f);
  o.x = a.x + (b.x - a.x) * f64(f), o.z = a.z + (b.z - a.z) * f64(f);
  o.y = lerp(a.y, b.y, f), o.yaw = lerp(a.yaw, b.yaw, f), o.swing = lerp(a.swing, b.swing, f);
  for (int i = 0; i < R::rounds; i++)
    o.round[i] = {lerp(a.round[i].a, b.round[i].a, f), lerp(a.round[i].b, b.round[i].b, f), lerp(a.round[i].half, b.round[i].half, f)};
  o.ground = b.ground, o.low = b.low;
  return o;
}
f32 headingOf(const f64* m) { return atan2(f32(m[0]), f32(-m[2])); }

// How far a tail may fly. When he comes down behind a fence the air comes from below, and the hair streams up behind
// him: that is right. But then the quarters drop, the hair does not know it yet, and for a quarter of a second it stood
// over the croup like a hook. So the finished lines are laid once more from the dock down: no piece points up by more
// than a little, and at speed the tail stays over the width of the quarters. A piece keeps its length, and what hangs
// is not touched at all. The numbers are those of web/jump/tail-calm.ts.
EQ_INLINE F4 soft(F4 x, f32 free, f32 limit) {
  const F4 a = abs(x), h(limit - free);
  if (!any(a > F4(free))) return x;
  return select(a > F4(free), copySign(F4(free) + h * (F4(1.f) - exp((F4(free) - a) / h)), x), x);
}
void calm(V3x4 line[R::blocks][N], f32 speed, f32 fence) {
  const f32 on = ease((speed - 2.5f) / 2);
  if (on == 0) return;
  const F4 middle(line[0][0].z[0]), on4(on);
  const f32 free = .19f + (.06f - .19f) * fence, limit = .27f + (.13f - .27f) * fence;
  for (int b = 0; b < R::blocks; b++) {
    V3x4 at = line[b][1], was = at;
    for (int j = 2; j < N; j++) {
      const V3x4 e = line[b][j] - was;
      const F4 l = length(e), safe = max(l, F4(1e-6f));
      was = line[b][j];
      const F4 up = select(e.y > F4::zero(), e.y + (soft(e.y / safe, .05f, .15f) * l - e.y) * on4, e.y);
      const F4 to = at.z + e.z, out = to + (middle + soft(to - middle, free, limit) - to) * on4 - at.z;
      // What it may not go up it goes on behind him, and what it may not go to the side it hangs.
      const V3x4 v{e.x - (e.y - up), up - abs(e.z - out), out};
      const B4 is = l >= F4(1e-6f);
      at = at + v * select(is, l / max(length(v), F4(1e-6f)), F4::zero());
      line[b][j] = select(is, at, line[b][j]);
    }
  }
}
} // namespace

Vec2 stillAir(f64 t) {
  return {.30f * sin(around(.41 * t)) + .22f * sin(around(1.13 * t + 2)), .30f * sin(around(.33 * t + 1)) + .20f * sin(around(.97 * t))};
}
void Hanging::init(Allocator& from) {
  past = from.make<Kept>(most).data;
  was = reinterpret_cast<F4(*)[ropes][points]>(from.make<F4>(usize(lines * ropes * points)).data);
}
void Hanging::keep(i64 tick, f64 clock, const Hold& h) {
  if (kept == most) first = (first + 1) % most, kept--;
  Kept& k = at(kept++);
  k.tick = tick, k.clock = clock, k.hold = h, k.mood = mood, k.body = body;
}
void Hanging::begin(f64 clock, const f64* root, const f32 feels[3], f32 out[3]) {
  static constexpr f32 firm[3] = {8, 8, 26};
  const i64 tick = i64(floor(clock * 120 + .02));
  const auto apart = [](i64 a, i64 b) { return a < b ? b - a : a - b; };
  fresh = !kept || apart(tick, at(kept - 1).tick) > 30;
  if (!fresh && tick < at(kept - 1).tick) {
    while (kept && at(kept - 1).tick > tick) kept--;
    // With too little left of what came before, nobody knows how far the outer hair hangs behind.
    if (kept && tick - at(0).tick >= late) {
      const Kept& k = at(kept - 1);
      body = k.body, hold = k.hold, mood = k.mood, now = k.clock;
    } else fresh = true;
  }
  // A cut can put him somewhere else while the same clock runs on, as from the prize-giving to the lap of honour.
  if (!fresh) {
    const Kept& k = at(kept - 1);
    const f32 on = f32(abs(clock - k.clock)), dx = f32(root[12] - k.hold.x), dz = f32(root[14] + k.hold.z);
    fresh = sqrt(dx * dx + dz * dz) > .5f + 20 * on || abs(sin(.5f * (headingOf(root) - k.hold.yaw))) > .35f + 4 * on;
  }
  if (fresh) {
    kept = 0, now = clock, mood = {};
    for (int i = 0; i < 3; i++) mood.is[i] = feels[i];
  }
  const f32 dt = f32(max(0., clock - now));
  for (int i = 0; i < 3; i++) {
    if (dt > 0) {
      const f32 w = firm[i], d = mood.is[i] - feels[i], v = mood.goes[i] + w * d, k = exp(-w * dt);
      mood.is[i] = feels[i] + (d + v * dt) * k, mood.goes[i] = (mood.goes[i] - w * v * dt) * k;
    }
    out[i] = mood.is[i];
  }
}
void Hanging::pull(i64 tick, const Hold& h, f32 length, Vec2 wind, f32 speed) {
  const Lanes& L = lanes();
  const i64 far = tick - body.tick;
  const bool anew = !body.alive || far < 0 || far > 30;
  if (!anew && !far) return;
  const f32 s = sin(h.yaw), c = cos(h.yaw), turned = anew ? 0 : h.yaw - body.hold.yaw;
  const f32 dx = anew ? 0 : f32(h.x - body.hold.x), dz = anew ? 0 : f32(h.z - body.hold.z), rush = anew ? speed : 0;
  const Step to{{dx * s + dz * c, anew ? 0 : h.y - body.hold.y, dx * c - dz * s},
                cos(turned),
                sin(turned),
                {wind.x * s + wind.y * c - rush, 0, wind.x * c - wind.y * s},
                length};
  if (anew) {
    // Hung up, and then it falls for a second in the wind of his own speed, until it streams as it would.
    hang(body.hair, h, L, length);
    anim::step(body.hair, h, h, to, L, 120);
    for (int b = 0; b < blocks; b++)
      for (int j = 0; j < N; j++) body.hair.v[b][j].x += F4(rush);
  } else anim::step(body.hair, body.hold, h, to, L, int(far));
  body.hold = h, body.tick = tick, body.alive = true;
}
void Hanging::to(const Asked& a, const f64* root, const f64* dock, const Frame joints[rounds]) {
  const f32 yaw = headingOf(root), s = sin(yaw), c = cos(yaw), scale = f32(sqrt(root[0] * root[0] + root[1] * root[1] + root[2] * root[2]));
  // His own frame against that of the world, with the difference of the places taken before they become short numbers.
  const auto own = [&](Vec3 d) { return Vec3(s * d.x - c * d.z, d.y, c * d.x + s * d.z); };
  const auto matrix = [&](const f64* m) {
    const auto v = [&](int i) { return own(Vec3(f32(m[i]), f32(m[i + 1]), f32(m[i + 2]))); };
    return Frame{v(0), v(4), v(8), own(Vec3(f32(m[12] - root[12]), f32(m[13] - root[13]), f32(m[14] - root[14])))};
  };
  const Frame local = matrix(dock), place = matrix(root), back = inverse(local);
  Hold to;
  to.at = apply(local, a.at), to.along = normalize(turn(local, a.along)), to.up = normalize(turn(local, a.up));
  to.x = root[12], to.y = f32(root[13]), to.z = -root[14], to.yaw = yaw, to.swing = a.swing;
  for (int i = 0; i < rounds; i++)
    to.round[i] = {apply(place, apply(joints[i], flesh[i].a)), apply(place, apply(joints[i], flesh[i].b)), flesh[i].half * scale};
  to.ground = own(a.ground), to.low = a.low;
  const f32 length = a.length * scale;
  const f64 clock = a.clock;
  const i64 tick = i64(floor(clock * 120 + .02));
  // Water in the hair: the same air moves it half as much. It rides along with him, so to say. In a turn the hair leans
  // out as far as he leans in: the rubbing of the strands holds it back, so the air carries it out again. Behind half a
  // ton the air goes along with him, and he leaves a third of his own wind to it: dry hair falls out of a carried dock
  // instead of flying level from it. When he stretches, his quarters sink away from the air that comes over the back,
  // and the hair streams.
  const f32 stretched = ease((a.speed - 5.8f) / 1.2f), along = (.30f - .55f * (1 - a.wet) * stretched + .42f * a.wet) * a.speed;
  const f32 out = .62f * clamp(a.speed * a.turn, -6.f, 6.f);
  const auto wind = [&](int i) { return Vec2(a.wind[i].x + along * s - out * c, a.wind[i].y + along * c + out * s); };
  if (fresh) {
    // Long ago he stood in the wind of his own speed, and from there he comes here.
    body.alive = false;
    for (int i = steps; i >= 0; i--) {
      hold = to;
      if (i) {
        const f32 ago = f32(each * i) / 120.f, m = yaw - .5f * a.turn * ago;
        hold.at.y += a.rise[i], hold.x -= f64(a.speed * ago * sin(m)), hold.z -= f64(a.speed * ago * cos(m));
        hold.yaw = yaw - a.turn * ago, hold.swing *= .4f;
      }
      pull(tick - each * i, hold, length, wind(i), a.speed);
      if (each * i <= late + 2 * each) keep(tick - each * i, clock - f64(each * i) / 120, hold);
    }
    now = clock;
  } else if (tick > at(kept - 1).tick) {
    const f32 f = saturate(f32((f64(tick) / 120 - now) / max(1e-6, clock - now)));
    const Hold r = between(hold, to, f);
    pull(tick, r, length, wind(0), a.speed);
    keep(tick, clock, r);
    hold = to, now = clock;
  } else hold = to, now = clock;
  // One tick late, so that slow motion runs evenly. And then as it was a little earlier, step by step: the hair on the
  // outside comes after the core.
  int i = kept - 1;
  for (int k = 0; k < lines; k++) {
    const f64 when = clock * 120 - 1 - step * k;
    while (i > 1 && f64(at(i - 1).tick) > when) i--;
    const Kept &b = at(i), &o = i ? at(i - 1) : b;
    const F4 f(i ? saturate(f32((when - f64(o.tick)) / f64(b.tick - o.tick))) : 1.f);
    // The root has gone on since then: the hair near it goes along.
    const V3x4 on = spread(to.at - lerp(o.hold.at, b.hold.at, f[0]));
    V3x4 line[blocks][points];
    for (int q = 0; q < blocks; q++)
      for (int j = 0; j < points; j++) line[q][j] = lerp(o.body.hair.p[q][j], b.body.hair.p[q][j], f) + on * square(1 - f32(j) / (N - 1));
    if (a.calm) anim::calm(line, a.speed / scale, a.fence);
    for (int j = 0; j < points; j++)
      for (int q = 0; q < blocks; q++) {
        const V3x4 p = line[q][j];
        F4 x = spread(back.x).x * p.x + spread(back.y).x * p.y + spread(back.z).x * p.z + F4(back.at.x);
        F4 y = spread(back.x).y * p.x + spread(back.y).y * p.y + spread(back.z).y * p.z + F4(back.at.y);
        F4 z = spread(back.x).z * p.x + spread(back.y).z * p.y + spread(back.z).z * p.z + F4(back.at.z), w = F4::zero();
        transpose(x, y, z, w);
        const F4 lane[4] = {x, y, z, w};
        for (int r = 4 * q; r < min(4 * q + 4, int(ropes)); r++) was[k][r][j] = lane[r & 3];
      }
  }
}
} // namespace eq::anim
