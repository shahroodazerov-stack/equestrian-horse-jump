// WASM exports for camera spring bank (web/view/cameras.ts).
#include "anim/camera.h"

using namespace eq;
using namespace eq::anim;

static Allocator& own() { return memory::heap(MemTag::Anim); }

EQ_EXPORT CamRig* eq_cam_make() { return camRigMake(own()); }
EQ_EXPORT void eq_cam_free(CamRig* c) { camRigFree(own(), c); }
EQ_EXPORT void eq_cam_reset(CamRig* c) {
  if (c) c->reset();
}
EQ_EXPORT f32 eq_cam_track(CamRig* c, int slot, f32 target, f32 dt, f32 w) { return c ? c->track(slot, target, dt, w) : target; }
EQ_EXPORT f32 eq_cam_value(const CamRig* c, int slot) { return (c && slot >= 0 && slot < CamRig::kSprings) ? c->springs[slot].x : 0.f; }
