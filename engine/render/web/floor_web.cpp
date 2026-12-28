// The floor of a ring, for script (web/engine/render/floor.ts).
#include "render/floor.h"
#include "core/profile.h"
using namespace eq;
using namespace eq::render;
namespace { struct { const u32* list; FloorCut cut; } answer; }
// Three times three numbers: the first corner, the way to the right and the way ahead.
EQ_EXPORT Floor* render_floor_make(u32 across, u32 down, const f32* place, const f32* shade, f32 wrong) {
  FloorShape s;
  s.across = across, s.down = down, s.first = {place[0], place[1], place[2]}, s.right = {place[3], place[4], place[5]}, s.ahead = {place[6], place[7], place[8]};
  return new Floor(s, shade, wrong);
}
EQ_EXPORT void render_floor_free(Floor* f) { delete f; }
EQ_EXPORT void render_floor_hole(Floor* f, u32 square, u32 open) { f->hole(square, open != 0); }
EQ_EXPORT const void* render_floor_choose(Floor* f, const Vec4* planes, u32 count, f32 more) {
  EQ_PROFILE("render.floor");
  answer.cut = f->choose({planes, count}, more), answer.list = f->list().data();
  return &answer;
}
