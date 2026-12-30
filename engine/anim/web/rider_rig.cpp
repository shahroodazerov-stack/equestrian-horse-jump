// WASM exports for RiderRig (web/rider.ts drive()).
#include "anim/rider_rig.h"
#include <cstddef>
#include <cstring>

using namespace eq;
using namespace eq::anim;

static_assert(offsetof(RiderRigIn, torso) == 0 * 4);
static_assert(offsetof(RiderRigIn, lumbar) == 16 * 4);
static_assert(offsetof(RiderRigIn, thoracic) == 32 * 4);
static_assert(offsetof(RiderRigIn, head) == 48 * 4);
static_assert(offsetof(RiderRigIn, handMat) == 64 * 4);
static_assert(offsetof(RiderRigIn, shoeMat) == 96 * 4);
static_assert(offsetof(RiderRigIn, ironMat) == 128 * 4);
static_assert(offsetof(RiderRigIn, sh) == 160 * 4);
static_assert(offsetof(RiderRigIn, el) == 168 * 4);
static_assert(offsetof(RiderRigIn, wr) == 176 * 4);
static_assert(offsetof(RiderRigIn, hp) == 184 * 4);
static_assert(offsetof(RiderRigIn, kn) == 192 * 4);
static_assert(offsetof(RiderRigIn, an) == 200 * 4);
static_assert(offsetof(RiderRigIn, hasIron) == 208 * 4);
static_assert(offsetof(RiderRigIn, loose) == 210 * 4);
static_assert(offsetof(RiderRigIn, hasFlown) == 211 * 4);
static_assert(offsetof(RiderRigIn, swing) == 212 * 4);
static_assert(offsetof(RiderRigIn, rise) == 213 * 4);
static_assert(offsetof(RiderRigIn, flownOff) == 215 * 4);
static_assert(offsetof(RiderRigIn, flownSide) == 217 * 4);
static_assert(offsetof(RiderRigIn, gaze) == 219 * 4);
static_assert(offsetof(RiderRigOut, strain) == 0 * 4);
static_assert(offsetof(RiderRigOut, arms) == 3 * 4);
static_assert(offsetof(RiderRigOut, riseDot) == 5 * 4);
static_assert(offsetof(RiderRigOut, crooked) == 7 * 4);
static_assert(offsetof(RiderRigOut, raised) == 9 * 4);

static Allocator& own() { return memory::heap(MemTag::Anim); }

EQ_EXPORT RiderRig* eq_rider_rig_make() { return riderRigMake(own()); }
EQ_EXPORT void eq_rider_rig_free(RiderRig* r) { destroy(own(), r); }

// bones37: [pelvis, lumbar, thorax, head, neck, (clav, arm, cap, fore, elbow, hand, twist, thigh, shin, knee, hip, foot, iron, tail, eye, lid) x 2]
// trunkHead38: trunk0(16), head0(16), neck(3), skull(3)
// sideMats224: for side 0 and side 1: arm(16), fore(16), hand(16), thigh(16), shin(16), foot(16), iron(16) (112 floats each)
// sideVecs36: for side 0 and side 1: sh(3), el(3), hp(3), kn(3), eye(3), turn(3) (18 floats each)
EQ_EXPORT void eq_rider_rig_config(RiderRig* r, const i32* bones37, const f32* trunkHead38, const f32* sideMats224, const f32* sideVecs36) {
  if (!r || !bones37 || !trunkHead38 || !sideMats224 || !sideVecs36) return;
  int k = 0;
  r->pelvis = bones37[k++];
  r->lumbar = bones37[k++];
  r->thorax = bones37[k++];
  r->head = bones37[k++];
  r->neckBone = bones37[k++];
  for (int i = 0; i < 2; i++) {
    r->clav[i] = bones37[k++];
    r->arm[i] = bones37[k++];
    r->cap[i] = bones37[k++];
    r->fore[i] = bones37[k++];
    r->elbow[i] = bones37[k++];
    r->hand[i] = bones37[k++];
    r->twist[i] = bones37[k++];
    r->thigh[i] = bones37[k++];
    r->shin[i] = bones37[k++];
    r->knee[i] = bones37[k++];
    r->hip[i] = bones37[k++];
    r->foot[i] = bones37[k++];
    r->iron[i] = bones37[k++];
    r->tail[i] = bones37[k++];
    r->eye[i] = bones37[k++];
    r->lid[i] = bones37[k++];
  }
  std::memcpy(&r->trunk0, trunkHead38, 64);
  std::memcpy(&r->head0, trunkHead38 + 16, 64);
  r->neck = {trunkHead38[32], trunkHead38[33], trunkHead38[34]};
  r->skull = {trunkHead38[35], trunkHead38[36], trunkHead38[37]};
  for (int i = 0; i < 2; i++) {
    RiderSideConfig& s = r->sides[i];
    s.k = i ? 1.f : -1.f;
    const f32* m = sideMats224 + i * 112;
    std::memcpy(&s.arm, m + 0, 64);
    std::memcpy(&s.fore, m + 16, 64);
    std::memcpy(&s.hand, m + 32, 64);
    std::memcpy(&s.thigh, m + 48, 64);
    std::memcpy(&s.shin, m + 64, 64);
    std::memcpy(&s.foot, m + 80, 64);
    std::memcpy(&s.iron, m + 96, 64);
    const f32* v = sideVecs36 + i * 18;
    s.sh = {v[0], v[1], v[2]};
    s.el = {v[3], v[4], v[5]};
    s.hp = {v[6], v[7], v[8]};
    s.kn = {v[9], v[10], v[11]};
    s.eye = {v[12], v[13], v[14]};
    s.turn = {v[15], v[16], v[17]};
  }
}

EQ_EXPORT f32* eq_rider_rig_in(RiderRig* r) { return r ? reinterpret_cast<f32*>(&r->in) : nullptr; }
EQ_EXPORT f32* eq_rider_rig_out(RiderRig* r) { return r ? reinterpret_cast<f32*>(&r->out) : nullptr; }
EQ_EXPORT void eq_rider_rig_drive(RiderRig* r, Skeleton* skel) {
  if (r && skel) r->drive(*skel);
}
