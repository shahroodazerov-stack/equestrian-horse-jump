// Unified C++ BVH Frustum + SIMD Software Hi-Z Occlusion Culling & Zero-Copy Visibility Bitmasks.
//
// Designs for Wave 2 per-frame parallel execution on eq::jobs:
//   1. Software Hi-Z Depth Buffer (`HiZBuffer`): low-res (default 256x128) SIMD 4-wide
//      tiled depth rasterizer for major static occluders (arena walls, grandstands,
//      hall roofs, terrain ridges) + max-depth mip pyramid with conservative pixel/depth
//      expansion so zero occlusion pop-in ever occurs.
//   2. Unified Scene Culler (`SceneCuller`): static 4-wide SAH BVH + dynamic item array,
//      culling up to 4 passes concurrently (main camera + shadow cascades + mirror/aux)
//      and writing compact u32 visibility bitmasks directly in linear memory.
//   3. Parallel SIMD Strip Culler (`StripCuller`): resident 4-wide AABB + 16-box crew
//      frustum culler replacing JS strip loops in web/surface-view.ts.
//
// All math uses core/scalar.h and core/simd.h (no <cmath>) for bit-identical EQ_SAME_BITS
// across native x86-64, single-core WASM, and pthread WASM.
#pragma once
#include "core/frame_graph.h"
#include "render/base.h"
#include <vector>

namespace eq::render {

// 6-plane frustum packed into two 4-wide SIMD registers (matching Three.js WebGL & WebGPU).
struct CullFrustum {
  F4 x[2], y[2], z[2], d[2];
  Vec4 raw[6];
  // `vp` is column-major projection * view. `webgpuDepth`: false for WebGL [-1,1], true for WebGPU [0,1].
  static CullFrustum fromViewProjection(const Mat4& vp, bool webgpuDepth = false);
  // Creates a frustum directly from 6 inward-facing plane equations (nx, ny, nz, d).
  static CullFrustum fromPlanes(const Vec4 planes[6]);
};

// Returns 0 if outside frustum, 1 if intersecting frustum boundary, 2 if wholly inside frustum.
u32 classifyBox(const CullFrustum& f, const Aabb& box);
bool frustumSeesBox(const CullFrustum& f, const Aabb& box);
bool frustumSeesSphere(const CullFrustum& f, Vec3 centre, f32 radius);

// Software depth buffer + Hierarchical-Z max-depth mip pyramid (0 = near, 1 = far).
class HiZBuffer {
 public:
  static constexpr u32 kDefaultWidth = 256;
  static constexpr u32 kDefaultHeight = 128;
  static constexpr u32 kMaxLevels = 10;
  static constexpr u32 kBands = 8;

  HiZBuffer() = default;
  void init(u32 width = kDefaultWidth, u32 height = kDefaultHeight);

  // Sets camera viewProjection matrix and clears the depth buffer to 1.0 (far).
  void begin(const Mat4& viewProjection, bool webgpuDepth = false);

  // Transforms, clips, and rasterizes `triCount` world-space triangles (9 floats each)
  // in parallel across horizontal bands, then builds the max-depth Hi-Z mip pyramid.
  // Returns number of screen-space triangles actually rasterized.
  u32 rasterizeTriangles(const f32* xyz, u32 triCount, bool twoSided = false);

  // Builds the max-depth mip pyramid from level 0 (called automatically by rasterizeTriangles).
  void buildPyramid();

  // Conservative occlusion tests (returns true ONLY when strictly behind solid occluders).
  // Assumes the AABB/sphere already passed frustum culling.
  bool isBoxOccluded(const Aabb& box) const;
  bool isSphereOccluded(Vec3 centre, f32 radius) const;

