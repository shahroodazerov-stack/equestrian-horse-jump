#include "eq/render/hiz.h"
#include "render/pieces.h"
#include "core/hash.h"
#include "core/random.h"
#include "test.h"
#include "shapes.h"

using namespace eq;
using namespace eq::render;

namespace {

// Standard Three.js WebGL right-handed perspective matrix (NDC Z in [-1, 1], -Z forward).
Mat4 glPerspective(f32 fovY, f32 aspect, f32 near, f32 far) {
  const f32 t = 1.f / eq::tan(fovY * 0.5f);
  Mat4 m;
  m.c[0] = {t / aspect, 0.f, 0.f, 0.f};
  m.c[1] = {0.f, t, 0.f, 0.f};
  m.c[2] = {0.f, 0.f, -(far + near) / (far - near), -1.f};
  m.c[3] = {0.f, 0.f, -(2.f * far * near) / (far - near), 0.f};
  return m;
}

// Standard Three.js WebGL orthographic matrix (NDC Z in [-1, 1]).
Mat4 glOrtho(f32 left, f32 right, f32 bottom, f32 top, f32 near, f32 far) {
  Mat4 m;
  m.c[0] = {2.f / (right - left), 0.f, 0.f, 0.f};
  m.c[1] = {0.f, 2.f / (top - bottom), 0.f, 0.f};
  m.c[2] = {0.f, 0.f, -2.f / (far - near), 0.f};
  m.c[3] = {-(right + left) / (right - left), -(top + bottom) / (top - bottom), -(far + near) / (far - near), 1.f};
  return m;
}

void pushQuad(std::vector<f32>& out, Vec3 a, Vec3 b, Vec3 c, Vec3 d) {
  auto put = [&](Vec3 p) { out.push_back(p.x); out.push_back(p.y); out.push_back(p.z); };
  put(a); put(b); put(c);
  put(a); put(c); put(d);
}

}  // namespace

TEST(hiz_conservative_occlusion_zero_popin) {
  // Camera at (0, 2, 10) looking along -Z at origin.
  const Mat4 view = viewOf(lookAt({0.f, 2.f, 10.f}, {0.f, 2.f, 0.f}));
  const Mat4 proj = glPerspective(47.f * kDegree, 16.f / 9.f, 0.1f, 500.f);
  const Mat4 vp = mul(proj, view);

  // Solid stadium wall at z = 0, x in [-6, 6], y in [0, 5], facing +Z (CCW toward camera).
  // Both left/right/top/bottom edges of the wall lie inside the camera frustum!
  std::vector<f32> wall;
  pushQuad(wall, {-6.f, 0.f, 0.f}, {6.f, 0.f, 0.f}, {6.f, 5.f, 0.f}, {-6.f, 5.f, 0.f});

  HiZBuffer hiz;
  hiz.init(256, 128);
  hiz.begin(vp, false);
  const u32 rasterized = hiz.rasterizeTriangles(wall.data(), u32(wall.size() / 9), false);
  SEE(rasterized == 2u, "expected 2 wall tris, got %u", rasterized);
  SEE(hiz.ready());

  // 1. Box strictly behind the center of the wall -> MUST be occluded!
  SEE(hiz.isBoxOccluded(Aabb{{-2.f, 1.f, -8.f}, {2.f, 4.f, -4.f}}), "box behind wall should be occluded");
  // Even across the quad's shared diagonal, there must be ZERO seam!
  SEE(hiz.isBoxOccluded(Aabb{{-1.f, 2.f, -6.f}, {1.f, 4.f, -3.f}}), "box behind quad diagonal must be occluded");

  // 2. Box IN FRONT of the wall -> MUST NOT be occluded!
  SEE(!hiz.isBoxOccluded(Aabb{{-2.f, 1.f, 1.f}, {2.f, 4.f, 3.f}}), "box in front of wall must be visible");

  // 3. Box touching the front of the wall (Z-fighting / contact test) -> MUST NOT be occluded!
  SEE(!hiz.isBoxOccluded(Aabb{{-1.f, 2.f, -0.005f}, {1.f, 4.f, 0.005f}}), "box touching wall must be visible");

  // 4. Box peeking by just 0.05m past the projected right or top edge of the wall -> MUST NOT be occluded!
  // From eye (0, 2, 10) past wall top (y=5, z=0), line-of-sight at z=-3 is y = 2 + 3*(13/10) = 5.90m.
  // Past wall right edge (x=6, z=0), line-of-sight at z=-3 is x = 6*(13/10) = 7.80m.
  SEE(!hiz.isBoxOccluded(Aabb{{7.5f, 1.f, -5.f}, {7.85f, 4.f, -3.f}}), "box peeking right edge must be visible");
  SEE(!hiz.isBoxOccluded(Aabb{{-1.f, 5.5f, -5.f}, {1.f, 5.95f, -3.f}}), "box peeking top edge must be visible");
  // And comfortably below the projected top edge (y=4.5, clear of conservative mip margin) -> occluded!
  SEE(hiz.isBoxOccluded(Aabb{{-1.f, 2.f, -5.f}, {1.f, 4.5f, -3.f}}), "box well below projected top edge should be occluded");

  // 5. Box straddling camera near plane -> MUST NOT be occluded!
  SEE(!hiz.isBoxOccluded(Aabb{{-2.f, 0.f, 9.5f}, {2.f, 4.f, 10.5f}}), "near-plane box must be visible");

  // 6. Fuzz test: 1000 random boxes placed IN FRONT of the wall (z in [0.05, 9.5]) -> ZERO false culls!
  Random rng(12345);
  u32 falseCulls = 0;
  for (u32 i = 0; i < 1000; i++) {
    const Vec3 c{rng.between(-9.f, 9.f), rng.between(0.5f, 7.5f), rng.between(0.2f, 9.f)};
    const Vec3 h{rng.between(0.05f, 0.5f), rng.between(0.05f, 0.5f), rng.between(0.05f, 0.15f)};
    if (hiz.isBoxOccluded(Aabb::around(c, h))) falseCulls++;
  }
  SEE(falseCulls == 0u, "%u false culls in front of wall!", falseCulls);
}

