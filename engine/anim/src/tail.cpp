#include "anim/tail.h"
#include "core/profile.h"
#include <cstring>

namespace eq::anim {
namespace {
constexpr f32 kLong = 1.265f, kDock = .199f;                       // metres; share of it that is bone
constexpr f32 kNear = 25;                                          // beyond this nobody sees what hangs on ropes and what does not
constexpr f32 kWalks = -2.21f, kTrots = -1.08f, kCanters = -1.96f; // when in the stride the dock is highest
constexpr f32 kCarriage[6] = {1, .84f, .94f, .76f, 1.08f, .89f};
constexpr int kPoints = Hanging::points, kLast = kPoints - 1;
// Of each hank: at which moment of the stride and to which side it opens. web/horse/tail-shape.ts
constexpr f32 kBeat[Flight::hanks] = {0, .4f, 1.5f, 2.7f, .9f, 3.4f, 2.1f}, kSide[Flight::hanks] = {0, -1, -.55f, .7f, 1, .45f, -.6f};
constexpr f32 kLag[Tail::bundles] = {0, -.55f, -.93f, -.36f, .28f, .97f, .62f};
EQ_INLINE f32 pulse(f32 time, f32 width) { return exp(-square(time / width)); }
EQ_INLINE F4 four(Vec3 a) { return F4(a.x, a.y, a.z, 0); }
EQ_INLINE Vec3 three(F4 a) { return {a[0], a[1], a[2]}; }
EQ_INLINE f32 roped(f32 h) { return ease((h - kDock) * kLong / .42f); }

// What the wave is made of in this moment. Everything that is the same for all links of all bundles.
struct Wave {
  const Tail& t;
  const TailNow& n;
  const int joints;
  f32 phase, flag, clamp, swish;
  f32 drive, push, beat, grounded, bound, moving, gust, energy, release, effort, carriage, air, arch, inertia, cohesion, kick, flick, coastGain,
      momentum;
  f32 landed, hang, landingLead, turn, weight, carried, room, carries, croup, aloft, down, fence;
  f32 slow[4]; // the clock in its slow waves
  bool strings;

