#include "anim/clip.h"
#include "core/profile.h"
#include <cstring>

namespace eq::anim {
namespace {
// Twelve bytes and more for what never moves is little, and nobody packs that. Of the four numbers of a turn the
// fourth follows from the other three, if the turn is written on the side where it is above nought.
constexpr int kMostBits = 19;
struct Track {
  f32 from[3], over[3]; // one value: `from` alone
  u32 bits;             // of each of the three, 0 for a track that rests
  u32 first;            // the first bit in a frame
};
struct Tracks {
  Track turn, place, size;
};
f32 fourth(f32 x, f32 y, f32 z) { return sqrt(max(0.f, 1 - x * x - y * y - z * z)); }
Quat upper(Quat q) { return q.w < 0 ? -q : q; }

// Bits come from an address that may be odd. A number has at most 19, so eight bytes always hold it.
EQ_INLINE u32 read(const u8* bits, u64 at, u32 n) {
  u64 w;
  std::memcpy(&w, bits + (at >> 3), 8);
  return u32(w >> (at & 7)) & ((1u << n) - 1);
}
void write(u8* bits, u64 at, u32 n, u32 value) {
  u64 w;
  std::memcpy(&w, bits + (at >> 3), 8);
  w &= ~(u64((1u << n) - 1) << (at & 7)), w |= u64(value) << (at & 7);
  std::memcpy(bits + (at >> 3), &w, 8);
}
EQ_INLINE void three(const Track& t, const u8* bits, u64 frame, f32* to) {
  if (!t.bits) {
    to[0] = t.from[0], to[1] = t.from[1], to[2] = t.from[2];
    return;
  }
  const f32 one = 1 / f32((1u << t.bits) - 1);
  u64 at = frame + t.first;
  for (int k = 0; k < 3; k++, at += t.bits) to[k] = t.from[k] + t.over[k] * (f32(read(bits, at, t.bits)) * one);
}
Transform joint(const Tracks& t, const u8* bits, u64 frame) {
  f32 q[3], p[3], s[3];
  three(t.turn, bits, frame, q), three(t.place, bits, frame, p), three(t.size, bits, frame, s);
  return {{p[0], p[1], p[2]}, eq::normalize(Quat{q[0], q[1], q[2], fourth(q[0], q[1], q[2])}), s[0]};
}
void values(const Transform& t, int track, f32* to) {
  const Quat q = upper(eq::normalize(t.q));
  const Vec3 v = track == 0 ? Vec3(q.x, q.y, q.z) : track == 1 ? t.p : Vec3(t.scale);
  to[0] = v.x, to[1] = v.y, to[2] = v.z;
}
Track& trackOf(Tracks& t, int k) { return k == 0 ? t.turn : k == 1 ? t.place : t.size; }

// What is known while a clip is packed.
struct Packing {
  const Skeleton& s;
  const ClipFrom& from;
  Span<Tracks> track;
  Span<Frame> real, own; // of all frames; of one
  Span<f32> worst;       // of each joint
  int frames;
  f32 reach;
  const Transform& at(int f, int j) const { return from.joints[usize(f * s.count + j)]; }
  // As it comes out again.
  Transform out(int f, int j) const {
    Transform t;
    f32 v[3][3];
    for (int k = 0; k < 3; k++) {
      const Track& r = trackOf(track[usize(j)], k);
      if (!r.bits) {
        std::memcpy(v[k], r.from, 12);
        continue;
      }
      f32 is[3];
      values(at(f, j), k, is);
      const f32 most = f32((1u << r.bits) - 1);
      for (int e = 0; e < 3; e++)
        v[k][e] = r.from[e] + r.over[e] * (floor(eq::saturate(r.over[e] > 0 ? (is[e] - r.from[e]) / r.over[e] : 0) * most + .5f) / most);
    }
    t.q = eq::normalize(Quat{v[0][0], v[0][1], v[0][2], fourth(v[0][0], v[0][1], v[0][2])}), t.p = {v[1][0], v[1][1], v[1][2]}, t.scale = v[2][0];
    return t;
  }
  // How far the skin of each joint gets from where it should be, all through the clip.
  f32 measure() {
    f32 all = 0;
    for (f32& w : worst) w = 0;
    for (int f = 0; f < frames; f++)
      for (int j = 0; j < s.count; j++) {
        const Transform t = out(f, j);
        const Frame m = frameOf(t.q, t.p, t.scale);
        const int up = s.parent[j];
        own[usize(j)] = up < 0 ? m : own[usize(up)] * m;
        const Frame &a = own[usize(j)], &b = real[usize(f * s.count + j)];
        const f32 d = max(distance(a.at + a.x * reach, b.at + b.x * reach),
                          max(distance(a.at + a.y * reach, b.at + b.y * reach), distance(a.at + a.z * reach, b.at + b.z * reach)));
        worst[usize(j)] = max(worst[usize(j)], d), all = max(all, d);
      }
    return all;
  }
};
} // namespace
Clip* pack(Allocator& to, const Skeleton& s, const ClipFrom& from, Exact exact) {
  const usize joints = usize(s.count), frames = joints ? from.joints.size() / joints : 0;
  if (!frames || frames * joints != from.joints.size() || !(from.rate > 0) || (from.loops && frames < 2)) return nullptr;
  for (const Transform& t : from.joints)
    if (!isFinite(t.p) || !isFinite(t.q.x + t.q.y + t.q.z + t.q.w) || !isFinite(t.scale)) return nullptr;
  ScratchScope scratch;
  Packing p{s,
            from,
            scratch.make<Tracks>(joints),
            scratch.make<Frame>(from.joints.size()),
            scratch.make<Frame>(joints),
            scratch.make<f32>(joints),
            int(frames),
            exact.reach};
  // Everything that hangs on a joint moves when it is off, so the farther its chain goes, the more exact it must be.
  Span<f32> chain = scratch.make<f32>(joints);
  for (f32& c : chain) c = exact.reach;
  for (int f = 0; f < p.frames; f++)
    for (int j = 0; j < s.count; j++) {
      const Transform& t = p.at(f, j);
      const Frame m = frameOf(eq::normalize(t.q), t.p, t.scale);
      const int up = s.parent[j];
      p.real[usize(f * s.count + j)] = up < 0 ? m : p.real[usize(f * s.count + up)] * m;
    }
  for (int j = s.count - 1; j > 0; j--)
    if (s.parent[j] >= 0) chain[usize(s.parent[j])] = max(chain[usize(s.parent[j])], chain[usize(j)] + eq::length(p.at(0, j).p));
  // A guess for each track by itself: a tenth of what is allowed for all of them together.
  const f32 each = exact.metres * .1f;
  for (int j = 0; j < s.count; j++)
    for (int k = 0; k < 3; k++) {
      Track& t = trackOf(p.track[usize(j)], k);
      t = {};
      f32 lo[3], hi[3];
      values(p.at(0, j), k, lo), std::memcpy(hi, lo, 12);
      for (int f = 1; f < p.frames; f++) {
        f32 v[3];
        values(p.at(f, j), k, v);
        for (int e = 0; e < 3; e++) lo[e] = min(lo[e], v[e]), hi[e] = max(hi[e], v[e]);
      }
      const f32 arm = k == 1 ? 1 : 2 * chain[usize(j)], most = max(hi[0] - lo[0], max(hi[1] - lo[1], hi[2] - lo[2]));
      for (int e = 0; e < 3; e++) t.from[e] = lo[e], t.over[e] = hi[e] - lo[e];
      if (most * arm <= each) {
        for (int e = 0; e < 3; e++) t.from[e] = (lo[e] + hi[e]) * .5f, t.over[e] = 0;
        continue;
      }
      t.bits = 2;
      while (t.bits < kMostBits && most * arm / f32(1u << t.bits) > each) t.bits++;
    }
  // Then the figure as a whole. Where a joint is off too far, it and those above it get one more bit. Where all is well, the ones
  // that do no harm give theirs back.
  f32 off = p.measure();
  for (int turn = 0; off > exact.metres && turn < 40; turn++) {
    Span<u8> more = scratch.make<u8>(joints);
    std::memset(more.data, 0, joints);
    for (int j = 0; j < s.count; j++)
      if (p.worst[usize(j)] > exact.metres && (s.parent[j] < 0 || p.worst[usize(s.parent[j])] <= exact.metres))
        for (int i = j; i >= 0; i = s.parent[i]) more[usize(i)] = 1;
    for (int j = 0; j < s.count; j++)
      if (more[usize(j)])
        for (int k = 0; k < 3; k++) {
          Track& t = trackOf(p.track[usize(j)], k);
          if (t.over[0] + t.over[1] + t.over[2] > 0) t.bits = min<u32>(kMostBits, t.bits + 1);
        }
    off = p.measure();
  }
  for (int pass = 0; pass < 2; pass++)
    for (int j = s.count - 1; j >= 0; j--)
      for (int k = 0; k < 3; k++) {
        Track& t = trackOf(p.track[usize(j)], k);
        if (t.bits <= 2) continue;
        t.bits--;
        const f32 now = p.measure();
        if (now > exact.metres) t.bits++;
        else off = now;
      }
  off = p.measure();
  u32 bits = 0;
  for (Tracks& r : p.track)
    for (int k = 0; k < 3; k++) {
      Track& t = trackOf(r, k);
      t.first = bits, bits += 3 * t.bits;
    }
  const u32 tracksAt = u32(sizeof(Clip)), markedAt = tracksAt + u32(sizeof(Tracks) * joints),
            bitsAt = markedAt + u32(sizeof(Mark) * from.marks.size());
  const u32 bytes = (bitsAt + u32((u64(bits) * frames + 7) / 8) + 8 + 15) & ~15u; // eight more, for the last read
  u8* at = static_cast<u8*>(to.alloc(bytes, 16));
  std::memset(at, 0, bytes);
  Clip& c = *new (at) Clip{};
  c.magic = Clip::kMagic, c.bytes = bytes, c.frames = u32(frames), c.joints = u32(joints), c.seconds = f32(frames - 1) / from.rate,
  c.loops = from.loops, c.marks = u32(from.marks.size());
  c.frameBits = bits, c.tracks = tracksAt, c.marked = markedAt, c.bits = bitsAt, c.off = off, c.travel = from.travel;
  std::memcpy(at + tracksAt, p.track.data, p.track.bytes());
  if (!from.marks.empty()) std::memcpy(at + markedAt, from.marks.data, from.marks.bytes());
  for (int f = 0; f < p.frames; f++)
    for (int j = 0; j < s.count; j++)
      for (int k = 0; k < 3; k++) {
        const Track& t = trackOf(p.track[usize(j)], k);
        if (!t.bits) continue;
        f32 v[3];
        values(p.at(f, j), k, v);
        for (int e = 0; e < 3; e++) {
          const f32 u = t.over[e] > 0 ? eq::saturate((v[e] - t.from[e]) / t.over[e]) : 0;
          write(at + bitsAt, u64(bits) * u64(f) + t.first + u64(e) * t.bits, t.bits, u32(floor(u * f32((1u << t.bits) - 1) + .5f)));
        }
      }
  return &c;
}
bool isClip(Span<const u8> b, const Skeleton& s) {
  if (b.size() < sizeof(Clip) || (reinterpret_cast<usize>(b.data) & 15)) return false;
  const Clip& c = *reinterpret_cast<const Clip*>(b.data);
  if (c.magic != Clip::kMagic || c.bytes > b.size() || c.joints != u32(s.count) || !c.frames || !(c.seconds >= 0) || c.marks > 4096 ||
      c.frames > 1u << 20)
    return false;
  if (c.tracks != sizeof(Clip) || c.marked != c.tracks + sizeof(Tracks) * c.joints || c.bits != c.marked + sizeof(Mark) * c.marks) return false;
  if (c.frameBits > 9 * kMostBits * c.joints || c.bits + (u64(c.frameBits) * c.frames + 7) / 8 + 8 > c.bytes) return false;
  const Tracks* t = reinterpret_cast<const Tracks*>(b.data + c.tracks);
  for (u32 j = 0; j < c.joints; j++)
    for (const Track* k : {&t[j].turn, &t[j].place, &t[j].size})
      if (k->bits > kMostBits || u64(k->first) + 3 * k->bits > c.frameBits) return false;
  return true;
}
void sample(const Clip& c, f32 seconds, Pose to) {
  const u8* at = reinterpret_cast<const u8*>(&c);
  const Tracks* t = reinterpret_cast<const Tracks*>(at + c.tracks);
  const u8* bits = at + c.bits;
  f32 u = 0;
  if (c.seconds > 0) u = c.loops ? seconds / c.seconds - floor(seconds / c.seconds) : eq::saturate(seconds / c.seconds);
  u *= f32(c.frames - 1);
  const u32 a = min(u32(u), c.frames - 1), b = min(a + 1, c.frames - 1);
  const u64 first = u64(a) * c.frameBits, second = u64(b) * c.frameBits;
  const F4 f(u - f32(a));
  for (int k = 0; k < to.blocks; k++) {
    Joint4 x = {V3x4::zero(), Q4::none(), F4(1.f)}, y = x;
    for (u32 i = 0, j = u32(4 * k); i < 4 && j < c.joints; i++, j++) {
      const Transform p = joint(t[j], bits, first);
      setLane(x, int(i), p), setLane(y, int(i), a == b ? p : joint(t[j], bits, second));
    }
    to.joint[k] = mix(x, y, f);
  }
}
int marksBetween(const Clip& c, f32 from, f32 to, Span<Mark> found) {
  const Mark* m = reinterpret_cast<const Mark*>(reinterpret_cast<const u8*>(&c) + c.marked);
  int n = 0;
  const f32 whole = c.loops && c.seconds > 0 ? c.seconds : 0;
  const f32 back = whole > 0 ? floor(from / whole) * whole : 0;
  from -= back, to -= back;
  for (f32 lap = 0; lap <= to && n < int(found.size()); lap += whole) {
    for (u32 i = 0; i < c.marks && n < int(found.size()); i++)
      if (m[i].at + lap > from && m[i].at + lap <= to) found[usize(n++)] = {m[i].name, m[i].at + lap + back};
    if (!(whole > 0)) break;
  }
  return n;
}
} // namespace eq::anim
