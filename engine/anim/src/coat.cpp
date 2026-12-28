#include "anim/coat.h"
#include "core/profile.h"
#include <cstring>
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
  s.net = keep.make<f32>(usize(4 * (coat + legs + 3))).data;
  return &s;
}
Crook* crookMake(Coat& c, int corners, int bends) {
  Crook& k = *create<Crook>(c.keep);
  k.corners = corners;
  k.bends = bends;
  k.corner = c.keep.make<i32>(usize(corners)).data;
  k.place = c.keep.make<f32>(usize(3 * corners * bends)).data;
  k.slope = c.keep.make<i8>(usize(3 * corners * bends)).data;
  return &k;
}
void crookLay(Coat& c, const Crook& k, int from, f32 share) {
  const int each = 3 * k.corners;
  const f32 *a = k.place + from * each, *b = a + each;
  const i8 *u = k.slope + from * each, *v = u + each;
  for (int e = 0; e < k.corners; e++) {
    const int to = k.corner[e];
    for (int x = 0; x < 3; x++) {
      const int i = 3 * e + x;
      c.at[3 * to + x] = a[i] + share * (b[i] - a[i]);
      c.up[4 * to + x] = i8(f32(u[i]) + share * f32(v[i] - u[i]));
    }
  }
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
// All four bones, also those with no pull: to ask would take longer than to add nothing.
EQ_INLINE Four blend(const Four* bone, const Corner& o) {
  const F4 all = F4((f32)o.pull[0], (f32)o.pull[1], (f32)o.pull[2], (f32)o.pull[3]) * (1 / 255.f);
  const F4 e = lane<0>(all), f = lane<1>(all), g = lane<2>(all), h = lane<3>(all);
  const Four &a = bone[o.bone[0]], &b = bone[o.bone[1]], &c = bone[o.bone[2]], &d = bone[o.bone[3]];
  return {a.x * e + b.x * f + c.x * g + d.x * h, a.y * e + b.y * f + c.y * g + d.y * h, a.z * e + b.z * f + c.z * g + d.z * h,
          a.at * e + b.at * f + c.at * g + d.at * h};
}
EQ_INLINE F4 place(const Four& m, const f32* p) { return m.x * F4(p[0]) + m.y * F4(p[1]) + m.z * F4(p[2]) + m.at; }
EQ_INLINE Four wide(const Frame& f) {
  return {{f.x.x, f.x.y, f.x.z, 0}, {f.y.x, f.y.y, f.y.z, 0}, {f.z.x, f.z.y, f.z.z, 0}, {f.at.x, f.at.y, f.at.z, 1}};
}
constexpr int most_bones = 128;
// Every triangle into the net: the furthest out of the breeches, the furthest in of the coat.
void draw(const f32* g, const i32* face, int faces, f32* net, f32 sign) {
  constexpr int C = Net::cols, R = Net::rows;
  const F4 right(C - 1.f), up(R - 1.f), nought = F4::zero();
  for (int f = 0; f < faces; f += 4) {
    // Four at a time it is asked which of them reach a knot of the net at all. Most lie between the knots.
    const int n = min(4, faces - f);
    F4 P[3][4];
    for (int c = 0; c < 3; c++) {
      for (int k = 0; k < 4; k++) P[c][k] = F4::load(g + 4 * face[3 * (f + min(k, n - 1)) + c]);
      transpose(P[c][0], P[c][1], P[c][2], P[c][3]);
    }
    const F4 *A = P[0], *B = P[1], *D = P[2];
    const F4 lx = max(nought, -floor(-min(A[0], min(B[0], D[0])))), hx = min(right, floor(max(A[0], max(B[0], D[0]))));
    const F4 ly = max(nought, -floor(-min(A[1], min(B[1], D[1])))), hy = min(up, floor(max(A[1], max(B[1], D[1]))));
    const F4 bx = B[0] - A[0], by = B[1] - A[1], cx = D[0] - A[0], cy = D[1] - A[1], d = bx * cy - cx * by;
    const B4 some = (lx <= hx) & (ly <= hy) & (hx - lx <= F4(C / 2)) & ~(abs(d) < F4(1e-7f));
    int left = mask(some) & ((1 << n) - 1);
    if (!left) continue;
    const F4 one = F4(1.f) / select(some, d, F4(1.f));
    // How the shares of the second and the third corner, and the distance, grow along a row and from row to row.
    const F4 sx = cy * one, sy = -cx * one, tx = -by * one, ty = bx * one, s0 = -(A[0] * sx + A[1] * sy), t0 = -(A[0] * tx + A[1] * ty);
    const F4 vb = (B[2] - A[2]) * sign, vc = (D[2] - A[2]) * sign, va = A[2] * sign;
    for (; left; left &= left - 1) {
      const int k = __builtin_ctz(u32(left)), x0 = int(lx[k]), x1 = int(hx[k]), y1 = int(hy[k]);
      for (int y = int(ly[k]); y <= y1; y++)
        for (int x = x0; x <= x1; x++) {
          const f32 s = s0[k] + sx[k] * f32(x) + sy[k] * f32(y), t = t0[k] + tx[k] * f32(x) + ty[k] * f32(y);
          if (s < -.001f || t < -.001f || s + t > 1.001f) continue;
          const f32 v = va[k] + vb[k] * s + vc[k] * t;
          f32& to = net[y * C + x];
          if (v > to) to = v;
        }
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
  EQ_PROFILE("skirts");
  constexpr int C = Net::cols, R = Net::rows;
  Four rel[most_bones];
  f32 out[Net::cells], into[Net::cells], lift[Net::cells];
  const Frame home = inverse(pelvis);
  const int bones = min(c.bones, most_bones);
  for (int i = 0; i < bones; i++) rel[i] = wide(home * c.bone[i]);
  for (int k = 0; k < s.coat + s.legs; k += 4) {
    const auto at = [&](int i) { return place(blend(rel, s.corner[k + i]), s.corner[k + i].p); };
    F4 X = at(0), Y = at(1), Z = at(2), W = at(3);
    transpose(X, Y, Z, W);
    X = X - F4(Net::axis);
    F4 a = (atan2(Z, -X) + F4(Net::round)) * F4(1 / Net::step), b = (Y - F4(Net::low)) * F4(1 / Net::up), r = sqrt(X * X + Z * Z), q = r;
    transpose(a, b, r, q);
    f32* g = s.net + 4 * k;
    a.store(g), b.store(g + 4), r.store(g + 8), q.store(g + 12);
  }
  for (int k = 0; k < Net::cells; k++) out[k] = into[k] = -9;
  draw(s.net + 4 * s.coat, s.leg, s.legFaces, out, 1);
  draw(s.net, s.cloth, s.clothFaces, into, -1);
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
    const f32* g = s.net + 4 * k;
    f32* A = c.at + 3 * s.to[k];
    i8* N = c.up + 4 * s.to[k];
    const f32 u = clamp(g[0], 0.f, C - 1.001f), v = clamp(g[1], 0.f, R - 1.001f), r = g[2];
    const int x = (int)u, y = (int)v;
    const f32 p = u - (f32)x, t = v - (f32)y, *l = lift + y * C + x, a = l[0], b = l[1], e = l[C], d = l[C + 1];
    const f32 h = s.loose[k] * ((a * (1 - p) + b * p) * (1 - t) + (e * (1 - p) + d * p) * t);
    if (h < 1e-5f) {
      std::memcpy(A, o.p, 12), std::memcpy(N, o.n, 4);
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
