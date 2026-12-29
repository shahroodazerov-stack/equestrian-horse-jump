// web/engine/stage.ts is the other side of this.
#include "core/jobs.h"
#include "stage/stage.h"
using namespace eq;

EQ_EXPORT void eq_wave(const stage::Flag* flags, u32 count, const stage::Banner* banners, u32 many, f64 seconds, f32 still, f32* positions, f32* normals, u32 numbers, jobs::Errand* errand) {
  const auto work = [=] { stage::wave({flags, count}, {banners, many}, seconds, still, {positions, numbers}, {normals, numbers}); };
  errand ? errand->begin(work) : work();
}
// Heights of a tile, kept by script from one picture to the next.
EQ_EXPORT void eq_sand_press(f64 step, f64 x0, f64 v0, i32 left, i32 top, u32 segments, const stage::Print* prints, u32 count, f32* heights) {
  stage::press({step, x0, v0, left, top, segments}, {prints, count}, {heights, usize(segments + 3) * (segments + 3)});
}
EQ_EXPORT void eq_sand_cover(f64 step, f64 x0, f64 v0, i32 left, i32 top, u32 segments, const f32* heights, f32 x, f32 v, f32 reach, u32 whole, f32 stain, const f32* tint, f32* positions, f32* normals, f32* colours) {
  const usize width = segments + 1, count = 3 * width * width;
  stage::cover({step, x0, v0, left, top, segments}, {heights, (width + 2) * (width + 2)}, {x, v, reach, whole != 0}, stain, {tint, width * width}, {positions, count}, {normals, count}, {colours, count});
}
// room: half, eye and at, nine numbers. The answer lies behind them, 27 more.
EQ_EXPORT void eq_light_around(f32* room, const f32* rays, const f32* near, const f32* sky) {
  constexpr usize all = stage::kAround * stage::kUp;
  stage::Room r;
  std::memcpy(&r, room, sizeof r);
  stage::lightAround(r, {rays, 2 * all}, {near, 4 * all}, {sky, 4 * all}, {room + 9, 27});
}
EQ_EXPORT u32 eq_wings_find(const f32* positions, u32 count, const f32* to, const stage::FenceShape* fence, u8* which) {
  return stage::findWings({positions, 3 * usize(count)}, to, *fence, {which, count});
}
// which: 0 when every corner is of wing 0.
EQ_EXPORT void eq_wings_turn(const f32* built, const u8* which, u32 count, const f32* moves, u32 moving, f32* out) {
  stage::turnWings({built, 3 * usize(count)}, {which, which ? count : 0u}, reinterpret_cast<const f32(*)[16]>(moves), moving, {out, 3 * usize(count)});
}
EQ_EXPORT u32 eq_grass(const stage::GrassLook* look, const stage::GrassSquare* squares, u32 count, const f32* pattern, const f32* ends, u32 roots, const f32* metres, u32 nx, u32 nz, f32 x0, f32 z0, f32 step, f32* out, u32 most) {
  return stage::growGrass(*look, {squares, count}, {pattern, 4 * usize(roots)}, {ends, roots}, {metres, nx, nz, x0, z0, step}, {out, 4 * usize(most)});
}
EQ_EXPORT void eq_hang(const stage::Cloth* cloths, u32 count, u32 columns, u32 rows, f64 seconds, f32* positions, f32* normals) {
  const usize n = usize(count) * (columns + 1) * (rows + 1) * 3;
  stage::hang({cloths, count}, columns, rows, seconds, {positions, n}, {normals, n});
}
EQ_EXPORT i32 eq_grass_find(const stage::GrassLook* look, const stage::GrassPatch* known, const u32* cells, stage::GrassSquare* out, u32 most, i32* missing, u32 room) {
  return stage::findGrass(*look, {known, stage::kGrassAcross * stage::kGrassAcross}, {cells, 128}, {out, most}, {missing, 2 * usize(room)});
}
EQ_EXPORT u32 eq_rows_in_sight(const f32* balls, u32 count, u32 front, const stage::RowView* view, f32 room) { return stage::rowsInSight({balls, 4 * usize(count)}, front, *view, room); }
EQ_EXPORT void eq_rows_balls(const f32* matrices, u32 count, const f32* world, const f32* shape, f32 more, f32* balls) { stage::ballsOfRows({matrices, 16 * usize(count)}, world, shape, more, {balls, 4 * usize(count)}); }
// splashes: Splash, `count` of them. rest: four runs of `room` numbers.
EQ_EXPORT u32 eq_ripple(const f32* rest, u32 room, const stage::Splash* splashes, u32 count, f64 seconds, u32 corners, f32* positions, f32* normals, f32* colours) {
  const usize n = corners;
  return stage::ripple({rest, 4 * usize(room)}, {splashes, count}, seconds, corners, {positions, 3 * n}, {normals, 3 * n}, {colours, 4 * n});
}
// What the hoofs throw up: `room` matrices and behind them as many colours.
EQ_EXPORT u32 eq_spray(const stage::Plume* plumes, u32 count, f32 damp, const f32* grain, f32* out, u32 room) {
  return stage::spray({plumes, count}, damp, grain, {out, 16 * usize(room)}, {out + 16 * usize(room), 3 * usize(room)});
}
