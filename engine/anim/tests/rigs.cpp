// Deterministic cross-target unit tests for Skeleton, HorseRig/IK, RiderRig, CamRig, and CrowdSettle.
#include "anim/camera.h"
#include "anim/crowd.h"
#include "anim/horse_rig.h"
#include "anim/rider_rig.h"
#include "anim/skeleton.h"
#include "core/hash.h"
#include "core/test.h"
#include <cstring>

namespace eq::anim {

EQ_TEST(skeleton_horse_ik_and_articulate) {
  Allocator& a = memory::heap(MemTag::Anim);
  Skeleton* skel = skeletonMake(a, 53);
  HorseRig* rig = horseRigMake(a);
  EXPECT(skel && rig);

  // Map 53 distinct bone indices.
  rig->spine = 0, rig->loin = 1, rig->pelvis = 2, rig->root = 3;
  rig->neck = 4, rig->nape = 5, rig->head = 6, rig->front = 7;
  int next = 8;
  for (int i = 0; i < 4; i++)
    for (int j = 0; j < 8; j++) rig->legs[i][j] = next++;
  for (int i = 0; i < 4; i++) rig->pasterns[i] = next++;
  rig->jaw = next++;
  for (int i = 0; i < 2; i++) {
    rig->earBone[i] = next++;
    rig->nostrilBone[i] = next++;
    rig->lidBone[i] = next++;
    rig->ribsBone[i] = next++;
  }
  EXPECT(next == 53);

  rig->ear[0] = {1.12f, 2.02f, -.07f}, rig->ear[1] = {1.12f, 2.02f, .07f};
  rig->eye[0] = {1.21f, 1.88f, -.08f}, rig->eye[1] = {1.21f, 1.88f, .08f};
  rig->hinge = {1.10f, 1.82f, 0.f};
  rig->corner = normalize(Vec3{.8f, .6f, 0.f});

  Mat4 spine{};
  spine.c[3] = {0.f, .06f, 0.f, 1.f};
  rig->in.trunk = spine;
  rig->in.chest = spine;
  rig->in.hips = spine;
  rig->in.crest = spine;
  rig->in.face = spine;
  rig->in.breath = .35f, rig->in.jaw = .08f, rig->in.flare = .4f, rig->in.blink = .2f;
  rig->in.ears[0][0] = .1f, rig->in.ears[0][1] = -.05f, rig->in.ears[0][2] = .2f;
  rig->in.ears[1][0] = -.1f, rig->in.ears[1][1] = .05f, rig->in.ears[1][2] = .2f;
  rig->in.work[0] = .65f, rig->in.work[1] = .35f;
  rig->in.arch = .04f, rig->in.crown = .02f;
  rig->in.hasShape = 1.f, rig->in.neckUp = .01f, rig->in.neckSide = -.005f, rig->in.neckWide = 1.04f;

  for (int i = 0; i < 4; i++) {
    Mat4 foot{};
    foot.c[3] = {i & 1 ? .12f : -.10f, .08f, 0.f, 1.f};
    LegIKIn ik{};
    ik.spine = spine, ik.foot = foot, ik.pastern = foot;
    ik.index = i, ik.flex = .45f, ik.unfold = .2f, ik.gather = .35f;
    ik.leading = (i == 1) ? 1 : 0, ik.trailFold = .15f, ik.stage = .4f, ik.carry = .2f, ik.glide = 1, ik.lock = .1f;
    LegIKOut out;
    horseLegIK(ik, out);
    EXPECT(isFinite(out.points[0]) && isFinite(out.points[1]) && isFinite(out.points[2]) && isFinite(out.points[3]));
    rig->in.limbs[i][0] = out.segments[0];
    rig->in.limbs[i][1] = out.segments[1];
    rig->in.limbs[i][2] = out.segments[2];
    rig->in.limbs[i][3] = foot;
    rig->in.limbs[i][4] = foot;
    rig->in.hasPastern[i] = 1;
    rig->in.shoulders[i] = Vec4(out.points[0], 1.f);
  }

  rig->articulate(*skel);
  Mat4 worldRoot{};
  worldRoot.c[3] = {10.f, 0.f, -5.f, 1.f};
  skel->computeSkin(worldRoot);

  for (int i = 0; i < 53; i++) {
    EXPECT(isFinite(skel->local[i].c[3].x) && isFinite(skel->skin[i].c[3].x));
  }
  SAME_BITS("anim.horse_rig", combine(hash64(skel->local, 53 * sizeof(Mat4)), hash64(skel->skin, 53 * sizeof(Mat4))));

  destroy(a, rig);
  destroy(a, skel);
}

EQ_TEST(rider_rig_and_camera_springs) {
  Allocator& a = memory::heap(MemTag::Anim);
  Skeleton* skel = skeletonMake(a, 40);
  RiderRig* rig = riderRigMake(a);
  EXPECT(skel && rig);

  int idx = 0;
  rig->pelvis = idx++, rig->lumbar = idx++, rig->thorax = idx++, rig->head = idx++, rig->neckBone = idx++;
  for (int i = 0; i < 2; i++) {
    rig->clav[i] = idx++, rig->arm[i] = idx++, rig->cap[i] = idx++, rig->fore[i] = idx++, rig->elbow[i] = idx++;
    rig->hand[i] = idx++, rig->twist[i] = idx++, rig->thigh[i] = idx++, rig->shin[i] = idx++, rig->knee[i] = idx++;
    rig->hip[i] = idx++, rig->foot[i] = idx++, rig->iron[i] = idx++, rig->tail[i] = idx++, rig->eye[i] = idx++, rig->lid[i] = idx++;
    RiderSideConfig& s = rig->sides[i];
    s.k = i ? 1.f : -1.f;
    s.sh = {0.f, 1.45f, .18f * s.k}, s.el = {0.f, 1.15f, .20f * s.k};
    s.hp = {0.f, .95f, .11f * s.k}, s.kn = {.18f, .62f, .20f * s.k};
    s.eye = {.08f, 1.68f, .03f * s.k}, s.turn = {0.f, 0.f, s.k};
    rig->in.sh[i] = Vec4(s.sh, 1.f);
    rig->in.el[i] = Vec4(s.el + Vec3(.08f, -.02f, .02f * s.k), 1.f);
    rig->in.wr[i] = Vec4(s.el + Vec3(.30f, -.05f, -.04f * s.k), 1.f);
    rig->in.hp[i] = Vec4(s.hp, 1.f);
    rig->in.kn[i] = Vec4(s.kn, 1.f);
    rig->in.an[i] = Vec4(s.kn + Vec3(-.10f, -.38f, .01f * s.k), 1.f);
  }
  rig->neck = {0.f, 1.52f, 0.f}, rig->skull = {0.f, 1.66f, 0.f};
  rig->in.torso.c[3] = {0.f, 1.55f, 0.f, 1.f};
  rig->in.head.c[3] = {.06f, 2.18f, 0.f, 1.f};
  rig->in.gaze = .12f, rig->in.raise = .05f, rig->in.down = .10f, rig->in.swing = -.08f;
  rig->drive(*skel);
  EXPECT(isFinite(rig->out.crooked[0]) && isFinite(rig->out.raised[1]));
  SAME_BITS("anim.rider_rig", hash64(skel->local, 37 * sizeof(Mat4)));

  CamRig* cam = camRigMake(a);
  f32 acc = 0.f;
  for (int i = 0; i < 60; i++) acc += cam->track(0, sin(f32(i) * .1f), 1.f / 60.f, 10.f);
  EXPECT(isFinite(acc));
  SAME_BITS("anim.cam_spring", bitCast<u32>(acc));

  camRigFree(a, cam);
  destroy(a, rig);
  destroy(a, skel);
}

EQ_TEST(crowd_settle_scan_remap) {
  alignas(16) f32 laid[Bystander::kBones * 8] = {};
  alignas(16) f32 where[Bystander::kBones * 3] = {};
  alignas(16) f32 fit[Bystander::kBones * 4] = {};
  alignas(16) f32 bind[Bystander::kBones * 3] = {};
  for (int b = 0; b < Bystander::kBones; b++) {
    laid[b * 8 + 3] = 1.f;
    fit[b * 4 + 3] = 1.f;
    bind[b * 3 + 1] = f32(b) * .05f;
    where[b * 3 + 1] = f32(b) * .05f + .02f;
  }
  f32 stage[72 * 4] = {};
  f32 thenStage[72 * 4] = {};
  CrowdSettleItem item{};
  item.slot = 0, item.fit = fit, item.bind = bind, item.flags = 3u;
  item.eyeX = 5.f, item.eyeZ = 1.f, item.py = 0.f, item.size = 1.f, item.keen = .8f, item.busy = 0.f, item.eyeM3 = .5f, item.phase = .37f;
  settleOne(laid, where, item, stage, thenStage, 72 * 4, 12.5f);
  EXPECT(std::memcmp(stage, thenStage, sizeof(stage)) == 0);
  SAME_BITS("anim.crowd_settle", hash64(stage, sizeof(stage)));
}

}  // namespace eq::anim
