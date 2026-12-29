#include "render/floor.h"
#include <cstring>

namespace eq::render {
Floor::Floor(const FloorShape& shape, const f32* shade, f32 wrong) : shape_(shape) {
  EQ_CHECK(shape.across && shape.down, "a floor without squares");
  open_.assign(squares(), 0), used_.assign((shape.across + 1) * (shape.down + 1), 0);
  for (u32 l = 0; l < kLevels; l++) {
    Level& at = levels_[l];
    const u32 size = 1u << l, half = size / 2;
    at.across = (shape.across + size - 1) / size, at.down = (shape.down + size - 1) / size;
    at.even.assign(at.across * at.down, l == 0), at.holes.assign(at.across * at.down, 0);
    if (!l) continue;
    for (u32 b = 0; b < at.down; b++) for (u32 a = 0; a < at.across; a++) {
      const u32 i = a * size, j = b * size;
      if (i + size > shape.across || j + size > shape.down) continue;  // reaches over the rim: its parts are asked
      const f32 middle = shade[corner(i + half, j + half)];
      const f32 at00 = shade[corner(i, j)], at10 = shade[corner(i + size, j)], at01 = shade[corner(i, j + size)], at11 = shade[corner(i + size, j + size)];
      bool even = true;
      for (u32 y = 0; y <= size && even; y++) for (u32 x = 0; x <= size; x++) {
        // The fan has four triangles: which one, and how far from the middle to the rim.
        const f32 u = (f32(x) - f32(half)) / f32(half), v = (f32(y) - f32(half)) / f32(half), far = max(abs(u), abs(v));
        f32 rim = middle;
        if (far > 0) {
          const f32 s = u / far * .5f + .5f, t = v / far * .5f + .5f;
          rim = abs(u) >= abs(v) ? (u > 0 ? lerp(at10, at11, t) : lerp(at00, at01, t)) : v > 0 ? lerp(at01, at11, s) : lerp(at00, at10, s);
        }
        if (abs(lerp(middle, rim, far) - shade[corner(i + x, j + y)]) > wrong) { even = false; break; }
      }
      at.even[b * at.across + a] = even;
    }
  }
  listed_.assign(levels_[kLevels - 1].even.size(), 0);
  // Room for all of it and for the squares round many holes, so that no picture takes memory.
  choose({}, 0);
  leaves_.reserve(min(leaves_.size() * 3 / 2 + 1024, usize(squares()))), out_.reserve(min(out_.size() * 3 / 2 + 6144, usize(squares()) * 6)), stale_ = true;
}

void Floor::hole(u32 square, bool open) {
  if (square >= squares() || bool(open_[square]) == open) return;
  open_[square] = open, stale_ = true;
  const u32 i = square % shape_.across, j = square / shape_.across;
  for (u32 l = 0; l < kLevels; l++) { u16& n = levels_[l].holes[(j >> l) * levels_[l].across + (i >> l)]; n = u16(open ? n + 1 : n - 1); }
}

bool Floor::seen(u32 i, u32 j, u32 size, Span<const Vec4> planes, f32 more) const {
  const f32 w = f32(min(size, shape_.across - i)) * .5f, d = f32(min(size, shape_.down - j)) * .5f;
  const Vec3 middle = shape_.first + shape_.right * (f32(i) + w) + shape_.ahead * (f32(j) + d), side = shape_.right * w, back = shape_.ahead * d;
  for (const Vec4& p : planes) if (dot(p.xyz(), middle) + p.w + abs(dot(p.xyz(), side)) + abs(dot(p.xyz(), back)) + more < 0) return false;
  return true;
}

void Floor::take(u32 level, u32 i, u32 j) {
  if (i >= shape_.across || j >= shape_.down) return;
  const Level& at = levels_[level];
  const u32 n = (j >> level) * at.across + (i >> level), size = 1u << level;
  const bool whole = at.even[n] && !at.holes[n];
  if (whole || !level) {
    // The rim of a hole keeps all its corners as well: what is laid into it was made to fit the net.
    used_[corner(i, j)] = used_[corner(i + size, j)] = used_[corner(i, j + size)] = used_[corner(i + size, j + size)] = 1;
    if (whole) leaves_.push_back({i, j, size});
    return;
  }
  const u32 half = size / 2;
  for (u32 q = 0; q < 4; q++) take(level - 1, i + (q & 1) * half, j + (q >> 1) * half);
}

void Floor::fan(u32 i, u32 j, u32 size) {
  const auto put = [&](u32 a, u32 b, u32 c) { out_.push_back(a), out_.push_back(b), out_.push_back(c); };
  if (size == 1) {
    const u32 a = corner(i, j), b = corner(i, j + 1), c = b + 1, d = a + 1;
    put(a, b, d), put(b, c, d);  // the same two that three.js makes of a square, in the same order
    return;
  }
  // Round the rim the way that is seen from above, one triangle from each used corner to the next.
  const u32 middle = corner(i + size / 2, j + size / 2);
  u32 last = corner(i, j);
  const auto to = [&](u32 c) { if (used_[c]) put(middle, last, c), last = c; };
  for (u32 k = 1; k <= size; k++) to(corner(i, j + k));
  for (u32 k = 1; k <= size; k++) to(corner(i + k, j + size));
  for (u32 k = 1; k <= size; k++) to(corner(i + size, j + size - k));
  for (u32 k = 1; k <= size; k++) to(corner(i + size - k, j));
}

FloorCut Floor::choose(Span<const Vec4> planes, f32 more) {
  constexpr u32 top = kLevels - 1, size = 1u << top;
  const Level& at = levels_[top];
  if (!stale_) for (u32 n = 0; n < listed_.size(); n++) if (!listed_[n] && seen(n % at.across * size, n / at.across * size, size, planes, 0)) { stale_ = true; break; }
  const bool fresh = stale_;
  if (stale_) {
    stale_ = false, leaves_.clear(), out_.clear();
    std::memset(used_.data(), 0, used_.size());
    for (u32 n = 0; n < listed_.size(); n++) {
      const u32 i = n % at.across * size, j = n / at.across * size;
      listed_[n] = seen(i, j, size, planes, more);
      if (listed_[n]) take(top, i, j);
    }
    for (const Leaf& l : leaves_) fan(l.i, l.j, l.size);
    squares_ = u32(leaves_.size());
  }
  return {u32(out_.size()), u32(out_.size() / 3), squares_, fresh};
}
} // namespace eq::render
