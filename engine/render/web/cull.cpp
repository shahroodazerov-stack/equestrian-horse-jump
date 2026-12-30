// WASM exports for Unified C++ BVH Frustum + SIMD Software Hi-Z Occlusion Culling,
// Zero-Copy Visibility Bitmasks, Parallel Batch Pieces LOD, Resident Surface Strip Culling,
// and Parallel Instance Visibility (Wave 2).
#include "eq/render/hiz.h"
#include "render/pieces.h"
#include "core/jobs.h"
#include "core/profile.h"
#include <vector>

using namespace eq;
using namespace eq::render;

namespace eq::render {
// Defined in engine/render/web/pieces_web.cpp.
void renderLensSnapshot(Mat4& view, Mat4& projection, f32& height, f32& pixels);
}  // namespace eq::render

namespace {

constexpr u32 kMaxCullers = 8;
SceneCuller* cullers[kMaxCullers] = {};

SceneCuller* cullerOf(u32 handle) {
  return (handle >= 1u && handle <= kMaxCullers) ? cullers[handle - 1u] : nullptr;
}

constexpr u32 kMaxStrips = 256;
StripCuller* stripSlots[kMaxStrips] = {};

StripCuller* stripsOf(u32 handle) {
  return (handle >= 1u && handle <= kMaxStrips) ? stripSlots[handle - 1u] : nullptr;
}

// 48-byte (12-word) WASM32 ABI entry matching interface contract #25.
struct PieceBatchEntry {
  u32 piecesPtr;
  u32 fours;
  u32 worldPtr;
  u32 backs;
  f32 margin;
  u32 bytes;
  u32 startsPtr;
  u32 countsPtr;
  u32 flags;
  u32 outRanges;
  u32 outTriangles;
  u32 outSeen;
};
static_assert(sizeof(PieceBatchEntry) == 48);

std::vector<PieceBatchEntry> pieceBatchEntries;
std::vector<PieceBatchJob> pieceBatchJobs;

}  // namespace

// ============================================================================
// Unified Scene Culler (BVH Frustum + SIMD Hi-Z + Zero-Copy Visibility Bitmask)
// ============================================================================

EQ_EXPORT u32 render_cull_create(u32 maxItems, u32 hizW, u32 hizH) {
  for (u32 i = 0; i < kMaxCullers; i++) {
    if (!cullers[i]) {
      cullers[i] = new SceneCuller();
      cullers[i]->init(maxItems, hizW, hizH);
      return i + 1u;
    }
  }
  return 0u;
}

EQ_EXPORT void render_cull_free(u32 handle) {
  if (handle >= 1u && handle <= kMaxCullers && cullers[handle - 1u]) {
    delete cullers[handle - 1u];
    cullers[handle - 1u] = nullptr;
  }
}

EQ_EXPORT void* render_cull_items_ptr(u32 handle) {
  SceneCuller* c = cullerOf(handle);
  return c ? c->itemsData() : nullptr;
}

EQ_EXPORT void render_cull_commit(u32 handle, u32 count) {
  if (SceneCuller* c = cullerOf(handle)) c->commit(count);
}

EQ_EXPORT f32* render_cull_occluders_ptr(u32 handle, u32 triCount) {
  SceneCuller* c = cullerOf(handle);
  return c ? c->reserveOccluders(triCount) : nullptr;
}

EQ_EXPORT void render_cull_occluders_commit(u32 handle, u32 triCount, u32 twoSided) {
  if (SceneCuller* c = cullerOf(handle)) c->commitOccluders(triCount, twoSided != 0u);
}

EQ_EXPORT void render_cull_occluder_boxes(u32 handle, const f32* boxesPtr, u32 boxCount) {
  if (SceneCuller* c = cullerOf(handle)) c->appendOccluderBoxes(boxesPtr, boxCount);
}

EQ_EXPORT void render_cull_occluders_clear(u32 handle) {
  if (SceneCuller* c = cullerOf(handle)) c->clearOccluders();
}

