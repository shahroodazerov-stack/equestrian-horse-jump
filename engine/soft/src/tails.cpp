#include "soft/tails.h"

namespace eq::soft {
namespace {
constexpr f32 G = 9.81f, step = 1 / 480.f, air = 1.2f, lee = .72f, thick = .018f, highest = 2.6f;
Vec3 vec(const f32* p) { return {p[0], p[1], p[2]}; }
Transform poseOf(const Tails::Frame& f) { return {vec(f.p), {f.q[0], f.q[1], f.q[2], f.q[3]}, 1}; }
f32 smooth(f32 x) { return x = clamp(x, 0.f, 1.f), x * x * (3 - 2 * x); }
f32 whirl(f32 t, f32 k) { return .5f * sin(6.1f * t + 2.1f * k) + .3f * sin(11.3f * t + 4.3f * k) + .2f * sin(19.7f * t + 1.3f * k); }
// What lies under them there. The croup goes up and down behind the saddle.
struct Back {
  const Tails::Made& m;
  f32 near, far;
  f32 at(f32 x) const {
    const f32 u = clamp((m.from - x) / m.apart, 0.f, f32(Tails::knots) - 1.001f);
    const int i = int(u);
    return m.under[i] + (m.under[i + 1] - m.under[i]) * (u - f32(i)) + smooth((-.34f - x) / .12f) * (near + (far - near) * (-.48f - x) / .24f);
  }
  // The least turn, from this one on, at which a link from there does not sink in.
  f32 clears(Vec3 p, f32 turn, f32 off) const {
    const auto free = [&](f32 a) { return p.y - m.link * cos(a) - at(p.x - m.link * sin(a)) - off >= 0; };
    if (free(turn)) return turn;
    f32 lo = turn, hi = turn;
    while (hi < 3 && !free(hi)) lo = hi, hi += .14f;
    for (int n = 0; n < 7; n++) {
      const f32 mid = .5f * (lo + hi);
      (free(mid) ? hi : lo) = mid;
    }
    return hi;
  }
};
Vec3 points(f32 turn) { return {-sin(turn), -cos(turn), 0}; }
} // namespace

void tailsBegin(Tails& t, f32 dt) {
  const Vec3 goes = dt > 0 ? (vec(t.now.to.p) - vec(t.now.from.p)) / dt : Vec3{};
  for (int s = 0; s < 2; s++) {
    for (int i = 0; i < Tails::links; i++) {
      const Vec3 d = vec(t.now.at[s][i + 1]) - vec(t.now.at[s][i]);
      t.turn[s][i] = atan2(-d.x, -d.y), t.goes[s][i] = 0, t.joint[s][i] = goes;
    }
    t.sway[s] = t.sways[s] = 0;
  }
}

void tailsStep(Tails& t, f32 dt) {
  const Tails::Made& m = t.made;
  const Transform a = poseOf(t.now.from), b = poseOf(t.now.to);
  const int n = max(1, int(dt / step + .5f));
  const f32 h = dt / f32(n);
  Transform now = a;
  for (int k = 0; k < n; k++) {
    const Transform before = now;
    const f32 to = f32(k + 1) / f32(n), clock = t.now.seconds - dt + f32(k + 1) * h;
    now = lerp(a, b, to);
    const Back back{m, lerp(t.now.from.croup[0], t.now.to.croup[0], to), lerp(t.now.from.croup[1], t.now.to.croup[1], to)};
    const Vec3 ahead = (now.p - before.p) / h;
    for (int s = 0; s < 2; s++) {
      const Vec3 seam = lerp(vec(t.now.from.seam[s]), vec(t.now.to.seam[s]), to), way = lerp(vec(t.now.from.way[s]), vec(t.now.to.way[s]), to);
      const Vec3 seamWas = lerp(vec(t.now.from.seam[s]), vec(t.now.to.seam[s]), f32(k) / f32(n));
      Vec3 p = seam, moves = (seam - seamWas) / h; // of the joint, seen from the saddle
      f32 last = atan2(-way.x, -way.y), aside = 0, with = 0;
      for (int i = 0; i < Tails::links; i++) {
        f32 &turn = t.turn[s][i], &goes = t.goes[s][i];
        const Vec3 skin = (apply(now, p) - apply(before, p)) / h, v = skin + rotate(now.q, moves);
        // What the joint does to it from one step to the next. A clap on the saddle is a blow, and cloth passes on only so much of one.
        Vec3 pull = (v - t.joint[s][i]) / h;
        const f32 hard = length(pull);
        if (hard > 60) pull *= 60 / hard;
        t.joint[s][i] += pull * h;
        const Vec3 g = rotateBack(now.q, Vec3{0, -G, 0} - pull), out{-cos(turn), sin(turn), 0};
        if (!i) aside = g.z;
        // What hangs on it farther down holds it back as well, by a third.
        const f32 rest = f32(Tails::links - 1 - i), mass = m.weight * (1 + .33f * rest) + m.lead * (rest > 0 ? .33f : 1.f);
        const f32 gust = lee * (1 + .38f * whirl(clock - .05f * f32(i), f32(s)));
        // The air that reaches the cloth: with him by as much, and torn up and down behind him.
        const Vec3 level{ahead.x, 0, ahead.z};
        Vec3 blows = level * (1 - gust) + vec(t.now.wind) * gust;
        blows.y += .12f * length(vec(t.now.wind) - level) * whirl(1.7f * clock - .09f * f32(i), 3 + f32(s));
        const f32 wind = dot(rotateBack(now.q, blows - v), out) - .6f * goes * m.link;
        // Air that runs over a cloth that lies sucks it up, as it does a roof. A hand's width up it has air below as well, and that ends.
        const f32 above = p.y - m.link * cos(turn) - back.at(p.x - m.link * sin(turn));
        const f32 past = length(blows - v);
        const f32 sucks = .5f * air * .22f * past * past * m.area / mass * clamp(.45f + 1.3f * whirl(clock - .07f * f32(i), 6 + f32(s)), 0.f, 1.f) *
                          (1 - smooth((above - .03f) / .10f));
        const f32 drag = .5f * air * 1.2f * m.area / mass * abs(wind);
        const f32 springs = m.stiff / (mass * m.link * m.link), sewn = i ? last : last + .1f;
        goes += ((dot(g, out) + sucks) / m.link + drag * wind / m.link) * h;
        // Wool and lining rub on each other where it bends, so a link takes the next one along.
        goes = (goes + (springs * (sewn - turn) + m.inner * with) * h) / (1 + (m.inner + .6f * drag) * h + springs * h * h);
        const f32 was = turn;
        turn += goes * h;
        // It bends, but not like silk.
        const f32 low = max(last - (i ? .52f : .30f), -.3f), high = min(last + .85f, highest);
        const f32 least = back.clears(p, clamp(turn, low, high), thick + .0012f * f32(i));
        if (least != turn) {
          const f32 by = (least - was) / h;
          goes = least > turn ? max(goes, min(by, 0.f)) : min(goes, max(by, 0.f));
          turn = least;
        }
        const Vec3 end = p + points(turn) * m.link, endWas = p + points(was) * m.link;
        moves += (end - endWas) / h;
        p = end, last = turn, with = goes;
      }
      // Aside they go as one, from the seam to the hem.
      t.sways[s] += (.35f * aside - 30 * t.sway[s] - 5 * t.sways[s]) * h;
      t.sway[s] = clamp(t.sway[s] + t.sways[s] * h, -.12f, .12f);
    }
  }
  for (int s = 0; s < 2; s++) {
    Vec3 p = vec(t.now.to.seam[s]);
    for (int i = 0; i < Tails::places; i++) {
      const f32 share = f32(i) / f32(Tails::links);
      t.now.at[s][i][0] = p.x, t.now.at[s][i][1] = p.y, t.now.at[s][i][2] = p.z + t.sway[s] * share * share;
      if (i < Tails::links) p += points(t.turn[s][i]) * m.link;
    }
  }
}
} // namespace eq::soft
