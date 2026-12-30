#include "eq/render/hiz.h"
#include "core/os.h"
#include "core/profile.h"
#include <algorithm>

namespace eq::render {
namespace {

Mat4 toUnitDepthClip(const Mat4& vp, bool webgpuDepth) {
  if (webgpuDepth) return vp;
  Mat4 m = vp;
  for (int col = 0; col < 4; col++) m.c[col].z = 0.5f * vp.c[col].z + 0.5f * vp.c[col].w;
  return m;
}

f32 surfaceArea(const Aabb& b) {
  if (b.empty()) return 0.f;
  const Vec3 d = b.hi - b.lo;
  return d.x * d.y + d.y * d.z + d.z * d.x;
}

u32 clampPow2(u32 v, u32 lo, u32 hi) {
  if (v <= lo) return lo;
  if (v >= hi) return hi;
  u32 p = nextPowerOfTwo(v);
  return min(p, hi);
}

}  // namespace

CullFrustum CullFrustum::fromPlanes(const Vec4 planes[6]) {
  CullFrustum f;
  Vec4 p[8];
  for (int i = 0; i < 6; i++) {
    const f32 n = length(planes[i].xyz());
    p[i] = n > 1e-12f ? planes[i] * (1.f / n) : Vec4{0.f, 0.f, 0.f, 1.f};
    f.raw[i] = p[i];
  }
  p[6] = p[7] = p[0];
  for (int k = 0; k < 2; k++) {
    const Vec4* q = p + k * 4;
    f.x[k] = F4(q[0].x, q[1].x, q[2].x, q[3].x);
    f.y[k] = F4(q[0].y, q[1].y, q[2].y, q[3].y);
    f.z[k] = F4(q[0].z, q[1].z, q[2].z, q[3].z);
    f.d[k] = F4(q[0].w, q[1].w, q[2].w, q[3].w);
  }
  return f;
}

CullFrustum CullFrustum::fromViewProjection(const Mat4& vp, bool webgpuDepth) {
  const Mat4 m = toUnitDepthClip(vp, webgpuDepth);
  const Mat4 t = transpose(m);
  const Vec4 r0 = t.c[0], r1 = t.c[1], r2 = t.c[2], r3 = t.c[3];
  const Vec4 planes[6] = {
      r3 + r0,         // left:   cx + cw >= 0
      r3 + r0 * -1.f,  // right:  cw - cx >= 0
      r3 + r1,         // bottom: cy + cw >= 0
      r3 + r1 * -1.f,  // top:    cw - cy >= 0
      r2,              // near:   cz >= 0
      r3 + r2 * -1.f   // far:    cw - cz >= 0
  };
  return fromPlanes(planes);
}

u32 classifyBox(const CullFrustum& f, const Aabb& box) {
  const Vec3 c = box.centre(), h = box.half();
  bool inside = true;
  const F4 zero = F4::zero();
  for (int k = 0; k < 2; k++) {
    const F4 away = f.x[k] * F4(c.x) + f.y[k] * F4(c.y) + f.z[k] * F4(c.z) + f.d[k];
    const F4 reach = abs(f.x[k]) * F4(h.x) + abs(f.y[k]) * F4(h.y) + abs(f.z[k]) * F4(h.z);
    if (any(away + reach < zero)) return 0u;
    if (inside && any(away - reach < zero)) inside = false;
  }
  return inside ? 2u : 1u;
}

bool frustumSeesBox(const CullFrustum& f, const Aabb& box) {
  const Vec3 c = box.centre(), h = box.half();
  const F4 zero = F4::zero();
  for (int k = 0; k < 2; k++) {
    const F4 away = f.x[k] * F4(c.x) + f.y[k] * F4(c.y) + f.z[k] * F4(c.z) + f.d[k];
    const F4 reach = abs(f.x[k]) * F4(h.x) + abs(f.y[k]) * F4(h.y) + abs(f.z[k]) * F4(h.z);
    if (any(away + reach < zero)) return false;
  }
  return true;
}

bool frustumSeesSphere(const CullFrustum& f, Vec3 centre, f32 radius) {
  const F4 negR(-radius);
  for (int k = 0; k < 2; k++) {
    const F4 dist = f.x[k] * F4(centre.x) + f.y[k] * F4(centre.y) + f.z[k] * F4(centre.z) + f.d[k];
    if (any(dist < negR)) return false;
  }
  return true;
}

// ============================================================================
// HiZBuffer: SIMD Software Depth Rasterizer + Max-Depth Mip Pyramid
// ============================================================================

void HiZBuffer::init(u32 width, u32 height) {
  w_ = clampPow2(width, 16u, 512u);
  h_ = clampPow2(height, 16u, 512u);
  u32 mw = w_, mh = h_, off = 0, lvl = 0;
  while (lvl < kMaxLevels) {
    mipW_[lvl] = mw;
    mipH_[lvl] = mh;
    offsets_[lvl] = off;
    off += mw * mh;
    lvl++;
    if (mw == 1u && mh == 1u) break;
    mw = max(1u, mw >> 1);
    mh = max(1u, mh >> 1);
  }
  levels_ = lvl;
  data_.assign(off, 0.f);
  tris_.reserve(2048);
  ready_ = false;
}

void HiZBuffer::begin(const Mat4& viewProjection, bool webgpuDepth) {
  if (!w_ || !h_) init();
  clipMat_ = toUnitDepthClip(viewProjection, webgpuDepth);
  tris_.clear();
  ready_ = false;
}

void HiZBuffer::pushClippedTri(Vec4 c0, Vec4 c1, Vec4 c2, bool twoSided) {
  // Fast clip-space trivial reject before near-plane clipping.
  if ((c0.z < 0.f && c1.z < 0.f && c2.z < 0.f) || (c0.z > c0.w && c1.z > c1.w && c2.z > c2.w) ||
      (c0.x < -c0.w && c1.x < -c1.w && c2.x < -c2.w) || (c0.x > c0.w && c1.x > c1.w && c2.x > c2.w) ||
      (c0.y < -c0.w && c1.y < -c1.w && c2.y < -c2.w) || (c0.y > c0.w && c1.y > c1.w && c2.y > c2.w)) {
    return;
  }

  // Sutherland-Hodgman clip against near plane cz >= 0.
  const Vec4 in[3] = {c0, c1, c2};
  Vec4 poly[4];
  u32 n = 0;
  for (u32 i = 0; i < 3; i++) {
    const Vec4& a = in[i];
    const Vec4& b = in[(i + 1) % 3];
    const bool aIn = a.z >= 0.f && a.w > 1e-5f;
    const bool bIn = b.z >= 0.f && b.w > 1e-5f;
    if (aIn) poly[n++] = a;
    if (aIn != bIn) {
      const f32 denom = a.z - b.z;
      const f32 t = abs(denom) > 1e-12f ? saturate(a.z / denom) : 0.f;
      poly[n++] = Vec4(lerp(a.x, b.x, t), lerp(a.y, b.y, t), max(0.f, lerp(a.z, b.z, t)), lerp(a.w, b.w, t));
    }
  }
  if (n < 3) return;

  const f32 fw = f32(w_), fh = f32(h_);
  const auto emit = [&](const Vec4& p0, const Vec4& p1, const Vec4& p2) {
    if (p0.w <= 1e-5f || p1.w <= 1e-5f || p2.w <= 1e-5f) return;
    const f32 iw0 = 1.f / p0.w, iw1 = 1.f / p1.w, iw2 = 1.f / p2.w;
    // Reverse-Z: rz = (w - z) / w in [0, 1], where 1.0 = near and 0.0 = far.
    // Preserves full 24-bit float exponent precision from 0.04m out to 1800m!
    Vec3 s0{(p0.x * iw0 * 0.5f + 0.5f) * fw, (p0.y * iw0 * 0.5f + 0.5f) * fh, clamp((p0.w - p0.z) * iw0, 0.f, 1.f)};
    Vec3 s1{(p1.x * iw1 * 0.5f + 0.5f) * fw, (p1.y * iw1 * 0.5f + 0.5f) * fh, clamp((p1.w - p1.z) * iw1, 0.f, 1.f)};
    Vec3 s2{(p2.x * iw2 * 0.5f + 0.5f) * fw, (p2.y * iw2 * 0.5f + 0.5f) * fh, clamp((p2.w - p2.z) * iw2, 0.f, 1.f)};

    f32 area2 = (s1.x - s0.x) * (s2.y - s0.y) - (s2.x - s0.x) * (s1.y - s0.y);
    if (abs(area2) < 1e-4f) return;
    if (area2 < 0.f) {
      if (!twoSided) return;
      std::swap(s1, s2);
      area2 = -area2;
    }

    const i32 minX = max(0, i32(floor(min(s0.x, min(s1.x, s2.x)))));
    const i32 maxX = min(i32(w_) - 1, i32(ceil(max(s0.x, max(s1.x, s2.x)))));
    const i32 minY = max(0, i32(floor(min(s0.y, min(s1.y, s2.y)))));
    const i32 maxY = min(i32(h_) - 1, i32(ceil(max(s0.y, max(s1.y, s2.y)))));
    if (minX > maxX || minY > maxY) return;

    ScreenTri t;
    t.a0 = s1.y - s2.y;
    t.b0 = s2.x - s1.x;
    t.c0 = s1.x * s2.y - s2.x * s1.y;
    t.a1 = s2.y - s0.y;
    t.b1 = s0.x - s2.x;
    t.c1 = s2.x * s0.y - s0.x * s2.y;
    t.a2 = s0.y - s1.y;
    t.b2 = s1.x - s0.x;
    t.c2 = s0.x * s1.y - s1.x * s0.y;

    const f32 invArea = 1.f / area2;
    const f32 dz1 = (s1.z - s0.z) * invArea;
    const f32 dz2 = (s2.z - s0.z) * invArea;
    t.dzdx = dz1 * t.a1 + dz2 * t.a2;
    t.dzdy = dz1 * t.b1 + dz2 * t.b2;
    // Conservative MINIMUM reverse-Z (= farthest occluder point) over the pixel cell.
    t.zBase = s0.z + dz1 * t.c1 + dz2 * t.c2 - 0.5f * (abs(t.dzdx) + abs(t.dzdy));
    t.minX = minX;
    t.maxX = maxX;
    t.minY = minY;
    t.maxY = maxY;
    tris_.push_back(t);
  };

  emit(poly[0], poly[1], poly[2]);
  if (n == 4) emit(poly[0], poly[2], poly[3]);
}

u32 HiZBuffer::rasterizeTriangles(const f32* xyz, u32 triCount, bool twoSided) {
  EQ_PROFILE("render.hiz.raster");
  if (!w_ || !h_) init();
  tris_.clear();
  if (xyz && triCount) {
    for (u32 i = 0; i < triCount; i++) {
      const f32* p = xyz + usize(i) * 9;
      const Vec4 c0 = mul(clipMat_, Vec4(p[0], p[1], p[2], 1.f));
      const Vec4 c1 = mul(clipMat_, Vec4(p[3], p[4], p[5], 1.f));
      const Vec4 c2 = mul(clipMat_, Vec4(p[6], p[7], p[8], 1.f));
      pushClippedTri(c0, c1, c2, twoSided);
    }
  }

  const u32 nTris = u32(tris_.size());
  if (!nTris) {
    ready_ = false;
    return 0u;
  }

  // Parallel horizontal-band rasterization: each band writes exclusively to its own rows.
  const u32 bands = min(kBands, h_);
  const ScreenTri* triPtr = tris_.data();
  f32* lvl0 = data_.data();
  const u32 w = w_, h = h_;
  const F4 xOff(0.5f, 1.5f, 2.5f, 3.5f);
  const F4 zero = F4::zero(), one(1.f);

  jobs::parallelFor(bands, 1u, [&](u32 bBegin, u32 bEnd, u32) {
    for (u32 b = bBegin; b < bEnd; b++) {
      const i32 bandY0 = i32((b * h) / bands);
      const i32 bandY1 = i32(((b + 1u) * h) / bands);
      // Clear band reverse-Z depth to 0.0 (far / uncovered).
      for (i32 y = bandY0; y < bandY1; y++) {
        f32* row = lvl0 + usize(y) * w;
        for (u32 x = 0; x < w; x += 4) zero.store(row + x);
      }
      // Rasterize every triangle overlapping this band.
      for (u32 ti = 0; ti < nTris; ti++) {
        const ScreenTri& t = triPtr[ti];
        if (t.maxY < bandY0 || t.minY >= bandY1) continue;
        const i32 y0 = max(t.minY, bandY0);
        const i32 y1 = min(t.maxY, bandY1 - 1);
        const i32 xStart = t.minX & ~3;
        const i32 xEnd = t.maxX;
        const F4 vx0 = F4(f32(xStart)) + xOff;
        const F4 fa0(t.a0), fa1(t.a1), fa2(t.a2), fdzx(t.dzdx);
        const F4 stepE0(t.a0 * 4.f), stepE1(t.a1 * 4.f), stepE2(t.a2 * 4.f), stepZ(t.dzdx * 4.f);
        const f32 fy0 = f32(y0) + 0.5f;
        F4 rowE0 = fa0 * vx0 + F4(t.b0 * fy0 + t.c0);
        F4 rowE1 = fa1 * vx0 + F4(t.b1 * fy0 + t.c1);
        F4 rowE2 = fa2 * vx0 + F4(t.b2 * fy0 + t.c2);
        F4 rowZ = fdzx * vx0 + F4(t.dzdy * fy0 + t.zBase);
        const F4 fb0(t.b0), fb1(t.b1), fb2(t.b2), fdzy(t.dzdy);
        for (i32 y = y0; y <= y1; y++) {
          f32* row = lvl0 + usize(y) * w;
          F4 e0 = rowE0, e1 = rowE1, e2 = rowE2, z = rowZ;
          for (i32 x = xStart; x <= xEnd; x += 4) {
            const B4 inside = (e0 >= zero) & (e1 >= zero) & (e2 >= zero);
            if (any(inside)) {
              const F4 cur = F4::load(row + x);
              const F4 zc = clamp(z, zero, one);
              // Reverse-Z: larger value = closer occluder!
              select(inside, max(cur, zc), cur).store(row + x);
            }
            e0 += stepE0;
            e1 += stepE1;
            e2 += stepE2;
            z += stepZ;
          }
          rowE0 += fb0;
          rowE1 += fb1;
          rowE2 += fb2;
          rowZ += fdzy;
        }
      }
    }
  });

  buildPyramid();
  ready_ = true;
  return nTris;
}

void HiZBuffer::buildPyramid() {
  // Reverse-Z min-mip pyramid: each parent stores the FARTHEST (smallest rz) of its 2x2 children.
  // Any uncovered pixel (0.0) propagates 0.0 upward so partial coverage never falsely occludes.
  for (u32 lvl = 1; lvl < levels_; lvl++) {
    const u32 pw = mipW_[lvl - 1], ph = mipH_[lvl - 1];
    const u32 cw = mipW_[lvl], ch = mipH_[lvl];
    const f32* src = data_.data() + offsets_[lvl - 1];
    f32* dst = data_.data() + offsets_[lvl];
    if (cw >= 4u && pw == cw * 2u && ph == ch * 2u) {
      for (u32 y = 0; y < ch; y++) {
        const f32* r0 = src + usize(2u * y) * pw;
        const f32* r1 = r0 + pw;
        f32* out = dst + usize(y) * cw;
        for (u32 x = 0; x < cw; x += 4) {
          const F4 m0 = min(F4::load(r0 + 2u * x), F4::load(r1 + 2u * x));
          const F4 m1 = min(F4::load(r0 + 2u * x + 4u), F4::load(r1 + 2u * x + 4u));
          const F4 evens = shuffle<0, 2, 0, 2>(m0, m1);
          const F4 odds = shuffle<1, 3, 1, 3>(m0, m1);
          min(evens, odds).store(out + x);
        }
      }
    } else {
      for (u32 y = 0; y < ch; y++) {
        const u32 y0 = min(2u * y, ph - 1u), y1 = min(2u * y + 1u, ph - 1u);
        const f32* r0 = src + usize(y0) * pw;
        const f32* r1 = src + usize(y1) * pw;
        f32* out = dst + usize(y) * cw;
        for (u32 x = 0; x < cw; x++) {
          const u32 x0 = min(2u * x, pw - 1u), x1 = min(2u * x + 1u, pw - 1u);
          out[x] = min(min(r0[x0], r0[x1]), min(r1[x0], r1[x1]));
        }
      }
    }
  }
}

f32 HiZBuffer::depthAt(u32 mip, u32 x, u32 y) const {
  if (mip >= levels_) return 0.f;
  const u32 mw = mipW_[mip], mh = mipH_[mip];
  const u32 cx = min(x, mw - 1u), cy = min(y, mh - 1u);
  return data_[offsets_[mip] + usize(cy) * mw + cx];
}

bool HiZBuffer::isBoxOccluded(const Aabb& box) const {
  if (!ready_ || box.empty()) return false;
  const Vec3 sz = box.hi - box.lo;
  const F4 c0 = wide(clipMat_.c[0]);
  const F4 c1 = wide(clipMat_.c[1]);
  const F4 c2 = wide(clipMat_.c[2]);
  const F4 c3 = wide(clipMat_.c[3]);
  const F4 base = c0 * box.lo.x + c1 * box.lo.y + c2 * box.lo.z + c3;
  const F4 dx = c0 * sz.x;
  const F4 dy = c1 * sz.y;
  const F4 dz = c2 * sz.z;

  // 4 corners on z = lo.z, and 4 corners on z = hi.z.
  F4 p00 = base;
  F4 p10 = base + dx;
  F4 p01 = base + dy;
  F4 p11 = p10 + dy;
  F4 q00 = p00 + dz;
  F4 q10 = p10 + dz;
  F4 q01 = p01 + dz;
  F4 q11 = p11 + dz;

  // Transpose into SOA (x, y, z, w) for 2 batches of 4 corners.
  transpose(p00, p10, p01, p11); // p00=x, p10=y, p01=z, p11=w
  transpose(q00, q10, q01, q11); // q00=x, q10=y, q01=z, q11=w

  // Conservative near-plane guard: any corner behind/touching near plane => ALWAYS visible!
  const F4 epsW(1e-4f), zero = F4::zero();
  if (any((p11 <= epsW) | (q11 <= epsW) | (p01 <= zero) | (q01 <= zero))) return false;

  const F4 invWp = F4(1.f) / p11;
  const F4 invWq = F4(1.f) / q11;
  const F4 px = p00 * invWp, py = p10 * invWp, prz = (p11 - p01) * invWp;
  const F4 qx = q00 * invWq, qy = q10 * invWq, qrz = (q11 - q01) * invWq;

  const f32 minX = hmin(min(px, qx));
  const f32 maxX = hmax(max(px, qx));
  const f32 minY = hmin(min(py, qy));
  const f32 maxY = hmax(max(py, qy));
  // Nearest corner of occludee has the LARGEST reverse-Z!
  const f32 maxRZ = clamp(hmax(max(prz, qrz)), 0.f, 1.f);

  const f32 fw = f32(w_), fh = f32(h_);
  // Expand screen footprint by +/- 1 pixel to guarantee zero silhouette pop-in.
  const i32 ix0 = clamp(i32(floor((minX * 0.5f + 0.5f) * fw)) - 1, 0, i32(w_) - 1);
  const i32 ix1 = clamp(i32(ceil((maxX * 0.5f + 0.5f) * fw)) + 1, 0, i32(w_) - 1);
  const i32 iy0 = clamp(i32(floor((minY * 0.5f + 0.5f) * fh)) - 1, 0, i32(h_) - 1);
  const i32 iy1 = clamp(i32(ceil((maxY * 0.5f + 0.5f) * fh)) + 1, 0, i32(h_) - 1);

  // Choose lowest mip where covered footprint is at most 4x4 texels (tight fit, minimal bleed).
  u32 mip = 0u;
  const u32 span = u32(max(ix1 - ix0, iy1 - iy0));
  if (span > 3u) {
    const u32 hb = highestBit(u64(span));
    mip = hb >= 2u ? hb - 2u : 0u;
    if (mip >= levels_) mip = levels_ - 1u;
  }
  while (mip + 1u < levels_ &&
         (((u32(ix1) >> mip) - (u32(ix0) >> mip) > 3u) || ((u32(iy1) >> mip) - (u32(iy0) >> mip) > 3u))) {
    mip++;
  }

  const u32 mw = mipW_[mip], mh = mipH_[mip];
  const u32 tx0 = min(u32(ix0) >> mip, mw - 1u);
  const u32 tx1 = min(u32(ix1) >> mip, mw - 1u);
  const u32 ty0 = min(u32(iy0) >> mip, mh - 1u);
  const u32 ty1 = min(u32(iy1) >> mip, mh - 1u);
  const f32* lv = data_.data() + offsets_[mip];
  f32 minOccRZ = 1.f;
  for (u32 ty = ty0; ty <= ty1; ty++) {
    const f32* row = lv + usize(ty) * mw;
    for (u32 tx = tx0; tx <= tx1; tx++) {
      minOccRZ = min(minOccRZ, row[tx]);
      if (minOccRZ <= 0.f) return false;
    }
  }
  // Occluded iff nearest corner of occludee is strictly farther (smaller reverse-Z) than
  // farthest occluder across the entire expanded screen rect, with scale-invariant relative bias.
  return maxRZ < minOccRZ * (1.f - relBias_) - absBias_;
}

bool HiZBuffer::isSphereOccluded(Vec3 centre, f32 radius) const {
  if (!ready_ || radius <= 0.f) return false;
  return isBoxOccluded(Aabb::around(centre, Vec3(radius)));
}

// ============================================================================
// SceneCuller: Unified 4-Wide SAH BVH + Hi-Z + Zero-Copy Visibility Bitmasks
// ============================================================================

void SceneCuller::init(u32 maxItems, u32 hizW, u32 hizH) {
  items_.assign(max(1u, maxItems), CullItem{});
  count_ = 0;
  words_ = (max(1u, maxItems) + 31u) >> 5;
  hizW_ = hizW;
  hizH_ = hizH;
  if (hizW_ && hizH_) hiz_.init(hizW_, hizH_);
  for (u32 p = 0; p < kMaxPasses; p++) {
    passes_[p] = CullPassConfig{};
    visScratch_[p].assign(items_.size(), 0u);
    masks_[p].assign(words_, 0u);
  }
  occluderTris_.clear();
  occluderTriCount_ = 0;
  stats_ = CullStats{};
}

void SceneCuller::commit(u32 count) {
  EQ_CHECK(count <= items_.size(), "SceneCuller: count exceeds capacity");
  count_ = count;
  words_ = (count_ + 31u) >> 5;
  staticIndices_.clear();
  dynamicIndices_.clear();
  staticIndices_.reserve(count_);
  for (u32 i = 0; i < count_; i++) {
    // Dynamic and always-visible items bypass static BVH frustum pruning.
    if (items_[i].flags & (kCullDynamic | kCullAlwaysVisible)) dynamicIndices_.push_back(i);
    else staticIndices_.push_back(i);
  }
  buildStaticBvh();
}

void SceneCuller::buildStaticBvh() {
  nodes_.clear();
  leafItems_.clear();
  leafOffsets_.clear();
  subtrees_.clear();

  const u32 nStatic = u32(staticIndices_.size());
  if (!nStatic) return;

  struct Range {
    u32 from, to;
    Aabb box;
  };
  std::vector<u32> order = staticIndices_;
  std::vector<Aabb> boxes(count_);
  Range all{0u, nStatic, {}};
  for (u32 idx : order) {
    const CullItem& it = items_[idx];
    const Aabb b{{it.minX, it.minY, it.minZ}, {it.maxX, it.maxY, it.maxZ}};
    boxes[idx] = b;
    if (!b.empty()) all.box = join(all.box, b);
  }

  constexpr u32 kBins = 16;
  auto split = [&](const Range& r, Range& leftOut, Range& rightOut) {
    Aabb cent;
    for (u32 i = r.from; i < r.to; i++) cent = join(cent, boxes[order[i]].centre());
    f32 best = kInfinity;
    u32 axis = 3, cut = 0;
    for (u32 a = 0; a < 3; a++) {
      const f32 lo = cent.lo[a], span = cent.hi[a] - lo;
      if (span < 1e-6f) continue;
      Aabb b[kBins];
      u32 n[kBins] = {};
      const f32 k = f32(kBins) * 0.9999f / span;
      for (u32 i = r.from; i < r.to; i++) {
        const u32 q = min(kBins - 1u, u32(max(0.f, (boxes[order[i]].centre()[a] - lo) * k)));
        n[q]++;
        b[q] = join(b[q], boxes[order[i]]);
      }
      f32 rightCost[kBins];
      Aabb s;
      u32 m = 0;
      for (u32 q = kBins - 1; q > 0; q--) {
        s = join(s, b[q]);
        m += n[q];
        rightCost[q] = surfaceArea(s) * f32(m);
      }
      s = {};
      m = 0;
      for (u32 q = 0; q + 1 < kBins; q++) {
        s = join(s, b[q]);
        m += n[q];
        const f32 cost = surfaceArea(s) * f32(m) + rightCost[q + 1];
        if (m && m < r.to - r.from && cost < best) best = cost, axis = a, cut = q;
      }
    }
    u32 mid = (r.from + r.to) / 2;
    if (axis < 3) {
      const f32 lo = cent.lo[axis], k = f32(kBins) * 0.9999f / (cent.hi[axis] - lo);
      mid = u32(std::partition(order.begin() + r.from, order.begin() + r.to, [&](u32 idx) {
                  return min(kBins - 1u, u32(max(0.f, (boxes[idx].centre()[axis] - lo) * k))) <= cut;
                }) -
                order.begin());
      if (mid == r.from || mid == r.to) mid = (r.from + r.to) / 2;
    }
    leftOut = {r.from, mid, {}};
    rightOut = {mid, r.to, {}};
    for (u32 i = r.from; i < mid; i++) leftOut.box = join(leftOut.box, boxes[order[i]]);
    for (u32 i = mid; i < r.to; i++) rightOut.box = join(rightOut.box, boxes[order[i]]);
  };

  auto rangeHasNoHiZ = [&](const Range& r) -> bool {
    for (u32 i = r.from; i < r.to; i++) {
      if (items_[order[i]].flags & kCullNoHiZ) return true;
    }
    return false;
  };

  auto makeLeaf = [&](const Range& r) -> u32 {
    const u32 leafId = u32(leafOffsets_.size());
    leafOffsets_.push_back(u32(leafItems_.size()));
    for (u32 i = r.from; i < r.to; i++) leafItems_.push_back(order[i]);
    return leafId | kLeafBit;
  };

  struct BuildJob {
    Range range;
    u32 parentNode;
    u32 slot;
  };
  std::vector<BuildJob> stack{{all, kEmpty, 0u}};
  while (!stack.empty()) {
    const BuildJob j = stack.back();
    stack.pop_back();
    if (j.parentNode != kEmpty && j.range.to - j.range.from <= kLeafMax) {
      nodes_[j.parentNode].child[j.slot] = makeLeaf(j.range);
      nodes_[j.parentNode].count[j.slot] = j.range.to - j.range.from;
      if (rangeHasNoHiZ(j.range)) nodes_[j.parentNode].noHiZMask |= (1u << j.slot);
      continue;
    }
    Range parts[4];
    u32 np = 1;
    parts[0] = j.range;
    while (np < 4) {
      u32 pick = 4;
      f32 most = -1.f;
      for (u32 i = 0; i < np; i++) {
        if (parts[i].to - parts[i].from > kLeafMax && surfaceArea(parts[i].box) >= most) {
          most = surfaceArea(parts[i].box);
          pick = i;
        }
      }
      if (pick == 4) break;
      Range l, r;
      split(parts[pick], l, r);
      parts[pick] = l;
      parts[np++] = r;
    }
    const u32 me = u32(nodes_.size());
    BvhNode node{};
    for (u32 i = 0; i < 4; i++) {
      const Aabb b = i < np ? parts[i].box : Aabb{};
      node.lx[i] = b.lo.x;
      node.ly[i] = b.lo.y;
      node.lz[i] = b.lo.z;
      node.hx[i] = b.hi.x;
      node.hy[i] = b.hi.y;
      node.hz[i] = b.hi.z;
      node.child[i] = kEmpty;
      node.count[i] = i < np ? (parts[i].to - parts[i].from) : 0u;
      if (i < np && rangeHasNoHiZ(parts[i])) node.noHiZMask |= (1u << i);
    }
    nodes_.push_back(node);
    if (j.parentNode != kEmpty) nodes_[j.parentNode].child[j.slot] = me;
    for (u32 i = 0; i < np; i++) {
      if (parts[i].to - parts[i].from <= kLeafMax) {
        nodes_[me].child[i] = makeLeaf(parts[i]);
      } else {
        stack.push_back({parts[i], me, i});
      }
    }
  }

  // Collect up to 16 independent top-level subtrees for parallel Wave 2 traversal.
  if (!nodes_.empty()) {
    subtrees_.push_back({0u, nStatic, !rangeHasNoHiZ(all), all.box});
    for (u32 depth = 0; depth < 2 && subtrees_.size() < 16; depth++) {
      std::vector<Subtree> next;
      bool canExpandAll = true;
      for (const Subtree& s : subtrees_) {
        const BvhNode& nd = nodes_[s.node];
        bool hasLeaf = false;
        u32 childCount = 0;
        for (u32 i = 0; i < 4; i++) {
          if (nd.child[i] == kEmpty) continue;
          if (nd.child[i] & kLeafBit) {
            hasLeaf = true;
            break;
          }
          childCount++;
          next.push_back({nd.child[i], nd.count[i], (nd.noHiZMask & (1u << i)) == 0u,
                          {{nd.lx[i], nd.ly[i], nd.lz[i]}, {nd.hx[i], nd.hy[i], nd.hz[i]}}});
        }
        if (hasLeaf || !childCount) {
          canExpandAll = false;
          break;
        }
      }
      if (!canExpandAll || next.empty()) break;
      subtrees_.swap(next);
    }
  }
}

f32* SceneCuller::reserveOccluders(u32 triCount) {
  occluderTris_.resize(usize(max(1u, triCount)) * 9);
  return occluderTris_.data();
}

void SceneCuller::commitOccluders(u32 triCount, bool twoSided) {
  occluderTriCount_ = triCount;
  occluderTwoSided_ = twoSided;
}

void SceneCuller::appendOccluderBoxes(const f32* minMax6, u32 boxCount) {
  if (!minMax6 || !boxCount) return;
  const usize oldFloats = usize(occluderTriCount_) * 9;
  occluderTris_.resize(oldFloats + usize(boxCount) * 12 * 9);
  f32* dst = occluderTris_.data() + oldFloats;
  auto emitTri = [&](Vec3 a, Vec3 b, Vec3 c) {
    dst[0] = a.x; dst[1] = a.y; dst[2] = a.z;
    dst[3] = b.x; dst[4] = b.y; dst[5] = b.z;
    dst[6] = c.x; dst[7] = c.y; dst[8] = c.z;
    dst += 9;
  };
  for (u32 i = 0; i < boxCount; i++) {
    const f32* b = minMax6 + usize(i) * 6;
    const f32 x0 = b[0], y0 = b[1], z0 = b[2], x1 = b[3], y1 = b[4], z1 = b[5];
    const Vec3 p000{x0, y0, z0}, p100{x1, y0, z0}, p010{x0, y1, z0}, p110{x1, y1, z0};
    const Vec3 p001{x0, y0, z1}, p101{x1, y0, z1}, p011{x0, y1, z1}, p111{x1, y1, z1};
    // Outward-facing CCW faces of the box.
    emitTri(p001, p101, p111); emitTri(p001, p111, p011); // +Z
    emitTri(p100, p000, p010); emitTri(p100, p010, p110); // -Z
    emitTri(p101, p100, p110); emitTri(p101, p110, p111); // +X
    emitTri(p000, p001, p011); emitTri(p000, p011, p010); // -X
    emitTri(p011, p111, p110); emitTri(p011, p110, p010); // +Y
    emitTri(p000, p100, p101); emitTri(p000, p101, p001); // -Y
  }
  occluderTriCount_ += boxCount * 12;
}

void SceneCuller::clearOccluders() {
  occluderTriCount_ = 0;
  occluderTwoSided_ = false;
}

void SceneCuller::setPass(u32 slot, const CullPassConfig& cfg) {
  if (slot >= kMaxPasses) return;
  passes_[slot] = cfg;
  passes_[slot].active = true;
}

void SceneCuller::traverseNode(u32 rootNode, const CullFrustum& fr, const HiZBuffer* hiz, bool rootInside,
                               u32 layerMask, bool shadowOnly, u8* vis, u32& visCount, u32& hizCulled) const {
  struct Frame {
    u32 node;
    bool inside;
  };
  Frame stack[64];
  u32 sp = 0;
  stack[sp++] = {rootNode, rootInside};
  const F4 zero = F4::zero(), half(0.5f);

  while (sp) {
    const Frame f = stack[--sp];
    const BvhNode& nd = nodes_[f.node];

    u32 activeMask = 0;
    u32 insideMask = 0;
    if (f.inside) {
      activeMask = 15u;
      insideMask = 15u;
    } else {
      // 4-wide SIMD frustum test across all 4 child AABBs simultaneously!
      const F4 lx = F4::load(nd.lx), ly = F4::load(nd.ly), lz = F4::load(nd.lz);
      const F4 hx = F4::load(nd.hx), hy = F4::load(nd.hy), hz = F4::load(nd.hz);
      const F4 cx = (lx + hx) * half, cy = (ly + hy) * half, cz = (lz + hz) * half;
      const F4 ex = (hx - lx) * half, ey = (hy - ly) * half, ez = (hz - lz) * half;
      B4 out{I4(0).v};
      B4 partial{I4(0).v};
      for (u32 pi = 0; pi < 6; pi++) {
        const Vec4& pl = fr.raw[pi];
        const F4 away = F4(pl.x) * cx + F4(pl.y) * cy + F4(pl.z) * cz + F4(pl.w);
        const F4 reach = F4(abs(pl.x)) * ex + F4(abs(pl.y)) * ey + F4(abs(pl.z)) * ez;
        out = out | ((away + reach) < zero);
        partial = partial | ((away - reach) < zero);
      }
      activeMask = (~mask(out)) & 15u;
      insideMask = (~mask(partial)) & activeMask;
    }

    for (u32 m = activeMask; m; m &= m - 1u) {
      const u32 ci = u32(__builtin_ctz(m));
      const u32 child = nd.child[ci];
      if (child == kEmpty) continue;
      const Aabb childBox{{nd.lx[ci], nd.ly[ci], nd.lz[ci]}, {nd.hx[ci], nd.hy[ci], nd.hz[ci]}};

      // Internal-node or leaf-node conservative Hi-Z early-out when ALL items inside allow Hi-Z.
      if (hiz && (nd.noHiZMask & (1u << ci)) == 0u && hiz->isBoxOccluded(childBox)) {
        hizCulled += nd.count[ci];
        continue;
      }

      if (child & kLeafBit) {
        const u32 leafId = child & ~kLeafBit;
        const u32 offset = leafOffsets_[leafId];
        const u32 cnt = nd.count[ci];
        for (u32 k = 0; k < cnt; k++) {
          const u32 idx = leafItems_[offset + k];
          const CullItem& it = items_[idx];
          if (it.flags & kCullHidden) continue;
          if (!(it.layerMask & layerMask)) continue;
          if (shadowOnly && !(it.flags & kCullShadowCaster)) continue;
          if (it.flags & kCullAlwaysVisible) {
            vis[idx] = 1u;
            visCount++;
            continue;
          }
          const Aabb box{{it.minX, it.minY, it.minZ}, {it.maxX, it.maxY, it.maxZ}};
          if (!(insideMask & (1u << ci))) {
            if (!frustumSeesBox(fr, box)) continue;
          }
          if (hiz && !(it.flags & kCullNoHiZ) && hiz->isBoxOccluded(box)) {
            hizCulled++;
            continue;
          }
          vis[idx] = 1u;
          visCount++;
        }
      } else {
        if (sp < 64u) stack[sp++] = {child, (insideMask & (1u << ci)) != 0u};
      }
    }
  }
}

void SceneCuller::packMask(const u8* vis, u32* maskOut) const {
  for (u32 w = 0; w < words_; w++) {
    const u32 base = w << 5;
    const u32 lim = min(32u, count_ - base);
    u32 bits = 0;
    for (u32 b = 0; b < lim; b++) bits |= u32(vis[base + b] != 0u) << b;
    maskOut[w] = bits;
  }
}

void SceneCuller::cullPass(u32 slot, const HiZBuffer* hiz, u32& outVisible, u32& outFrustumCulled, u32& outHizCulled) {
  const CullPassConfig& cfg = passes_[slot];
  u8* vis = visScratch_[slot].data();
  u32* maskOut = masks_[slot].data();
  if (!count_) {
    outVisible = outFrustumCulled = outHizCulled = 0;
    return;
  }
  std::memset(vis, 0, count_);
  const CullFrustum fr = CullFrustum::fromViewProjection(cfg.viewProjection, cfg.webgpuDepth);
  const HiZBuffer* activeHiZ = (cfg.useHiZ && hiz && hiz->ready()) ? hiz : nullptr;

  u32 totalVis = 0, totalHiz = 0;

  // 1. Traverse static BVH subtrees in parallel.
  const u32 nSub = u32(subtrees_.size());
  if (nSub > 0) {
    u32 subVis[16] = {};
    u32 subHiz[16] = {};
    jobs::parallelFor(nSub, 1u, [&](u32 b, u32 e, u32) {
      for (u32 s = b; s < e; s++) {
        const Subtree& st = subtrees_[s];
        const u32 cls = classifyBox(fr, st.box);
        if (cls == 0u && !st.box.empty()) continue;
        if (activeHiZ && st.allowHiZ && activeHiZ->isBoxOccluded(st.box)) {
          subHiz[s] = st.itemCount;
          continue;
        }
        u32 v = 0, h = 0;
        traverseNode(st.node, fr, activeHiZ, cls == 2u, cfg.layerMask, cfg.shadowOnly, vis, v, h);
        subVis[s] = v;
        subHiz[s] = h;
      }
    });
    for (u32 s = 0; s < nSub; s++) totalVis += subVis[s], totalHiz += subHiz[s];
  }

  // 2. Test dynamic & always-visible items in parallel chunks of 64.
  const u32 nDyn = u32(dynamicIndices_.size());
  if (nDyn > 0) {
    const u32 chunks = jobs::chunksOf(nDyn, 64u);
    ScratchScope sc;
    Span<u32> dynVis = sc.make<u32>(chunks);
    Span<u32> dynHiz = sc.make<u32>(chunks);
    jobs::parallelFor(nDyn, 64u, [&](u32 b, u32 e, u32 ch) {
      u32 v = 0, h = 0;
      for (u32 i = b; i < e; i++) {
        const u32 idx = dynamicIndices_[i];
        const CullItem& it = items_[idx];
        if (it.flags & kCullHidden) continue;
        if (!(it.layerMask & cfg.layerMask)) continue;
        if (cfg.shadowOnly && !(it.flags & kCullShadowCaster)) continue;
        if (it.flags & kCullAlwaysVisible) {
          vis[idx] = 1u;
          v++;
          continue;
        }
        const Aabb box{{it.minX, it.minY, it.minZ}, {it.maxX, it.maxY, it.maxZ}};
        if (!frustumSeesBox(fr, box)) continue;
        if (activeHiZ && !(it.flags & kCullNoHiZ) && activeHiZ->isBoxOccluded(box)) {
          h++;
          continue;
        }
        vis[idx] = 1u;
        v++;
      }
      dynVis[ch] = v;
      dynHiz[ch] = h;
    });
    for (u32 ch = 0; ch < chunks; ch++) totalVis += dynVis[ch], totalHiz += dynHiz[ch];
  }

  // 3. Pack vis[0..count_) -> u32 visibility bitmask directly in WASM memory.
  packMask(vis, maskOut);

  outVisible = totalVis;
  outHizCulled = totalHiz;
  outFrustumCulled = count_ > totalVis + totalHiz ? count_ - totalVis - totalHiz : 0u;
}

u32 SceneCuller::runWave2(u32 passMask) {
  EQ_PROFILE("render.wave2.cull");
  const u64 t0 = os::now();

  // Stage 2a: Parallel Hi-Z software rasterization + mip pyramid for main camera (slot 0).
  u32 rasterTris = 0;
  if ((passMask & 1u) && passes_[0].active && passes_[0].useHiZ && hizW_ && hizH_ && occluderTriCount_ > 0) {
    hiz_.begin(passes_[0].viewProjection, passes_[0].webgpuDepth);
    rasterTris = hiz_.rasterizeTriangles(occluderTris_.data(), occluderTriCount_, occluderTwoSided_);
  } else if (hizW_ && hizH_) {
    hiz_.begin(passes_[0].viewProjection, passes_[0].webgpuDepth);
  }
  const u64 t1 = os::now();

  // Stage 2b: Parallel BVH Frustum + Hi-Z culling across all requested pass slots.
  u32 visCounts[kMaxPasses] = {};
  u32 frCounts[kMaxPasses] = {};
  u32 hizCounts[kMaxPasses] = {};
  u32 activeList[kMaxPasses] = {};
  u32 activeN = 0;
  for (u32 s = 0; s < kMaxPasses; s++) {
    if ((passMask & (1u << s)) && passes_[s].active) activeList[activeN++] = s;
  }

  if (activeN == 1u) {
    const u32 s = activeList[0];
    cullPass(s, s == 0 ? &hiz_ : nullptr, visCounts[s], frCounts[s], hizCounts[s]);
  } else if (activeN > 1u) {
    jobs::Counter c;
    struct PassTask {
      SceneCuller* self;
      u32 slot;
      const HiZBuffer* hiz;
      u32* vis;
      u32* fr;
      u32* hz;
    };
    PassTask tasks[kMaxPasses];
    for (u32 i = 0; i < activeN; i++) {
      const u32 s = activeList[i];
      tasks[i] = {this, s, s == 0 ? &hiz_ : nullptr, &visCounts[s], &frCounts[s], &hizCounts[s]};
      jobs::run(
          c,
          [](void* p) {
            auto* t = static_cast<PassTask*>(p);
            t->self->cullPass(t->slot, t->hiz, *t->vis, *t->fr, *t->hz);
          },
          &tasks[i]);
    }
    jobs::wait(c);
  }

  const u64 t2 = os::now();
  stats_.totalItems = count_;
  stats_.mainVisible = visCounts[0];
  stats_.frustumCulled = frCounts[0];
  stats_.hizCulled = hizCounts[0];
  stats_.occluderTris = rasterTris;
  stats_.rasterUs = u32((t1 - t0) / 1000ull);
  stats_.cullUs = u32((t2 - t1) / 1000ull);
  stats_.maskWords = words_;
  return activeN ? visCounts[activeList[0]] : 0u;
}

// ============================================================================
// StripCuller: Resident 4-Wide SIMD AABB Strip Culler (for web/surface-view.ts)
// ============================================================================

void StripCuller::reserve(u32 maxBoxes) {
  const u32 cap = max(1u, maxBoxes);
  rawBoxes_.resize(usize(cap) * 6);
  boxes4_.resize((cap + 3u) >> 2);
  crews_.resize((cap + kCrew - 1u) / kCrew);
  visible_.assign(cap, 2u);
}

void StripCuller::commit(u32 count) {
  if (count > visible_.size()) reserve(count);
  count_ = count;
  const u32 quads = (count_ + 3u) >> 2;
  const u32 nCrews = (count_ + kCrew - 1u) / kCrew;
  boxes4_.resize(quads);
  crews_.resize(nCrews);
  std::memset(visible_.data(), 2, count_);

  for (u32 q = 0; q < quads; q++) {
    Box4& b4 = boxes4_[q];
    for (u32 k = 0; k < 4; k++) {
      const u32 idx = q * 4u + k;
      if (idx < count_) {
        const f32* src = rawBoxes_.data() + usize(idx) * 6;
        b4.lx[k] = src[0]; b4.ly[k] = src[1]; b4.lz[k] = src[2];
        b4.hx[k] = src[3]; b4.hy[k] = src[4]; b4.hz[k] = src[5];
      } else {
        b4.lx[k] = b4.ly[k] = b4.lz[k] = 0.f;
        b4.hx[k] = b4.hy[k] = b4.hz[k] = 0.f;
      }
    }
  }
  for (u32 c = 0; c < nCrews; c++) {
    Aabb cb;
    const u32 b0 = c * kCrew, b1 = min(count_, b0 + kCrew);
    for (u32 i = b0; i < b1; i++) {
      const f32* src = rawBoxes_.data() + usize(i) * 6;
      cb = join(cb, Aabb{{src[0], src[1], src[2]}, {src[3], src[4], src[5]}});
    }
    crews_[c] = cb;
  }
}

bool StripCuller::cull(const f32* planes, u32 viewCount, Vec3 offset) {
  if (!count_ || !viewCount) return false;
  const u32 nv = min(2u, viewCount);
  // Small conservative epsilon guards f64->f32 precision on grazing triangle strips.
  constexpr f32 kEps = 1e-4f;
  Vec4 pl[2][6];
  for (u32 v = 0; v < nv; v++) {
    for (u32 i = 0; i < 6; i++) {
      const f32* p = planes + usize(v) * 24 + usize(i) * 4;
      pl[v][i] = Vec4(p[0], p[1], p[2], p[3] + p[0] * offset.x + p[1] * offset.y + p[2] * offset.z);
    }
  }

  auto classifyCrew = [&](u32 v, const Aabb& box) -> u32 {
    u32 now = 2u;
    for (u32 i = 0; i < 6; i++) {
      const Vec4& p = pl[v][i];
      const f32 px = p.x > 0.f ? box.hi.x : box.lo.x;
      const f32 py = p.y > 0.f ? box.hi.y : box.lo.y;
      const f32 pz = p.z > 0.f ? box.hi.z : box.lo.z;
      if (px * p.x + py * p.y + pz * p.z + p.w < -kEps) return 0u;
      if (now == 2u) {
        const f32 nx = p.x > 0.f ? box.lo.x : box.hi.x;
        const f32 ny = p.y > 0.f ? box.lo.y : box.hi.y;
        const f32 nz = p.z > 0.f ? box.lo.z : box.hi.z;
        if (nx * p.x + ny * p.y + nz * p.z + p.w < -kEps) now = 1u;
      }
    }
    return now;
  };

  const u32 nCrews = u32(crews_.size());
  const F4 negEps(-kEps);

  auto processCrews = [&](u32 cBegin, u32 cEnd) -> bool {
    bool changed = false;
    for (u32 c = cBegin; c < cEnd; c++) {
      u32 most = 0;
      for (u32 v = 0; v < nv; v++) {
        const u32 cls = classifyCrew(v, crews_[c]);
        if (cls == 2u) {
          most = 2u;
          break;
        }
        if (cls > most) most = cls;
      }
      const u32 j0 = c * kCrew, j1 = min(count_, j0 + kCrew);
      if (most != 1u) {
        const u8 keep = u8(most >> 1);
        for (u32 j = j0; j < j1; j++) {
          if (visible_[j] != keep) visible_[j] = keep, changed = true;
        }
      } else {
        const u32 q0 = j0 >> 2, q1 = (j1 + 3u) >> 2;
        for (u32 q = q0; q < q1; q++) {
          const Box4& b4 = boxes4_[q];
          const F4 lx = F4::load(b4.lx), ly = F4::load(b4.ly), lz = F4::load(b4.lz);
          const F4 hx = F4::load(b4.hx), hy = F4::load(b4.hy), hz = F4::load(b4.hz);
          u32 seenMask = 0;
          for (u32 v = 0; v < nv; v++) {
            B4 out{I4(0).v};
            for (u32 pi = 0; pi < 6; pi++) {
              const Vec4& p = pl[v][pi];
              const F4 px = p.x > 0.f ? hx : lx;
              const F4 py = p.y > 0.f ? hy : ly;
              const F4 pz = p.z > 0.f ? hz : lz;
              out = out | ((px * F4(p.x) + py * F4(p.y) + pz * F4(p.z) + F4(p.w)) < negEps);
            }
            seenMask |= (~mask(out)) & 15u;
          }
          const u32 base = q * 4u, lim = min(4u, j1 - base);
          for (u32 k = 0; k < lim; k++) {
            const u8 keep = u8((seenMask >> k) & 1u);
            if (visible_[base + k] != keep) visible_[base + k] = keep, changed = true;
          }
        }
      }
    }
    return changed;
  };

  if (count_ < 512u || !jobs::workers()) return processCrews(0u, nCrews);

  const u32 grain = 16u;
  const u32 chunks = jobs::chunksOf(nCrews, grain);
  ScratchScope sc;
  Span<u8> flags = sc.make<u8>(chunks);
  jobs::parallelFor(nCrews, grain, [&](u32 b, u32 e, u32 ch) { flags[ch] = u8(processCrews(b, e)); });
  bool anyChanged = false;
  for (u8 f : flags) anyChanged |= (f != 0u);
  return anyChanged;
}

}  // namespace eq::render
