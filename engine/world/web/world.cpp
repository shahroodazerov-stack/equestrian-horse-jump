// WASM exports for engine/world: ECS World, folded Ground (soil prints), and folded Water (128x128 shallow water).
#include "world/world.h"
#include "world/ground.h"
#include "world/water.h"
#include "core/jobs.h"
#include "core/math.h"
#include "core/profile.h"

namespace eq::world {
// Standard gameplay ECS components exposed over WASM.
struct Pose {
  Mat4 m;
};
struct Velocity {
  Vec3 v;
  f32 pad = 0;
};
struct Bounds {
  Vec3 c;
  f32 r = 0;
};
struct Tag {
  u32 kind = 0, flags = 0;
};
}  // namespace eq::world

EQ_COMPONENT(eq::world::Pose, "world.pose");
EQ_COMPONENT(eq::world::Velocity, "world.velocity");
EQ_COMPONENT(eq::world::Bounds, "world.bounds");
EQ_COMPONENT(eq::world::Tag, "world.tag");

namespace {
using namespace eq;
using namespace eq::world;

Allocator& own() { return memory::heap(MemTag::World); }

struct WorldWrap {
  World world;
  Array<u8> saved;
  WorldWrap() : world(MemTag::World), saved(own()) { world.know<Pose, Velocity, Bounds, Tag>(); }
};

}  // namespace

// ---- ECS World exports ----

EQ_EXPORT WorldWrap* eq_world_make() { return new (own().alloc(sizeof(WorldWrap), alignof(WorldWrap))) WorldWrap; }
EQ_EXPORT void eq_world_free(WorldWrap* w) {
  if (!w) return;
  w->~WorldWrap();
  own().free(w, sizeof(WorldWrap));
}
EQ_EXPORT void eq_world_clear(WorldWrap* w) { w->world.clear(); }
EQ_EXPORT u32 eq_world_count(const WorldWrap* w) { return w->world.count(); }
EQ_EXPORT u32 eq_world_version(const WorldWrap* w) { return w->world.version(); }

// Spawns an entity with bitmask of components: 1=Pose, 2=Velocity, 4=Bounds, 8=Tag.
// Returns index + generation via out_gen (or packed u64 in eq_world_spawn64).
EQ_EXPORT u32 eq_world_spawn(WorldWrap* w, u32 mask, u32* out_gen) {
  Entity e = (mask & 1) ? w->world.create(Pose{}) : w->world.create(Tag{});
  if (mask & 2) w->world.set(e, Velocity{});
  if (mask & 4) w->world.set(e, Bounds{});
  if ((mask & 8) && (mask & 1)) w->world.set(e, Tag{});
  if (!(mask & 8) && !(mask & 1)) w->world.remove<Tag>(e);
  if (out_gen) *out_gen = e.generation;
  return e.index;
}
EQ_EXPORT u32 eq_world_destroy(WorldWrap* w, u32 index, u32 gen) { return w->world.destroy({index, gen}) ? 1u : 0u; }
EQ_EXPORT u32 eq_world_alive(const WorldWrap* w, u32 index, u32 gen) { return w->world.alive({index, gen}) ? 1u : 0u; }

EQ_EXPORT void eq_world_set_pose(WorldWrap* w, u32 index, u32 gen, const f32* m16) {
  Entity e{index, gen};
  if (!w->world.alive(e)) return;
  Pose p;
  std::memcpy(&p.m, m16, 64);
  w->world.set(e, p);
}
EQ_EXPORT u32 eq_world_get_pose(const WorldWrap* w, u32 index, u32 gen, f32* m16) {
  const Pose* p = w->world.read<Pose>({index, gen});
  if (!p) return 0u;
  std::memcpy(m16, &p->m, 64);
  return 1u;
}
EQ_EXPORT void eq_world_set_vel(WorldWrap* w, u32 index, u32 gen, f32 vx, f32 vy, f32 vz) {
  Entity e{index, gen};
  if (w->world.alive(e)) w->world.set(e, Velocity{{vx, vy, vz}, 0.f});
}
EQ_EXPORT void eq_world_set_bounds(WorldWrap* w, u32 index, u32 gen, f32 cx, f32 cy, f32 cz, f32 r) {
  Entity e{index, gen};
  if (w->world.alive(e)) w->world.set(e, Bounds{{cx, cy, cz}, r});
}
EQ_EXPORT void eq_world_set_tag(WorldWrap* w, u32 index, u32 gen, u32 kind, u32 flags) {
  Entity e{index, gen};
  if (w->world.alive(e)) w->world.set(e, Tag{kind, flags});
}