EQ_EXPORT u32 render_cull_pass(u32 handle, u32 slot, const f32* vpPtr, u32 layerMask, u32 useHiZ, u32 shadowOnly, u32 webgpuDepth) {
  SceneCuller* c = cullerOf(handle);
  if (!c || slot >= SceneCuller::kMaxPasses || !vpPtr) return 0u;
  CullPassConfig cfg;
  std::memcpy(&cfg.viewProjection, vpPtr, sizeof(Mat4));
  cfg.layerMask = layerMask;
  cfg.useHiZ = useHiZ != 0u;
  cfg.shadowOnly = shadowOnly != 0u;
  cfg.webgpuDepth = webgpuDepth != 0u;
  cfg.active = true;
  c->setPass(slot, cfg);
  return 1u;
}

EQ_EXPORT u32 render_cull_run_wave2(u32 handle, u32 passMask) {
  SceneCuller* c = cullerOf(handle);
  return c ? c->runWave2(passMask) : 0u;
}

EQ_EXPORT const u32* render_cull_mask_ptr(u32 handle, u32 slot) {
  SceneCuller* c = cullerOf(handle);
  return (c && slot < SceneCuller::kMaxPasses) ? c->maskData(slot) : nullptr;
}

EQ_EXPORT const u32* render_cull_stats_ptr(u32 handle) {
  SceneCuller* c = cullerOf(handle);
  return c ? reinterpret_cast<const u32*>(&c->stats()) : nullptr;
}

// ============================================================================
// Parallel Batch Pieces LOD Selection (Wave 2)
// ============================================================================

EQ_EXPORT void* render_pieces_batch_buf(u32 capacity) {
  if (pieceBatchEntries.size() < capacity) {
    pieceBatchEntries.resize(capacity);
    pieceBatchJobs.resize(capacity);
  }
  return pieceBatchEntries.data();
}

EQ_EXPORT void render_pieces_choose_batch(u32 count, u32 cullHandle) {
  if (!count) return;
  EQ_PROFILE("render.pieces.batch");
  const u32 n = min(count, u32(pieceBatchEntries.size()));
  for (u32 i = 0; i < n; i++) {
    const PieceBatchEntry& e = pieceBatchEntries[i];
    PieceBatchJob& j = pieceBatchJobs[i];
    j.pieces = reinterpret_cast<const Four*>(uintptr_t(e.piecesPtr));
    j.fours = e.fours;
    j.world = e.worldPtr ? reinterpret_cast<const Mat4*>(uintptr_t(e.worldPtr)) : nullptr;
    j.backs = e.backs;
    j.margin = e.margin;
    j.bytes = e.bytes;
    j.starts = reinterpret_cast<i32*>(uintptr_t(e.startsPtr));
    j.counts = reinterpret_cast<i32*>(uintptr_t(e.countsPtr));
    j.flags = e.flags;
    j.result = Cut{};
  }
  Mat4 view, proj;
  f32 height = 1.f, pixels = 0.7f;
  renderLensSnapshot(view, proj, height, pixels);
  const SceneCuller* c = cullerOf(cullHandle);
  const HiZBuffer* hiz = (c && c->hiz().ready()) ? &c->hiz() : nullptr;
  chooseBatch({pieceBatchJobs.data(), n}, view, proj, height, pixels, hiz);
  for (u32 i = 0; i < n; i++) {
    pieceBatchEntries[i].outRanges = pieceBatchJobs[i].result.ranges;
    pieceBatchEntries[i].outTriangles = pieceBatchJobs[i].result.triangles;
    pieceBatchEntries[i].outSeen = pieceBatchJobs[i].result.seen;
  }
}

// ============================================================================
// Resident SIMD Surface Strip Culling (for web/surface-view.ts)
// ============================================================================

EQ_EXPORT u32 render_strips_create(u32 maxBoxes) {
  for (u32 i = 0; i < kMaxStrips; i++) {
    if (!stripSlots[i]) {
      stripSlots[i] = new StripCuller();
      stripSlots[i]->reserve(maxBoxes);
      return i + 1u;
    }
  }
  return 0u;
}

EQ_EXPORT void render_strips_free(u32 handle) {
  if (handle >= 1u && handle <= kMaxStrips && stripSlots[handle - 1u]) {
    delete stripSlots[handle - 1u];
    stripSlots[handle - 1u] = nullptr;
  }
}

