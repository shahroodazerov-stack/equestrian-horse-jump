#include "render/simplify.h"
#include <algorithm>

namespace eq::render {
namespace {
constexpr u32 none = ~0u;
enum Kind : u8 { Inside, Rim, Seam, Fixed };
u32 bits(f32 v) { if (v == 0) v = 0; u32 b; std::memcpy(&b, &v, 4); return b; } // both zeros are one
struct D3 { f64 x, y, z; };
D3 d3(Vec3 v) { return {v.x, v.y, v.z}; }
D3 operator-(D3 a, D3 b) { return {a.x - b.x, a.y - b.y, a.z - b.z}; }
D3 cross(D3 a, D3 b) { return {a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x}; }
f64 dot(D3 a, D3 b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
} // namespace

void weld(const MeshView& mesh, std::vector<u32>& pointOf) {
  pointOf.resize(mesh.vertices);
  u32 size = 16;
  while (size < mesh.vertices * 2) size *= 2;
  std::vector<u32> table(size, none);
  for (u32 i = 0; i < mesh.vertices; i++) {
    const f32* p = mesh.positions + 3 * i;
    u32 h = bits(p[0]) * 73856093u ^ bits(p[1]) * 19349663u ^ bits(p[2]) * 83492791u;
    h ^= h >> 15; h *= 0x85ebca6bu; h ^= h >> 13;
    for (u32 at = h & (size - 1);; at = (at + 1) & (size - 1)) {
      if (table[at] == none) { table[at] = i; pointOf[i] = i; break; }
      const f32* q = mesh.positions + 3 * table[at];
      if (p[0] == q[0] && p[1] == q[1] && p[2] == q[2]) { pointOf[i] = table[at]; break; }
    }
  }
}

void same(const MeshView& mesh, std::vector<u32>& of) {
  of.resize(mesh.vertices);
  u32 size = 16;
  while (size < mesh.vertices * 2) size *= 2;
  std::vector<u32> table(size, none);
  struct Row { const f32* at; u32 n; } rows[4] = {{mesh.positions, 3}, {mesh.normals, 3}, {mesh.uvs, 2}, {mesh.more, mesh.extras}};
  for (u32 i = 0; i < mesh.vertices; i++) {
    u32 h = 2166136261u;
    for (const Row& r : rows) if (r.at) for (u32 k = 0; k < r.n; k++) h = (h ^ bits(r.at[r.n * i + k])) * 16777619u, h ^= h >> 13;
    for (u32 at = h & (size - 1);; at = (at + 1) & (size - 1)) {
      if (table[at] == none) { table[at] = i; of[i] = i; break; }
      const u32 j = table[at]; bool equal = true;
      for (const Row& r : rows) if (r.at) for (u32 k = 0; k < r.n && equal; k++) equal = r.at[r.n * i + k] == r.at[r.n * j + k];
      if (equal) { of[i] = j; break; }
    }
  }
}

void Simplifier::Quadric::add(const Quadric& q) { a += q.a; b += q.b; c += q.c; d += q.d; e += q.e; f += q.f; x += q.x; y += q.y; z += q.z; k += q.k; w += q.w; }

Simplifier::Simplifier(const MeshView& mesh, const std::vector<u32>& pointOf) : mesh_(mesh), pointOf_(pointOf), localWedge_(mesh.vertices, none), localPoint_(mesh.vertices, none) {}

void Simplifier::gather(const std::vector<u32>& indices) {
  for (u32 g : wedgeGlobal_) { localWedge_[g] = none; localPoint_[pointOf_[g]] = none; }
  wedgeGlobal_.clear(); wedgePoint_.clear(); pointGlobal_.clear(); place_.clear(); tris_.clear();
  tris_.reserve(indices.size());
  for (usize i = 0; i + 2 < indices.size(); i += 3) {
    u32 t[3];
    for (u32 k = 0; k < 3; k++) {
      u32 g = indices[i + k], p = pointOf_[g];
      if (localPoint_[p] == none) { localPoint_[p] = u32(pointGlobal_.size()); pointGlobal_.push_back(p); place_.push_back(mesh_.at(p)); }
      if (localWedge_[g] == none) { localWedge_[g] = u32(wedgeGlobal_.size()); wedgeGlobal_.push_back(g); wedgePoint_.push_back(localPoint_[p]); }
      t[k] = localWedge_[g];
    }
    if (wedgePoint_[t[0]] == wedgePoint_[t[1]] || wedgePoint_[t[1]] == wedgePoint_[t[2]] || wedgePoint_[t[2]] == wedgePoint_[t[0]]) continue;
    tris_.insert(tris_.end(), t, t + 3);
  }
  // Everything besides the place, in metres.
  Vec3 lo{kInfinity, kInfinity, kInfinity}, hi = -lo;
  for (Vec3 p : place_) { lo = min(lo, p); hi = max(hi, p); }
  f32 look = place_.empty() ? 0 : .1f * .5f * length(hi - lo), slide = 0;
  if (mesh_.uvs) {
    f64 area = 0, flat = 0;
    for (usize i = 0; i < tris_.size(); i += 3) {
      Vec3 a = place_[wedgePoint_[tris_[i]]], b = place_[wedgePoint_[tris_[i + 1]]] - a, c = place_[wedgePoint_[tris_[i + 2]]] - a;
      const f32 *p = mesh_.uvs + 2 * wedgeGlobal_[tris_[i]], *q = mesh_.uvs + 2 * wedgeGlobal_[tris_[i + 1]], *r = mesh_.uvs + 2 * wedgeGlobal_[tris_[i + 2]];
      area += length(eq::cross(b, c)); flat += abs(f64(q[0] - p[0]) * (r[1] - p[1]) - f64(q[1] - p[1]) * (r[0] - p[0]));
    }
    // A picture that slides is half as easy to see as an edge that moves.
    slide = flat > 1e-12 ? .5f * f32(sqrt(area / flat)) : 0;
  }
  used_ = (mesh_.normals ? 3 : 0) + (mesh_.uvs ? 2 : 0) + mesh_.extras;
  values_.resize(usize(used_) * wedgeGlobal_.size());
  for (usize i = 0; i < wedgeGlobal_.size(); i++) {
    f32* v = values_.data() + i * used_; u32 g = wedgeGlobal_[i];
    if (mesh_.normals) for (u32 k = 0; k < 3; k++) *v++ = look * mesh_.normals[3 * g + k];
    if (mesh_.uvs) for (u32 k = 0; k < 2; k++) *v++ = slide * mesh_.uvs[2 * g + k];
    for (u32 k = 0; k < mesh_.extras; k++) *v++ = look * mesh_.weight[k] * mesh_.more[mesh_.extras * g + k];
  }
}

void Simplifier::link() {
  first_.assign(place_.size() + 1, 0);
  for (u32 w : tris_) first_[wedgePoint_[w] + 1]++;
  for (usize i = 0; i < place_.size(); i++) first_[i + 1] += first_[i];
  around_.resize(tris_.size());
  std::vector<u32>& fill = goes_; // free at this moment
  fill.assign(first_.begin(), first_.end() - 1);
  for (usize i = 0; i < tris_.size(); i++) around_[fill[wedgePoint_[tris_[i]]]++] = u32(i); // the corner, which also names the triangle
}

// What each point may do.
void Simplifier::sort() {
  usize n = place_.size();
  kind_.assign(n, Inside); rim_.assign(2 * n, none);
  for (u32 u = 0; u < n; u++) {
    if (held_[u]) { kind_[u] = Fixed; continue; }
    u32 from = first_[u], to = first_[u + 1], open = 0, seams = 0, wedges = 0, seen[3] = {none, none, none};
    bool wild = false;
    for (u32 i = from; i < to && !wild; i++) {
      u32 c = around_[i], base = c - c % 3, w = tris_[c], next = wedgePoint_[tris_[base + (c + 1) % 3]], last = wedgePoint_[tris_[base + (c + 2) % 3]];
      if (w != seen[0] && w != seen[1]) { if (wedges < 2) seen[wedges] = w; wedges++; }
      // The other side of the way out (u to next) is a triangle that comes in from there, and the same for the way back.
      u32 twins = 0, same = 0, twinWedge = none, back = 0;
      for (u32 j = from; j < to; j++) {
        u32 d = around_[j], b2 = d - d % 3;
        if (wedgePoint_[tris_[b2 + (d + 2) % 3]] == next) { twins++; twinWedge = tris_[d]; }
        if (wedgePoint_[tris_[b2 + (d + 1) % 3]] == next) same++;
        if (wedgePoint_[tris_[b2 + (d + 1) % 3]] == last) back++;
      }
      if (twins > 1 || same > 1) wild = true;
      if (twins == 0) { if (open < 2) rim_[2 * u + open] = next; open++; }
      else if (twinWedge != w) { if (seams < 2) rim_[2 * u + seams] = next; seams++; }
      if (back == 0) { if (open < 2) rim_[2 * u + open] = last; open++; }
    }
    if (wild) kind_[u] = Fixed;
    else if (open) kind_[u] = open == 2 && !seams && wedges == 1 ? Rim : Fixed;
    else if (seams) kind_[u] = seams == 2 && wedges == 2 ? Seam : Fixed;
    else kind_[u] = wedges == 1 ? Inside : Fixed;
  }
}

void Simplifier::measure() {
  planes_.assign(place_.size(), {}); wedgePlanes_.assign(used_ ? wedgeGlobal_.size() : 0, {}); slopes_.assign(usize(used_) * wedgeGlobal_.size(), {});
  auto plane = [](D3 n, D3 on, f64 w) {
    f64 d = -dot(n, on);
    return Quadric{n.x * n.x * w, n.y * n.y * w, n.z * n.z * w, n.x * n.y * w, n.x * n.z * w, n.y * n.z * w, n.x * d * w, n.y * d * w, n.z * d * w, d * d * w, w};
  };
  for (usize i = 0; i < tris_.size(); i += 3) {
    u32 w[3] = {tris_[i], tris_[i + 1], tris_[i + 2]}, p[3] = {wedgePoint_[w[0]], wedgePoint_[w[1]], wedgePoint_[w[2]]};
    D3 a = d3(place_[p[0]]), b = d3(place_[p[1]]), c = d3(place_[p[2]]), u = b - a, v = c - a, n = cross(u, v);
    f64 area = sqrt(dot(n, n));
    if (area <= 1e-20) continue;
    n = {n.x / area, n.y / area, n.z / area};
    Quadric q = plane(n, a, area);
    for (u32 k = 0; k < 3; k++) planes_[p[k]].add(q);
    // An open edge and a seam get a wall of their own, or a rim could move inwards within its plane for nothing.
    for (u32 k = 0; k < 3; k++) {
      u32 s = p[k], t = p[(k + 1) % 3];
      auto along = [&](u32 x, u32 y) { return (kind_[x] == Rim || kind_[x] == Seam) && (rim_[2 * x] == y || rim_[2 * x + 1] == y); };
      if (!along(s, t) && !along(t, s)) continue;
      D3 e = d3(place_[t]) - d3(place_[s]), side = cross(e, n);
      f64 l = sqrt(dot(side, side)); if (l <= 1e-20) continue;
      Quadric wall = plane({side.x / l, side.y / l, side.z / l}, d3(place_[s]), l * l);
      wall.w = 0; // a wall is no surface, and must not make the mean smaller
      planes_[s].add(wall); planes_[t].add(wall);
    }
    if (!used_) continue;
    // How each value climbs across the triangle.
    f64 d00 = dot(u, u), d01 = dot(u, v), d11 = dot(v, v), den = d00 * d11 - d01 * d01;
    if (den <= 1e-30) continue;
    D3 gu{(d11 * u.x - d01 * v.x) / den, (d11 * u.y - d01 * v.y) / den, (d11 * u.z - d01 * v.z) / den}, gv{(d00 * v.x - d01 * u.x) / den, (d00 * v.y - d01 * u.y) / den, (d00 * v.z - d01 * u.z) / den};
    Quadric all; Slope slope[most_];
    for (u32 k = 0; k < used_; k++) {
      f64 va = values_[usize(w[0]) * used_ + k], du = values_[usize(w[1]) * used_ + k] - va, dv = values_[usize(w[2]) * used_ + k] - va;
      D3 g{gu.x * du + gv.x * dv, gu.y * du + gv.y * dv, gu.z * du + gv.z * dv}; f64 k0 = va - dot(g, a);
      all.a += g.x * g.x * area; all.b += g.y * g.y * area; all.c += g.z * g.z * area; all.d += g.x * g.y * area; all.e += g.x * g.z * area; all.f += g.y * g.z * area;
      all.x += g.x * k0 * area; all.y += g.y * k0 * area; all.z += g.z * k0 * area; all.k += k0 * k0 * area;
      slope[k] = {g.x * area, g.y * area, g.z * area, k0 * area};
    }
    all.w = area;
    for (u32 c2 = 0; c2 < 3; c2++) {
      wedgePlanes_[w[c2]].add(all);
      for (u32 k = 0; k < used_; k++) { Slope& s = slopes_[usize(w[c2]) * used_ + k]; s.x += slope[k].x; s.y += slope[k].y; s.z += slope[k].z; s.k += slope[k].k; }
    }
  }
}

// Whether u may go onto v, and which wedge of u becomes which of v.
bool Simplifier::may(u32 u, u32 v, u32 (&wedges)[2][2], u32& count) const {
  u8 kind = kind_[u];
  if (kind == Fixed) return false;
  if (kind != Inside && rim_[2 * u] != v && rim_[2 * u + 1] != v) return false;
  count = 0;
  u32 shared = 0;
  for (u32 i = first_[u]; i < first_[u + 1]; i++) {
    u32 c = around_[i], base = c - c % 3, x = tris_[base + (c + 1) % 3], y = tris_[base + (c + 2) % 3], hit = wedgePoint_[x] == v ? x : wedgePoint_[y] == v ? y : none;
    if (hit == none) continue;
    shared++;
    u32 k = 0;
    for (; k < count; k++) if (wedges[k][0] == tris_[c]) { if (wedges[k][1] != hit) return false; break; }
    if (k == count) { if (count == 2) return false; wedges[count][0] = tris_[c]; wedges[count][1] = hit; count++; }
  }
  if (count != (kind == Seam ? 2u : 1u) || shared != (kind == Rim ? 1u : 2u)) return false;
  // Neighbours of both, other than across the triangles between them, would be pinched together.
  u32 common = 0;
  for (u32 i = first_[u]; i < first_[u + 1]; i++) {
    u32 c = around_[i], base = c - c % 3;
    for (u32 k = 1; k < 3; k++) {
      u32 p = wedgePoint_[tris_[base + (c + k) % 3]];
      if (p == v) continue;
      bool before = false;
      for (u32 j = first_[u]; j < i && !before; j++) { u32 d = around_[j], b2 = d - d % 3; before = wedgePoint_[tris_[b2 + (d + 1) % 3]] == p || wedgePoint_[tris_[b2 + (d + 2) % 3]] == p; }
      if (k == 2 && wedgePoint_[tris_[base + (c + 1) % 3]] == p) before = true;
      if (before) continue;
      for (u32 j = first_[v]; j < first_[v + 1]; j++) { u32 d = around_[j], b2 = d - d % 3; if (wedgePoint_[tris_[b2 + (d + 1) % 3]] == p || wedgePoint_[tris_[b2 + (d + 2) % 3]] == p) { common++; break; } }
    }
  }
  return common == shared;
}

f64 Simplifier::costOf(u32 u, u32 v, const u32 (&wedges)[2][2], u32 count) const {
  Vec3 p = place_[v];
  f64 x = p.x, y = p.y, z = p.z;
  auto at = [&](const Quadric& q) { return q.a * x * x + q.b * y * y + q.c * z * z + 2 * (q.d * x * y + q.e * x * z + q.f * y * z + q.x * x + q.y * y + q.z * z) + q.k; };
  const Quadric& q = planes_[u];
  f64 sum = max(0., at(q)) / max(q.w, 1e-20);
  if (!used_) return sum;
  f64 more = 0, weight = 0;
  for (u32 i = 0; i < count; i++) {
    u32 from = wedges[i][0], to = wedges[i][1]; const Quadric& a = wedgePlanes_[from];
    f64 e = at(a);
    for (u32 k = 0; k < used_; k++) { f64 value = values_[usize(to) * used_ + k]; const Slope& s = slopes_[usize(from) * used_ + k]; e += value * value * a.w - 2 * value * (s.x * x + s.y * y + s.z * z + s.k); }
    more += max(0., e); weight += a.w;
  }
  return sum + more / max(weight, 1e-20);
}

bool Simplifier::flips(u32 u, u32 v) const {
  for (u32 i = first_[u]; i < first_[u + 1]; i++) {
    u32 c = around_[i], base = c - c % 3, b = wedgePoint_[tris_[base + (c + 1) % 3]], d = wedgePoint_[tris_[base + (c + 2) % 3]];
    if (b == v || d == v) continue;
    Vec3 e = place_[d] - place_[b], was = eq::cross(e, place_[u] - place_[b]), is = eq::cross(e, place_[v] - place_[b]);
    if (eq::dot(was, is) <= .25f * length(was) * length(is)) return true;
  }
  return false;
}

// Bolts, leaves and slats that are smaller than the error is wide, the smallest first.
f32 Simplifier::dropLoose(u32 target, f32 most) {
  std::vector<u32>& root = goes_;
  root.resize(place_.size());
  for (u32 i = 0; i < root.size(); i++) root[i] = i;
  auto find = [&](u32 i) { while (root[i] != i) i = root[i] = root[root[i]]; return i; };
  for (usize i = 0; i < tris_.size(); i += 3) { u32 a = find(wedgePoint_[tris_[i]]); root[find(wedgePoint_[tris_[i + 1]])] = a; root[find(wedgePoint_[tris_[i + 2]])] = find(a); }
  struct Part { Vec3 lo{kInfinity, kInfinity, kInfinity}, hi{-kInfinity, -kInfinity, -kInfinity}; u32 tris = 0; bool held = false, gone = false; f32 size = 0; };
  std::vector<Part> parts(place_.size());
  for (usize i = 0; i < tris_.size(); i += 3) {
    Part& q = parts[find(wedgePoint_[tris_[i]])]; q.tris++;
    for (u32 k = 0; k < 3; k++) { u32 p = wedgePoint_[tris_[i + k]]; q.lo = min(q.lo, place_[p]); q.hi = max(q.hi, place_[p]); q.held |= held_[p] != 0; }
  }
  std::vector<u32> order;
  for (u32 i = 0; i < parts.size(); i++) if (parts[i].tris && !parts[i].held) { parts[i].size = length(parts[i].hi - parts[i].lo); if (parts[i].size <= most) order.push_back(i); }
  std::sort(order.begin(), order.end(), [&](u32 a, u32 b) { return parts[a].size != parts[b].size ? parts[a].size < parts[b].size : a < b; });
  usize count = tris_.size() / 3; f32 error = 0;
  for (u32 i : order) { if (count <= target) break; parts[i].gone = true; count -= parts[i].tris; error = parts[i].size; }
  usize out = 0;
  for (usize i = 0; i < tris_.size(); i += 3) if (!parts[find(wedgePoint_[tris_[i]])].gone) { for (u32 k = 0; k < 3; k++) tris_[out + k] = tris_[i + k]; out += 3; }
  tris_.resize(out);
  return error;
}

f32 Simplifier::run(std::vector<u32>& indices, u32 target, f32 most, const std::vector<u8>& locked) {
  gather(indices);
  held_.resize(place_.size());
  for (usize i = 0; i < place_.size(); i++) held_[i] = locked[pointGlobal_[i]];
  f64 worst = 0, limit = f64(most) * most;
  link(); sort(); measure();
  for (u32 pass = 0; tris_.size() / 3 > target && pass < 48; pass++) {
    if (pass) { link(); sort(); }
    moves_.clear();
    for (usize i = 0; i < tris_.size(); i++) {
      u32 base = u32(i - i % 3), u = wedgePoint_[tris_[i]], v = wedgePoint_[tris_[base + (i + 1) % 3]];
      // Each edge between two triangles is met from both sides, an open one only once.
      bool lone = kind_[u] == Rim && kind_[v] != Inside;
      for (u32 way = 0; way < 2; way++) {
        u32 a = way ? v : u, b = way ? u : v;
        if (way && !lone) break;
        u32 w[2][2], n;
        if (!may(a, b, w, n)) continue;
        f64 cost = costOf(a, b, w, n);
        if (cost <= limit) moves_.push_back({a, b, f32(cost)});
      }
    }
    if (moves_.empty()) break;
    std::sort(moves_.begin(), moves_.end(), [](const Move& a, const Move& b) { return a.error != b.error ? a.error < b.error : a.from != b.from ? a.from < b.from : a.to < b.to; });
    touched_.assign(place_.size(), 0);
    goes_.resize(wedgeGlobal_.size());
    for (u32 i = 0; i < goes_.size(); i++) goes_[i] = i;
    usize wanted = tris_.size() / 3 - target, gone = 0, done = 0;
    // Not much worse than what half of the wanted moves would cost: dearer ones wait, they may have a cheaper neighbour next time.
    f32 enough = moves_[min(moves_.size() - 1, wanted / 2)].error * 1.5f + 1e-20f;
    for (const Move& m : moves_) {
      if (gone >= wanted || (m.error > enough && done)) break;
      if (touched_[m.from] || touched_[m.to]) continue;
      u32 w[2][2], n;
      if (!may(m.from, m.to, w, n) || flips(m.from, m.to)) continue;
      for (u32 k = 0; k < n; k++) {
        goes_[w[k][0]] = w[k][1];
        if (used_) {
          wedgePlanes_[w[k][1]].add(wedgePlanes_[w[k][0]]);
          for (u32 q = 0; q < used_; q++) { Slope &s = slopes_[usize(w[k][1]) * used_ + q], &f = slopes_[usize(w[k][0]) * used_ + q]; s.x += f.x; s.y += f.y; s.z += f.z; s.k += f.k; }
        }
      }
      planes_[m.to].add(planes_[m.from]);
      // What stands round them has changed. It waits for the next pass.
      for (u32 i = first_[m.from]; i < first_[m.from + 1]; i++) { u32 base = around_[i] - around_[i] % 3; for (u32 k = 0; k < 3; k++) touched_[wedgePoint_[tris_[base + k]]] = 1; }
      worst = max(worst, f64(m.error));
      gone += kind_[m.from] == Rim ? 1 : 2; done++;
    }
    if (!done) break;
    usize out = 0;
    for (usize i = 0; i < tris_.size(); i += 3) {
      u32 a = goes_[tris_[i]], b = goes_[tris_[i + 1]], c = goes_[tris_[i + 2]];
      if (wedgePoint_[a] == wedgePoint_[b] || wedgePoint_[b] == wedgePoint_[c] || wedgePoint_[c] == wedgePoint_[a]) continue;
      tris_[out] = a; tris_[out + 1] = b; tris_[out + 2] = c; out += 3;
    }
    tris_.resize(out);
  }
  f32 error = f32(sqrt(worst));
  if (prune && tris_.size() / 3 > target) error = max(error, dropLoose(target, most));
  indices.resize(tris_.size());
  for (usize i = 0; i < tris_.size(); i++) indices[i] = wedgeGlobal_[tris_[i]];
  return error;
}
} // namespace eq::render