TEST(scene_culler_bvh_hiz_and_shadow_bitmasks_same_bits) {
  constexpr u32 kItems = 2048;
  SceneCuller culler;
  culler.init(kItems, 256, 128);
  CullItem* items = culler.itemsData();
  Random rng(777);

  // Place 1024 items in front of wall (z in [2, 35]), 768 behind wall (z in [-40, -3]),
  // and 256 behind the camera (z in [45, 90]).
  for (u32 i = 0; i < kItems; i++) {
    Vec3 c;
    if (i < 1024) c = {rng.between(-30.f, 30.f), rng.between(0.5f, 6.f), rng.between(2.f, 35.f)};
    else if (i < 1792) c = {rng.between(-18.f, 18.f), rng.between(0.5f, 6.f), rng.between(-35.f, -4.f)};
    else c = {rng.between(-20.f, 20.f), rng.between(0.5f, 6.f), rng.between(48.f, 90.f)};
    const Vec3 h{rng.between(0.3f, 1.2f), rng.between(0.3f, 1.2f), rng.between(0.3f, 1.2f)};
    const Aabb b = Aabb::around(c, h);
    items[i] = {b.lo.x, b.lo.y, b.lo.z, b.hi.x, b.hi.y, b.hi.z, c.x, c.y, c.z, length(h),
                (i % 16 == 0 ? kCullDynamic : kCullNone) | (i % 2 == 0 ? kCullShadowCaster : kCullNone), 1u};
  }
  // Mark item 0 as AlwaysVisible (even behind camera) and item 1 as Hidden, item 2 as NoHiZ behind wall.
  items[0].minZ = 80.f; items[0].maxZ = 82.f; items[0].flags = kCullAlwaysVisible;
  items[1].flags = kCullHidden;
  items[2].minX = -1.f; items[2].maxX = 1.f; items[2].minY = 1.f; items[2].maxY = 3.f;
  items[2].minZ = -10.f; items[2].maxZ = -8.f; items[2].flags = kCullNoHiZ;
  culler.commit(kItems);

  // Add a huge arena wall/grandstand occluder box at z in [-1.5, -0.5], x in [-30, 30], y in [0, 14].
  const f32 wallBox[6] = {-30.f, 0.f, -1.5f, 30.f, 14.f, -0.5f};
  culler.appendOccluderBoxes(wallBox, 1u);

  const Mat4 mainView = viewOf(lookAt({0.f, 3.f, 40.f}, {0.f, 3.f, 0.f}));
  const Mat4 mainProj = glPerspective(47.f * kDegree, 16.f / 9.f, 0.1f, 500.f);
  const Mat4 shadowView = viewOf(lookAt({20.f, 35.f, 20.f}, {0.f, 0.f, 0.f}));
  const Mat4 shadowProj = glOrtho(-35.f, 35.f, -35.f, 35.f, 1.f, 120.f);

  CullPassConfig mainCfg;
  mainCfg.viewProjection = mul(mainProj, mainView);
  mainCfg.useHiZ = true;
  mainCfg.layerMask = 1u;

  CullPassConfig shadowCfg;
  shadowCfg.viewProjection = mul(shadowProj, shadowView);
  shadowCfg.useHiZ = false;
  shadowCfg.shadowOnly = true;
  shadowCfg.layerMask = 1u;

  culler.setPass(0u, mainCfg);
  culler.setPass(1u, shadowCfg);

  const u32 visMain = culler.runWave2(0b11u);
  const CullStats st = culler.stats();
  const u32* mainMask = culler.maskData(0u);
  const u32* shadowMask = culler.maskData(1u);

  // Verify special flags respected.
  SEE((mainMask[0] & 1u) == 1u, "alwaysVisible item 0 must be visible");
  SEE(((mainMask[0] >> 1) & 1u) == 0u, "hidden item 1 must be culled");
  SEE(((mainMask[0] >> 2) & 1u) == 1u, "noHiZ item 2 behind wall must remain visible");

  // Verify Hi-Z culled a substantial chunk of behind-wall items!
  SEE(st.hizCulled > 350u, "expected >350 Hi-Z culled behind grandstand wall, got %u", st.hizCulled);
  SEE(visMain > 400u && visMain < 1200u, "unexpected mainVisible=%u", visMain);

  // Verify shadow pass only outputs kCullShadowCaster items.
  for (u32 i = 0; i < kItems; i++) {
    const bool inShadow = ((shadowMask[i >> 5] >> (i & 31u)) & 1u) != 0u;
    if (inShadow) MUST((items[i].flags & kCullShadowCaster) != 0u, "non-caster %u in shadow mask", i);
  }

  // Cross-target & thread-count determinism check (SAME_BITS).
  const u64 hashMulti = hash64(mainMask, usize(culler.maskWords()) * 4u) ^
                        (hash64(shadowMask, usize(culler.maskWords()) * 4u) * 1099511628211ull);

  jobs::shutdown();
  culler.runWave2(0b11u);
  const u64 hashSingle = hash64(culler.maskData(0u), usize(culler.maskWords()) * 4u) ^
                         (hash64(culler.maskData(1u), usize(culler.maskWords()) * 4u) * 1099511628211ull);
  jobs::init();
  SEE(hashMulti == hashSingle, "multi-core vs single-core visibility bitmask mismatch!");
  SAME_BITS("hiz_bvh_bitmask", hashMulti);

  // Measure Wave 2 speed.
  const f64 ms = test::measure([&] { culler.runWave2(0b11u); });
  std::printf("  Wave 2 BVH+Hi-Z (%u items, main+shadow): %.3f ms, mainVis=%u, frustumCulled=%u, hizCulled=%u (%.0f%% behind-wall culled)\n",
              kItems, ms, st.mainVisible, st.frustumCulled, st.hizCulled, 100.0 * f64(st.hizCulled) / 768.0);
}

