#include "anim/rider_rig.h"
#include "core/profile.h"

namespace eq::anim {
namespace {

constexpr f32 kClav = .145f;
constexpr f32 kRadToDeg = 180.f / kPi;

EQ_INLINE f32 ramp01(f32 x, f32 a, f32 b) { return smoothstep(a, b, x); }

EQ_INLINE Mat3 upperMat3(const Mat4& m) { return {{m.c[0].xyz(), m.c[1].xyz(), m.c[2].xyz()}}; }

EQ_INLINE Quat rotOf(const Mat4& m) {
  // Matches Three.js Matrix4.decompose rotation extraction (handles positive/negative scale).
  f32 sx = length(m.c[0].xyz()), sy = length(m.c[1].xyz()), sz = length(m.c[2].xyz());
  const Mat3 u = upperMat3(m);
  if (determinant(u) < 0.f) sx = -sx;
  const f32 ix = sx != 0.f ? 1.f / sx : 0.f;
  const f32 iy = sy != 0.f ? 1.f / sy : 0.f;
  const f32 iz = sz != 0.f ? 1.f / sz : 0.f;
  return toQuat({{u.c[0] * ix, u.c[1] * iy, u.c[2] * iz}});
}

EQ_INLINE Mat4 mat4FromQuatPos(Quat q, Vec3 p) {
  const Mat3 r = toMat3(q);
  return {{Vec4(r.c[0], 0.f), Vec4(r.c[1], 0.f), Vec4(r.c[2], 0.f), Vec4(p, 1.f)}};
}

EQ_INLINE Mat4 mat4FromRotX(f32 a) {
  const SinCos sc = sincos(a);
  return {{{1.f, 0.f, 0.f, 0.f}, {0.f, sc.cos, sc.sin, 0.f}, {0.f, -sc.sin, sc.cos, 0.f}, {0.f, 0.f, 0.f, 1.f}}};
}

EQ_INLINE Mat4 mat4FromRotZ(f32 a) {
  const SinCos sc = sincos(a);
  return {{{sc.cos, sc.sin, 0.f, 0.f}, {-sc.sin, sc.cos, 0.f, 0.f}, {0.f, 0.f, 1.f, 0.f}, {0.f, 0.f, 0.f, 1.f}}};
}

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

EQ_INLINE Mat4 basisMat(Vec3 o, Vec3 d, Vec3 n) {
  const Vec3 y = normalize(d);
  const Vec3 z = normalize(n - y * dot(n, y));
  const Vec3 x = cross(y, z);
  return {{Vec4(x, 0.f), Vec4(y, 0.f), Vec4(z, 0.f), Vec4(o, 1.f)}};
}

EQ_INLINE Mat4 halfMat(const Mat4& a, const Mat4& b, Vec3 bind, Vec3 now, f32 w = .5f) {
  const Quat q = slerp(rotOf(a), rotOf(b), w);
  return mat4FromQuatPos(q, now - rotate(q, bind));
}

EQ_INLINE void writeBone(Skeleton& skel, i32 idx, const Mat4& m) {
  if (idx < 0 || idx >= skel.bones) return;
  skel.local[idx] = m;
  skel.frames[idx] = {m.c[0].xyz(), m.c[1].xyz(), m.c[2].xyz(), m.c[3].xyz()};
}

}  // namespace

RiderRig* riderRigMake(Allocator& from) { return create<RiderRig>(from, from); }

void RiderRig::drive(Skeleton& skel) {
  EQ_PROFILE("anim: rider rig");
  const Mat4 pelvisM = mul(in.torso, trunk0);
  const Mat4 lumbarM = mul(mul(in.torso, in.lumbar), trunk0);
  const Mat4 chestM = mul(mul(in.torso, in.thoracic), trunk0);
  const Mat4 crownM = mul(in.head, head0);

  writeBone(skel, pelvis, pelvisM);
  writeBone(skel, lumbar, lumbarM);
  writeBone(skel, thorax, chestM);
  writeBone(skel, head, crownM);

  // Coat strain from thoracic rotation matrix elements (col-major: e_[1]=c[0].y, e_[8]=c[2].x, e_[9]=c[2].y, e_[10]=c[2].z).
  out.strain[0] = -atan2(in.thoracic.c[2].x, in.thoracic.c[2].z);
  out.strain[1] = asin(clamp(-in.thoracic.c[2].y, -1.f, 1.f));
  out.strain[2] = asin(clamp(in.thoracic.c[0].y, -1.f, 1.f));

  // Neck: halfway rotation between chest and head, centered between neck and skull anchors.
  const Vec3 lowPt = mulPoint(chestM, neck);
  const Vec3 highPt = mulPoint(crownM, skull);
  Mat4 neckM = halfMat(chestM, crownM, neck, lowPt, .5f);
  const Vec3 neckAdj = (highPt - mulPoint(neckM, skull)) * .5f;
  neckM.c[3].x += neckAdj.x;
  neckM.c[3].y += neckAdj.y;
  neckM.c[3].z += neckAdj.z;
  writeBone(skel, neckBone, neckM);

  const Vec3 chestX = normalize(chestM.c[0].xyz());
  const Vec3 chestY = normalize(chestM.c[1].xyz());
  const Quat chestQ = rotOf(chestM);
  const Quat chestQInv = conjugate(chestQ);

  for (int i = 0; i < 2; i++) {
    const RiderSideConfig& a = sides[i];
    const Vec3 sh = in.sh[i].xyz(), el = in.el[i].xyz(), wr = in.wr[i].xyz();

    // Coat arm forward metric.
    const Vec3 upperDir = normalize(el - sh);
    out.arms[i] = clamp(.5f + .9f * dot(upperDir, chestX), 0.f, 1.f);

    // Clavicle: swings about breastbone when shoulder rises.
    Mat4 clavM = chestM;
    Vec3 diff = sh - mulPoint(chestM, a.sh);
    const f32 rises = ramp01(length(diff), .02f, .06f);
    if (rises > 0.f) {
      const Vec3 u = a.sh + Vec3(0.f, 0.f, -kClav * a.k);
      const Vec3 is = normalize(rotate(chestQInv, sh - mulPoint(chestM, u)));
      const Vec3 was{0.f, 0.f, a.k};
      const Quat c1 = slerp(Quat{}, Quat::between(was, is), rises);
      clavM = mul(chestM, mat4FromQuatPos(c1, u - rotate(c1, u)));
      diff = sh - mulPoint(clavM, a.sh);
    }
    clavM.c[3].x += diff.x;
    clavM.c[3].y += diff.y;
    clavM.c[3].z += diff.z;
    writeBone(skel, clav[i], clavM);

    // Upper arm + shoulder cap + forearm + elbow.
    const Vec3 dUpper = el - sh, dWrSh = wr - sh;
    Vec3 nArm = cross(dUpper, dWrSh);
    if (lengthSquared(nArm) < 1e-9f) nArm = a.turn;
    const Mat4 armM = mul(basisMat(sh, dUpper, nArm), a.arm);
    writeBone(skel, arm[i], armM);

    // Cap: half swing from rest arm to current arm with outward bow + half twist.
    {
      const Quat c0 = rotOf(clavM);
      const Quat c1 = normalize(conjugate(c0) * rotOf(armM));
      const Vec3 was = normalize(a.el - a.sh);
      const Vec3 is = rotate(c1, was);
      const f32 far = max(0.f, -dot(was, is));
      const Vec3 mid = normalize(was + is + Vec3(.35f * far, 0.f, .8f * a.k * far));
      const Quat sw = Quat::between(mid, is) * Quat::between(was, mid);
      const Quat tw = conjugate(sw) * c1;
      const f32 turnAngle = 2.f * atan2(tw.x * was.x + tw.y * was.y + tw.z * was.z, tw.w);
      const SinCos tsc = sincos(turnAngle);
      const f32 halfTurn = atan2(tsc.sin, tsc.cos) * .5f;
      const Quat qCap = normalize(c0 * Quat::between(was, mid) * Quat::around(was, halfTurn));
      writeBone(skel, cap[i], mat4FromQuatPos(qCap, sh - rotate(qCap, a.sh)));
    }

    const Vec3 dFore = wr - el;
    const f32 riseDot = dot(upperDir, chestY);
    out.riseDot[i] = riseDot;
    const Vec3 foreDir = normalize(dFore);
    out.crooked[i] = acos(clamp(dot(upperDir, foreDir), -1.f, 1.f)) * kRadToDeg;
    out.raised[i] = (kPi - acos(clamp(riseDot, -1.f, 1.f))) * kRadToDeg;

    const Mat4 foreM = mul(basisMat(el, dFore, nArm), a.fore);
    writeBone(skel, fore[i], foreM);
    writeBone(skel, elbow[i], halfMat(armM, foreM, a.el, el, .5f));

    // Hand + forearm twist.
    const Mat4 handM = mul(in.handMat[i], a.hand);
    writeBone(skel, hand[i], handM);
    const Vec3 handTurn = normalize(mulDirection(handM, a.turn));
    const Mat4 twistM = mul(basisMat(el, dFore, handTurn), a.fore);
    writeBone(skel, twist[i], twistM);

    // Thigh + shin + knee + hip.
    const Vec3 hp = in.hp[i].xyz(), kn = in.kn[i].xyz(), an = in.an[i].xyz();
    const Vec3 dThigh = kn - hp, dShin = an - kn;
    Vec3 nLeg = cross(dThigh, an - hp);
    if ((in.loose ? dot(nLeg, pelvisM.c[2].xyz()) : nLeg.z) < 0.f) nLeg = -nLeg;
    const Mat4 thighM = mul(basisMat(hp, dThigh, nLeg), a.thigh);
    const Mat4 shinM = mul(basisMat(kn, dShin, nLeg), a.shin);
    writeBone(skel, thigh[i], thighM);
    writeBone(skel, shin[i], shinM);
    writeBone(skel, knee[i], halfMat(thighM, shinM, a.kn, kn, .5f));
    writeBone(skel, hip[i], halfMat(pelvisM, thighM, a.hp, hp, .5f));

    // Foot + stirrup iron.
    const Mat4 footM = mul(in.shoeMat[i], a.foot);
    writeBone(skel, foot[i], footM);
    writeBone(skel, iron[i], in.hasIron[i] ? mul(in.ironMat[i], a.iron) : footM);

    // Coat tail skirt swing.
    {
      const f32 up = in.rise[i];
      Mat4 tA = mat4FromRotZ(in.hasFlown ? -in.flownOff[i] : in.swing * (1.f + .12f * a.k));
      if (in.hasFlown) tA = mul(mat4FromRotX(-1.12f * in.flownSide[i]), tA);
      if (up != 0.f) {
        tA.c[0] = tA.c[0] * (1.f + .05f * up);
        tA.c[1] = tA.c[1] * (1.f - up);
        tA.c[2] = tA.c[2] * (1.f + .10f * up);
      }
      const Vec3 piv{-.07f, .09f, 0.f};
      tA.c[3] = Vec4(piv - mulPoint(tA, piv), 1.f);
      writeBone(skel, tail[i], mul(pelvisM, tA));
    }

    // Eyes and eyelids.
    {
      Mat4 eM = mat4FromEulerXYZ(0.f, -in.gaze, in.raise);
      eM.c[3] = Vec4(a.eye - mulPoint(eM, a.eye), 1.f);
      writeBone(skel, eye[i], mul(crownM, eM));

      Mat4 lM = mat4FromRotZ(-in.down);
      lM.c[3] = Vec4(a.eye - mulPoint(lM, a.eye), 1.f);
      writeBone(skel, lid[i], mul(crownM, lM));
    }
  }

  skel.version++;
}

}  // namespace eq::anim