EQ_EXPORT f32* render_strips_boxes_ptr(u32 handle, u32 maxBoxes) {
  StripCuller* s = stripsOf(handle);
  if (!s) return nullptr;
  s->reserve(maxBoxes);
  return s->boxesData();
}

EQ_EXPORT void render_strips_commit(u32 handle, u32 count) {
  if (StripCuller* s = stripsOf(handle)) s->commit(count);
}

EQ_EXPORT u32 render_strips_cull(u32 handle, const f32* planes, u32 viewCount, f32 ox, f32 oy, f32 oz) {
  StripCuller* s = stripsOf(handle);
  return (s && planes) ? u32(s->cull(planes, viewCount, {ox, oy, oz})) : 0u;
}

EQ_EXPORT const u8* render_strips_visible_ptr(u32 handle) {
  StripCuller* s = stripsOf(handle);
  return s ? s->visibleData() : nullptr;
}

EQ_EXPORT void render_strips_invalidate(u32 handle) {
  if (StripCuller* s = stripsOf(handle)) s->invalidate();
}

// ============================================================================
// Parallel Resident Rows-In-Sight (SIMD + jobs::parallelFor for large beds)
// ============================================================================

EQ_EXPORT i32 render_rows_in_sight_parallel(const f32* balls, u32 count, u32 front, const f32* view30, f32 room) {
  if (!balls || !count || !view30) return 0;
  F4 nx[6], ny[6], nz[6], at[6], reach[6];
  for (u32 k = 0; k < 6; k++) {
    const f32* p = view30 + 4 * k;
    nx[k] = F4(p[0]);
    ny[k] = F4(p[1]);
    nz[k] = F4(p[2]);
    at[k] = F4(p[3]);
    reach[k] = F4(view30[24 + k]);
  }
  const auto scanRange = [&](u32 iBegin, u32 iEnd, u32& outNear) -> bool {
    u32 nearCount = 0;
    for (u32 i = iBegin; i < iEnd; i += 4) {
      const u32 n = min(4u, iEnd - i);
      F4 x, y, z, r;
      if (n == 4u) {
        x = F4::load(balls + 4u * i);
        y = F4::load(balls + 4u * i + 4u);
        z = F4::load(balls + 4u * i + 8u);
        r = F4::load(balls + 4u * i + 12u);
      } else {
        f32 last[16] = {};
        std::memcpy(last, balls + 4u * i, 16u * usize(n));
        x = F4::load(last);
        y = F4::load(last + 4);
        z = F4::load(last + 8);
        r = F4::load(last + 12);
      }
      transpose(x, y, z, r);
      const F4 shade = F4(2.f) * r + F4(3.f);
      F4 least = nx[0] * x + ny[0] * y + (nz[0] * z + at[0]) + shade * reach[0];
      for (u32 k = 1; k < 6; k++) least = min(least, nx[k] * x + ny[k] * y + (nz[k] * z + at[k]) + shade * reach[k]);
      const F4 depth = least + r;
      const u32 real = (1u << n) - 1u;
      const u32 seen = mask(depth > F4::zero()) & real;
      const u32 behind = i >= front ? 15u : i + 4u <= front ? 0u : (15u << (front - i)) & 15u;
      if (seen & behind) return false;
      nearCount += u32(__builtin_popcount(mask(depth > F4(-room)) & real));
    }
    outNear = nearCount;
    return true;
  };

  if (count < 2048u || !jobs::workers()) {
    u32 nearCount = 0;
    return scanRange(0u, count, nearCount) ? i32(nearCount) : -1;
  }

  constexpr u32 kGrain = 512u; // multiple of 4
  const u32 chunks = jobs::chunksOf(count, kGrain);
  ScratchScope sc;
  Span<i32> results = sc.make<i32>(chunks);
  jobs::parallelFor(count, kGrain, [&](u32 b, u32 e, u32 ch) {
    u32 nearCount = 0;
    results[ch] = scanRange(b, e, nearCount) ? i32(nearCount) : -1;
  });
  u32 total = 0;
  for (i32 r : results) {
    if (r < 0) return -1;
    total += u32(r);
  }
  return i32(total);
}
