#include "render/pieces.h"
#include "core/jobs.h"
#include "eq/render/hiz.h"
#include <algorithm>

namespace eq::render {
namespace {
constexpr u32 none = ~0u;
struct Piece { u32 first = 0, count = 0; Ball ball, own, up; f32 error = 0, upError = kInfinity; Vec3 way; f32 cone = 1; };

// A number along a curve that fills space: what is near in it is near in the mesh.
u32 spread(u32 v) { v = (v | v << 16) & 0x030000FFu; v = (v | v << 8) & 0x0300F00Fu; v = (v | v << 4) & 0x030C30C3u; return (v | v << 2) & 0x09249249u; }
u32 along(Vec3 p, Vec3 lo, f32 scale) { auto q = [&](f32 v, f32 l) { return u32(clamp((v - l) * scale, 0.f, 1023.f)); }; return spread(q(p.x, lo.x)) | spread(q(p.y, lo.y)) << 1 | spread(q(p.z, lo.z)) << 2; }

Ball around(const MeshView& mesh, const u32* index, u32 n) {
  Vec3 lo(kInfinity), hi(-kInfinity);
  for (u32 i = 0; i < n; i++) { const Vec3 p = mesh.at(index[i]); lo = min(lo, p), hi = max(hi, p); }
  Ball b{(lo + hi) * .5f, 0};
  for (u32 i = 0; i < n; i++) b.radius = max(b.radius, lengthSquared(mesh.at(index[i]) - b.at));
  b.radius = sqrt(b.radius);
  return b;
}
Ball join(const Ball& a, const Ball& b) {
  const Vec3 d = b.at - a.at; const f32 l = length(d);
  if (l + b.radius <= a.radius) return a;
  if (l + a.radius <= b.radius) return b;
  const f32 r = (l + a.radius + b.radius) * .5f;
  return {a.at + d * ((r - a.radius) / l), r * 1.00001f};
}
// The narrowest look at it that sees no front: the mean of its normals, and how far the worst leans away.
void face(const MeshView& mesh, const u32* index, u32 n, Piece& p) {
  Vec3 sum;
  for (u32 i = 0; i < n; i += 3) { const Vec3 a = mesh.at(index[i]); sum += normalize(cross(mesh.at(index[i + 1]) - a, mesh.at(index[i + 2]) - a)); }
  p.way = normalize(sum, {0, 1, 0});
  f32 worst = 1;
  for (u32 i = 0; i < n; i += 3) { const Vec3 a = mesh.at(index[i]), t = normalize(cross(mesh.at(index[i + 1]) - a, mesh.at(index[i + 2]) - a)); if (dot(t, t) > .5f) worst = min(worst, dot(t, p.way)); }
  p.cone = worst <= .1f ? 1 : sqrt(1 - worst * worst);
}

// Triangles that hang together and lie near each other, up to `most` in a heap.
class Cutter {
public:
  Cutter(const MeshView& mesh, const std::vector<u32>& pointOf) : mesh_(mesh), pointOf_(pointOf), local_(mesh.vertices, none), mark_(mesh.vertices, 0) {}
  // Appends the triangles to `all`, one heap after the other, and calls `made(first, count)` for each.
  template <class F> void run(const std::vector<u32>& index, u32 most, std::vector<u32>& all, F made) {
    const u32 n = u32(index.size() / 3);
    if (!n) return;
    points_.clear();
    for (u32 i : index) { const u32 p = pointOf_[i]; if (local_[p] == none) local_[p] = u32(points_.size()), points_.push_back(p); }
    first_.assign(points_.size() + 1, 0);
    for (u32 i : index) first_[local_[pointOf_[i]] + 1]++;
    for (usize i = 1; i < first_.size(); i++) first_[i] += first_[i - 1];
    fill_.assign(first_.begin(), first_.end() - 1); round_.resize(index.size());
    for (u32 i = 0; i < index.size(); i++) round_[fill_[local_[pointOf_[index[i]]]]++] = i / 3;
    Vec3 lo(kInfinity), hi(-kInfinity);
    middle_.resize(n);
    f32 area = 0;
    for (u32 t = 0; t < n; t++) {
      const Vec3 a = mesh_.at(index[3 * t]), b = mesh_.at(index[3 * t + 1]), c = mesh_.at(index[3 * t + 2]);
      middle_[t] = (a + b + c) * (1 / 3.f), lo = min(lo, middle_[t]), hi = max(hi, middle_[t]), area += .5f * length(cross(b - a, c - a));
    }
    const Vec3 d = hi - lo; const f32 scale = 1023 / max(1e-6f, max(d.x, max(d.y, d.z)));
    // As wide as a round heap of so many triangles would be: further away counts as dear.
    const f32 wide = max(1e-6f, sqrt(area / f32(n) * f32(most) / kPi));
    order_.resize(n); code_.resize(n); taken_.assign(n, 0); asked_.assign(n, 0);
    for (u32 t = 0; t < n; t++) order_[t] = t, code_[t] = along(middle_[t], lo, scale);
    std::sort(order_.begin(), order_.end(), [&](u32 a, u32 b) { return code_[a] != code_[b] ? code_[a] < code_[b] : a < b; });
    for (u32 next = 0, left = n; left;) {
      while (taken_[order_[next]]) next++;
      const u32 from = u32(all.size()); u32 count = 0, jump = next;
      Vec3 sum; near_.clear(); stamp_++;
      u32 t = order_[next];
      for (;;) {
        taken_[t] = 1, count++, left--, sum += middle_[t];
        for (u32 k = 0; k < 3; k++) {
          const u32 i = index[3 * t + k], p = local_[pointOf_[i]];
          all.push_back(i);
          if (mark_[p] == stamp_) continue;
          mark_[p] = stamp_;
          for (u32 j = first_[p]; j < first_[p + 1]; j++) { const u32 o = round_[j]; if (!taken_[o] && asked_[o] != stamp_) asked_[o] = stamp_, near_.push_back(o); }
        }
        if (count == most || !left) break;
        const Vec3 at = sum * (1 / f32(count));
        // The neighbour that brings the fewest new corners, and of those the nearest.
        f32 best = kInfinity; u32 pick = none;
        for (u32 q = 0; q < near_.size();) {
          const u32 o = near_[q];
          if (taken_[o]) { near_[q] = near_.back(); near_.pop_back(); continue; }
          u32 fresh = 0; for (u32 k = 0; k < 3; k++) fresh += mark_[local_[pointOf_[index[3 * o + k]]]] != stamp_;
          const f32 cost = f32(fresh) + 2 * length(middle_[o] - at) / wide;
          if (cost < best || (cost == best && o < near_[pick])) best = cost, pick = q;
          q++;
        }
        if (pick != none) { t = near_[pick]; near_[pick] = near_.back(); near_.pop_back(); continue; }
        // Nothing hangs on any more: bolts, leaves, slats. On to the next one along the curve, if it isn't far.
        while (jump < n && taken_[order_[jump]]) jump++;
        if (jump == n || length(middle_[order_[jump]] - at) > 3 * wide) break;
        t = order_[jump];
      }
      made(from, count * 3);
    }
    for (u32 p : points_) local_[p] = none;
  }

private:
  const MeshView& mesh_; const std::vector<u32>& pointOf_;
  std::vector<u32> local_, mark_, points_, first_, fill_, round_, order_, code_, asked_, near_;
  std::vector<u8> taken_; std::vector<Vec3> middle_;
  u32 stamp_ = 0;
};
} // namespace

PieceReport makePieces(const MeshView& mesh, const std::vector<u32>& indices, const PieceOptions& o, std::vector<Four>& out, std::vector<u32>& all) {
  std::vector<u32> pointOf; weld(mesh, pointOf);
  Simplifier simplifier(mesh, pointOf); simplifier.prune = o.prune;
  Cutter cutter(mesh, pointOf);
  std::vector<Piece> pieces; std::vector<u32> level, next;
  all.clear(); all.reserve(indices.size() * 2);
  auto add = [&](u32 first, u32 count) { Piece p; p.first = first, p.count = count, p.ball = around(mesh, all.data() + first, count), p.own = p.ball; face(mesh, all.data() + first, count, p); pieces.push_back(p); return u32(pieces.size() - 1); };
  // A triangle whose corners share a place cannot be seen.
  std::vector<u32> twin; same(mesh, twin);
  std::vector<u32> sound; sound.reserve(indices.size());
  for (usize i = 0; i + 2 < indices.size(); i += 3) { const u32 a = pointOf[indices[i]], b = pointOf[indices[i + 1]], c = pointOf[indices[i + 2]]; if (a != b && b != c && c != a) sound.insert(sound.end(), {twin[indices[i]], twin[indices[i + 1]], twin[indices[i + 2]]}); }
  cutter.run(sound, o.triangles, all, [&](u32 f, u32 c) { level.push_back(add(f, c)); });
  PieceReport report; report.levels = 1;
  std::vector<u32> owner(mesh.vertices, none), partner, order, code, group, joined, made, heads, chain, touch, shares; std::vector<u8> locked(mesh.vertices, 0), used;
  while (level.size() > 1) {
    const u32 n = u32(level.size());
    // Which pieces of this level meet at each point: a list for each, linked through `chain`.
    heads.assign(mesh.vertices, none); chain.clear(); touch.clear();
    for (u32 q = 0; q < n; q++) { const Piece& p = pieces[level[q]]; for (u32 i = 0; i < p.count; i++) { const u32 at = pointOf[all[p.first + i]]; if (heads[at] != none && touch[heads[at]] == q) continue; chain.push_back(heads[at]); touch.push_back(q); heads[at] = u32(touch.size() - 1); } }
    Vec3 lo(kInfinity), hi(-kInfinity); for (u32 i : level) lo = min(lo, pieces[i].ball.at), hi = max(hi, pieces[i].ball.at);
    const Vec3 d = hi - lo; const f32 scale = 1023 / max(1e-6f, max(d.x, max(d.y, d.z)));
    order.resize(n); code.resize(n); for (u32 i = 0; i < n; i++) order[i] = i, code[i] = along(pieces[level[i]].ball.at, lo, scale);
    std::sort(order.begin(), order.end(), [&](u32 a, u32 b) { return code[a] != code[b] ? code[a] < code[b] : a < b; });
    used.assign(n, 0); shares.assign(n, 0); next.clear();
    bool any = false;
    for (u32 s = 0; s < n; s++) {
      if (used[order[s]]) continue;
      group.assign(1, order[s]); used[order[s]] = 1;
      // Always the one that shares the most points with those already chosen: a long common border is one that can go.
      std::vector<u32> seen;
      for (u32 g = 0; group.size() < o.together; g++) {
        if (g < group.size()) { const Piece& p = pieces[level[group[g]]]; for (u32 i = 0; i < p.count; i++) for (u32 k = heads[pointOf[all[p.first + i]]]; k != none; k = chain[k]) if (!used[touch[k]]) { if (!shares[touch[k]]++) seen.push_back(touch[k]); } }
        u32 best = none; for (u32 q : seen) if (!used[q] && (best == none || shares[q] > shares[best] || (shares[q] == shares[best] && q < best))) best = q;
        if (best == none) {
          // Loose parts: the next one along the curve that is still near.
          u32 k = s + 1; const Ball& b = pieces[level[group[0]]].ball;
          for (u32 tries = 0; k < n && tries < 32; k++) if (!used[order[k]]) { tries++; if (length(pieces[level[order[k]]].ball.at - b.at) < 4 * (b.radius + pieces[level[order[k]]].ball.radius)) break; }
          if (k >= n || used[order[k]]) break;
          best = order[k];
        }
        used[best] = 1; group.push_back(best);
      }
      for (u32 q : seen) shares[q] = 0;
      joined.clear(); f32 error = 0; Ball ball = pieces[level[group[0]]].own;
      for (u32 q : group) { const Piece& p = pieces[level[q]]; joined.insert(joined.end(), all.begin() + p.first, all.begin() + p.first + p.count); error = max(error, p.error); ball = join(ball, p.own); }
      // What others use as well has to stay.
      auto mine = [&](u32 q) { return std::find(group.begin(), group.end(), q) != group.end(); };
      for (u32 i : joined) { const u32 at = pointOf[i]; bool held = false; for (u32 k = heads[at]; k != none && !held; k = chain[k]) held = !mine(touch[k]); locked[at] = held; }
      const u32 before = u32(joined.size() / 3);
      made = joined;
      const f32 more = before < 8 ? 0 : simplifier.run(made, before / 2, max(0.f, o.most - error), locked);
      if (made.size() / 3 > before * 5 / 6) { for (u32 q : group) next.push_back(level[q]); continue; } // hardly anything went. Perhaps with other neighbours, one level up
      any = true;
      // The errors of the levels point every way and do not simply add up. Measured on a ball, the root of the
      // squares is what the worst place of the surface really is off, within a third.
      const f32 sum = sqrt(error * error + more * more);
      for (u32 q : group) { Piece& p = pieces[level[q]]; p.up = ball, p.upError = sum; }
      report.worst = max(report.worst, sum);
      cutter.run(made, o.triangles, all, [&](u32 f, u32 c) { const u32 i = add(f, c); pieces[i].own = ball, pieces[i].error = sum; next.push_back(i); });
    }
    if (!any) break;
    report.levels++; level.swap(next);
  }
  // Four at a time. The places that are left over are never drawn.
  out.assign((pieces.size() + 3) / 4, Four{});
  for (usize i = 0; i < out.size() * 4; i++) {
    Four& f = out[i / 4]; const u32 k = i % 4;
    if (i >= pieces.size()) { f.own[k] = kInfinity; f.cone[k] = 1; continue; }
    const Piece& p = pieces[i];
    f.x[k] = p.ball.at.x, f.y[k] = p.ball.at.y, f.z[k] = p.ball.at.z, f.r[k] = p.ball.radius;
    f.ownX[k] = p.own.at.x, f.ownY[k] = p.own.at.y, f.ownZ[k] = p.own.at.z, f.ownR[k] = p.own.radius, f.own[k] = p.error;
    f.upX[k] = p.up.at.x, f.upY[k] = p.up.at.y, f.upZ[k] = p.up.at.z, f.upR[k] = p.up.radius, f.up[k] = p.upError;
    f.wayX[k] = p.way.x, f.wayY[k] = p.way.y, f.wayZ[k] = p.way.z, f.cone[k] = p.cone;
    f.first[k] = p.first, f.count[k] = p.count;
    if (p.upError == kInfinity) report.coarsest += p.count / 3;
  }
  report.pieces = u32(pieces.size()), report.triangles = u32(all.size() / 3);
  return report;
}

Cut choose(Span<const Four> pieces, const Look& l, u32 bytes, i32* starts, i32* counts) {
  Cut cut;
  const F4 ex(l.eye.x), ey(l.eye.y), ez(l.eye.z), fine(l.fine), near(l.near), never(kInfinity);
  F4 px[6], py[6], pz[6], pw[6];
  for (u32 i = 0; i < l.planeCount; i++) px[i] = F4(l.planes[i].x), py[i] = F4(l.planes[i].y), pz[i] = F4(l.planes[i].z), pw[i] = F4(l.planes[i].w);
  i32 end = -1; // where the last range stops, in indices
  for (const Four& f : pieces) {
    const F4 own = F4::load(f.own), up = F4::load(f.up);
    B4 yes;
    if (l.parallel) yes = own <= fine & up > fine;
    else {
      auto small = [&](const f32* x, const f32* y, const f32* z, const f32* r, F4 e) { // e <= fine * the distance to the ball
        const F4 dx = F4::load(x) - ex, dy = F4::load(y) - ey, dz = F4::load(z) - ez;
        return e <= fine * max(near, sqrt(dx * dx + dy * dy + dz * dz) - F4::load(r));
      };
      yes = small(f.ownX, f.ownY, f.ownZ, f.ownR, own) & ~(small(f.upX, f.upY, f.upZ, f.upR, up) & (up < never));
    }
    if (!any(yes)) continue;
    const F4 x = F4::load(f.x), y = F4::load(f.y), z = F4::load(f.z), r = -F4::load(f.r);
    for (u32 i = 0; i < l.planeCount; i++) yes = yes & (px[i] * x + py[i] * y + pz[i] * z + pw[i] >= r);
    if (!l.backs) {
      const F4 wx = F4::load(f.wayX), wy = F4::load(f.wayY), wz = F4::load(f.wayZ), cone = F4::load(f.cone);
      if (l.parallel) yes = yes & ~((wx * ex + wy * ey + wz * ez > cone) & (cone < F4(1.f))); // `eye` is the way of the light
      else {
        const F4 dx = x - ex, dy = y - ey, dz = z - ez;
        yes = yes & ~((dx * wx + dy * wy + dz * wz >= cone * sqrt(dx * dx + dy * dy + dz * dz) - r) & (cone < F4(1.f)));
      }
    }
    for (u32 m = mask(yes); m; m &= m - 1) {
      const u32 k = u32(__builtin_ctz(m)); const i32 first = i32(f.first[k]), n = i32(f.count[k]);
      if (first == end) counts[cut.ranges - 1] += n;
      else starts[cut.ranges] = first * i32(bytes), counts[cut.ranges++] = n;
      end = first + n, cut.triangles += u32(n) / 3, cut.seen++;
    }
  }
  return cut;
}

namespace {
Cut chooseOne(Span<const Four> pieces, const Look& l, u32 bytes, i32* starts, i32* counts, const Mat4* world, const HiZBuffer* hiz) {
  if (!hiz || !hiz->ready() || l.parallel) return choose(pieces, l, bytes, starts, counts);
  Cut cut;
  const F4 ex(l.eye.x), ey(l.eye.y), ez(l.eye.z), fine(l.fine), near(l.near), never(kInfinity);
  F4 px[6], py[6], pz[6], pw[6];
  for (u32 i = 0; i < l.planeCount; i++) px[i] = F4(l.planes[i].x), py[i] = F4(l.planes[i].y), pz[i] = F4(l.planes[i].z), pw[i] = F4(l.planes[i].w);
  f32 worldScale = 1.f;
  if (world) {
    const f32 a = length(world->c[0].xyz()), b = length(world->c[1].xyz()), c = length(world->c[2].xyz());
    worldScale = max(a, max(b, c));
  }
  i32 end = -1;
  for (const Four& f : pieces) {
    const F4 own = F4::load(f.own), up = F4::load(f.up);
    auto small = [&](const f32* x, const f32* y, const f32* z, const f32* r, F4 e) {
      const F4 dx = F4::load(x) - ex, dy = F4::load(y) - ey, dz = F4::load(z) - ez;
      return e <= fine * max(near, sqrt(dx * dx + dy * dy + dz * dz) - F4::load(r));
    };
    B4 yes = small(f.ownX, f.ownY, f.ownZ, f.ownR, own) & ~(small(f.upX, f.upY, f.upZ, f.upR, up) & (up < never));
    if (!any(yes)) continue;
    const F4 x = F4::load(f.x), y = F4::load(f.y), z = F4::load(f.z), r = -F4::load(f.r);
    for (u32 i = 0; i < l.planeCount; i++) yes = yes & (px[i] * x + py[i] * y + pz[i] * z + pw[i] >= r);
    if (!l.backs) {
      const F4 wx = F4::load(f.wayX), wy = F4::load(f.wayY), wz = F4::load(f.wayZ), cone = F4::load(f.cone);
      const F4 dx = x - ex, dy = y - ey, dz = z - ez;
      yes = yes & ~((dx * wx + dy * wy + dz * wz >= cone * sqrt(dx * dx + dy * dy + dz * dz) - r) & (cone < F4(1.f)));
    }
    for (u32 m = mask(yes); m; m &= m - 1u) {
      const u32 k = u32(__builtin_ctz(m));
      Vec3 wc{f.x[k], f.y[k], f.z[k]};
      f32 wr = f.r[k];
      if (world) wc = mulPoint(*world, wc), wr *= worldScale;
      if (hiz->isSphereOccluded(wc, wr)) continue;
      const i32 first = i32(f.first[k]), n = i32(f.count[k]);
      if (first == end) counts[cut.ranges - 1] += n;
      else starts[cut.ranges] = first * i32(bytes), counts[cut.ranges++] = n;
      end = first + n, cut.triangles += u32(n) / 3, cut.seen++;
    }
  }
  return cut;
}
}  // namespace

void chooseBatch(Span<PieceBatchJob> list, const Mat4& view, const Mat4& projection, f32 height, f32 pixels, const HiZBuffer* hiz) {
  if (list.empty()) return;
  const Mat4 both = mul(projection, view);
  const Mat4 back = inverseAffine(view);
  const bool parallel = projection.c[3].w == 1.f;
  const Vec3 eye = parallel ? -back.c[2].xyz() : back.c[3].xyz();
  const bool flipped = dot(cross(view.c[0].xyz(), view.c[1].xyz()), view.c[2].xyz()) < 0.f;
  const f32 baseFine = pixels * 2.f / (projection.c[1].y * height);

  jobs::parallelFor(u32(list.count), 1u, [&](u32 b, u32 e, u32) {
    for (u32 idx = b; idx < e; idx++) {
      PieceBatchJob& job = list[idx];
      if (!job.pieces || !job.fours || !job.starts || !job.counts) {
        job.result = Cut{};
        continue;
      }
      Look l;
      Mat4 clip = both;
      l.eye = eye;
      l.parallel = parallel;
      f32 stretch = 1.f;
      if (job.world) {
        clip = mul(clip, *job.world);
        const Mat4 in = inverseAffine(*job.world);
        l.eye = parallel ? normalize(mulDirection(in, l.eye)) : mulPoint(in, l.eye);
        const f32 ca = length(job.world->c[0].xyz()), cb = length(job.world->c[1].xyz()), cc = length(job.world->c[2].xyz());
        stretch = parallel ? max(ca, max(cb, cc)) : max(ca, max(cb, cc)) / max(1e-6f, min(ca, min(cb, cc)));
      }
      const auto row = [&](u32 i) {
        return Vec4((&clip.c[0].x)[i], (&clip.c[1].x)[i], (&clip.c[2].x)[i], (&clip.c[3].x)[i]);
      };
      const Vec4 rx = row(0), ry = row(1), rz = row(2), rw = row(3);
      l.planes[0] = rw + rx;
      l.planes[1] = rw + rx * -1.f;
      l.planes[2] = rw + ry;
      l.planes[3] = rw + ry * -1.f;
      l.planes[4] = rw + rz * -1.f;
      l.planes[5] = rw + rz;
      for (Vec4& p : l.planes) {
        const f32 n = length(p.xyz());
        p = p * (1.f / max(n, 1e-20f));
        p.w += job.margin;
      }
      l.fine = baseFine / stretch;
      l.near = 1e-3f;
      l.backs = (job.backs != 0u) || flipped;
      const HiZBuffer* jobHiZ = (hiz && (job.flags & 1u)) ? hiz : nullptr;
      job.result = chooseOne({job.pieces, job.fours}, l, job.bytes, job.starts, job.counts, job.world, jobHiZ);
    }
  });
}
} // namespace eq::render
