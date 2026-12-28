// The light that comes back, for script: web/engine/render/bounced.ts. Its triangles, surfaces, sky and lamps are written into rooms
// that are asked for one after the other, and gone once the light stands.
#include "render/bounced.h"
#include <cstdlib>
using namespace eq;
using namespace eq::render;
namespace eq::render { LampField lampsOfPlace(u32 place); }
namespace {
f32* rooms[4]; u32 sizes[4]; // corners, surfaces, sky, beams
u16* rows;
constexpr u32 each[4] = {9, 4, 3, 7};
}
EQ_EXPORT f32* render_bounced_room(u32 kind, u32 count) {
  std::free(rooms[kind]); rooms[kind] = count ? static_cast<f32*>(std::malloc(usize(count) * each[kind] * sizeof(f32))) : nullptr; sizes[kind] = count;
  return rooms[kind];
}
// Twenty numbers: the first point, metres between two, how many each way, height; the colour of the ring and of what lies around it; half the size of
// the ring; rays and bounces. `lamps` is a place of render_lamps_build, or 0. The answer: where the rows lie, how many numbers, then the report.
EQ_EXPORT const u32* render_bounced_build(const f32* n, u32 lamps) {
  Around a;
  a.lo = {n[0], n[1], n[2]}; a.step = n[3]; a.nx = u32(n[4]); a.ny = u32(n[5]); a.nz = u32(n[6]); a.high = n[7];
  a.ground = {n[8], n[9], n[10]}; a.beyond = {n[11], n[12], n[13]}; a.ring = {n[14], n[15]}; a.rays = u32(n[16]); a.bounces = u32(n[17]); a.skyWide = u32(n[18]); a.skyTall = u32(n[19]);
  if (sizes[2] == a.skyWide * a.skyTall) a.sky = rooms[2];
  std::vector<Beam> beams;
  for (u32 i = 0; i < sizes[3]; i++) { const f32* b = rooms[3] + 7 * i; beams.push_back({normalize({b[0], b[1], b[2]}), {b[3], b[4], b[5]}, b[6] > 0 ? b[6] : kInfinity}); }
  a.beams = {beams.data(), u32(beams.size())};
  LampField field = lamps ? lampsOfPlace(lamps) : LampField(smallLayout, nullptr);
  if (lamps) a.lamps = &field;
  std::vector<Surface> surfaces(sizes[1]);
  for (u32 i = 0; i < sizes[1]; i++) { const f32* s = rooms[1] + 4 * i; surfaces[i] = {{s[0], s[1], s[2]}, s[3]}; }
  static u32 out[2 + sizeof(BouncedReport) / 4];
  {
    Rays things; things.build(rooms[0], min(sizes[0], sizes[1]));
    Bounced b; b.build(things, {surfaces.data(), u32(surfaces.size())}, a);
    out[1] = b.report().points * 12; std::free(rows); rows = static_cast<u16*>(std::malloc(usize(out[1]) * 2)); b.pack(rows);
    std::memcpy(out + 2, &b.report(), sizeof(BouncedReport));
  }
  for (u32 k = 0; k < 4; k++) render_bounced_room(k, 0);
  out[0] = u32(reinterpret_cast<usize>(rows));
  return out;
}