TEST(pieces_batch_matches_serial_choose) {
  Shape s = ball(48);
  std::vector<Four> pieces;
  std::vector<u32> all;
  makePieces(s.view(), s.indices, PieceOptions{}, pieces, all);

  constexpr u32 kMeshes = 12;
  std::vector<Mat4> worlds(kMeshes);
  std::vector<std::vector<i32>> startsB(kMeshes), countsB(kMeshes), startsS(kMeshes), countsS(kMeshes);
  std::vector<PieceBatchJob> jobsList(kMeshes);
  for (u32 i = 0; i < kMeshes; i++) {
    worlds[i] = compose({f32(i) * 3.f - 15.f, 1.f, -8.f - f32(i % 4) * 5.f}, Quat{}, {1.f, 1.f, 1.f});
    startsB[i].resize(pieces.size() * 4);
    countsB[i].resize(pieces.size() * 4);
    startsS[i].resize(pieces.size() * 4);
    countsS[i].resize(pieces.size() * 4);
    jobsList[i] = {pieces.data(), u32(pieces.size()), &worlds[i], 0u, 0.f, 4u, startsB[i].data(), countsB[i].data(), 0u, {}};
  }

  const Mat4 view = viewOf(lookAt({0.f, 2.f, 10.f}, {0.f, 1.f, -10.f}));
  const Mat4 proj = glPerspective(47.f * kDegree, 16.f / 9.f, 0.1f, 500.f);
  chooseBatch({jobsList.data(), kMeshes}, view, proj, 1080.f, 0.7f, nullptr);

  // Compare against serial choose() per mesh.
  const Mat4 both = mul(proj, view);
  const Vec3 eye = inverseAffine(view).c[3].xyz();
  u64 digest = 0;
  for (u32 i = 0; i < kMeshes; i++) {
    Look l;
    const Mat4 clip = mul(both, worlds[i]);
    l.eye = mulPoint(inverseAffine(worlds[i]), eye);
    l.parallel = false;
    const auto row = [&](u32 r) { return Vec4((&clip.c[0].x)[r], (&clip.c[1].x)[r], (&clip.c[2].x)[r], (&clip.c[3].x)[r]); };
    const Vec4 rx = row(0), ry = row(1), rz = row(2), rw = row(3);
    l.planes[0] = rw + rx; l.planes[1] = rw + rx * -1.f;
    l.planes[2] = rw + ry; l.planes[3] = rw + ry * -1.f;
    l.planes[4] = rw + rz * -1.f; l.planes[5] = rw + rz;
    for (Vec4& p : l.planes) { const f32 n = length(p.xyz()); p = p * (1.f / max(n, 1e-20f)); }
    l.fine = 0.7f * 2.f / (proj.c[1].y * 1080.f);
    l.near = 1e-3f;
    l.backs = false;
    const Cut ref = choose({pieces.data(), pieces.size()}, l, 4u, startsS[i].data(), countsS[i].data());
    MUST(ref.ranges == jobsList[i].result.ranges && ref.triangles == jobsList[i].result.triangles,
         "batch mismatch on mesh %u: got %u/%u want %u/%u", i, jobsList[i].result.ranges, jobsList[i].result.triangles, ref.ranges, ref.triangles);
    for (u32 r = 0; r < ref.ranges; r++) {
      MUST(startsB[i][r] == startsS[i][r] && countsB[i][r] == countsS[i][r], "range mismatch");
    }
    digest ^= hash64(startsB[i].data(), usize(ref.ranges) * 4u) + u64(i) * 2654435761ull;
  }
  SAME_BITS("pieces_batch", digest);
}

