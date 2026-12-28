// Films cloth that hangs at a mast, once, for all the flags of the game. Hundreds of them can then blow at once and no picture
// pays for more than a look into a table: web/flag-film.ts lays the film out on the graphics card.
//
//   node engine/out/wasm/eq_soft_film.js public/cloth/flags.bin
//
// The file: "FLG1", then as 32 bits each how many reels, pictures of a reel, corners across, corners down; for each reel its pictures
// in a second, its width and its height in metres. Then every corner as four numbers of 16 bits: its place, where 16384 is
// one width of the flag, and which way it faces, in the two bytes of the fourth.
#include "core/containers.h"
#include "soft/cloth.h"
#include <cstdio>
#include <cmath>
#include <iterator>
namespace eq::soft {
namespace {
constexpr int kAcross = 24, kDown = 16, kPictures = 96, kFade = 14;
constexpr int kCornersAcross = kAcross / 2 + 1, kCornersDown = kDown / 2 + 1, kCorners = kCornersAcross * kCornersDown;
struct Reel {
  f32 width, height, speed, rate;
  bool top; // the edge that is held is a crossbar and not a mast: the width of the flag then hangs down
  Fabric cloth;
};
struct Shot {
  Vec3 at[kCorners], up[kCorners];
};
// Of the shots in a long film those two, one reel apart, that are most alike in where the cloth is and where it goes.
int loop(Span<const Shot> film) {
  int best = 0;
  f64 least = 1e30;
  for (int a = 60; a + kPictures + kFade + 1 < int(film.size()); a++) {
    f64 sum = 0;
    const Shot &p = film[usize(a)], &q = film[usize(a + kPictures)], &p1 = film[usize(a + 1)], &q1 = film[usize(a + kPictures + 1)];
    for (int i = 0; i < kCorners; i++) sum += f64(lengthSquared(p.at[i] - q.at[i]) + 6 * lengthSquared((p1.at[i] - p.at[i]) - (q1.at[i] - q.at[i])));
    if (sum < least) least = sum, best = a;
  }
  std::printf("  begins at %d, %.0f mm apart where it closes\n", best, std::sqrt(least / kCorners) * 1000);
  return best;
}
i16 packed(f32 v) { return i16(clamp(v, -1.99f, 1.99f) * 16384.f + (v < 0 ? -.5f : .5f)); }
// A direction as a place on an octahedron that is folded open.
i16 packed(Vec3 n) {
  const f32 l = abs(n.x) + abs(n.y) + abs(n.z);
  f32 a = n.x / l, b = n.y / l;
  if (n.z < 0) {
    const f32 c = (1 - abs(b)) * (a < 0 ? -1.f : 1.f), d = (1 - abs(a)) * (b < 0 ? -1.f : 1.f);
    a = c, b = d;
  }
  const u32 x = u32((a * .5f + .5f) * 255 + .5f), y = u32((b * .5f + .5f) * 255 + .5f);
  return i16(u16(x | y << 8));
}
void film(const Reel& r, int seed, Array<i16>& to) {
  Heap heap(MemTag::Soft, 1 << 20);
  Array<Vec3> at(heap);
  Array<u32> faces(heap);
  Array<u8> held(heap);
  constexpr u32 row = kAcross + 1;
  for (int j = 0; j <= kDown; j++)
    for (int i = 0; i <= kAcross; i++) {
      const f32 u = r.width * f32(i) / kAcross, v = r.height * f32(j) / kDown;
      at.push(r.top ? Vec3(v, -u, 0) : Vec3(u, -v, 0));
      // Tied at both corners and at two or three places between, as a halyard has it. A crossbar goes through a hem.
      held.push(!i && (r.top || j % 8 == 0));
    }
  for (u32 j = 0; j < kDown; j++)
    for (u32 i = 0; i < kAcross; i++) {
      const u32 a = j * row + i;
      const u32 one[] = {a, a + row, a + 1, a + 1, a + row, a + row + 1}, other[] = {a, a + row, a + row + 1, a, a + row + 1, a + 1};
      for (int k = 0; k < 6; k++) faces.push((i + j) & 1 ? one[k] : other[k]);
    }
  Cloth* c = Cloth::make(heap, {at.span(), faces.span(), held.span(), r.cloth});
  Around air;
  air.wind.speed = r.speed, air.wind.seconds = seed * 137.;
  // A crossbar stands across the wind.
  if (r.top) air.wind.way = eq::normalize(Vec3(.35f, 0, 1));
  constexpr int kShots = 1100;
  Array<Shot> shots(heap, kShots);
  Array<Vec3> up(heap);
  for (int i = 0; i < c->corners(); i++) up.push({});
  constexpr int kEach = 4; // steps of the clock for one picture
  for (int k = 0; k < kShots; k++) {
    for (int e = 0; e < kEach; e++) air.wind.seconds += 1. / f64(r.rate * kEach), c->step(1 / (r.rate * kEach), 14, air);
    c->slopes(up.span());
    Shot s;
    for (int j = 0; j < kCornersDown; j++)
      for (int i = 0; i < kCornersAcross; i++) {
        const int from = 2 * j * int(row) + 2 * i;
        s.at[j * kCornersAcross + i] = c->at(from), s.up[j * kCornersAcross + i] = up[usize(from)];
      }
    shots.push(s);
  }
  const int first = loop(shots.span());
  f32 far = 0;
  for (int k = 0; k < kPictures; k++) {
    // The last pictures go over into those before the first one, so that the end meets the beginning.
    const int left = kPictures - k;
    const f32 over = left < kFade ? smoothstep(0.f, 1.f, 1 - f32(left) / kFade) : 0;
    const Shot &a = shots[usize(first + k)], &b = shots[usize(first + k - (over > 0 ? kPictures : 0))];
    for (int i = 0; i < kCorners; i++) {
      const Vec3 p = lerp(a.at[i], b.at[i], over) / r.width, n = eq::normalize(lerp(a.up[i], b.up[i], over), Vec3(0, 0, 1));
      to.push(packed(p.x)), to.push(packed(p.y)), to.push(packed(p.z)), to.push(packed(n));
      far = max(far, r.top ? -p.y : p.x);
    }
  }
  std::printf("  reaches %.2f of its width from the mast, threads give %.1f %%\n", f64(far), f64(c->stretched()) * 100);
  anim::destroy(heap, c);
}
} // namespace
static int films(const char* path) {
  Fabric polyester;
  polyester.weight = .115f, polyester.fold = 6e-6f;
  Fabric heavy; // a banner of printed cloth
  heavy.weight = .15f, heavy.fold = 1e-5f;
  const Reel reels[] = {
      {2.44f, 1.5f, 1.1f, 15, false, polyester},                                            // hardly any air: it hangs and stirs
      {2.44f, 1.5f, 2.4f, 16, false, polyester},                                            // a light breeze: it hangs half and lifts
      {2.44f, 1.5f, 4.0f, 20, false, polyester}, {2.44f, 1.5f, 6.4f, 24, false, polyester}, // a fresh one
      {4.72f, 1.56f, 1.1f, 15, true, heavy},                                                // a long banner on a crossbar
  };
  Heap heap(MemTag::Soft, 1 << 20);
  Array<i16> all(heap);
  int seed = 1;
  for (const Reel& r : reels) std::printf("reel %d, %.1f m/s\n", seed, f64(r.speed)), film(r, seed, all), seed++;
  std::FILE* f = std::fopen(path, "wb");
  if (!f) return 1;
  const u32 head[] = {u32(std::size(reels)), kPictures, kCornersAcross, kCornersDown};
  std::fwrite("FLG1", 1, 4, f), std::fwrite(head, 4, 4, f);
  for (const Reel& r : reels) {
    const f32 is[] = {r.rate, r.width, r.height};
    std::fwrite(is, 4, 3, f);
  }
  std::fwrite(all.data(), 2, all.count(), f);
  std::fclose(f);
  std::printf("%s: %zu bytes\n", path, usize(all.count()) * 2 + 20 + 12 * std::size(reels));
  return 0;
}
} // namespace eq::soft
int main(int n, char** args) { return eq::soft::films(n > 1 ? args[1] : "public/cloth/flags.bin"); }
