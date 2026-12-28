// Lamps for script. A place writes its lamps into `render_lamps_room`, each as nineteen numbers in the order of
// `Lamp`, and gets back where the block for the card begins. web/engine/render/lamps.ts is the other side.
#include "render/lamps.h"
#include <cstdlib>
using namespace eq;
using namespace eq::render;
namespace {
constexpr u32 numbers = 19;
f32* room; u32 roomFor;
struct Place { LampLayout layout; f32* rows; bool used; } places[4];
LampReport last;
f32* soup; u32 soupOf; // what stands in the way of the next place, nine numbers for a triangle
Lamp read(const f32* n) {
  Lamp l;
  l.at = {n[0], n[1], n[2]}; l.to = normalize({n[3], n[4], n[5]}); l.light = {n[6], n[7], n[8]};
  l.inner = n[9]; l.outer = n[10]; l.spill = n[11]; l.range = n[12]; l.size = n[13]; l.tube = {n[14], n[15], n[16]}; l.soft = n[17] > 0;
  return l;
}
}
EQ_EXPORT f32* render_lamps_room(u32 lamps) {
  if (lamps > roomFor) { std::free(room); room = static_cast<f32*>(std::malloc(lamps * numbers * sizeof(f32))); roomFor = lamps; }
  return room;
}
// The numbers that the shader has as constants.
EQ_EXPORT const u32* render_lamps_layout(u32 small) {
  static u32 out[14];
  const LampLayout& l = small ? smallLayout : wideLayout;
  const u32 all[14] = {l.lamps, l.perCell, l.movers, l.cells[0], l.cells[1], l.cells[2], l.corners[0], l.corners[1], l.corners[2], l.lampAt, l.cornerAt, l.cellAt, l.rows, numbers};
  std::memcpy(out, all, sizeof out);
  return out;
}
// Room for the triangles that stand in the way. The next place that is built knows them, and then they are gone.
EQ_EXPORT f32* render_lamps_things(u32 triangles) { std::free(soup); soup = triangles ? static_cast<f32*>(std::malloc(usize(triangles) * 36)) : nullptr; soupOf = triangles; return soup; }
// Answers with a place in the table, from 1. 0: there is none left.
EQ_EXPORT u32 render_lamps_build(u32 lamps, u32 small, f32 x0, f32 y0, f32 z0, f32 x1, f32 y1, f32 z1) {
  for (u32 i = 0; i < 4; i++) {
    Place& p = places[i];
    if (p.used) continue;
    p.layout = small ? smallLayout : wideLayout;
    p.rows = static_cast<f32*>(std::malloc(p.layout.bytes()));
    usize bytes = LampField::scratchFor(p.layout, lamps);
    void* scratch = std::malloc(bytes);
    auto* list = static_cast<Lamp*>(std::malloc(sizeof(Lamp) * max(1u, lamps)));
    for (u32 k = 0; k < lamps; k++) list[k] = read(room + k * numbers);
    Rays things;
    if (soup) { things.build(soup, soupOf); render_lamps_things(0); }
    last = LampField(p.layout, p.rows).build({list, lamps}, {{x0, y0, z0}, {x1, y1, z1}}, scratch, bytes, things.triangles() ? &things : nullptr);
    std::free(list); std::free(scratch);
    p.used = true;
    return i + 1;
  }
  return 0;
}
// For the rest of the engine, engine/render/web/bounced_web.cpp.
namespace eq::render { LampField lampsOfPlace(u32 place) { Place& p = places[place - 1]; return LampField(p.layout, p.rows); } }
EQ_EXPORT f32* render_lamps_rows(u32 place) { return places[place - 1].rows; }
EQ_EXPORT const LampReport* render_lamps_report() { return &last; }
EQ_EXPORT void render_lamps_dim(u32 place, f32 share) { Place& p = places[place - 1]; LampField(p.layout, p.rows).dim(share); }
// The first lamp of the room is the one that moves.
EQ_EXPORT void render_lamps_move(u32 place, u32 slot, u32 on) {
  Place& p = places[place - 1];
  Lamp l; if (on) l = read(room);
  LampField(p.layout, p.rows).move(slot, on ? &l : nullptr);
}
EQ_EXPORT void render_lamps_free(u32 place) { Place& p = places[place - 1]; std::free(p.rows); p.used = false; }
// What the shader has to find, for tests.
EQ_EXPORT const f32* render_lamps_irradiance(u32 place, f32 x, f32 y, f32 z, f32 nx, f32 ny, f32 nz) {
  static f32 out[6];
  Place& p = places[place - 1];
  auto lit = LampField(p.layout, p.rows).irradiance({x, y, z}, {nx, ny, nz});
  out[0] = lit.alone.x; out[1] = lit.alone.y; out[2] = lit.alone.z; out[3] = lit.soft.x; out[4] = lit.soft.y; out[5] = lit.soft.z;
  return out;
}
