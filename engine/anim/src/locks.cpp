#include "anim/locks.h"
namespace eq::anim {
namespace {
enum { A, B, FALL, OPEN, SWAY, OUTER, PQ, PW, UNDER, R, NEAR, H, ROPED, CO, SI, NQ, NW, WAVES, TRAIL = 29 };
enum { LINE_ROPE, LINE_WAVE, WAVE, CLUMP, DIST, LAG, OF_LOCK };
enum { SLAP, AIR_S, AIR_C, SIDE_S, SIDE_C, DIST_, LAG_, OWN };
constexpr f32 HELD = .62f;
} // namespace
Locks* locksMake(Allocator& from, LocksShape s, bool curves) {
  Locks& l = *create<Locks>(from, from);
  Allocator& keep = l.keep;
  l.shape = s;
  l.blocks = (s.count + 3) / 4;
  const int n = l.blocks * 4 * s.joints;
  l.given = keep.make<f32>(usize(each * n)).data;
  l.steps = keep.make<i32>(usize(3 * n)).data;
  l.lock = keep.make<f32>(usize(OF_LOCK * 4 * l.blocks)).data;
  l.place = keep.make<F4>(usize(each * l.blocks * s.joints)).data;
  l.at = keep.make<I4>(usize(3 * l.blocks * s.joints)).data;
  l.own = keep.make<F4>(usize(OWN * l.blocks)).data;
  l.line = keep.make<I4>(usize(2 * l.blocks)).data;
  // One f32 more than there is: places are read four floats at a time.
  l.spun = keep.make<f32>(usize(4 * (s.fine + 1) * s.lines)).data;
  l.middle = keep.make<f32>(usize(4 * (s.fine + 1))).data;
  l.cross = keep.make<f32>(usize(12 * (s.fine + 1))).data;
  l.band = 2 * (s.joints / 2 + 1);
  l.position = keep.make<f32>(usize(12 * l.blocks * l.band)).data;
  l.normal = keep.make<i16>(usize(16 * l.blocks * l.band)).data;
  l.flow = keep.make<i16>(usize(16 * l.blocks * l.band)).data;
  l.u = keep.make<V3x4>(usize(s.joints)).data;
  l.v = keep.make<V3x4>(usize(s.joints)).data;
  l.ends = keep.make<f32>(usize(12 * l.blocks)).data;
  l.curves = curves ? keep.make<f32>(usize(8 * n)).data : nullptr;
  l.x = keep.make<F4>(usize(s.joints)).data;
  l.y = keep.make<F4>(usize(s.joints)).data;
  l.z = keep.make<F4>(usize(s.joints)).data;
  l.slid = keep.make<F4>(usize(s.joints)).data;
  return &l;
}
void locksReady(Locks& l) {
  const int J = l.shape.joints;
  for (int b = 0; b < l.blocks; b++) {
    for (int k = 0; k < 4; k++) {
      // A last block that is not full repeats the last lock.
      const int i = 4 * b + k < l.shape.count ? 4 * b + k : l.shape.count - 1;
      const f32* o = l.lock + OF_LOCK * i;
      F4* w = l.own + OWN * b;
      for (int j = 0; j < J; j++) {
        for (int e = 0; e < each; e++) l.place[each * (b * J + j) + e].set(k, l.given[each * (i * J + j) + e]);
        for (int e = 0; e < 3; e++) l.at[3 * (b * J + j) + e].set(k, l.steps[3 * (i * J + j) + e] / 3 * 4);
      }
      w[SLAP].set(k, .55f + sin(o[WAVE] * 6.4f));
      w[AIR_S].set(k, sin(o[CLUMP]));
      w[AIR_C].set(k, cos(o[CLUMP]));
      w[SIDE_S].set(k, sin(2.1f * o[CLUMP]));
      w[SIDE_C].set(k, cos(2.1f * o[CLUMP]));
      w[DIST_].set(k, o[DIST]);
      w[LAG_].set(k, o[LAG]);
      const int stretch = 4 * (l.shape.fine + 1);
      l.line[2 * b].set(k, stretch * (int)o[LINE_ROPE]);
      l.line[2 * b + 1].set(k, stretch * (int)o[LINE_WAVE]);
    }
  }
}
namespace {
struct Two {
  V3x4 a, b;
};
// Two neighbours on a line for each lane.
EQ_INLINE Two pairAt(const f32* p, I4 at) {
  const f32 *a = p + at[0], *b = p + at[1], *c = p + at[2], *d = p + at[3];
  return {gather(a, b, c, d), gather(a + 4, b + 4, c + 4, d + 4)};
}
EQ_INLINE V3x4 along(const f32* p, I4 at, F4 t) {
  const Two q = pairAt(p, at);
  return lerp(q.a, q.b, t);
}
// How far a hock that comes up behind pushes the hair on its own side.
EQ_INLINE F4 hock(F4 push, F4 x, F4 y, F4 r, F4 beside, const f32* h) {
  const F4 over = x - F4(h[0]) + F4(.15f) + r;
  const B4 on = (over > F4::zero()) & (beside > F4::zero());
  if (!any(on)) return push;
  const F4 u = (y - F4(h[1])) * F4(1 / .20f);
  return select(on, max(push, F4(.17f) * tanh(over * over / (over + F4(.05f)) * F4(1 / .17f)) * beside * exp(-(u * u))), push);
}
// Four directions as whole numbers, 32767 for one, each at its own lock.
EQ_INLINE void corners(i16* to, int step, V3x4 v) {
  const F4 half(.5f), most(32767.f);
  I4 x = toInt(floor(v.x * most + half)), y = toInt(floor(v.y * most + half)), z = toInt(floor(v.z * most + half));
  for (int k = 0; k < 4; k++, to += step) to[0] = i16(x[k]), to[1] = i16(y[k]), to[2] = i16(z[k]);
}
template <bool ropes>
void layAll(Locks& l) {
  const LocksIn& in = l.in;
  const int J = l.shape.joints, n = J - 1, row = 8 * J;
  F4 *cx = l.x, *cy = l.y, *cz = l.z, *slid = l.slid;
  const f32* W_ = in.wave;
  const F4 one = F4(1.f), nought = F4::zero();
  BarWide bar[bars];
  for (int i = 0; i < bars; i++) bar[i] = BarWide(in.bar[i]);
  for (int b = 0; b < l.blocks; b++) {
    const F4* own = l.own + OWN * b;
    const I4 line = l.line[2 * b + (ropes ? 0 : 1)];
    const F4 air = F4(.004f * in.wind) * (F4(in.airS) * own[AIR_C] + F4(in.airC) * own[AIR_S]),
             drift = F4(.006f * in.wind) * (F4(in.sideS) * own[SIDE_C] + F4(in.sideC) * own[SIDE_S]);
    const F4 slap = ropes ? nought : own[SLAP], dist = own[DIST_], lag = own[LAG_];
    const F4* K = l.place + each * b * J;
    const I4* at = l.at + 3 * b * J;
    // Where the lock leaves the dock, and the end of the dock, from where the hair hangs free.
    const V3x4 leaves = along(l.middle, at[0], K[A]) - along(l.spun, line + at[1], K[B]);
    slid[0] = nought;
    for (int j = 0; j <= n; j++, K += each, at += 3) {
      const F4 fall = K[FALL] * (one - F4(.86f * in.soaked) * K[ROPED]), open = K[OPEN], sway = K[SWAY], outer = K[OUTER], r = K[R];
      const f32 *c0 = l.cross + at[2][0], *c1 = l.cross + at[2][1], *c2 = l.cross + at[2][2], *c3 = l.cross + at[2][3];
      const V3x4 u = l.u[j] = gather(c0, c1, c2, c3), v = l.v[j] = gather(c0 + 4, c1 + 4, c2 + 4, c3 + 4);
      V3x4 a = along(l.spun, line + at[0], K[A]);
      if (!ropes) {
        const V3x4 m = along(l.middle, at[0], K[A]);
        a = lerp(m, a, lag * open);
      }
      if (any(fall != nought)) a = a + (along(l.spun, line + at[1], K[B]) + leaves - a) * fall;
      // The bundles open in the wind and when the tail slaps down, each at its own moment. Single
      // locks at the edge flutter by themselves.
      F4 spread, burst = nought, moved = nought;
      if (ropes)
        spread = (one + F4(in.open) * open + sway * F4(in.gale)) * (one - F4(HELD) * K[ROPED]) * (one - F4(in.damp) * open) *
                 (one - F4(in.held) * open) * (one + F4(in.puffs) * (one - K[ROPED]));
      else {
        const V3x4 more = gather(c0 + 8, c1 + 8, c2 + 8, c3 + 8);
        burst = more.z;
        moved = more.y;
        spread = one + F4(in.open) * open + sway * (F4(in.gale) + F4(in.fans) * more.x + F4(in.bursts) * burst);
      }
      const F4 stir = sway * F4(in.stirs) * outer;
      const F4* W = K + WAVES;
      const F4 q = K[PQ] * spread + stir * (F4(.034f) * (W[0] * F4(W_[0]) + W[1] * F4(W_[1])) + F4(.012f) * (W[2] * F4(W_[2]) + W[3] * F4(W_[3]))) +
                   sway * air - F4(1.75f) * burst * sway * outer * slap;
      const F4 w = K[PW] * spread + stir * (F4(.026f) * (W[4] * F4(W_[4]) + W[5] * F4(W_[5])) + F4(.010f) * (W[6] * F4(W_[6]) + W[7] * F4(W_[7]))) +
                   moved * dist + sway * drift;
      const F4 x = F4(in.sx) + K[UNDER] + a.x + q * u.x + w * v.x, y = F4(in.sy) + a.y + q * u.y + w * v.y, across = a.z + q * u.z + w * v.z;
      // The upper locks stay between the hocks as they trail behind. The fan is let go towards the ends.
      F4 z = F4(in.dockZ) + across;
      if (!ropes && in.trails != 0) {
        const F4 trail = F4(in.trails) * K[TRAIL];
        z = z + trail * (F4(.03f) * tanh(a.z * F4(1 / .03f)) - a.z - F4(.14f) * (across - a.z));
      }
      cx[j] = x;
      cy[j] = y;
      cz[j] = z;
      if (!j) continue;
      // Nothing goes into the quarters: the hair lies over them and slides.
      const F4 high = y - F4(in.rise);
      F4 push = nought;
      const B4 up = high > F4(.84f);
      if (any(up)) {
        const F4 s = clamp((high - F4(.85f)) * F4(20.f), nought, F4(14.999f));
        const I4 i = toInt(s);
        const F4 lo{in.sits[i[0]], in.sits[i[1]], in.sits[i[2]], in.sits[i[3]]},
            hi{in.sits[i[0] + 1], in.sits[i[1] + 1], in.sits[i[2] + 1], in.sits[i[3] + 1]};
        const F4 over = x - F4(in.back) - lerp(lo, hi, s - toFloat(i)) - F4(.030f) * K[NEAR] + F4(.35f) * r, soft = over + F4(.02f);
        push =
            select(up & (over > F4(-.02f)), select(over > F4(.02f), over, soft * soft * F4(1 / .08f)) * ease((high - F4(.84f)) * F4(10.f)), nought);
      }
      push = hock(push, x, y, r, ease((F4(.01f) - z) * F4(1 / .07f)), in.hock);
      push = hock(push, x, y, r, ease((F4(.01f) + z) * F4(1 / .07f)), in.hock + 2);
      slid[j] = push;
    }
    // What has been pushed back hangs down from there.
    K = l.place + each * b * J;
    const F4 keeps = F4(in.keeps), step = F4(in.step);
    for (int j = 1; j <= n; j++) slid[j] = max(slid[j], slid[j - 1] * keeps);
    for (int j = n - 1; j > 0; j--) slid[j] = max(slid[j], slid[j + 1] - step * K[each * j + OPEN]);
    for (int j = 0; j <= n; j++) {
      const F4* k = K + each * j;
      cx[j] = cx[j] - slid[j];
      const B4 loose = k[H] >= F4(.06f);
      if (any(loose)) cz[j] = select(loose, pass(bar, cx[j], cy[j], cz[j], k[R]), cz[j]);
    }
    // On the ground the locks lie one on the other.
    if (in.grounded) {
      const F4 low = F4(in.low) + F4(.011f) + F4(.007f) * own[AIR_C];
      const V3x4 up = spread(in.ground);
      for (int j = 1; j <= n; j++) {
        const V3x4 m = up * max(nought, low - dot(up, V3x4{cx[j], cy[j], cz[j]}));
        cx[j] = cx[j] + m.x, cy[j] = cy[j] + m.y, cz[j] = cz[j] + m.z;
      }
    }
    for (int j = 0; j <= n; j++, K += each) {
      const V3x4 u = l.u[j], v = l.v[j], p{cx[j], cy[j], cz[j]};
      const F4 r = K[R];
      const int f = j ? j - 1 : 0, g = j < n ? j + 1 : n;
      const V3x4 t = normalize(V3x4{cx[g] - cx[f], cy[g] - cy[f], cz[g] - cz[f]});
      // The broad side of a lock lies along the surface of the tail, give or take.
      V3x4 a = u * K[CO] + v * K[SI];
      a = normalize(a - t * dot(a, t));
      const V3x4 e = cross(t, a), m = u * K[NQ] + v * K[NW] + a * F4(.55f);
      if (l.curves) {
        f32* to = l.curves + row * 4 * b + 4 * j;
        const V3x4 k = normalize(m);
        const F4* W = K + WAVES + 8;
        F4 X = p.x, Y = p.y, Z = p.z, D = r * (one - F4(.45f * in.wet) * K[OPEN]) * (one + F4(in.frays) * K[SWAY]);
        transpose(X, Y, Z, D);
        X.store(to);
        Y.store(to + row);
        Z.store(to + 2 * row);
        D.store(to + 3 * row);
        // What the air does to the strands that stand off, a wave that runs down the lock.
        X = k.x;
        Y = k.y;
        Z = k.z;
        D = F4(in.air0) * (W[0] * F4(W_[8]) + W[1] * F4(W_[9])) + F4(in.air1) * (W[2] * F4(W_[10]) + W[3] * F4(W_[11]));
        transpose(X, Y, Z, D);
        to += 4 * J;
        X.store(to);
        Y.store(to + row);
        Z.store(to + 2 * row);
        D.store(to + 3 * row);
      }
      if (j == n) scatter(l.ends + 12 * b, 3, p);
      if ((j & 1) && j < n) continue;
      // The band: two corners at every second joint, a little behind the lock and lit as if it were round.
      const F4 thick = r * (one - F4(.74f * in.wet) * K[OPEN]), out = thick * -.13f;
      const int c = 2 * ((j + 1) >> 1), band = l.band;
      corners(l.flow + 4 * (4 * b * band + c), 4 * band, t), corners(l.flow + 4 * (4 * b * band + c + 1), 4 * band, t);
      for (int side = 0; side < 2; side++) {
        const int first = 4 * b * band + c + side;
        const F4 way(side ? 1.f : -1.f);
        corners(l.normal + 4 * first, 4 * band, normalize(m + e * (way * .55f)));
        const V3x4 q = p + e * (way * thick) + a * out;
        F4 X = q.x, Y = q.y, Z = q.z, D = nought;
        transpose(X, Y, Z, D);
        f32* to = l.position + 3 * first;
        X.store3(to), Y.store3(to + 3 * band), Z.store3(to + 6 * band), D.store3(to + 9 * band);
      }
    }
  }
}
} // namespace
void locksLay(Locks& l) {
  if (l.in.ropes) layAll<true>(l);
  else layAll<false>(l);
}
} // namespace eq::anim
