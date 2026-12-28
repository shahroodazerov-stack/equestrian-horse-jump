#include "soft/rug.h"
#include "core/profile.h"

namespace eq::soft {
namespace {
constexpr f32 kUnder = .017f; // so far above the bones' idea of the coat: muscles and hair lift it by as much
Transform poseOf(const f32* f) { return {Vec3(f[0], f[1], f[2]), normalize(Quat(f[3], f[4], f[5], f[6]))}; }
struct Turned {
  Vec3 x, y, z, at;
  Vec3 way(Vec3 v) const { return x * v.x + y * v.y + z * v.z; }
};
Turned carried(const Rug& r, const f32* bone, const f32* pull) {
  Turned t{};
  for (int k = 0; k < 4; k++) {
    if (pull[k] == 0) continue;
    const f32* m = r.joint + 16 * int(bone[k]);
    t.x += Vec3(m[0], m[1], m[2]) * pull[k], t.y += Vec3(m[4], m[5], m[6]) * pull[k];
    t.z += Vec3(m[8], m[9], m[10]) * pull[k], t.at += Vec3(m[12], m[13], m[14]) * pull[k];
  }
  return t;
}
} // namespace

Rug* rugMake(Allocator& from, int strips, int rows, int bones) {
  Rug& r = *anim::create<Rug>(from, from);
  r.strips = strips, r.rows = rows, r.bones = bones, r.corners = strips * r.each();
  for (Vec3** p : {&r.cut, &r.face, &r.lies, &r.skin, &r.skinWas, &r.out}) *p = r.keep.make<Vec3>(usize(r.corners)).data;
  for (Vec3** p : {&r.place, &r.normal}) *p = r.keep.make<Vec3>(usize(2 * strips * (rows + 1))).data;
  r.strip = r.keep.make<Rug::Strip>(usize(strips)).data, r.spot = r.keep.make<Rug::Spot>(usize(r.corners)).data,
  r.joint = r.keep.make<f32>(usize(16 * bones)).data;
  return &r;
}
void rugReady(Rug& r) {
  ScratchScope s;
  const int each = r.each(), n = r.corners;
  Span<u8> held = s.make<u8>(usize(n));
  for (int i = 0; i < n; i++) {
    const int strip = i / each, down = abs(i % each - r.rows);
    // The saddle sits on its front edge down to the flaps, and a cord goes round behind the thighs from one side of it to the
    // other.
    const bool cord = down < 1 || down * 20 / r.rows == 11;
    held[usize(i)] = (strip == 0 && down * 5 <= r.rows * 2) || (strip == r.strips - 1 && cord);
  }
  Span<u32> faces = s.make<u32>(usize(6 * (r.strips - 1) * (each - 1)));
  usize f = 0;
  for (int a = 0; a + 1 < r.strips; a++)
    for (int b = 0; b + 1 < each; b++) {
      const u32 o = u32(a * each + b), w = o + u32(each);
      for (u32 k : {o, w, o + 1, o + 1, w, w + 1}) faces[f++] = k;
    }
  // Wool with a lining, heavier than a coat. It has to give across the weave as wool does: as stiff as paper there, it could not lie round a back
  // and snapped from one fold into the next for ever.
  const Fabric wool{
      .weight = .80f, .stretch = 1e-4f, .slant = .015f, .fold = 2.4e-4f, .drag = 1.1f, .lift = .7f, .inner = 3.5f, .thick = 0, .rub = .35f};
  anim::destroy(r.cloths, r.cloth);
  r.cloth = Cloth::make(r.cloths, {{r.cut, usize(n)}, faces, held, wool});
}
void rugLay(Rug& r) {
  EQ_PROFILE("soft: rug");
  if (!r.cloth) return;
  Cloth& c = *r.cloth;
  const int each = r.each(), n = r.corners;
  const Transform a = poseOf(r.now.from), b = poseOf(r.now.to);
  const f32 dt = r.now.dt;
  const usize all = usize(n);
  ScratchScope s;
  Span<Vec3> was = s.make<Vec3>(all);
  for (int i = 0; i < n; i++) was[usize(i)] = r.lies[i], r.skinWas[i] = r.skin[i];
  for (int k = 0; k < r.strips; k++) {
    const Turned t = carried(r, r.strip[k].bone, r.strip[k].pull);
    for (int i = k * each; i < (k + 1) * each; i++) {
      const Vec3 out = normalize(t.way(r.face[i])), at = t.way(r.cut[i]) + t.at;
      const Rug::Spot& f = r.spot[i];
      const Turned own = carried(r, f.bone, f.pull);
      const Vec3 coat = own.way(Vec3(f.at[0], f.at[1], f.at[2])) + own.at;
      r.lies[i] = apply(b, at), r.out[i] = rotate(b.q, out), r.skin[i] = apply(b, coat + out * kUnder);
    }
  }
  if (dt > 0) {
    // The horse breaks the wind for what lies on him. What reaches it is torn.
    const Vec3 goes = (b.p - a.p) / dt, blows = lerp(goes, Vec3(r.now.wind[0], r.now.wind[1], r.now.wind[2]), .40f);
    const f32 fast = length(blows - goes), speed = length(blows);
    Around around;
    around.wind = {.way = normalize(blows, {1, 0, 0}),
                   .speed = speed,
                   .gust = .25f,
                   .whirl = .22f * fast / max(speed, .1f),
                   .size = .8f,
                   .seconds = f64(r.now.seconds)};
    around.goes = goes, around.fastest = 4.5f;
    around.skin = {r.skin, all}, around.skinBefore = {r.skinWas, all}, around.out = {r.out, all};
    for (int i = 0; i < n; i++) c.hold(i, r.lies[i]);
    c.step(dt, max(2, int(dt * 480 + .5f)), around);
  } else if (dt < 0) {
    c.put({r.lies, all});
  }
  // Counted from where he is now, as the next picture will.
  const Vec3 home = b.p;
  c.shift(-home);
  for (int i = 0; i < n; i++) r.lies[i] -= home, r.skin[i] -= home;
  Span<Vec3> slope = s.make<Vec3>(all);
  c.slopes(slope);
  const Quat back = conjugate(b.q);
  Vec3 *p = r.place, *q = r.normal;
  for (int side = -1; side <= 1; side += 2)
    for (int k = 0; k < r.strips; k++)
      for (int d = 0; d <= r.rows; d++) {
        const int i = k * each + r.rows + side * d;
        *p++ = rotate(back, c.at(i)), *q++ = rotate(back, slope[usize(i)]);
      }
}
} // namespace eq::soft