  u32 width() const { return w_; }
  u32 height() const { return h_; }
  u32 levels() const { return levels_; }
  bool ready() const { return ready_; }
  f32 depthAt(u32 mip, u32 x, u32 y) const;
  const f32* levelData(u32 mip) const { return data_.data() + offsets_[mip]; }
  u32 levelWidth(u32 mip) const { return mipW_[mip]; }
  u32 levelHeight(u32 mip) const { return mipH_[mip]; }
  void setBias(f32 relBias, f32 absBias) { relBias_ = relBias, absBias_ = absBias; }

 private:
  struct ScreenTri {
    f32 a0, b0, c0;
    f32 a1, b1, c1;
    f32 a2, b2, c2;
    f32 dzdx, dzdy, zBase;
    i32 minX, maxX, minY, maxY;
  };
  void pushClippedTri(Vec4 c0, Vec4 c1, Vec4 c2, bool twoSided);

  u32 w_ = 0, h_ = 0, levels_ = 0;
  u32 mipW_[kMaxLevels] = {};
  u32 mipH_[kMaxLevels] = {};
  u32 offsets_[kMaxLevels] = {};
  std::vector<f32> data_;
  std::vector<ScreenTri> tris_;
  Mat4 clipMat_; // depth remapped to [0, 1] (0=near, 1=far); buffer stores reverse-Z = 1 - cz/cw
  f32 relBias_ = 0.005f;
  f32 absBias_ = 1e-7f;
  bool ready_ = false;
};

// Resident renderable item layout (48 bytes = 12 words, directly writable from JS/WASM).
enum CullFlags : u32 {
  kCullNone = 0,
  kCullAlwaysVisible = 1u << 0, // skip frustum & Hi-Z (always visible unless hidden)
  kCullNoHiZ = 1u << 1,         // frustum cull only; never Hi-Z occluded (e.g. occluders, hero pair)
  kCullDynamic = 1u << 2,       // updated per frame; excluded from static BVH
  kCullShadowCaster = 1u << 3,  // participates in shadow passes
  kCullHidden = 1u << 4,        // object.visible == false
};

struct alignas(16) CullItem {
  f32 minX, minY, minZ;
  f32 maxX, maxY, maxZ;
  f32 cx, cy, cz, radius;
  u32 flags;
  u32 layerMask;
};
static_assert(sizeof(CullItem) == 48);

struct CullPassConfig {
  Mat4 viewProjection;
  u32 layerMask = 0xffffffffu;
  bool useHiZ = false;
  bool shadowOnly = false;
  bool webgpuDepth = false;
  bool active = false;
};

struct CullStats {
  u32 totalItems = 0;
  u32 mainVisible = 0;
  u32 frustumCulled = 0;
  u32 hizCulled = 0;
  u32 occluderTris = 0;
  u32 rasterUs = 0;
  u32 cullUs = 0;
  u32 maskWords = 0;
};

// Unified Scene Culler: static 4-wide SAH BVH + dynamic flat array + software Hi-Z + multi-pass bitmasks.
class SceneCuller {
 public:
  static constexpr u32 kMaxPasses = 4;

  void init(u32 maxItems, u32 hizW = HiZBuffer::kDefaultWidth, u32 hizH = HiZBuffer::kDefaultHeight);

  // Direct pointer to resident CullItem[maxItems] array.
  CullItem* itemsData() { return items_.data(); }
  u32 capacity() const { return u32(items_.size()); }
  u32 count() const { return count_; }

  // Builds the static 4-wide SAH BVH over non-dynamic items [0..count). Call once per venue build.
  void commit(u32 count);

  // Occluder geometry management (stored resident in linear memory).
  f32* reserveOccluders(u32 triCount);
  void commitOccluders(u32 triCount, bool twoSided = false);
  void appendOccluderBoxes(const f32* minMax6, u32 boxCount);
  void clearOccluders();

  // Configures one visibility pass slot (0=main, 1=shadowNear, 2=shadowFar, 3=aux).
  void setPass(u32 slot, const CullPassConfig& cfg);