  Wave(const Tail& tail, f32 lean, bool on);
  f32 waveAt(f32 delay) const { return sin(phase - delay) * (1 - n.seek) + sin(n.receive - delay) * n.seek; }
  f32 coast(f32 time) const {
    const f32 u = saturate((.421f - time) / .259f);
    return coastGain * .72f * kick * u * u * (3 - 2 * u) * saturate((n.touch + .52f) / .14f);
  }
  // As the forefeet take the weight the quarters are still going up and the tail is thrown over them: on Muybridge's
  // plate 638 the dock stands steeply up between the first forefoot and the first hind foot. The hair runs after it.
  f32 thrown(f32 f, f32 delay) const {
    const f32 u = n.touch + .130f - .10f * f - .03f * delay;
    return u <= 0
               ? 0
               : landed * ease(u / .24f) * (1 - ease((u - .23f) / .33f)) * (1.62f * (1 - ease((f - .10f) / .48f)) - .52f * ease((f - .40f) / .50f));
  }
  // The dock is carried away from the quarters, more the livelier the gait, and the wave that its rise and fall sends
  // down the hair arrives half a stride late.
  f32 rolling(f32 f, f32 delay) const {
    return carried * (.55f + .45f * ease(f / .11f)) * exp(-square(square(f / .25f))) +
           bound * (.05f + .24f * ease((f - .10f) / .32f) + .20f * f * f * f) * waveAt(1.95f + 5.97f * f + .5f * delay) +
           grounded * moving * n.trot * .15f * ease(f / .4f) * cos(2 * phase - 2.6f * kTwoPi * (f - .34f) * .42f + .5f * delay);
  }
  f32 hips(f32 f, f32 delay) const {
    return grounded * moving * f * (n.walk * .20f * cos(phase - .7f * f - .4f * delay) + n.trot * .11f * cos(phase - 3.5f - 1.5f * f - .4f * delay));
  }
  // Fear presses the dock down between the quarters, pride and effort put it up and the hair falls over the end of it
  // like water. Both at once is not twice as high.
  f32 felt(f32 f, f32 delay) const {
    return flag * (1.42f * (1 - ease((f - .17f - .1f * delay) / .40f)) + .26f * (1 - ease((f - .45f) / .4f))) -
           clamp * (.95f * (1 - ease((f - .12f) / .34f)) + .12f);
  }
  f32 cast(f32 f, f32 delay) const {
    const f32 a = thrown(f, delay) * (strings ? .12f : 1), x = felt(f, delay), b = x > 0 ? room * tanh(x / room) : x;
    return a + b * (b > 0 ? 1 - .75f * saturate(a / 1.3f) : 1);
  }
  // At the canter and over a fence on ropes: how far below level each link points, seen from the ground. A jumper
  // carries the dock a third of a right angle down in a soft arch. It goes half of the way with the croup that rocks
  // under it and no more, and all else is left to the ropes. The wave without ropes takes a part of this between fences.
  f32 borne(f32 f, f32 delay) const {
    const f32 x = felt(f, delay), mine = x > 0 ? .95f * room * tanh(x / room) : x, loose = ease((f - .10f) / .30f);
    return -(.51f + .20f * (1 - carriage)) - .62f * ease(f / .27f) - .16f * ease((f - .20f) / .5f) + (aloft + down) * (1 - .7f * loose) + n.pitch -
           .38f * (1 - loose) * croup + (.01f + .13f * loose) * bound * waveAt(4.6f + 3.6f * f + .5f * delay) + mine + turn * .5f;
  }
  // One bundle, link by link at full length, so that a leap in time never needs the picture before.
  void lay(f32 lag, Vec3* path) const;
};
Wave::Wave(const Tail& tail, f32 lean, bool on) : t(tail), n(tail.now), joints(tail.shape.joints - 1), strings(on) {
  const f64 clock = tail.wide.clock;
  phase = around(f64(n.phase)), flag = t.mood[0], clamp = t.mood[1], swish = t.mood[2];
  drive = saturate(n.speed / 8), push = .53f * drive + .41f * n.k, beat = drive * (1 - n.k);
  // What each gait asks of the tail. All of it has faded where the core jumps from the phase of the trot to that of the
  // canter, and over a fence.
  grounded = 1 - ease(1.7f * n.k), bound = n.canter * grounded, moving = saturate(n.speed / 1.1f);
  gust = square(square(max(0.f, cos(around(clock * 1.26) + .43f * sin(around(.91 * clock))))));
  gust = gust * gust * gust * cos(around(2.02 * clock));
  energy = .72f + .23f * drive + .08f * sin(around(1.7 * clock + t.shape.which));
  // During the bascule the dock rises before the flowing ends. Carry the impulse over first support. In a one-stride
  // double the old recovery clock disappears at the next launch: ease the remaining motion out as the new aid gathers him.
  const bool gathers = n.gathering != 0;
  const f32 quiet = n.touch > 0 ? saturate(n.prepare) * (gathers ? saturate((n.touch - .17f) / .185f) : saturate((n.touch - .16f) / .24f)) : 0;
  const f32 loose = 1 - quiet * quiet * (3 - 2 * quiet);
  // Soften the peak speed of the tip under the early aid.
  release = gathers ? pow(saturate(loose), 1 - .15f * ease((.50f - n.touch) / .14f)) : loose;
  effort = saturate((n.flight - .803f) / .151f), carriage = kCarriage[t.shape.which];
  // Raising the dock into suspension sends a bend towards the loose ends.
  air = n.flight > 0 && n.touch < 0 ? 1 + n.touch / n.flight : 0;
  arch = air > 0 ? (.46f + .20f * effort) * (.87f + .13f * carriage) * (.73f + .27f * drive) : 0;
  // On longer efforts the weight of the middle keeps travelling up after the dock has turned.
  inertia = n.touch > -.143f && n.touch < .58f ? .194f * ease((n.flight - .897f) / .026f) * carriage * release : 0;
  cohesion = 1 - 1.1f * inertia * pulse(n.touch - .162f, .143f) * ease((n.touch + .14f) / .136f);
  kick = carriage * effort * (.82f + .18f * drive);
  // Let the long hair stream behind at contact. The impulse ends sooner, so the ends fall with the first canter stride.
  const f32 envelope = saturate((n.touch + .59f) / .21f) * saturate((.46f - n.touch) / .16f);
  flick = .72f * kick * release * envelope * envelope * (3 - 2 * envelope);
  // In a fast combination the next launch can arrive before the longest locks settle.
  coastGain = gathers ? 1 - ease(n.prepare / .65f) : 1, momentum = coast(n.touch);
  landed = .70f * carriage * (.70f + .30f * drive) * release;
  // The heavy locks turn down first. The lighter ones ride the crest through first hind support.
  hang = .12f * drive * (2 - drive) * ease((n.touch - .12f) / .23f) * ease((.52f - n.touch) / .17f);
  // A flying change can reverse the lead at the first hind beat: through the centre on the same beat as the ribs.
  const f32 stride = phase / kTwoPi;
  landingLead = n.touch > 0 ? n.lead * ease(abs(stride - floor(stride + .5f)) / .185f) : n.lead;
  // Selene flags her tail on a driving turn, not on the approach and not in the flick of the landing.
  turn = t.shape.which == 3
             ? ease((abs(n.bend) - .32f) / .415f) * ease((n.speed - 4.4f) / 1.59f) * ease((n.touch - .49f) / .51f) * (1 - ease(n.prepare * 1.51f)) *
                   (1 - n.k) * (.72f + .28f * cos(around(2.32 * clock) + 2.7f * sin(around(clock * .73))))
             : 0;
  // The muscular dock leads the flick. The dense hair next to it carries less lift than the tips.
  weight = .50f * kick * ease((n.touch + .125f) / .16f);
  carried = ((.46f + .10f * n.gallop) * bound * carriage + .20f * n.trot * grounded) * (1 - release * pulse(n.touch - .07f, .23f));
  // A dock that is carried by the canter already has little room above it: more than level it does not go.
  room = 1.18f - min(.6f, carried);
  carries = strings ? ease(saturate(1.4f * max(n.canter, n.k)))
                    : .7f * bound * ease(saturate((n.touch - .55f) / .35f)) * (1 - ease(saturate(n.prepare * 1.6f)));
  croup = n.pitch + (carries != 0 ? lean : 0);
  aloft = air != 0 ? .36f * ease((air - .30f) / .45f) - .16f * ease(air / .10f) * (1 - ease((air - .10f) / .35f)) : 0;
  down = n.touch >= 0 && n.touch < 1 ? (.36f + .12f * effort) * (1 - ease((n.touch - .06f) / .36f)) : 0;
  fence = (n.calmed != 0 ? fenceIn(n.touch, n.flight, n.prepare) : 0) * saturate((n.speed - 2.5f) / 2);
  slow[0] = around(clock * 2.3), slow[1] = around(clock * 2.9), slow[2] = around(clock * 2.84 + t.shape.which), slow[3] = around(clock * 7.6);
}
void Wave::lay(f32 lag, Vec3* path) const {
  const f32 drag = max(0.f, lag) * hang, touch = n.touch, one = 1 / f32(joints);
  const Flight& over = t.flight;
  f32 yaw = 0, pitch = 0;
  path[0] = {};
  for (int j = 1; j <= joints; j++) {
    const f32 f = (f32(j) - .5f) * one, delay = lag * f * f;
    // The heavier base turns over first. A shallower, slower lift reaches the ends after the forefeet have taken the load.
    const f32 time = touch - drag * f, age = time - .236f * f - .045f * delay;
    const f32 lift = release * energy * pulse(age - .037f, .238f), settle = release * pulse(age - .399f, .205f);
    const f32 stroke = flick * (.71f + .44f * f) * pulse(time + .073f - .244f * f - .047f * delay, .217f + .035f * f);
    // As the quarters drop on a bigger jump the hair keeps travelling upwards. Start at the middle, then fold the ends
    // over the crest as the first foreleg takes the load.
    const f32 carry = (drag != 0 ? coast(time) : momentum) * f * (1.48f + .31f * f) * pulse(time - .109f - .161f * f - .023f * delay, .159f);
    // The loose bundles see different drag: their tips separate as speed builds, and gather again for the flick.
    const f32 stream = drive * drive * (1 - saturate(1.6f * lift + n.k));
    const f32 drape =
        f * f * (.37f * drive + .29f * lift + .128f * lag) + (lag != 0 ? stream * f * lag * (.31f + .14f * sin(slow[3] - 5.3f * f + 1.4f * lag)) : 0);
    const f32 sweep = turn != 0 ? turn * (.66f + .64f * f) * (.77f + .69f * cos(phase - 2.68f * f - .51f * delay)) : 0;
    // Share the bend at the root, then let lighter bundles ride up as the heavy centre drops.
    const f32 shaft = weight * (1 - ease((f - .37f) / .34f)) * (1 - .4f * lag * ease((f - .12f) / .36f));
    const f32 elapsed = air - (.121f * f + .018f * delay);
    const f32 carryUp = arch != 0 ? arch * ease((elapsed - .054f) / .353f) * (1 - ease((elapsed - .566f) / .282f)) * (1.17f - .43f * f) : 0;
    const f32 through =
        inertia != 0 ? inertia * (.49f + f) * ease((time + .143f - .033f * f) / .214f) * (1 - ease((time - .205f - .026f * f) / .206f)) : 0;
    const f32 freed = 1 - exp(-5 * f), late = 1.105f * (1 - square(1 - freed));
    f32 wants = through + carryUp + sweep - .325f - late - .098f * sin(5 * f) +
                beat * (.116f + .184f * f) * (1 - release * pulse(touch - .136f, .243f)) + push * (.28f + .91f * f) + rolling(f, delay) - drape +
                (.68f + .73f * f - shaft) * lift + stroke + carry - .105f * settle + n.pitch * freed + cast(f, delay);
    if (carries != 0) wants += (borne(f, delay) - wants) * carries;
    if (over.is) wants += (over.angle(f, .055f * lag) + .10f * lag * f * over.open + n.pitch - wants) * over.on - .24f * over.press * (1 - f);
    const f32 swing = .095f * sin(slow[0] - 4 * f) + .36f * waveAt(4.66f * f) * beat * f +
                      f * (.22f * sin(slow[1] - 2.4f * f) + .66f * gust - .95f * n.bend) + .14f * delay * (drive + lift) +
                      landingLead * (.40f * lift - .25f * settle) * f;
    // Behind a fence it streams out and does not stand up: against the ground, not against his back. The ropes see to
    // that by themselves.
    const f32 high = strings ? 1.29f : 1.29f + (-.04f + n.pitch * freed - 1.29f) * fence, aside = .88f - .70f * fence;
    pitch = eq::clamp(j == 1 ? wants : pitch + eq::clamp(wants - pitch, -6 * one, 6 * one), -1.56f, high);
    yaw = eq::clamp(j == 1 ? swing : yaw + eq::clamp(swing - yaw, -4 * one, 4 * one), -aside, aside);
    // It swings even when it points straight down: what hangs is turned round the spine after the turn. A delayed wave
    // from the pelvis changes sign along the length.
    const f32 roll =
        (1 - .8f * fence) *
        (f * saturate((f - .32f) / .43f) * (1 - .96f * saturate(n.k + lift * 1.8f)) *
             (.29f * beat * waveAt(5.55f * f + .51f * delay) + (.085f + .15f * drive) * sin(slow[2] - 2.8f * f) + .38f * gust - .48f * n.bend) -
         .45f * carries * n.turning * ease(f / .5f) + hips(f, delay) + swish * (.16f + .80f * f - .20f * delay));
    const SinCos4 w = sincos(F4(pitch, yaw, roll, 0));
    const f32 sinks = w.sin[0], flat = w.cos[0] * w.sin[1];
    path[j] = path[j - 1] + Vec3(-w.cos[0] * w.cos[1], sinks * w.cos[2] + flat * w.sin[2], flat * w.cos[2] - sinks * w.sin[2]) * (1.358f * one);
  }
}
// A smooth curve through the links, four steps to each, so the hair never shows a corner.
void smooth(const Vec3* g, int n, Vec3* line) {
  for (int j = 0; j < n; j++) {
    const Vec3 a = (g[j + 1] - g[max(0, j - 1)]) * (j ? .5f : 1.f), b = (g[min(n, j + 2)] - g[j]) * (j < n - 1 ? .5f : 1.f);
    for (int i = 0; i < 4; i++) {
      const f32 u = f32(i) * .25f, v = u * u, w = v * u;
      line[4 * j + i] = g[j] * (2 * w - 3 * v + 1) + a * (w - 2 * v + u) + g[j + 1] * (3 * v - 2 * w) + b * (w - v);
    }
  }
  line[4 * n] = g[n];
}
// Puts the ropes to the end of the dock, which the line of the wave has found, and lays the middle of the tail and
// every bundle along them.
struct OnRopes {
  f32 still, held, wet, fence;
  bool calmed;
};
void onRopes(Tail& t, const Wave& w, const OnRopes& o) {
  EQ_PROFILE("tail ropes");
  const TailNow& n = t.now;
  const int fine = t.shape.fine;
  const f32 lowest = t.shape.level ? .79f : 1.f, s = kDock * f32(fine), length = lowest - kDock;
  const int first = int(s), from = int(ceil(s));
  Vec3* guide = t.line;
  const Vec3 dock(n.x + t.root[0], n.y + t.root[1], n.z);
  Hanging::Asked a;
  a.clock = t.wide.clock, a.at = lerp(guide[first], guide[first + 1], s - f32(first)) + dock;
  a.along = normalize(guide[first + 1] - guide[first - 1]), a.up = normalize(Vec3(a.along.y, -a.along.x, 0));
  a.ground = Vec3(n.floor[0], n.floor[1], n.floor[2]), a.low = n.floor[1] * n.floor[3];
  a.speed = n.speed, a.turn = n.turning, a.length = length * kLong, a.wet = o.wet, a.calm = o.calmed, a.fence = o.fence;
  const f32 throws = abs(w.swish);
  a.swing = throws > 0 ? -.60f * w.swish * pow(throws, .6f) : 0;
  for (int i = 0; i <= Hanging::steps; i++) a.wind[i] = {n.wind[i][0], n.wind[i][1]}, a.rise[i] = 0;
  if (t.hang.fresh) {
    // How high the dock was a moment ago, for a tail that has no past: over the stride, or over the fence.
    const f32 rate = .78f * n.walk + 1.38f * n.trot + (1.5f + .035f * n.speed) * n.canter, flight = n.flight;
    const auto bob = [&](f32 p) {
      return .033f * n.walk * cos(2 * p - kWalks) + .022f * n.trot * cos(2 * p - kTrots) + .07f * n.canter * cos(p - kCanters);
    };
    const auto arc = [&](f32 at) {
      const f32 u = (at + flight) / max(.1f, flight);
      return u <= 0 || u >= 1 ? 0.f : 1.22f * flight * flight * 4 * u * (1 - u);
    };
    for (int i = 1; i <= Hanging::steps; i++) {
      const f32 ago = f32(Hanging::each * i) / 120.f;
      a.rise[i] = arc(n.touch - ago) - arc(n.touch) + (n.touch > 0 ? bob(w.phase - kTwoPi * rate * ago) - bob(w.phase) : 0);
    }
  }
  Frame joints[Hanging::rounds];
  for (int i = 0; i < Hanging::rounds; i++) joints[i] = read16(n.joints[i]);
  t.hang.to(a, t.wide.root, t.wide.dock, joints);
  const auto& lines = t.hang.was;

  // A smooth line through the twelve points of a rope, in as many steps as the locks need: what each step takes of the
  // four points round it. A tail that is cut level ends above the last of these steps, and its hair falls from places
  // farther down the dock: straight on from there. A curve that is drawn out past its end flies off.
  struct Part {
    int at[4];
    f32 of[4];
  } part[Tail::maxFine + 1];
  for (int j = from; j <= fine; j++) {
    const f32 u = (f32(j) - s) / (f32(fine) * length) * kLast;
    const int i = min(kLast - 1, int(u));
    const f32 f = u - f32(i), g = f * f, h = g * f;
    if (f > 1) part[j] = {{i, i, i + 1, i + 1}, {0, 1 - f, f, 0}};
    else
      part[j] = {{max(0, i - 1), i, i + 1, min(kLast, i + 2)},
                 {-.5f * f + g - .5f * h, 1 - 2.5f * g + 1.5f * h, .5f * f + 2 * g - 1.5f * h, -.5f * g + .5f * h}};
  }
  const auto curve = [&](const F4* p, int j) {
    const Part& q = part[j];
    return p[q.at[0]] * q.of[0] + p[q.at[1]] * q.of[1] + p[q.at[2]] * q.of[2] + p[q.at[3]] * q.of[3];
  };
  Vec3 laid[Tail::maxFine + 1];
  for (int j = from; j <= fine; j++) laid[j] = three(curve(lines[0][0], j));
  // A tail that he presses on is held by its muscles and lies between his thighs: there it goes by the line that was
  // worked out, or his hocks kick it about like a rag. The ropes go on all the same.
  const f32 firm = max(o.still, o.held), sideways = max(o.still, .85f * o.held * saturate(1 - 1.2f * t.mood[3]));
  for (int j = from; j <= fine; j++) guide[j] = laid[j] + (guide[j] + dock - laid[j]) * Vec3(firm, firm, sideways) - dock;
  // The ropes know nothing of the flight and hang. What lies round the core has to turn up with it, or a tail that flies
  // is as flat as a board.
  const Flight& over = t.flight;
  const f32 fly = over.on, ajar = over.open;
  Vec2 roll[Tail::maxFine + 1];
  if (fly != 0)
    for (int j = from; j <= fine; j++) {
      const int p = max(from, j - 2), q = min(fine, j + 2);
      const Vec3 is = guide[q] - guide[p], hung = laid[q] - laid[p];
      const f32 by = fly * wrapAngle(atan2(is.y, is.x) - atan2(hung.y, hung.x));
      roll[j] = {cos(by), sin(by)};
    }
  // Every bundle hangs between its two ropes, where they were a moment ago, and the longer ago the farther down: so the
  // hanks come one after the other and the tail parts when it turns round. Over a fence the air is thrown into it from
  // below, and after the landing it comes down in pieces.
  const f32 still = o.still, wet = o.wet;
  const f32 apart = (n.touch > -.3f ? .95f * pulse(n.touch - .16f, .17f) : 0) * (1 - .8f * still) * (1 - .8f * wet);
  // And there no hank stays long behind the core, or the last of them still stand up when he canters on.
  const f32 slow = (1 - .75f * still) * (1 - .65f * wet) * (1 - max(.80f * fly, .75f * (o.calmed ? o.fence : 0.f)));
  const f32 away = (t.shape.level ? .024f : .036f) * w.drive * n.canter * (1 - still) * (1 - .8f * wet);
  // Water draws the hair of a hank together into one string that is pointed at its end. The strings hang closer to each
  // other than dry hair does, with air between them.
  const f32 string = ease((wet - .15f) / .6f), thin = 1 - .38f * string;
  f32 wideAt[kPoints], gathers[kPoints], members[Flight::hanks] = {};
  for (int j = 0; j < kPoints; j++) {
    const f32 h = kDock + (lowest - kDock) * f32(j) / kLast, g = (t.shape.level ? .30f : .74f) * ease((f32(j) / kLast - .34f) / .5f);
    wideAt[j] = sqrt(t.shape.full) * (.30f + .42f * ease((h - .30f) / .34f) - .34f * ease((h - .64f) / .36f));
    gathers[j] = g;
  }
  const int wisps = t.shape.wisps;
  for (int c = 0; c < wisps; c++) members[int(t.wisp[c].hank)]++;
  F4 whole[Flight::hanks][kPoints];
  Vec2 middle[Flight::hanks];
  std::memset(whole, 0, sizeof whole);
  ScratchScope scratch;
  F4(*hung)[kPoints] = reinterpret_cast<F4(*)[kPoints]>(scratch.make<F4>(usize(wisps * kPoints)).data);
  for (int c = 0; c < wisps; c++) {
    const Wisp& q = t.wisp[c];
    const int hank = int(q.hank), one = int(q.one), two = int(q.two);
    const f32 share = 1 / members[hank], beat = kBeat[hank], side = kSide[hank], hangs = string * .030f * cos(2.1f * beat + 1);
    const f32 broad = (q.out + (.80f - q.out) * string * (q.out > .1f ? 1.f : 0.f)) * thin,
              opens = apart * (.8f + .6f * cos(beat * 2)) + .34f * t.mood[3] * (1 - wet);
    middle[hank] = middle[hank] + Vec2(q.x, q.z) * share;
    for (int j = 0; j < kPoints; j += 4) {
      const F4 u = (F4(f32(j)) + F4(0, 1, 2, 3)) * (1.f / kLast);
      // Once in a stride, as the hair falls back, the hanks also swing apart, each at its own moment.
      const F4 by = u * u * sin(F4(w.phase + beat) - u * 3.4f) * (q.out * away);
      const F4 gap = (ease(u * 1.7f) * (.036f * side) + u * sin(u * 5.5f + F4(3 * beat)) * .007f) * string + by * side, back = ease(u * 1.6f) * hangs;
      for (int k = 0; k < 4; k++) {
        const int i = j + k;
        const f32 ago = min(Hanging::lines - 1.001f, q.late * slow * u[k] / Hanging::step);
        const int l = int(ago);
        const F4 g(ago - f32(l));
        const auto& later = lines[l];
        const auto& sooner = lines[l + 1];
        const F4 mid = lerp(later[0][i], sooner[0][i], g), ring = lerp(later[one][i], sooner[one][i], g),
                 next = lerp(later[two][i], sooner[two][i], g);
        const F4 v = mid + (ring + (next - ring) * q.f - mid) * (broad * wideAt[i] * (1 + u[k] * opens)) + F4(back[k], .4f * by[k], gap[k], 0);
        hung[c][i] = v, whole[hank][i] += v * share;
      }
    }
  }
  // The lines for the locks: those of the dock first, where every bundle still is one with the middle.
  const int stretch = fine + 1;
  F4* const spun = reinterpret_cast<F4*>(t.locks->spun);
  for (int c = 0; c < wisps; c++) {
    const Wisp& q = t.wisp[c];
    const int hank = int(q.hank);
    F4 flown[kPoints];
    // Over a fence every wisp flies on its own line. The single ropes jerk when the dock is thrown about, and the picture
    // showed every one of them. So in the air a wisp takes its place round the middle from the table alone.
    if (fly != 0) {
      over.fan(hank, kBeat[hank], q.own, n.pitch, length * kLong, flown);
      const Vec2 m = middle[hank];
      for (int j = 1; j < kPoints; j++) {
        const int i = min(fine - 1, int(floor(s + f32(j) / kLast * (f32(fine) * length) + .5f)));
        const Vec3 d = guide[i + 1] - guide[i - 1];
        const f32 l = sqrt(d.x * d.x + d.y * d.y), k = gathers[j] * (1 - .38f * ajar), out = fly * .052f * wideAt[j] * (1 + .5f * ajar);
        const f32 x = out * (q.x + (m.x - q.x) * k) / (l > 0 ? l : 1), z = out * (q.z + (m.y - q.z) * k);
        flown[j] = flown[j] + F4(x * d.y, -x * d.x, z, 0);
      }
    }
    // Down there the wisps of a hank hold together.
    for (int j = 0; j < kPoints; j++) {
      const f32 k = (gathers[j] + (.97f * ease((f32(j) / kLast - .04f) / .34f) - gathers[j]) * string) * (1 - .38f * ajar);
      hung[c][j] = lerp(hung[c][j], whole[hank][j], F4(k));
    }
    F4* line = spun + stretch * c;
    for (int j = 0; j < from; j++) line[j] = four(guide[j]);
    for (int j = from; j <= fine; j++) {
      const F4 off = (curve(hung[c], j) - four(laid[j])) * (roped(f32(j) / f32(fine)) * (1 - fly));
      F4 v = four(guide[j]);
      if (fly != 0) v = v + F4(roll[j].x * off[0] - roll[j].y * off[1], roll[j].y * off[0] + roll[j].x * off[1], off[2], 0) + curve(flown, j);
      else v = v + off;
      line[j] = v;
    }
  }
}
// When he tucks his croup under him or lets it up, the flesh below the dock turns with the pelvis, by three centimetres
// a hand's breadth down. Asked of the standing horse alone, the hair there ran under the skin.
void settle(Tail& t, const Frame& turned, f32 much) {
  if (much == 0 || t.now.moves == 0) return;
  f32 x[16], y[16];
  for (int i = 0; i < 16; i++) {
    const Vec3 p = apply(turned, Vec3(t.reach[i] + t.rest.x, .85f + .05f * f32(i) + t.rest.y, t.rest.z));
    x[i] = p.x - t.now.x, y[i] = p.y - t.now.y;
  }
  for (int i = 0, k = 1; i < 16; i++) {
    const f32 h = .85f + .05f * f32(i);
    while (k < 15 && y[k] < h) k++;
    const f32 f = clamp((h - y[k - 1]) / max(.01f, y[k] - y[k - 1]), -1.f, 2.f);
    t.sits[i] = t.reach[i] + (lerp(x[k - 1], x[k], f) - t.reach[i]) * much * ease((h - 1.10f) / .18f);
  }
  t.sits[16] = t.sits[15];
}
} // namespace

Tail* tailMake(Allocator& from, const TailShape& shape) {
  EQ_CHECK(shape.fine <= Tail::maxFine && shape.fine == 4 * (shape.joints - 1), "too many steps in a line of the tail");
  Tail& t = *create<Tail>(from, from);
  t.shape = shape;
  t.locks = locksMake(t.keep, {shape.count, shape.joints, shape.fine, max(shape.wisps, int(Tail::bundles))}, true);
  t.wisp = t.keep.make<Wisp>(usize(shape.wisps)).data;
  if (shape.ropes) t.hang.init(t.keep);
  return &t;
}
void tailReady(Tail& t) {
  for (int i = 0; i < 17; i++) t.sits[i] = t.reach[min(i, 15)];
  locksReady(*t.locks);
}
bool tailBegin(Tail& t) {
  const TailNow& n = t.now;
  // One that was on ropes stays on them a little longer than it takes to get there.
  t.strung = t.shape.ropes && n.near < kNear + (t.strung ? 3 : 0);
  f32 feels[3] = {n.flag, n.clamp, n.swish};
  // He strikes with his tail or he only sways with it. A back that swings under his rider sends it out by a hand's
  // breadth or two; passed on whole, that sway went half a metre to and fro in every stride of a good round.
  const f32 sways = abs(n.swish);
  if (sways > 0 && sways < .9f) feels[2] *= .42f + .58f * ease((sways - .5f) / .4f);
  t.mood[3] = n.open, t.mood[4] = n.still, t.begun = true;
  if (t.strung) {
    t.hang.begin(t.wide.clock, t.wide.root, feels, t.mood);
    return t.hang.fresh;
  }
  // The wave has no weight: what the turn does to it was worked out and is given to it.
  t.mood[0] = feels[0], t.mood[1] = feels[1], t.mood[2] = feels[2] + n.lay;
  return false;
}
void tailLay(Tail& t) {
  EQ_PROFILE("tail");
  EQ_CHECK(t.begun, "tailBegin comes first");
  t.begun = false;
  const TailNow& n = t.now;
  const int joints = t.shape.joints - 1, fine = t.shape.fine;
  const bool fallen = n.floor[0] != 0 || n.floor[1] != 0 || n.floor[2] != 0;
  const Frame turned = n.moves != 0 ? inverse(read16(n.trunk) * read16(n.group)) * read16(n.joints[4]) : Frame{};
  const Wave w(t, n.moves != 0 ? atan2(turned.x.y, turned.x.x) : 0, t.strung);
  const f32 soaked_ = ease((n.wet - .12f) / .48f), wet = t.strung ? soaked_ : 0;
  if (n.calmed != 0)
    t.flight.set(n.touch, n.flight, n.prepare, t.wide.clock, saturate((n.speed - 2.5f) / 2), w.carriage, w.flag - .8f * w.clamp, soaked_);
  else t.flight = {};
  if (fallen) t.flight.on *= 1 - n.lets;
  Locks& l = *t.locks;
  F4 *spun = reinterpret_cast<F4*>(l.spun), *middle = reinterpret_cast<F4*>(l.middle), *cut = reinterpret_cast<F4*>(l.cross);
  Vec3 path[Tail::maxFine / 4 + 1], line[Tail::maxFine + 1];
  w.lay(kLag[0], path), smooth(path, joints, t.line);
  if (t.strung) {
    // Hair on hair: a real tail of a hundred thousand strands is stiller than nine ropes. A part of its line is the one
    // that was worked out, most after a landing, or the ends whip up over the croup.
    const f32 held =
        w.carries * (.34f + (n.touch > -.05f && n.touch < .9f ? .30f * ease((n.touch + .05f) / .15f) * (1 - ease((n.touch - .40f) / .45f)) : 0));
    OnRopes o;
    // One that is pressed on hangs there like a wet one, thin and dead.
    o.wet = max(wet, .85f * w.clamp), o.still = max(.88f * ease((w.clamp - .15f) / .7f), .60f * t.mood[4] * w.grounded);
    o.held = held + (.90f - held) * t.flight.on, o.calmed = n.calmed != 0, o.fence = o.calmed ? fenceIn(n.touch, n.flight, n.prepare) : 0;
    // On his side in the grass no muscle holds it, and neither fence nor stride is left in it.
    if (fallen) o.still *= 1 - n.lets, o.held *= 1 - n.lets, o.fence = 0, o.calmed = false;
    onRopes(t, w, o);
  } else {
    for (int j = 0; j <= fine; j++) spun[j] = four(t.line[j]);
    for (int b = 1; b < Tail::bundles; b++) {
      w.lay(kLag[b], path), smooth(path, joints, line);
      for (int j = 0; j <= fine; j++) spun[(fine + 1) * b + j] = four(line[j]);
    }
  }
  settle(t, turned, t.strung ? 1 : saturate(n.speed / .5f));
  // The cut through the tail at each step. It must turn over the crest of the flick, or the fan stands edge-on, and the
  // sideways axis stays where it is even when the hair hangs straight down.
  Vec3 last;
  for (int j = 0; j <= fine; j++) {
    const Vec3 along = normalize(t.line[min(j + 1, fine)] - t.line[max(0, j - 1)]);
    Vec3 u;
    if (t.strung && j) {
      const f32 flat = sqrt(along.x * along.x + along.y * along.y), k = ease((.5f - flat) / .4f);
      u = Vec3(-along.y, along.x, 0) * ((1 - k) / max(.01f, flat)) + last * k, u = normalize(u - along * dot(u, along));
    } else u = normalize(Vec3(-along.y, along.x, 0));
    last = u;
    f32 fan = 0, drift = 0, burst = 0;
    if (!t.strung) {
      // Successive groups of locks ride the pressure wave at slightly different times. The centre stretches the fan on
      // longer flights: keep the loose locks together through the fastest part of that rise.
      const f32 f = f32(j) / f32(fine), age = n.touch - .22f * f;
      const f32 gust = (.027f * w.release * pulse(age + .042f, .153f) + .047f * w.momentum * pulse(age - .105f, .129f)) * w.cohesion;
      const f32 flare = w.turn != 0 ? .063f * w.turn * (1 + cos(w.phase - 2.71f * f)) : 0;
      burst = f * (gust + flare * .65f) * w.drive, fan = f * (.022f * w.drive * f + gust + flare),
      drift = .010f * w.drive * f * f * w.waveAt(4.2f * f);
    }
    middle[j] = four(t.line[j]), cut[3 * j] = four(u), cut[3 * j + 1] = four(cross(along, u)), cut[3 * j + 2] = F4(fan, drift, burst, 0);
  }
  LocksIn& in = l.in;
  static constexpr f64 rates[6] = {4.2, 10, 3.7, 9, 7.1, 11.3};
  for (int i = 0; i < 6; i++) {
    const f32 a = around(rates[i] * t.wide.clock);
    in.wave[2 * i] = cos(a), in.wave[2 * i + 1] = sin(a);
  }
  const f32 a = around(1.7 * t.wide.clock), b = around(1.3 * t.wide.clock), drive = w.drive, ajar = t.flight.open;
  in.airS = sin(a), in.airC = cos(a), in.sideS = sin(b), in.sideC = cos(b);
  in.open = .62f * t.mood[3], in.gale = .30f * drive * drive, in.fans = t.shape.low ? 5.2f : 2.6f, in.bursts = t.shape.low ? 2.2f : 1.5f;
  in.soaked = ease((wet - .15f) / .6f), in.damp = .93f * in.soaked, in.wet = wet, in.held = .50f * w.clamp;
  // In the air the hair stands off the dock as well, and the strands of a wisp come apart.
  in.puffs = .60f * ajar, in.frays = .45f * ajar, in.trails = t.strung ? 0 : saturate((n.k - .03f) * 2.4f);
  in.step = 1.1f / f32(joints), in.keeps = 1 - .9f / f32(joints), in.air0 = .25f + .75f * drive, in.air1 = .4f * drive;
  in.stirs = drive * (t.strung ? .5f : 1), in.wind = .35f + .65f * drive;
  in.sx = n.x + t.root[0], in.sy = n.y + t.root[1], in.dockZ = n.z, in.back = n.x, in.rise = n.y;
  for (int i = 0; i < 4; i++) in.hock[i] = n.hock[i];
  for (int i = 0; i < 17; i++) in.sits[i] = t.sits[i];
  for (int i = 0; i < bars; i++) in.bar[i] = n.bar[i];
  in.ropes = t.strung;
  in.grounded = fallen;
  if (fallen) {
    // The same ground from the frame of the tail.
    const f64 *d = t.wide.dock, *r = t.wide.root;
    const Vec3 up(n.floor[0], n.floor[1], n.floor[2]);
    const auto side = [&](int i) { return dot(Vec3(f32(d[i]), f32(d[i + 1]), f32(d[i + 2])), up); };
    const f32 one = 1 / max(1e-6f, sqrt(side(0) * side(0) + side(4) * side(4) + side(8) * side(8)));
    in.ground = Vec3(side(0), side(4), side(8)) * one;
    in.low = (up.y * n.floor[3] - dot(up, Vec3(f32(d[12] - r[12]), f32(d[13] - r[13]), f32(d[14] - r[14])))) * one;
  }
  EQ_PROFILE("tail locks");
  locksLay(l);
}
} // namespace eq::anim
