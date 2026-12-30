#include "anim/camera.h"

namespace eq::anim {

f32 CamSpring::track(f32 target, f32 dt, f32 w) {
  if (dt <= 0.f) {
    v = 0.f;
    return x = goal = target;
  }
  const f32 rate = (target - goal) / dt;
  const f32 lag = x - goal + 2.f * rate / w;
  const f32 b = v - rate + w * lag;
  const f32 e = exp(-w * dt);
  goal = target;
  v = rate + (b - w * (lag + b * dt)) * e;
  return x = target - 2.f * rate / w + (lag + b * dt) * e;
}

void CamRig::reset() {
  for (int i = 0; i < kSprings; i++) springs[i] = {};
}

f32 CamRig::track(int slot, f32 target, f32 dt, f32 w) {
  if (slot < 0 || slot >= kSprings) return target;
  return springs[slot].track(target, dt, w);
}

CamRig* camRigMake(Allocator& from) { return new (from.alloc(sizeof(CamRig), 16)) CamRig; }

void camRigFree(Allocator& from, CamRig* c) {
  if (!c) return;
  c->~CamRig();
  from.free(c, sizeof(CamRig));
}

}  // namespace eq::anim
