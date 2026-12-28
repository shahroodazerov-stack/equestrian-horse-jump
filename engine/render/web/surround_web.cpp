// The light of a place for script, web/light/bounce.ts.
#include "render/surround.h"
#include "core/profile.h"
using namespace eq;
using namespace eq::render;
static Surround held;
static Vec3 answer[9];
// Both pictures, one behind the other.
EQ_EXPORT f32* render_surround_room() { return held.room[0]; }
EQ_EXPORT const Vec3* render_surround(f32 ex, f32 ey, f32 ez, f32 hx, f32 hy, f32 hz, f32 px, f32 py, f32 pz) {
  EQ_PROFILE("render.surround");
  lightAt(held, {ex, ey, ez}, {hx, hy, hz}, {px, py, pz}, answer);
  return answer;
}
