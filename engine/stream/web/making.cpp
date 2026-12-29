// web/engine/making.ts is the other side of this.
#include "stream/making.h"
using namespace eq;
using namespace eq::stream;
static Allocator& heap() { return memory::heap(MemTag::Stream); }

EQ_EXPORT Sky* eq_sky(u32 roofed) { return new (heap().alloc(sizeof(Sky), 16)) Sky(heap(), roofed); }
EQ_EXPORT void eq_sky_add(Sky* s, const f32* points, u32 count, const u32* corners, u32 many, const f32* matrix) { s->add({points, count, corners, many}, matrix); }
EQ_EXPORT void eq_sky_count(Sky* s, const f32* places, u32 many, u32 sided, f32* open) { s->count(places, many, sided, open); }
EQ_EXPORT u32 eq_sky_solid(Sky* s) { return s->solid(); }
EQ_EXPORT const f32* eq_sky_top(Sky* s) { return s->top(); }
EQ_EXPORT void eq_sky_free(Sky* s) {
  s->~Sky();
  heap().free(s, sizeof(Sky));
}
EQ_EXPORT void eq_stand_shade(const Sunward* s, const Corners* pools, u32 many, const Part* parts, u32 count, u16* depth, Shaded* out) { *out = shade(*s, {pools, many}, {parts, count}, depth); }
EQ_EXPORT void eq_stand_bounce(const Bounce* b, const u16* depth, const Corners* pools, u32 many, const Part* parts, u32 count, const f32* tiles, u8* riding, Bounced* out) {
  *out = bounce(*b, depth, {pools, many}, {parts, count}, tiles, riding);
}
EQ_EXPORT void eq_air(const Sunward* s, const u16* depth, const f64* sun, const Crown* crowns, u32 count, u8* out) { air(*s, depth, sun, {crowns, count}, out); }
EQ_EXPORT u32 eq_fence_depth(const f32* points, const f32* normals, f32* colours, u32 count, const u32* corners, u32 many, f32* feet, u32 room) { return fenceDepth({points, count, corners, many}, normals, colours, feet, room); }
EQ_EXPORT void eq_passing(const Passing* p, f32* out) { passing(*p, out); }
static_assert(sizeof(Sunward) == 80 && sizeof(Bounce) == 168 && sizeof(Crown) == 64);
EQ_EXPORT u32 eq_making_sizes(u32 which) { return which == 0 ? sizeof(Corners) : which == 1 ? sizeof(Part) : sizeof(Passing); }
