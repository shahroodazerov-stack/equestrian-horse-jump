#include "render/lamps.h"
#include "core/jobs.h"
#include <algorithm>
#include <vector>

namespace eq::render {
namespace {
constexpr f32 fadeWidth = 2.f; // from T to this many times T a lamp goes over from the soft light to its own

f32 share(f32 light, f32 limit) { return limit <= 0 ? 1.f : smoothstep(limit, limit * fadeWidth, light); }

// The nearest point of a box.
Vec3 into(const Aabb& b, Vec3 p) { return max(b.lo, min(b.hi, p)); }

// Never less than what the lamp sends to any point of the cell, and not much more.
f32 mostIn(const Lamp& l, const Aabb& cell) {
  Vec3 mid = (cell.lo + cell.hi) * .5f;
  f32 radius = length(cell.hi - cell.lo) * .5f;
  Vec3 a = l.at - l.tube, b = l.at + l.tube;
  // Distance of the cell from the lamp. For a tube from the ball round the cell to the line.
  f32 near;
  if (dot(l.tube, l.tube) > 0) {
    Vec3 u = b - a;
    f32 t = saturate(dot(mid - a, u) / dot(u, u));
    near = max(0.f, length(mid - a - u * t) - radius);
  } else near = length(into(cell, l.at) - l.at);
  if (near >= l.range) return 0;
  // The smallest angle between the beam and a way into the ball round the cell.
  f32 cone = 1;
  if (l.outer > -1) {
    Vec3 w = mid - l.at;
    f32 d = length(w);
    if (d > radius) {
      f32 c = clamp(dot(w, l.to) / d, -1.f, 1.f), s = radius / d;
      f32 sinC = sqrt(max(0.f, 1 - c * c)), cosS = sqrt(1 - s * s);
      f32 best = c >= cosS ? 1.f : c * cosS + sinC * s; // cos of the difference of the two angles
      f32 t = saturate((best - l.outer) / max(1e-4f, l.inner - l.outer));
      cone = max(t * t, l.spill);
    }
  }
  f32 fade = near / l.range;
  fade = saturate(1 - fade * fade * fade * fade);
  return luminance(l.light) * cone * fade * fade / (near * near + l.size * l.size);
}
} // namespace

Arrival arrives(const Lamp& l, Vec3 p) {
  Vec3 w = l.at - p, way;
  f32 d2 = dot(w, w), strength;
  if (dot(l.tube, l.tube) > 0) {
    // A line of light, summed exactly along its length: from each end the way to it, and what they enclose.
    Vec3 a = w - l.tube, b = w + l.tube, u = b - a;
    f32 la = max(1e-3f, length(a)), lb = max(1e-3f, length(b));
    Vec3 both = a * (1 / la) + b * (1 / lb);
    f32 k = length(both), t = saturate(-dot(a, u) / dot(u, u));
    strength = k / (la * lb + dot(a, b) + 2 * l.size * l.size);
    way = normalize(both);
    Vec3 near = a + u * t;
    d2 = dot(near, near);
  } else {
    strength = 1 / (d2 + l.size * l.size);
    way = normalize(w);
  }
  f32 far = d2 / (l.range * l.range);
  f32 fade = saturate(1 - far * far);
  f32 t = saturate((-dot(way, l.to) - l.outer) / max(1e-4f, l.inner - l.outer));
  f32 cone = l.outer <= -1 ? 1.f : max(t * t, l.spill);
  return {l.light * (cone * fade * fade * strength), way};
}

void LampField::write(u32 index, const Lamp& l) {
  f32* r = row(l_.lampAt + 4 * index);
  f32 scale = l.outer <= -1 ? 0.f : 1.f / max(1e-4f, l.inner - l.outer), offset = l.outer <= -1 ? 1.f : -l.outer * scale;
  r[0] = l.at.x; r[1] = l.at.y; r[2] = l.at.z; r[3] = 1.f / (l.range * l.range);
  r[4] = l.light.x; r[5] = l.light.y; r[6] = l.light.z; r[7] = scale;
  r[8] = l.to.x; r[9] = l.to.y; r[10] = l.to.z; r[11] = offset;
  // Two small numbers in one: hundredths of a metre before the point, the spill behind it.
  r[12] = l.tube.x; r[13] = l.tube.y; r[14] = l.tube.z; r[15] = floor(max(1.f, l.size * 100.f)) + clamp(l.spill, 0.f, .99f);
}

usize LampField::scratchFor(const LampLayout& l, u32 lamps) {
  // What each lamp sends to each corner and at most into each cell, their order, and the threshold.
  return sizeof(f32) * (usize(lamps) * (l.cornerCount() + l.cellCount()) + lamps + l.cornerCount()) + sizeof(u32) * lamps + 64;
}

LampReport LampField::build(Span<const Lamp> lamps, Aabb box, void* scratch, usize scratchBytes, const Rays* things) {
  EQ_CHECK(scratchBytes >= scratchFor(l_, u32(lamps.count)), "lamps: scratch");
  LampReport report;
  report.lamps = u32(lamps.count);
  std::memset(rows_, 0, l_.bytes());
  const u32 corners = l_.cornerCount(), cells = l_.cellCount(), n = u32(lamps.count);
  auto* f = reinterpret_cast<f32*>((reinterpret_cast<uintptr_t>(scratch) + 15) & ~uintptr_t(15));
  f32* atCorner = f; f += usize(n) * corners;
  f32* inCell = f; f += usize(n) * cells;
  f32* weight = f; f += n;
  f32* limit = f; f += corners;
  auto* order = reinterpret_cast<u32*>(f);

  Vec3 size = box.hi - box.lo;
  f32* head = row(0);
  head[0] = box.lo.x; head[1] = box.lo.y; head[2] = box.lo.z; head[3] = n ? 1.f : 0.f;
  for (u32 a = 0; a < 3; a++) head[4 + a] = 1.f / max(1e-3f, size[a]);
  for (u32 i = 0; i < l_.movers; i++) head[8 + i] = 0;

  auto cornerPoint = [&](u32 i) {
    u32 x = i % l_.corners[0], y = i / l_.corners[0] % l_.corners[1], z = i / (l_.corners[0] * l_.corners[1]);
    return Vec3{box.lo.x + size.x * f32(x) / f32(l_.corners[0] - 1), box.lo.y + size.y * f32(y) / f32(l_.corners[1] - 1), box.lo.z + size.z * f32(z) / f32(l_.corners[2] - 1)};
  };
  auto cellBox = [&](u32 i) {
    u32 x = i % l_.cells[0], y = i / l_.cells[0] % l_.cells[1], z = i / (l_.cells[0] * l_.cells[1]);
    Vec3 step{size.x / f32(l_.cells[0]), size.y / f32(l_.cells[1]), size.z / f32(l_.cells[2])};
    Vec3 lo = box.lo + Vec3{f32(x) * step.x, f32(y) * step.y, f32(z) * step.z};
    return Aabb{lo, lo + step};
  };

  jobs::parallelFor(n, 4u, [&](u32 iBegin, u32 iEnd, u32) {
    for (u32 i = iBegin; i < iEnd; i++) {
      f32 sum = 0;
      for (u32 c = 0; c < corners; c++) atCorner[usize(i) * corners + c] = luminance(arrives(lamps[i], cornerPoint(c)).light);
      for (u32 c = 0; c < cells; c++) { f32 v = mostIn(lamps[i], cellBox(c)); inCell[usize(i) * cells + c] = v; sum += v; }
      weight[i] = lamps[i].soft ? -1.f : sum;
    }
  });
  // The table has room for so many. They are those that send the most into the ring as a whole.
  u32 fixed = l_.lamps - l_.movers, alone = 0;
  for (u32 i = 0; i < n; i++) {
    if (weight[i] <= 0) continue;
    u32 at = min(alone, fixed);
    while (at > 0 && weight[order[at - 1]] < weight[i]) { if (at < fixed) order[at] = order[at - 1]; at--; }
    if (at < fixed) order[at] = i;
    if (alone < fixed) alone++;
  }

  // No lamp of its own where it brings less than a hundredth of the light.
  for (u32 c = 0; c < corners; c++) {
    f32 all = 0;
    for (u32 i = 0; i < n; i++) all += atCorner[usize(i) * corners + c];
    limit[c] = max(1e-6f, all * .01f);
  }
  // How far from the corner the points lie that speak for it, below.
  Vec3 step{size.x / f32(l_.corners[0] - 1), size.y / f32(l_.corners[1] - 1), size.z / f32(l_.corners[2] - 1)};
  // A lamp hangs in a housing, and on the floor a point must not meet the floor.
  auto sees = [&](Vec3 p, const Lamp& l) {
    const Vec3 at = p.y < box.lo.y + .1f ? Vec3{p.x, box.lo.y + .1f, p.z} : p;
    if (dot(l.tube, l.tube) <= 0) return things->blocked(at, l.at, .03f, .6f) ? 0.f : 1.f;
    f32 sum = 0; for (f32 k : {-.7f, 0.f, .7f}) sum += things->blocked(at, l.at + l.tube * k, .03f, .6f) ? 0.f : 1 / 3.f;
    return sum;
  };
  if (things) jobs::parallelFor(corners, 16u, [&](u32 cBegin, u32 cEnd, u32) {
    for (u32 c = cBegin; c < cEnd; c++) {
      const Vec3 middle = cornerPoint(c);
      Vec3 look[9]; u32 looks = 0;
      for (u32 v = 0; v < 9; v++) {
        const Vec3 p = middle + Vec3{.45f * step.x * (f32(v % 3) - 1), 0, .45f * step.z * (f32(v / 3) - 1)};
        if (p.x >= box.lo.x && p.x <= box.hi.x && p.z >= box.lo.z && p.z <= box.hi.z && !things->inside(p)) look[looks++] = p;
      }
      if (looks) for (u32 k = 0; k < alone; k++) {
        const f32 here = atCorner[usize(order[k]) * corners + c];
        if (here <= limit[c]) continue;
        f32 open = 0; for (u32 v = 0; v < looks; v++) open += sees(look[v], lamps[order[k]]);
        if (open < .35f * f32(looks)) limit[c] = here * 1.1f;
      }
    }
  });
  // The least threshold in a cell. Between corners it is a straight line along each axis, so the least of a box
  // is at one of the corners of the box, or on a corner plane of the grid inside of it.
  auto cornersRound = [&](u32 cell, u32 lo[3], u32 hi[3]) {
    u32 at[3] = {cell % l_.cells[0], cell / l_.cells[0] % l_.cells[1], cell / (l_.cells[0] * l_.cells[1])};
    for (u32 a = 0; a < 3; a++) {
      f32 k = f32(l_.corners[a] - 1) / f32(l_.cells[a]);
      lo[a] = min(u32(f32(at[a]) * k + 1e-4f), l_.corners[a] - 2);
      hi[a] = max(lo[a] + 1, min(u32(ceil(f32(at[a] + 1) * k - 1e-4f)), l_.corners[a] - 1));
    }
  };
  auto leastLimit = [&](u32 cell) {
    u32 lo[3], hi[3]; cornersRound(cell, lo, hi);
    f32 least = kInfinity;
    for (u32 z = lo[2]; z <= hi[2]; z++) for (u32 y = lo[1]; y <= hi[1]; y++) for (u32 x = lo[0]; x <= hi[0]; x++)
      least = min(least, limit[x + l_.corners[0] * (y + l_.corners[1] * z)]);
    return least;
  };
  for (; report.rounds < 64; report.rounds++) {
    bool full = false;
    for (u32 c = 0; c < cells; c++) {
      f32 least = leastLimit(c);
      // The threshold this cell needs is what the first lamp too many sends into it.
      u32 count = 0;
      f32 top[33];
      for (u32 k = 0; k < alone; k++) {
        f32 v = inCell[usize(order[k]) * cells + c];
        if (v <= least) continue;
        u32 at = min(count, l_.perCell);
        while (at > 0 && top[at - 1] < v) { if (at < l_.perCell + 1) top[at] = top[at - 1]; at--; }
        if (at < l_.perCell + 1) top[at] = v;
        count++;
      }
      if (count <= l_.perCell) continue;
      full = true;
      f32 need = top[l_.perCell] * 1.001f;
      u32 lo[3], hi[3]; cornersRound(c, lo, hi);
      for (u32 z = lo[2]; z <= hi[2]; z++) for (u32 y = lo[1]; y <= hi[1]; y++) for (u32 x = lo[0]; x <= hi[0]; x++) {
        f32& t = limit[x + l_.corners[0] * (y + l_.corners[1] * z)];
        t = max(t, need);
      }
    }
    if (!full) break;
  }

  for (u32 k = 0; k < alone; k++) write(k, lamps[order[k]]);
  auto* list = reinterpret_cast<u8*>(row(l_.cellAt));
  std::memset(list, 255, usize(cells) * l_.perCell);
  u32 sum = 0, seen = 0;
  for (u32 k = 0; k < alone; k++) weight[k] = 0;
  for (u32 c = 0; c < cells; c++) {
    f32 least = leastLimit(c);
    u32 count = 0;
    for (u32 k = 0; k < alone && count < l_.perCell; k++)
      if (inCell[usize(order[k]) * cells + c] > least) { list[c * l_.perCell + count++] = u8(k); weight[k] = 1; }
    sum += count;
    report.most = max(report.most, count);
  }
  for (u32 k = 0; k < alone; k++) if (weight[k] > 0) seen++;
  report.alone = seen;
  report.soft = n - seen;
  report.mean = f32(sum) / f32(cells);

  // The rest of the light at each corner. What a surface gets when it looks along an axis is kept as it is, so a floor
  // and a wall are right, and everything between them is mixed from the three axes nearest to it. With the way of the
  // light times its strength one half of the six is enough: what comes from ahead less what comes from behind is just that.
  //   colour of all the light, threshold | from +x, +y, +z, strength | way of the light times its strength, -
  // weight now says for each lamp whether it has a row, and which.
  for (u32 i = 0; i < n; i++) weight[i] = 0;
  for (u32 k = 0; k < alone; k++) weight[order[k]] = 1;
  // A corner stands for the room round it and not for one point: a narrow beam that passes between four corners would
  // else be missing, and one that ends just before a corner would be counted twice. Each point round it has the say
  // that the straight line between corners gives it. Up and down they stay close: what counts there is the floor.
  for (u32 c = 0; c < corners; c++) row(l_.cornerAt + 3 * c)[3] = limit[c];
  constexpr u32 wide = 5, tall = 3;
  f64 given = 0, arrived = 0;
  std::vector<u32> hidden; // corners that lie within something solid
  ScratchScope sc;
  Span<f64> cornerGiven = sc.make<f64>(corners);
  Span<f64> cornerArrived = sc.make<f64>(corners);
  Span<u8> cornerHidden = sc.make<u8>(corners);
  jobs::parallelFor(corners, 8u, [&](u32 cBegin, u32 cEnd, u32) {
    for (u32 c = cBegin; c < cEnd; c++) {
      Vec3 middle = cornerPoint(c);
      f32* r = row(l_.cornerAt + 3 * c);
      f32 all = 0;
      f64 cGiven = 0, cArrived = 0;
      for (u32 v = 0; v < wide * wide * tall; v++) {
        f32 x = 2 * (f32(v % wide) + .5f) / f32(wide) - 1, z = 2 * (f32(v / wide % wide) + .5f) / f32(wide) - 1, y = .3f * (f32(v / (wide * wide)) - 1);
        Vec3 p = middle + Vec3{x * step.x, y * step.y, z * step.z};
        if (p.x < box.lo.x || p.x > box.hi.x || p.z < box.lo.z || p.z > box.hi.z || p.y < box.lo.y || p.y > box.hi.y) continue;
        if (things && things->inside(p)) continue;
        f32 say = (1 - abs(x)) * (1 - abs(z)) * (1 - abs(y)), here = limitAt(p);
        all += say;
        for (u32 i = 0; i < n; i++) {
          Arrival a = arrives(lamps[i], p);
          f32 rest = say * (weight[i] > 0 ? 1 - share(luminance(a.light), here) : 1.f);
          if (rest <= 0) continue;
          if (things) {
            const f32 whole = luminance(a.light) * rest;
            cGiven += whole; rest *= whole > here * .02f ? sees(p, lamps[i]) : 1.f; cArrived += luminance(a.light) * rest;
            if (rest <= 0) continue;
          }
          f32 e = luminance(a.light) * rest;
          for (u32 q = 0; q < 3; q++) { r[q] += a.light[q] * rest; r[4 + q] += max(0.f, a.way[q]) * e; r[8 + q] += a.way[q] * e; }
          r[7] += e;
        }
      }
      cornerGiven[c] = cGiven;
      cornerArrived[c] = cArrived;
      if (all <= 0) { cornerHidden[c] = 1; continue; }
      for (u32 q = 0; q < 12; q++) if (q != 3) r[q] /= all;
    }
  });
  for (u32 c = 0; c < corners; c++) {
    given += cornerGiven[c];
    arrived += cornerArrived[c];
    if (cornerHidden[c]) hidden.push_back(c);
  }
  if (given > 0) report.open = f32(arrived / given);
  // What lies just before a wall reads the corner behind it too: that one says what its neighbours in the open say.
  while (!hidden.empty() && hidden.size() < corners) {
    std::vector<u32> rest; std::vector<f32> found;
    for (u32 c : hidden) {
      const i32 at[3] = {i32(c % l_.corners[0]), i32(c / l_.corners[0] % l_.corners[1]), i32(c / (l_.corners[0] * l_.corners[1]))};
      f32 near6[12] = {}; u32 n6 = 0;
      for (u32 a = 0; a < 3; a++) for (i32 way : {-1, 1}) {
        i32 to[3] = {at[0], at[1], at[2]}; to[a] += way;
        if (to[a] < 0 || to[a] >= i32(l_.corners[a])) continue;
        const u32 other = u32(to[0]) + l_.corners[0] * (u32(to[1]) + l_.corners[1] * u32(to[2]));
        if (std::binary_search(hidden.begin(), hidden.end(), other)) continue;
        const f32* r = row(l_.cornerAt + 3 * other); for (u32 q = 0; q < 12; q++) near6[q] += r[q]; n6++;
      }
      if (!n6) { rest.push_back(c); continue; }
      found.push_back(f32(c)); for (f32 v : near6) found.push_back(v / f32(n6));
    }
    if (found.empty()) break;
    for (usize i = 0; i < found.size(); i += 13) { f32* r = row(l_.cornerAt + 3 * u32(found[i])); for (u32 q = 0; q < 12; q++) if (q != 3) r[q] = found[i + 1 + q]; }
    hidden.swap(rest);
  }
  dim(1);
  return report;
}

void LampField::move(u32 slot, const Lamp* lamp) {
  EQ_ASSERT(slot < l_.movers, "lamps: slot");
  row(2)[slot] = lamp ? 1.f : 0.f;
  if (lamp) { write(l_.lamps - l_.movers + slot, *lamp); row(0)[3] = 1; }
}
void LampField::dim(f32 share_) { row(1)[3] = share_; }

namespace {
struct Corner { u32 at; f32 share; };
void around(const LampLayout& l, const f32* head, Vec3 p, Corner out[8]) {
  u32 at[3]; f32 k[3];
  for (u32 a = 0; a < 3; a++) {
    f32 u = saturate((p[a] - head[a]) * head[4 + a]) * f32(l.corners[a] - 1);
    at[a] = min(u32(u), l.corners[a] - 2);
    k[a] = u - f32(at[a]);
  }
  for (u32 i = 0; i < 8; i++) {
    u32 x = i & 1, y = i >> 1 & 1, z = i >> 2;
    out[i] = {at[0] + x + l.corners[0] * (at[1] + y + l.corners[1] * (at[2] + z)), (x ? k[0] : 1 - k[0]) * (y ? k[1] : 1 - k[1]) * (z ? k[2] : 1 - k[2])};
  }
}
} // namespace

f32 LampField::limitAt(Vec3 p) const {
  Corner c[8]; around(l_, row(0), p, c);
  f32 sum = 0;
  for (const Corner& q : c) sum += q.share * row(l_.cornerAt + 3 * q.at)[3];
  return sum;
}
u32 LampField::cellAt(Vec3 p) const {
  const f32* head = row(0);
  u32 at[3];
  for (u32 a = 0; a < 3; a++) at[a] = min(u32(saturate((p[a] - head[a]) * head[4 + a]) * f32(l_.cells[a])), l_.cells[a] - 1);
  return at[0] + l_.cells[0] * (at[1] + l_.cells[1] * at[2]);
}
Span<const u8> LampField::lampsIn(u32 cell) const {
  const u8* list = reinterpret_cast<const u8*>(row(l_.cellAt)) + cell * l_.perCell;
  u32 n = 0;
  while (n < l_.perCell && list[n] != 255) n++;
  return {list, n};
}

LampField::Lit LampField::irradiance(Vec3 p, Vec3 n) const {
  Lit out;
  const f32* head = row(0);
  if (head[3] <= 0) return out;
  f32 limit = limitAt(p), dimmed = head[7];
  auto one = [&](u32 index, bool faded) {
    const f32* r = row(l_.lampAt + 4 * index);
    Lamp l;
    l.at = {r[0], r[1], r[2]}; l.range = 1.f / sqrt(r[3]); l.light = {r[4], r[5], r[6]};
    l.to = {r[8], r[9], r[10]}; l.tube = {r[12], r[13], r[14]};
    l.size = floor(r[15]) * .01f; l.spill = r[15] - floor(r[15]);
    if (r[7] > 0) { l.outer = -r[11] / r[7]; l.inner = l.outer + 1.f / r[7]; }
    Arrival a = arrives(l, p);
    f32 k = faded ? share(luminance(a.light), limit) * dimmed : 1.f;
    out.alone += a.light * (k * max(0.f, dot(n, a.way)));
  };
  for (u8 i : lampsIn(cellAt(p))) one(i, true);
  for (u32 i = 0; i < l_.movers; i++) if (head[8 + i] > 0) one(l_.lamps - l_.movers + i, false);

  Corner c[8]; around(l_, head, p, c);
  Vec3 colour, ahead, way;
  f32 all = 0;
  for (const Corner& q : c) {
    const f32* r = row(l_.cornerAt + 3 * q.at);
    colour += Vec3{r[0], r[1], r[2]} * q.share; ahead += Vec3{r[4], r[5], r[6]} * q.share; way += Vec3{r[8], r[9], r[10]} * q.share;
    all += r[7] * q.share;
  }
  if (all <= 0) return out;
  f32 e = 0;
  for (u32 a = 0; a < 3; a++) e += n[a] * n[a] * max(0.f, n[a] < 0 ? ahead[a] - way[a] : ahead[a]);
  // Never less than the light gives as a whole: a surface that looks along none of the axes would lose a third.
  e = max(e, dot(n, way));
  out.soft = colour * (e * dimmed / all);
  return out;
}
} // namespace eq::render
