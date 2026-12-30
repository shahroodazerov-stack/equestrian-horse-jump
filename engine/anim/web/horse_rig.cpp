// WASM exports for HorseRig (articulate) and horseLegIK (placeLeg + 3 segment matrices).
#include "anim/horse_rig.h"
#include <cstddef>
#include <cstring>

using namespace eq;
using namespace eq::anim;

static_assert(offsetof(HorseRigIn, trunk) == 0 * 4);
static_assert(offsetof(HorseRigIn, hips) == 16 * 4);
static_assert(offsetof(HorseRigIn, chest) == 32 * 4);
static_assert(offsetof(HorseRigIn, crest) == 48 * 4);
static_assert(offsetof(HorseRigIn, face) == 64 * 4);
static_assert(offsetof(HorseRigIn, limbs) == 80 * 4);
static_assert(offsetof(HorseRigIn, shoulders) == 400 * 4);
static_assert(offsetof(HorseRigIn, breath) == 416 * 4);
static_assert(offsetof(HorseRigIn, ears) == 420 * 4);
static_assert(offsetof(HorseRigIn, work) == 426 * 4);
static_assert(offsetof(HorseRigIn, arch) == 428 * 4);
static_assert(offsetof(HorseRigIn, neckUp) == 430 * 4);
static_assert(offsetof(HorseRigIn, hasPastern) == 434 * 4);

static Allocator& own() { return memory::heap(MemTag::Anim); }

EQ_EXPORT HorseRig* eq_horse_rig_make() { return horseRigMake(own()); }
EQ_EXPORT void eq_horse_rig_free(HorseRig* r) { destroy(own(), r); }

// Configure static 53 bone indices (i32[53]) and static fit vectors (f32[17]: earL, earR, eyeL, eyeR, hinge, corner2).
EQ_EXPORT void eq_horse_rig_config(HorseRig* r, const i32* bones53, const f32* fit17) {
  if (!r || !bones53 || !fit17) return;
  int k = 0;
  r->spine = bones53[k++];
  r->loin = bones53[k++];
  r->pelvis = bones53[k++];
  r->root = bones53[k++];
  r->neck = bones53[k++];
  r->nape = bones53[k++];
  r->head = bones53[k++];
  r->front = bones53[k++];
  for (int i = 0; i < 4; i++)
    for (int j = 0; j < 8; j++) r->legs[i][j] = bones53[k++];
  for (int i = 0; i < 4; i++) r->pasterns[i] = bones53[k++];
  r->jaw = bones53[k++];
  for (int i = 0; i < 2; i++) {
    r->earBone[i] = bones53[k++];
    r->nostrilBone[i] = bones53[k++];
    r->lidBone[i] = bones53[k++];
    r->ribsBone[i] = bones53[k++];
  }
  r->ear[0] = {fit17[0], fit17[1], fit17[2]};
  r->ear[1] = {fit17[3], fit17[4], fit17[5]};
  r->eye[0] = {fit17[6], fit17[7], fit17[8]};
  r->eye[1] = {fit17[9], fit17[10], fit17[11]};
  r->hinge = {fit17[12], fit17[13], fit17[14]};
  r->corner = normalize(Vec3(fit17[15], fit17[16], 0.f));
}

EQ_EXPORT f32* eq_horse_rig_in(HorseRig* r) { return r ? reinterpret_cast<f32*>(&r->in) : nullptr; }

EQ_EXPORT void eq_horse_rig_articulate(HorseRig* r, Skeleton* skel) {
  if (r && skel) r->articulate(*skel);
}

// Standalone 3-link horse leg IK + 3 segment matrices.
// Writes 12 floats (4 Vec3 points) to outPts12 and 48 floats (3 Mat4 segments) to outSegs48 (if non-null).
EQ_EXPORT void eq_horse_ik_leg(const f32* spine16, const f32* foot16, const f32* pastern16, i32 index, f32 flex, f32 unfold, f32 gather, i32 leading,
                               f32 trailFold, f32 stage, f32 carry, i32 glide, f32 lock, f32* outPts12, f32* outSegs48) {
  LegIKIn in{};
  std::memcpy(&in.spine, spine16, 64);
  std::memcpy(&in.foot, foot16, 64);
  std::memcpy(&in.pastern, pastern16 ? pastern16 : foot16, 64);
  in.index = index;
  in.flex = flex;
  in.unfold = unfold;
  in.gather = gather;
  in.leading = leading;
  in.trailFold = trailFold;
  in.stage = stage;
  in.carry = carry;
  in.glide = glide;
  in.lock = lock;
  LegIKOut out;
  horseLegIK(in, out);
  if (outPts12) std::memcpy(outPts12, out.points, 48);
  if (outSegs48) std::memcpy(outSegs48, out.segments, 192);
}
