#include "anim/skeleton.h"
#include "core/profile.h"

namespace eq::anim {

Skeleton* skeletonMake(Allocator& from, int bones) {
  if (bones < 1 || bones > Skeleton::kMostBones) return nullptr;
  Skeleton& s = *create<Skeleton>(from, from);
  s.bones = bones;
  s.local = s.keep.make<Mat4>(usize(bones)).data;
  s.inverses = s.keep.make<Mat4>(usize(bones)).data;
  s.skin = s.keep.make<Mat4>(usize(bones)).data;
  s.frames = s.keep.make<Frame>(usize(bones)).data;
  const Mat4 id{};
  for (int i = 0; i < bones; i++) {
    s.local[i] = id;
    s.inverses[i] = id;
    s.skin[i] = id;
    s.frames[i] = {};
  }
  return &s;
}

void Skeleton::syncFrames() {
  for (int i = 0; i < bones; i++) {
    const Mat4& m = local[i];
    frames[i] = {m.c[0].xyz(), m.c[1].xyz(), m.c[2].xyz(), m.c[3].xyz()};
  }
  version++;
}

void Skeleton::computeSkin(const Mat4& rootWorld) {
  // Computes skin[i] = rootWorld * local[i] * inverses[i] using 4-wide SIMD column products.
  const F4 r0 = wide(rootWorld.c[0]), r1 = wide(rootWorld.c[1]), r2 = wide(rootWorld.c[2]), r3 = wide(rootWorld.c[3]);
  for (int i = 0; i < bones; i++) {
    const Mat4& l = local[i];
    const Mat4& inv = inverses[i];
    // w = rootWorld * l
    const F4 w0 = r0 * F4(l.c[0].x) + r1 * F4(l.c[0].y) + r2 * F4(l.c[0].z) + r3 * F4(l.c[0].w);
    const F4 w1 = r0 * F4(l.c[1].x) + r1 * F4(l.c[1].y) + r2 * F4(l.c[1].z) + r3 * F4(l.c[1].w);
    const F4 w2 = r0 * F4(l.c[2].x) + r1 * F4(l.c[2].y) + r2 * F4(l.c[2].z) + r3 * F4(l.c[2].w);
    const F4 w3 = r0 * F4(l.c[3].x) + r1 * F4(l.c[3].y) + r2 * F4(l.c[3].z) + r3 * F4(l.c[3].w);
    // skin[i] = w * inv
    Mat4& dst = skin[i];
    for (int c = 0; c < 4; c++) {
      (w0 * F4(inv.c[c].x) + w1 * F4(inv.c[c].y) + w2 * F4(inv.c[c].z) + w3 * F4(inv.c[c].w)).store(&dst.c[c].x);
    }
  }
}

}  // namespace eq::anim
