#include "anim/horse_rig.h"
#include "core/profile.h"

namespace eq::anim {
namespace {

constexpr Vec3 kBorder{.41f, 1.545f, 0.f};
constexpr Vec3 kLumbar{-.44f, 1.36f, 0.f};
constexpr Vec3 kNeckRoot{.575f, 1.46f, 0.f};
constexpr Vec3 kPoll{1.08f, 1.969f, 0.f};
constexpr f32 kRound = .24f;

// Joint landmarks matching web/anatomy.ts:8-15.
EQ_INLINE void landmarksOf(i32 index, Vec3 out[4]) {
  const f32 z = index < 2 ? -.167f : .167f;
  if (index & 1) {
    out[0] = {.690f, 1.225f, z};
    out[1] = {.490f, .950f, z};
    out[2] = {.620f, .544f, z};
    out[3] = {.620f, .178f, z};
  } else {
    out[0] = {-.735f, 1.300f, z};
    out[1] = {-.510f, .955f, z};
    out[2] = {-.845f, .560f, z};
    out[3] = {-.784f, .178f, z};
  }
}

EQ_INLINE f32 ease01(f32 t) {
  const f32 u = saturate(t);
  return u * u * (3.f - 2.f * u);
}

EQ_INLINE f32 bound(f32 value, f32 limit, f32 soft) {
  const f32 x = value - limit + soft;
  return x < 0.f ? value : limit - soft * exp(-x / soft);
}

EQ_INLINE Mat4 mat4FromQuatPos(Quat q, Vec3 p) {
  const Mat3 r = toMat3(q);
  return {{Vec4(r.c[0], 0.f), Vec4(r.c[1], 0.f), Vec4(r.c[2], 0.f), Vec4(p, 1.f)}};
}

EQ_INLINE Mat4 mat4FromRotZ(f32 a) {
  const SinCos sc = sincos(a);
  return {{{sc.cos, sc.sin, 0.f, 0.f}, {-sc.sin, sc.cos, 0.f, 0.f}, {0.f, 0.f, 1.f, 0.f}, {0.f, 0.f, 0.f, 1.f}}};
}

EQ_INLINE Mat4 mat4FromRotY(f32 a) {
  const SinCos sc = sincos(a);
  return {{{sc.cos, 0.f, -sc.sin, 0.f}, {0.f, 1.f, 0.f, 0.f}, {sc.sin, 0.f, sc.cos, 0.f}, {0.f, 0.f, 0.f, 1.f}}};
}

// Three.js default Euler 'XYZ': R = Rx(x) * Ry(y) * Rz(z).
EQ_INLINE Mat4 mat4FromEulerXYZ(f32 x, f32 y, f32 z) {
  const SinCos sx = sincos(x), sy = sincos(y), sz = sincos(z);
  const f32 ae = sx.cos * sz.cos, af = sx.cos * sz.sin, be = sx.sin * sz.cos, bf = sx.sin * sz.sin;
  return {{
      {sy.cos * sz.cos, af + be * sy.sin, bf - ae * sy.sin, 0.f},
      {-sy.cos * sz.sin, ae - bf * sy.sin, be + af * sy.sin, 0.f},
      {sy.sin, -sx.sin * sy.cos, sx.cos * sy.cos, 0.f},
      {0.f, 0.f, 0.f, 1.f},
  }};
}

EQ_INLINE Mat3 upperMat3(const Mat4& m) { return {{m.c[0].xyz(), m.c[1].xyz(), m.c[2].xyz()}}; }

EQ_INLINE Mat4 segmentMat(Vec3 a, Vec3 b, Vec3 c, Vec3 d) {
  const Quat q = Quat::between(normalize(b - a), normalize(d - c));
  return mat4FromQuatPos(q, c - rotate(q, a));
}

EQ_INLINE Mat4 betweenMat(const Mat4& u, const Mat4& v, Vec3 at, f32 share = .5f, f32 held = .5f) {
  const Quat qa = toQuat(upperMat3(u)), qb = toQuat(upperMat3(v));
  const Quat q = slerp(qa, qb, share);
  const Vec3 p = lerp(mulPoint(u, at), mulPoint(v, at), held);
  return mat4FromQuatPos(q, p - rotate(q, at));
}

EQ_INLINE void writeBone(Skeleton& skel, i32 idx, const Mat4& m) {
  if (idx < 0 || idx >= skel.bones) return;
  skel.local[idx] = m;
  skel.frames[idx] = {m.c[0].xyz(), m.c[1].xyz(), m.c[2].xyz(), m.c[3].xyz()};
}

EQ_INLINE void writeAbout(Skeleton& skel, i32 idx, const Mat4& parent, Vec3 centre, const Mat4& rot) {
  Mat4 t = rot;
  const Vec3 p = mulPoint(rot, centre);
  t.c[3] = Vec4(centre - p, 1.f);
  writeBone(skel, idx, mul(parent, t));
}

}  // namespace

void horseLegIK(const LegIKIn& in, LegIKOut& out) {
  const bool fore = (in.index & 1) != 0;
  Vec3 bind[4];
  landmarksOf(in.index, bind);
  const Vec3 H = bind[0], A = bind[1], B = bind[2], C = bind[3];
  const f32 a = distance(H, A), b = distance(A, B), c = distance(B, C);
  Vec3 root = mulPoint(in.spine, H);
  const Vec3 end = mulPoint(in.pastern, C);
  const Vec3 along = in.spine.c[0].xyz(), up = in.spine.c[1].xyz();
  const f32 stride = dot(end - root, along) - (C.x - H.x);
  const f32 swing = tanh(stride * 2.5f);
  const f32 tuck = fore ? saturate((in.flex - .7f) / 1.22f) : 0.f;

  if (fore && in.glide != 0) {
    const f32 px = kBorder.x - H.x, py = kBorder.y - H.y;
    const Vec3 side = in.spine.c[2].xyz();
    const Vec3 hub = root + along * px + up * py;
    const Vec3 to = end - hub;
    const f32 ex = dot(to, along), ey = dot(to, up), ez = dot(to, side);
    const f32 longLen = a + b + c - .008f;
    f32 turn = .17f * max(0.f, swing) + .10f * min(0.f, swing) + .34f * tuck;
    f32 x = 0.f, y = 0.f;
    const auto atTurn = [&] {
      const SinCos sc = sincos(turn);
      x = -px * sc.cos + py * sc.sin;
      y = -px * sc.sin - py * sc.cos;
    };
    for (int iter = 0; iter < 3; iter++) {
      atTurn();
      const f32 dx = x - ex, dy = y - ey;
      const f32 far = sqrt(dx * dx + dy * dy + ez * ez);
      const f32 lack = far - bound(far, longLen, .075f);
      const f32 gain = (dx * (-y) + dy * x) / far;
      turn = -bound(lack * gain / (gain * gain + .05f) - turn, .56f, .16f);
    }
    atTurn();
    root = hub + along * x + up * (y + .028f * in.flex + .08f * in.unfold);
  } else {
    root += along * ((fore ? .104f : .035f) * swing + .143f * tuck);
    root += up * ((fore ? .028f : .008f) * in.flex - .012f * swing * swing + .14f * in.unfold);
  }

  if (in.gather != 0.f) {
    const f32 span = distance(root, end);
    const f32 lift = .096f * tanh((-bound(-span, -.376f, .055f) - span) / .096f);
    root += up * (in.gather * lift * (in.glide != 0 ? .55f : 1.f));
  }
  if (in.gather != 0.f && in.stage > 0.f) {
    const f32 roll = ease01((in.stage - .128f) / .18f) * (1.f - ease01((in.stage - .411f) / .204f));
    const f32 brace = ease01((in.stage - .34f) / .215f) * (1.f - ease01((in.stage - .638f) / .1f));
    root += along * (-.059f * roll - .031f * brace + .023f * in.gather) + up * ((in.glide != 0 ? .018f : .041f) * brace);
  }

  Vec3 dir = end - root;
  const f32 direct = length(dir);
  dir = direct > 1e-12f ? dir * (1.f / direct) : Vec3(0.f, -1.f, 0.f);
  const f32 reach = bound(direct, a + b + c - .008f, .075f);
  root += dir * (direct - reach);

  const Vec3 crossV = normalize(Vec3(-dir.y, dir.x, 0.f));
  const f32 freedom = acos(clamp((a * a + reach * reach - (b + c) * (b + c)) / (2.f * a * reach), -1.f, 1.f));
  f32 fold = bound(freedom * (fore ? .854f + .124f * in.unfold - .11f * in.carry : .695f),
                   fore ? .92f - .48f * tuck + .22f * in.unfold - .13f * in.carry : .975f, .21f);
  if (in.lock != 0.f) fold += in.lock * (bound(.985f * freedom, 1.42f, .21f) - fold);
  if (!fore) {
    const f32 trail = ease01((-dir.x - .54f) / .41f);
    const f32 lift = ease01((dir.y + .60f) / .37f);
    fold += .198f * trail * lift * ease01((freedom - fold) / .39f) * ease01((reach - .68f) / .178f);
    fold += (freedom - fold) * in.trailFold * trail * ease01((reach - .71f) / .17f);
  }
  if (in.gather != 0.f) {
    const f32 clearance = in.leading != 0 ? .26f : .247f;
    const f32 minimum = acos(clamp((a * a + reach * reach - clearance * clearance) / (2.f * a * reach), -1.f, 1.f));
    const f32 target = -bound(-fold, -minimum, .095f);
    fold += in.gather * (min(freedom, target) - fold);
  }

  const SinCos fsc = sincos(fold);
  const Vec3 upper = root + dir * (a * fsc.cos) + crossV * ((fore ? -1.f : 1.f) * a * fsc.sin);
  Vec3 lower = end - upper;
  const f32 d = length(lower);
  lower = d > 1e-12f ? lower * (1.f / d) : Vec3(0.f, -1.f, 0.f);
  const f32 advance = (b * b + d * d - c * c) / (2.f * d);
  const Vec3 plane = cross(dir, crossV);
  Vec3 normal = cross(plane, lower);
  if (in.gather != 0.f) {
    normal = rotate(Quat::around(lower, in.gather * (in.index == 1 ? -.065f : .065f)), normal);
  }
  const f32 turnLen = sqrt(max(0.f, b * b - advance * advance));
  Vec3 knee = upper + lower * advance + normal * ((fore ? 1.f : -1.f) * turnLen);
  if (!fore && in.stage > .134f && in.stage < .973f) {
    const f32 close = ease01((.485f - distance(knee, root)) / .205f);
    const f32 flight = ease01((in.stage - .134f) / .172f) * ease01((.973f - in.stage) / .188f);
    if (close > 0.f) {
      knee = upper + rotate(Quat::around(lower, (in.index == 0 ? .296f : -.296f) * close * flight), knee - upper);
    }
  }

  out.points[0] = root;
  out.points[1] = upper;
  out.points[2] = knee;
  out.points[3] = end;
  out.segments[0] = segmentMat(H, A, root, upper);
  out.segments[1] = segmentMat(A, B, upper, knee);
  out.segments[2] = segmentMat(B, C, knee, end);
}

HorseRig* horseRigMake(Allocator& from) {
  HorseRig* r = create<HorseRig>(from, from);
  r->rib[0] = {.10f, 1.2f, -.30f};
  r->rib[1] = {.10f, 1.2f, .30f};
  return r;
}

void HorseRig::articulate(Skeleton& skel) const {
  EQ_PROFILE("anim: horse rig");
  const Mat4& trunk = in.trunk;
  const Mat4& hips = in.hips;
  const Mat4& chest = in.chest;
  const Mat4& crest = in.crest;
  const Mat4& face = in.face;

  writeBone(skel, spine, trunk);
  writeBone(skel, front, chest);
  writeBone(skel, pelvis, hips);

  Mat4 neckM = crest;
  if (in.hasShape != 0.f || in.crown != 0.f) {
    const f32 up = in.crown + (in.hasShape != 0.f ? in.neckUp : 0.f);
    const f32 side = in.hasShape != 0.f ? in.neckSide : 0.f;
    Mat4 tr{};
    tr.c[3] = Vec4(-.70f * up, .71f * up, side, 1.f);
    neckM = mul(crest, tr);
  }
  writeBone(skel, neck, neckM);
  writeBone(skel, head, face);

  Mat4 loinM = betweenMat(trunk, hips, kLumbar, .62f, .95f);
  if (in.arch != 0.f) {
    Mat4 s = mat4FromRotZ(in.arch / kRound);
    const Vec3 p = mulPoint(s, kLumbar);
    s.c[3] = Vec4(kLumbar - p, 1.f);
    loinM = mul(loinM, s);
  }
  writeBone(skel, loin, loinM);

  Mat4 rootM = betweenMat(chest, neckM, kNeckRoot, .5f, .5f);
  Mat4 napeM = betweenMat(neckM, face, kPoll, .5f, .5f);
  if (in.hasShape != 0.f) {
    const f32 w = in.neckWide;
    const f32 rw = 1.f + .5f * (w - 1.f);
    neckM.c[2] = neckM.c[2] * w;
    rootM.c[2] = rootM.c[2] * rw;
    writeBone(skel, neck, neckM);
  }
  writeBone(skel, root, rootM);
  writeBone(skel, nape, napeM);

  const Mat4 invChest = inverseAffine(chest);
  for (i32 i = 0; i < 4; i++) {
    Vec3 bind[4];
    landmarksOf(i, bind);
    const Vec3 H = bind[0], A = bind[1], B = bind[2], C = bind[3];
    const Mat4& m0 = in.limbs[i][0];
    const Mat4& m1 = in.limbs[i][1];
    const Mat4& m2 = in.limbs[i][2];
    const Mat4& m3 = in.limbs[i][3];
    const Mat4& pasternM = in.hasPastern[i] ? in.limbs[i][4] : m3;

    writeBone(skel, legs[i][1], m0);
    writeBone(skel, legs[i][3], m1);
    writeBone(skel, legs[i][5], m2);
    writeBone(skel, legs[i][7], m3);
    writeBone(skel, pasterns[i], pasternM);

    if (i & 1) {
      const Vec3 pivot{kBorder.x, kBorder.y, H.z * .62f};
      const Vec3 from = H - pivot;
      const Vec3 toRaw = mulPoint(invChest, in.shoulders[i].xyz()) - pivot;
      const f32 toLen = length(toRaw), fromLen = length(from);
      const f32 slide = toLen - fromLen;
      const Vec3 fromN = fromLen > 1e-12f ? from * (1.f / fromLen) : Vec3(0.f, -1.f, 0.f);
      const Vec3 toN = toLen > 1e-12f ? toRaw * (1.f / toLen) : Vec3(0.f, -1.f, 0.f);
      const Quat turn = Quat::between(fromN, toN);
      Mat4 sc = mat4FromQuatPos(turn, {});
      const Vec3 p = mulPoint(sc, pivot);
      sc.c[3] = Vec4(pivot - p + toN * (.8f * slide), 1.f);
      writeBone(skel, legs[i][0], mul(chest, sc));
    } else {
      Mat4 hipM = betweenMat(hips, m0, H, .5f, .5f);
      const f32 work = in.work[i >> 1];
      const f32 side = i ? 1.f : -1.f;
      const f32 full = work - .4f;
      Mat4 sc{};
      sc.c[0] = {1.f - .05f * full, 0.f, 0.f, 0.f};
      sc.c[1] = {0.f, 1.f + .03f * full, 0.f, 0.f};
      sc.c[2] = {0.f, 0.f, 1.f + .30f * full, 0.f};
      sc.c[3] = {-.70f * .05f * full, -1.38f * .03f * full + .010f * full, -side * .12f * .30f * full, 1.f};
      writeBone(skel, legs[i][0], mul(hipM, sc));
    }

    writeBone(skel, legs[i][2], betweenMat(m0, m1, A, .5f, .5f));
    writeBone(skel, legs[i][4], betweenMat(m1, m2, B, .5f, .5f));
    writeBone(skel, legs[i][6], betweenMat(m2, pasternM, C, .5f, .5f));
  }

  // Jaw
  writeAbout(skel, jaw, face, hinge, mat4FromRotZ(-in.jaw));

  // Left & Right ears, eyelids, nostrils, ribs
  for (i32 i = 0; i < 2; i++) {
    const f32 side = i ? 1.f : -1.f;
    writeAbout(skel, earBone[i], face, ear[i], mat4FromEulerXYZ(in.ears[i][0], in.ears[i][1], in.ears[i][2]));

    const Quat lidQ = Quat::around(corner, -side * (1.02f * in.blink - .03f));
    writeAbout(skel, lidBone[i], face, eye[i], mat4FromQuatPos(lidQ, {}));

    Mat4 nos{};
    nos.c[3] = {.0016f * in.flare, .0022f * in.flare, .0055f * side * in.flare, 1.f};
    writeBone(skel, nostrilBone[i], mul(face, nos));

    Mat4 ribM = mat4FromRotY(side * .058f * in.breath);
    const Vec3 p = mulPoint(ribM, rib[i]);
    ribM.c[3] = {rib[i].x - p.x - .002f * in.breath, rib[i].y - p.y - .003f * in.breath, rib[i].z - p.z + .004f * side * in.breath, 1.f};
    writeBone(skel, ribsBone[i], mul(trunk, ribM));
  }

  skel.version++;
}

}  // namespace eq::anim