// Advances all entities with Pose + Velocity (and optional Bounds) in parallel across cores.
EQ_EXPORT void eq_world_step(WorldWrap* w, f32 dt) {
  EQ_PROFILE("world: step");
  w->world.eachParallel<Pose, const Velocity>([dt](Pose& p, const Velocity& v) {
    p.m.c[3].x += v.v.x * dt;
    p.m.c[3].y += v.v.y * dt;
    p.m.c[3].z += v.v.z * dt;
  });
  w->world.eachParallel<Bounds, const Velocity>([dt](Bounds& b, const Velocity& v) {
    b.c.x += v.v.x * dt;
    b.c.y += v.v.y * dt;
    b.c.z += v.v.z * dt;
  });
}

EQ_EXPORT const u8* eq_world_save(WorldWrap* w, u32* out_bytes) {
  w->saved.clear();
  w->world.save(w->saved);
  if (out_bytes) *out_bytes = w->saved.count();
  return w->saved.data();
}
EQ_EXPORT u32 eq_world_load(WorldWrap* w, const u8* data, u32 bytes) { return w->world.load({data, bytes}) ? 1u : 0u; }
EQ_EXPORT u32 eq_world_hash_lo(const WorldWrap* w) { return u32(w->world.hash() & 0xffffffffu); }
EQ_EXPORT u32 eq_world_hash_hi(const WorldWrap* w) { return u32(w->world.hash() >> 32); }

// ---- Folded Ground (soil hoof prints) exports ----

EQ_EXPORT Ground* eq_ground_make() { return groundMake(own()); }
EQ_EXPORT void eq_ground_free(Ground* g) { groundFree(own(), g); }
EQ_EXPORT void eq_ground_clear(Ground* g) { g->clear(); }
EQ_EXPORT void eq_ground_back(Ground* g, i32 tick) { g->back(tick); }
EQ_EXPORT f32* eq_ground_in(Ground* g) { return g->in; }
EQ_EXPORT i32 eq_ground_press(Ground* g, i32 limb, i32 on, i32 tick) {
  const f32* i = g->in;
  return g->press(limb, {i[0], i[1], i[2], i[3], {i[4], i[5], i[6], i[7], i[8], i[13]}, i[9], i[10], i[11], i[12], on != 0}, tick);
}
EQ_EXPORT i32 eq_ground_press_args(Ground* g, i32 limb, i32 on, i32 tick, f32 x, f32 v, f32 dx, f32 dz, f32 soft, f32 rub, f32 shear, f32 steep, f32 loose,
                                   f32 speed, f32 turn, f32 gain, f32 rise, f32 closes) {
  return g->press(limb, {x, v, dx, dz, {soft, rub, shear, steep, loose, closes}, speed, turn, gain, rise, on != 0}, tick);
}
EQ_EXPORT i32 eq_ground_count(const Ground* g) { return g->count; }
EQ_EXPORT GroundPrint* eq_ground_prints(Ground* g) { return g->print; }
EQ_EXPORT f32 eq_ground_height(const Ground* g, f32 x, f32 v, f32 now) { return g->height(x, v, now); }
EQ_EXPORT f32* eq_ground_patch(Ground* g, f32 x, f32 v, f32 step, i32 n, i32 m, f32 now) { return g->patch(own(), x, v, step, n, m, now); }

// ---- Folded Water (128x128 shallow water) exports ----

EQ_EXPORT Water* eq_water_make() { return waterMake(own()); }
EQ_EXPORT void eq_water_free(Water* w) { waterFree(own(), w); }
EQ_EXPORT void eq_water_still(Water* w) { w->still(); }
EQ_EXPORT void eq_water_step(Water* w) { w->step(); }
EQ_EXPORT void eq_water_step_errand(Water* w, jobs::Errand* errand) {
  if (errand) errand->begin([w] { w->step(); });
  else w->step();
}
EQ_EXPORT void* eq_water_part(Water* w, i32 i) {
  void* const p[] = {w->rest, w->high, w->u, w->w, w->foam, w->thing, w->splash, &w->now, &w->splashed, &w->drag, &w->x0, &w->v0};
  return (i >= 0 && i < 12) ? p[i] : nullptr;
}
EQ_EXPORT f32 eq_water_height(const Water* w, f32 x, f32 v) { return w->height(x, v); }
