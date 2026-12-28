#include "anim/coat.h"
namespace eq::anim {
Coat* coatMake(Allocator& from, int count, int bones) {
  Coat& c = *create<Coat>(from, from);
  Allocator& keep = c.keep;
  c.count = count;
  c.bones = bones;
  c.at = keep.make<f32>(usize(3 * count + 1)).data;
  c.up = keep.make<i8>(usize(4 * count)).data;
  c.in = keep.make<f32>(usize(16 * bones)).data;
  c.bone = keep.make<Frame>(usize(bones)).data;
  return &c;
}
Skirts* skirtsMake(Coat& c, int coat, int legs, int clothFaces, int legFaces) {
  Allocator& keep = c.keep;
  Skirts& s = *create<Skirts>(keep);
  s.coat = coat;
  s.legs = legs;
  s.clothFaces = clothFaces;
  s.legFaces = legFaces;
  s.corner = keep.make<Corner>(usize(coat + legs + 3)).data;
  s.to = keep.make<i32>(usize(coat)).data;
  s.loose = keep.make<f32>(usize(coat)).data;
  s.cloth = keep.make<i32>(usize(3 * clothFaces)).data;
  s.leg = keep.make<i32>(usize(3 * legFaces)).data;
  s.net = keep.make<f32>(usize(3 * (coat + legs + 3) + 1)).data;
  return &s;
}
Sleeve* sleeveMake(Coat& c, int places, int free, int corners, int faces, int parts) {
  Allocator& keep = c.keep;
  Sleeve& s = *create<Sleeve>(keep);
  s.places = places;
  s.free = free;
  s.corners = corners;
  s.faces = faces;
  s.parts = parts;
  s.at = keep.make<Corner>(usize(places)).data;
  s.much = keep.make<f32>(usize(free)).data;
  s.first = keep.make<i32>(usize(free + 1)).data;
  s.bone = keep.make<i32>(usize(parts)).data;
  s.part = keep.make<f32>(usize(4 * parts)).data;
  s.away = keep.make<f32>(usize(3 * free + 1)).data;
  s.face = keep.make<i32>(usize(3 * faces)).data;
  s.corner = keep.make<i32>(usize(corners)).data;
  s.place = keep.make<i32>(usize(corners)).data;
  s.sign = keep.make<i8>(usize(corners)).data;
  s.look = keep.make<i8>(usize(4 * corners)).data;
  s.now = keep.make<f32>(usize(4 * places)).data;
  s.up = keep.make<f32>(usize(4 * places)).data;
  s.by = keep.make<f32>(usize(16 * places)).data;
  return &s;
}
namespace {
// The bones of a corner summed by their pull, as four columns.
struct Four {
  F4 x, y, z, at;
};
EQ_INLINE Four blend(const Four* bone, const Corner& c) {
  Four m{F4::zero(), F4::zero(), F4::zero(), F4::zero()};
  for (int k = 0; k < 4; k++) {
    if (!c.pull[k]) continue;
    const F4 f = F4((f32)c.pull[k] * (1 / 255.f));
    const Four& b = bone[c.bone[k]];
    m.x += b.x * f;
    m.y += b.y * f;
    m.z += b.z * f;
    m.at += b.at * f;
  }
  return m;
}
EQ_INLINE F4 place(const Four& m, const f32* p) { return m.x * F4(p[0]) + m.y * F4(p[1]) + m.z * F4(p[2]) + m.at; }
EQ_INLINE Four wide(const Frame& f) {
  return {{f.x.x, f.x.y, f.x.z, 0}, {f.y.x, f.y.y, f.y.z, 0}, {f.z.x, f.z.y, f.z.z, 0}, {f.at.x, f.at.y, f.at.z, 1}};
}
constexpr int most_bones = 128;
// Every triangle into the net: the furthest out of the breeches, the furthest in of the coat.
void draw(const f32* g, const i32* face, int faces, int from, f32* net, f32 sign) {
  constexpr int C = Net::cols, R = Net::rows;
  for (int f = 0; f < faces; f++, face += 3) {
    const f32 *A = g + 3 * (face[0] + from), *B = g + 3 * (face[1] + from), *D = g + 3 * (face[2] + from), ax = A[0], ay = A[1], bx = B[0], by = B[1],
              cx = D[0], cy = D[1];
    const f32 lx = min(ax, min(bx, cx)), hx = max(ax, max(bx, cx)), ly = min(ay, min(by, cy)), hy = max(ay, max(by, cy));
    if (!(hx >= 0 && hy >= 0 && lx <= C - 1 && ly <= R - 1)) continue;
    const int x0 = lx <= 0 ? 0 : (int)ceil(lx), x1 = hx >= C - 1 ? C - 1 : (int)hx, y0 = ly <= 0 ? 0 : (int)ceil(ly),
              y1 = hy >= R - 1 ? R - 1 : (int)hy;
    if (x1 < x0 || y1 < y0 || x1 - x0 > C / 2) continue;
    const f32 d = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay);
    if (abs(d) < 1e-7f) continue;
    const f32 one = 1 / d;
    for (int y = y0; y <= y1; y++)
      for (int x = x0; x <= x1; x++) {
        const f32 s = (((f32)x - ax) * (cy - ay) - (cx - ax) * ((f32)y - ay)) * one,
                  t = ((bx - ax) * ((f32)y - ay) - ((f32)x - ax) * (by - ay)) * one;
        if (s < -.001f || t < -.001f || s + t > 1.001f) continue;
        const f32 v = sign * (A[2] * (1 - s - t) + B[2] * s + D[2] * t);
        f32& k = net[y * C + x];
        if (v > k) k = v;
      }
  }
}
// First every cell takes the most of those round it, then the mean, three times. By rows, then by columns.
void even(f32* lift) {
  constexpr int C = Net::cols, R = Net::rows, W = C + 8;
  f32 row[(R + 2) * W] = {}, in[(R + 2) * W] = {};
  for (int n = 0; n < 4; n++) {
    for (int y = 0; y < R; y++) {
      f32* o = in + (y + 1) * W + 4;
      o[-1] = o[C] = 0;
      for (int x = 0; x < C; x += 4) F4::load(lift + y * C + x).store(o + x);
    }
    for (int y = 1; y <= R; y++) {
      const f32* i = in + y * W + 4;
      f32* o = row + y * W + 4;
      for (int x = 0; x < C; x += 4) {
        const F4 a = F4::load(i + x - 1), b = F4::load(i + x), c = F4::load(i + x + 1);
        (n ? a + b + c : max(a, max(b, c))).store(o + x);
      }
    }
    for (int x = 0; x < W; x++) row[x] = row[(R + 1) * W + x] = 0;
    for (int y = 0; y < R; y++) {
      const f32 high = (y && y < R - 1) ? 3.f : 2.f;
      const f32* i = row + (y + 1) * W + 4;
      for (int x = 0; x < C; x += 4) {
        const F4 a = F4::load(i + x - W), b = F4::load(i + x), c = F4::load(i + x + W);
        F4 share = F4(1 / (3 * high));
        if (!x) share.set(0, 1 / (2 * high));
        if (x == C - 4) share.set(3, 1 / (2 * high));
        (n ? (a + b + c) * share : max(a, max(b, c))).store(lift + y * C + x);
      }
    }
  }
}
// The last step of both: a slope in the pose goes back to where the bones find it.
struct Undo {
  Vec3 u, v, w;
  f32 one;
};
EQ_INLINE Undo undo(const Four& m) {
  const Vec3 c{m.x[0], m.x[1], m.x[2]}, d{m.y[0], m.y[1], m.y[2]}, e{m.z[0], m.z[1], m.z[2]}, u = cross(d, e), v = cross(e, c), w = cross(c, d);
  return {u, v, w, 1 / dot(c, u)};
}
EQ_INLINE Vec3 back(const Undo& m, Vec3 p) { return Vec3{dot(m.u, p), dot(m.v, p), dot(m.w, p)} * m.one; }
EQ_INLINE i8 step(f32 x) { return (i8)(int)floor(x + .5f); }
EQ_INLINE void slope(i8* to, Vec3 n) {
  const f32 l = length(n), k = 127 / (l > 0 ? l : 1);
  to[0] = step(n.x * k);
  to[1] = step(n.y * k);
  to[2] = step(n.z * k);
}
} // namespace
f32 skirtsLay(Coat& c, Skirts& s, const Frame& pelvis) {
  constexpr int C = Net::cols, R = Net::rows;
  Four rel[most_bones];
  f32 out[Net::cells], into[Net::cells], lift[Net::cells];
  const Frame home = inverse(pelvis);
  const int bones = c.bones < most_bones ? c.bones : most_bones, count = s.coat + s.legs;
  for (int i = 0; i < bones; i++) rel[i] = wide(home * c.bone[i]);
  for (int k = 0; k < count; k += 4) {
    F4 X = place(blend(rel, s.corner[k]), s.corner[k].p), Y = place(blend(rel, s.corner[k + 1]), s.corner[k + 1].p),
       Z = place(blend(rel, s.corner[k + 2]), s.corner[k + 2].p), W = place(blend(rel, s.corner[k + 3]), s.corner[k + 3].p);
    transpose(X, Y, Z, W);
    X = X - F4(Net::axis);
    F4 a = (atan2(Z, -X) + F4(Net::round)) * F4(1 / Net::step), b = (Y - F4(Net::low)) * F4(1 / Net::up), r = sqrt(X * X + Z * Z), q = r;
    transpose(a, b, r, q);
    f32* g = s.net + 3 * k;
    a.store(g);
    b.store(g + 3);
    r.store(g + 6);
    g[9] = q[0];
    g[10] = q[1];
    g[11] = q[2];
  }
  for (int k = 0; k < Net::cells; k++) out[k] = into[k] = -9;
  draw(s.net, s.leg, s.legFaces, s.coat, out, 1);
  draw(s.net, s.cloth, s.clothFaces, 0, into, -1);
  F4 top = F4::zero();
  for (int k = 0; k < Net::cells; k += 4) {
    const F4 o = F4::load(out + k), i = F4::load(into + k),
             l = select((o > F4(-9.f)) & (i > F4(-9.f)), clamp(o + F4(Net::air) + i, F4::zero(), F4(Net::most)), F4::zero());
    l.store(lift + k);
    top = max(top, l);
  }
  const f32 highest = hmax(top);
  if (highest <= 0 && !s.had) return -1;
  s.had = highest > 0;
  even(lift);
  for (int k = 0; k < s.coat; k++) {
    const Corner& o = s.corner[k];
    const f32* g = s.net + 3 * k;
    f32* A = c.at + 3 * s.to[k];
    i8* N = c.up + 4 * s.to[k];
    const f32 u = clamp(g[0], 0.f, C - 1.001f), v = clamp(g[1], 0.f, R - 1.001f), r = g[2];
    const int x = (int)u, y = (int)v;
    const f32 p = u - (f32)x, t = v - (f32)y, *l = lift + y * C + x, a = l[0], b = l[1], e = l[C], d = l[C + 1];
    const f32 h = s.loose[k] * ((a * (1 - p) + b * p) * (1 - t) + (e * (1 - p) + d * p) * t);
    if (h < 1e-5f) {
      A[0] = o.p[0];
      A[1] = o.p[1];
      A[2] = o.p[2];
      N[0] = o.n[0];
      N[1] = o.n[1];
      N[2] = o.n[2];
      continue;
    }
    // Out from the axis, and how the lift grows round the body and upwards: that turns the cloth.
    const SinCos4 w = sincos(F4(g[0] * Net::step - Net::round));
    const f32 si = w.sin[0], co = w.cos[0], ge = s.loose[k] * ((b - a) * (1 - t) + (d - e) * t) / (Net::step * max(.05f, r)),
              gu = s.loose[k] * ((e - a) * (1 - p) + (d - b) * p) / Net::up;
    const Four m = blend(rel, o);
    const Undo un = undo(m);
    const Vec3 by = back(un, {-co * h, 0, si * h});
    A[0] = o.p[0] + by.x;
    A[1] = o.p[1] + by.y;
    A[2] = o.p[2] + by.z;
    const F4 n_ = m.x * F4((f32)o.n[0]) + m.y * F4((f32)o.n[1]) + m.z * F4((f32)o.n[2]);
    const f32 face = -n_[0] * co + n_[2] * si;
    const Vec3 n{n_[0] - face * ge * si, n_[1] - face * gu, n_[2] - face * ge * co};
    slope(N, {m.x[0] * n.x + m.x[1] * n.y + m.x[2] * n.z, m.y[0] * n.x + m.y[1] * n.y + m.y[2] * n.z, m.z[0] * n.x + m.z[1] * n.y + m.z[2] * n.z});
  }
  return highest;
}
void sleeveLay(Coat& c, Sleeve& s, f32 much) {
  Four bone[most_bones];
  for (int i = 0; i < c.bones && i < most_bones; i++) bone[i] = wide(c.bone[i]);
  Four* by = (Four*)s.by;
  for (int k = 0; k < s.places; k++) {
    const Four m = by[k] = blend(bone, s.at[k]);
    F4 now = place(m, s.at[k].p);
    if (k < s.free) {
      // The evened place, and on it what stood out at rest, as long as it was.
      F4 e = F4::zero();
      for (int n = s.first[k]; n < s.first[k + 1]; n++) {
        const Four& b = bone[s.bone[n]];
        const F4 q = F4::load(s.part + 4 * n);
        e += b.x * F4(q[0]) + b.y * F4(q[1]) + b.z * F4(q[2]) + b.at * F4(q[3]);
      }
      const f32* a = s.away + 3 * k;
      const F4 o = m.x * F4(a[0]) + m.y * F4(a[1]) + m.z * F4(a[2]);
      const f32 was = sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]), is = sqrt(o[0] * o[0] + o[1] * o[1] + o[2] * o[2]);
      now = now + (e + o * F4(was / (is > 0 ? is : 1)) - now) * F4(much * min(1.f, s.much[k] * 2));
    }
    now.store(s.now + 4 * k);
  }
  for (int k = 0; k < 4 * s.places; k += 4) F4::zero().store(s.up + k);
  for (int f = 0; f < s.faces; f++) {
    const i32* q = s.face + 3 * f;
    const F4 a = F4::load(s.now + 4 * q[0]), e = F4::load(s.now + 4 * q[1]) - a, g = F4::load(s.now + 4 * q[2]) - a;
    const F4 n = shuffle<1, 2, 0, 3>(e) * shuffle<2, 0, 1, 3>(g) - shuffle<2, 0, 1, 3>(e) * shuffle<1, 2, 0, 3>(g);
    for (int i = 0; i < 3; i++) {
      f32* u = s.up + 4 * q[i];
      (F4::load(u) + n).store(u);
    }
  }
  for (int o = 0; o < s.corners; o++) {
    const int k = s.place[o], i = s.corner[o];
    const Four& m = by[k];
    const Undo un = undo(m);
    const f32 *n = s.now + 4 * k, *look = s.up + 4 * k;
    const Vec3 p = back(un, {n[0] - m.at[0], n[1] - m.at[1], n[2] - m.at[2]});
    c.at[3 * i] = p.x;
    c.at[3 * i + 1] = p.y;
    c.at[3 * i + 2] = p.z;
    if (!s.sign[o]) continue;
    // How the slope of the whole place looks from the corner's own bones, and how much of it he takes.
    const Vec3 q = back(un, normalize(Vec3{look[0], look[1], look[2]}, {0, 0, 0}));
    const f32 t = much * min(1.f, s.much[k] * 2), l = length(q), f = t * (f32)s.sign[o] / (l > 0 ? l : 1);
    const i8* own = s.look + 4 * o;
    slope(c.up + 4 * i, Vec3{q.x * f + (1 - t) * (f32)own[0] * (1 / 127.f), q.y * f + (1 - t) * (f32)own[1] * (1 / 127.f),
                             q.z * f + (1 - t) * (f32)own[2] * (1 / 127.f)});
  }
}
} // namespace eq::anim