  // Runs Wave 2 visibility: parallel Hi-Z rasterization (for slot 0 if useHiZ) + parallel BVH
  // frustum/Hi-Z culling for all passes enabled in `passMask` (bit `slot`).
  // Returns visible item count for pass 0 (or first active pass).
  u32 runWave2(u32 passMask);

  // Zero-copy visibility bitmask for pass `slot`: bit (i & 31) of word (i >> 5) is 1 iff visible.
  const u32* maskData(u32 slot) const { return masks_[slot].data(); }
  u32 maskWords() const { return words_; }
  const CullStats& stats() const { return stats_; }
  const HiZBuffer& hiz() const { return hiz_; }

 private:
  struct alignas(16) BvhNode {
    f32 lx[4], ly[4], lz[4], hx[4], hy[4], hz[4];
    u32 child[4]; // node index, or (leafIdx | kLeafBit), or kEmpty
    u32 count[4]; // leaf item count when leaf, or subtree item count for internal node (hiZ stats)
    u32 noHiZMask; // bit i set if child i contains any kCullNoHiZ item
    u32 pad[3];
  };
  static constexpr u32 kLeafBit = 1u << 31;
  static constexpr u32 kEmpty = ~0u;
  static constexpr u32 kLeafMax = 8;

  struct Subtree {
    u32 node = 0;
    u32 itemCount = 0;
    bool allowHiZ = true;
    Aabb box;
  };

  void buildStaticBvh();
  void cullPass(u32 slot, const HiZBuffer* hiz, u32& outVisible, u32& outFrustumCulled, u32& outHizCulled);
  void traverseNode(u32 nodeIdx, const CullFrustum& fr, const HiZBuffer* hiz, bool insideFrustum, u32 layerMask,
                    bool shadowOnly, u8* vis, u32& visCount, u32& hizCulled) const;
  void packMask(const u8* vis, u32* maskOut) const;

  std::vector<CullItem> items_;
  std::vector<u32> staticIndices_;
  std::vector<u32> dynamicIndices_;
  std::vector<BvhNode> nodes_;
  std::vector<u32> leafItems_;
  std::vector<u32> leafOffsets_;
  std::vector<Subtree> subtrees_; // top-level BVH roots for parallel traversal

  std::vector<f32> occluderTris_;
  u32 occluderTriCount_ = 0;
  bool occluderTwoSided_ = false;
  HiZBuffer hiz_;

  CullPassConfig passes_[kMaxPasses];
  std::vector<u8> visScratch_[kMaxPasses];
  std::vector<u32> masks_[kMaxPasses];

  u32 count_ = 0;
  u32 words_ = 0;
  u32 hizW_ = 0, hizH_ = 0;
  CullStats stats_;
};

// Resident SIMD 4-wide AABB strip culler with 16-box crew acceleration (for web/surface-view.ts).
class StripCuller {
 public:
  static constexpr u32 kCrew = 16;

  void reserve(u32 maxBoxes);
  f32* boxesData() { return rawBoxes_.data(); } // 6 floats per box: minX, minY, minZ, maxX, maxY, maxZ
  void commit(u32 count);

  // Tests all boxes against `viewCount` (1 or 2) frustums translated by `offset`.
  // `planes` holds `24 * viewCount` floats (6 planes * 4 floats per view).
  // Writes 0/1 to internal visible() buffer and returns true if any entry changed since previous call.
  bool cull(const f32* planes, u32 viewCount, Vec3 offset);
  void invalidate() { std::memset(visible_.data(), 2, visible_.size()); }
  const u8* visibleData() const { return visible_.data(); }
  u32 count() const { return count_; }

 private:
  struct alignas(16) Box4 {
    f32 lx[4], ly[4], lz[4], hx[4], hy[4], hz[4];
  };
  std::vector<f32> rawBoxes_;
  std::vector<Box4> boxes4_;
  std::vector<Aabb> crews_;
  std::vector<u8> visible_;
  u32 count_ = 0;
};

}  // namespace eq::render