TEST(strip_culler_matches_scalar_frustum) {
  constexpr u32 kStrips = 2048;
  StripCuller sc;
  sc.reserve(kStrips);
  f32* raw = sc.boxesData();
  Random rng(99);
  for (u32 i = 0; i < kStrips; i++) {
    const f32 x = rng.between(-80.f, 80.f), y = rng.between(-2.f, 18.f), z = rng.between(-80.f, 80.f);
    raw[6 * i + 0] = x - 1.5f; raw[6 * i + 1] = y - 0.5f; raw[6 * i + 2] = z - 1.5f;
    raw[6 * i + 3] = x + 1.5f; raw[6 * i + 4] = y + 0.5f; raw[6 * i + 5] = z + 1.5f;
  }
  sc.commit(kStrips);

  const Mat4 vp = mul(glPerspective(50.f * kDegree, 1.6f, 0.1f, 200.f), viewOf(lookAt({5.f, 4.f, 20.f}, {0.f, 2.f, -20.f})));
  const CullFrustum fr = CullFrustum::fromViewProjection(vp, false);
  f32 planes[24];
  for (u32 i = 0; i < 6; i++) {
    planes[4 * i + 0] = fr.raw[i].x;
    planes[4 * i + 1] = fr.raw[i].y;
    planes[4 * i + 2] = fr.raw[i].z;
    planes[4 * i + 3] = fr.raw[i].w;
  }

  const Vec3 offset{2.f, 0.f, -3.f};
  SEE(sc.cull(planes, 1u, offset), "first strip cull must report changed");
  SEE(!sc.cull(planes, 1u, offset), "identical second strip cull must report unchanged");

  const u8* vis = sc.visibleData();
  u32 kept = 0;
  for (u32 i = 0; i < kStrips; i++) {
    const Aabb b{{raw[6 * i + 0] + offset.x, raw[6 * i + 1] + offset.y, raw[6 * i + 2] + offset.z},
                 {raw[6 * i + 3] + offset.x, raw[6 * i + 4] + offset.y, raw[6 * i + 5] + offset.z}};
    const bool scalarSeen = frustumSeesBox(fr, b);
    if (scalarSeen) MUST(vis[i] == 1u, "strip %u falsely culled!", i);
    kept += vis[i];
  }
  SEE(kept > 100u && kept < kStrips - 200u, "strip kept=%u of %u", kept, kStrips);
  SAME_BITS("strip_cull", hash64(vis, kStrips));
}
