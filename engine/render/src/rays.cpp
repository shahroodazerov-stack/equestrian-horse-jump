#include "render/rays.h"
#include <algorithm>

namespace eq::render {
namespace {
constexpr u32 bins = 16, heap = 4;
f32 skin(const Aabb& b) { const Vec3 d = b.hi - b.lo; return b.empty() ? 0 : d.x * d.y + d.y * d.z + d.z * d.x; }
struct Range { u32 from, to; Aabb box; };
} // namespace

void Rays::build(const f32* corners, u32 triangles) {
  nodes_.clear(); fours_.clear(); names_.clear(); normals_.assign(triangles, {}); count_ = 0;
  std::vector<Aabb> box; std::vector<u32> order; box.resize(triangles); order.reserve(triangles);
  Range all{0, 0, {}};
  auto at = [&](u32 t, u32 k) { const f32* p = corners + 9 * t + 3 * k; return Vec3{p[0], p[1], p[2]}; };
  for (u32 t = 0; t < triangles; t++) {
    const Vec3 a = at(t, 0), b = at(t, 1), c = at(t, 2);
    if (!(lengthSquared(cross(b - a, c - a)) > 1e-16f)) continue; // a line, or no number
    normals_[t] = normalize(cross(b - a, c - a));
    box[t] = {min(a, min(b, c)), max(a, max(b, c))};
    order.push_back(t); all.box = join(all.box, box[t]);
  }
  all.to = count_ = u32(order.size());
  if (!count_) return;

  // Halves one range where rays pay the least for it. Never fails: things in one place are cut in the middle.
  auto split = [&](const Range& r, Range& x, Range& y) {
    Aabb mid; for (u32 i = r.from; i < r.to; i++) mid = join(mid, box[order[i]].centre());
    f32 best = kInfinity; u32 axis = 3, cut = 0;
    for (u32 a = 0; a < 3; a++) {
      const f32 lo = mid.lo[a], wide = mid.hi[a] - lo;
      if (wide < 1e-6f) continue;
      Aabb b[bins]; u32 n[bins] = {};
      const f32 k = f32(bins) * .9999f / wide;
      for (u32 i = r.from; i < r.to; i++) { const u32 q = u32((box[order[i]].centre()[a] - lo) * k); n[q]++, b[q] = join(b[q], box[order[i]]); }
      f32 right[bins]; Aabb s; u32 m = 0;
      for (u32 q = bins - 1; q > 0; q--) s = join(s, b[q]), m += n[q], right[q] = skin(s) * f32(m);
      s = {}, m = 0;
      for (u32 q = 0; q + 1 < bins; q++) { s = join(s, b[q]), m += n[q]; const f32 cost = skin(s) * f32(m) + right[q + 1]; if (m && m < r.to - r.from && cost < best) best = cost, axis = a, cut = q; }
    }
    u32 middle = (r.from + r.to) / 2;
    if (axis < 3) {
      const f32 lo = mid.lo[axis], k = f32(bins) * .9999f / (mid.hi[axis] - lo);
      middle = u32(std::partition(order.begin() + r.from, order.begin() + r.to, [&](u32 t) { return u32((box[t].centre()[axis] - lo) * k) <= cut; }) - order.begin());
    }
    x = {r.from, middle, {}}, y = {middle, r.to, {}};
    for (u32 i = r.from; i < middle; i++) x.box = join(x.box, box[order[i]]);
    for (u32 i = middle; i < r.to; i++) y.box = join(y.box, box[order[i]]);
  };
  auto pack = [&](const Range& r) {
    Four f{}; // a triangle without a size is never met
    for (u32 i = r.from; i < r.to; i++) {
      const Vec3 a = at(order[i], 0), u = at(order[i], 1) - a, v = at(order[i], 2) - a; const u32 k = i - r.from;
      f.ax[k] = a.x, f.ay[k] = a.y, f.az[k] = a.z, f.ux[k] = u.x, f.uy[k] = u.y, f.uz[k] = u.z, f.vx[k] = v.x, f.vy[k] = v.y, f.vz[k] = v.z;
    }
    fours_.push_back(f);
    for (u32 k = 0; k < heap; k++) names_.push_back(r.from + k < r.to ? order[r.from + k] : none);
    return u32(fours_.size() - 1) | leaf;
  };
  struct Job { Range range; u32 node, slot; };
  std::vector<Job> jobs{{all, empty, 0}};
  while (!jobs.empty()) {
    const Job j = jobs.back(); jobs.pop_back();
    if (j.node != empty && j.range.to - j.range.from <= heap) { nodes_[j.node].child[j.slot] = pack(j.range); continue; }
    Range part[4]; u32 n = 1; part[0] = j.range;
    // The largest of them is halved until there are four.
    while (n < 4) {
      u32 pick = 4; f32 most = -1;
      for (u32 i = 0; i < n; i++) if (part[i].to - part[i].from > heap && skin(part[i].box) > most) most = skin(part[i].box), pick = i;
      if (pick == 4) break;
      Range x, y; split(part[pick], x, y); part[pick] = x, part[n++] = y;
    }
    const u32 me = u32(nodes_.size());
    Node node{};
    for (u32 i = 0; i < 4; i++) {
      const Aabb b = i < n ? part[i].box : Aabb{};
      node.lx[i] = b.lo.x, node.ly[i] = b.lo.y, node.lz[i] = b.lo.z, node.hx[i] = b.hi.x, node.hy[i] = b.hi.y, node.hz[i] = b.hi.z, node.child[i] = empty;
    }
    nodes_.push_back(node);
    if (j.node != empty) nodes_[j.node].child[j.slot] = me;
    for (u32 i = 0; i < n; i++) jobs.push_back({part[i], me, i});
  }
}

template <bool any> f32 Rays::cast(Vec3 from, Vec3 way, f32 least, f32 most, bool* behind, u32* which) const {
  if (nodes_.empty()) return most;
  auto over = [](f32 v) { return 1 / (abs(v) > 1e-12f ? v : v < 0 ? -1e-12f : 1e-12f); };
  const F4 ox(from.x), oy(from.y), oz(from.z), dx(way.x), dy(way.y), dz(way.z), ix(over(way.x)), iy(over(way.y)), iz(over(way.z)), start(least), zero(0.f), one(1.f), thin(1e-12f);
  u32 stack[96], n = 0; stack[n++] = 0;
  f32 end = most;
  while (n) {
    const u32 k = stack[--n];
    if (k & leaf) {
      const Four& f = fours_[k & ~leaf];
      const F4 ux = F4::load(f.ux), uy = F4::load(f.uy), uz = F4::load(f.uz), vx = F4::load(f.vx), vy = F4::load(f.vy), vz = F4::load(f.vz);
      const F4 px = dy * vz - dz * vy, py = dz * vx - dx * vz, pz = dx * vy - dy * vx, det = ux * px + uy * py + uz * pz;
      const F4 inv = one / select(abs(det) > thin, det, one), sx = ox - F4::load(f.ax), sy = oy - F4::load(f.ay), sz = oz - F4::load(f.az);
      const F4 u = (sx * px + sy * py + sz * pz) * inv, qx = sy * uz - sz * uy, qy = sz * ux - sx * uz, qz = sx * uy - sy * ux;
      const F4 v = (dx * qx + dy * qy + dz * qz) * inv, t = (vx * qx + vy * qy + vz * qz) * inv;
      const u32 hit = u32(mask((abs(det) > thin) & (u >= zero) & (v >= zero) & (u + v <= one) & (t > start) & (t < F4(end))));
      if (!hit) continue;
      if constexpr (any) return 0;
      for (u32 i = 0; i < 4; i++) if (hit >> i & 1 && t[int(i)] < end) { end = t[int(i)]; if (behind) *behind = det[int(i)] < 0; if (which) *which = names_[4 * (k & ~leaf) + i]; }
      continue;
    }
    const Node& b = nodes_[k];
    const F4 x0 = (F4::load(b.lx) - ox) * ix, x1 = (F4::load(b.hx) - ox) * ix, y0 = (F4::load(b.ly) - oy) * iy, y1 = (F4::load(b.hy) - oy) * iy, z0 = (F4::load(b.lz) - oz) * iz, z1 = (F4::load(b.hz) - oz) * iz;
    const F4 in = max(max(min(x0, x1), min(y0, y1)), max(min(z0, z1), start)), out = min(min(max(x0, x1), max(y0, y1)), min(max(z0, z1), F4(end)));
    u32 hit = u32(mask(in <= out * 1.000001f));
    // The nearest is asked first, so it lies on top.
    const u32 bottom = n;
    f32 when[4];
    for (; hit; hit &= hit - 1) {
      const u32 i = u32(__builtin_ctz(hit)); if (b.child[i] == empty) continue;
      const f32 t = in[int(i)]; u32 at_ = n++;
      while (at_ > bottom && when[at_ - bottom - 1] < t) stack[at_] = stack[at_ - 1], when[at_ - bottom] = when[at_ - bottom - 1], at_--;
      stack[at_] = b.child[i], when[at_ - bottom] = t;
    }
    EQ_ASSERT(n < 92, "rays: a tree this deep");
  }
  return end;
}
bool Rays::blocked(Vec3 a, Vec3 b, f32 gapA, f32 gapB) const {
  const Vec3 d = b - a; const f32 l = length(d);
  return l > gapA + gapB && cast<true>(a, d * (1 / l), gapA, l - gapB) == 0;
}
bool Rays::inside(Vec3 p, f32 most) const {
  static constexpr Vec3 ways[6] = {{.03f, 1, .02f}, {.02f, -1, .03f}, {1, .02f, .03f}, {-1, .03f, .02f}, {.02f, .03f, 1}, {.03f, .02f, -1}};
  u32 n = 0;
  for (const Vec3& w : ways) { bool behind = false; cast<false>(p, normalize(w), 1e-4f, most, &behind); n += behind; }
  return n >= 4;
}
Rays::Hit Rays::nearest(Vec3 from, Vec3 way, f32 most, f32 least) const {
  Hit h{most, none, false};
  h.t = cast<false>(from, way, least, most, &h.behind, &h.triangle);
  return h;
}
f32 Rays::reach(Vec3 from, Vec3 way, f32 most) const { return cast<false>(from, way, 1e-4f, most); }
} // namespace eq::render
