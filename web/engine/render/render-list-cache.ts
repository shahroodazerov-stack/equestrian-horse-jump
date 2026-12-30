// PRE-BUILT RENDER LISTS DRIVEN BY WASM VISIBILITY BITMASKS.
// Three.js traverses the entire scene graph (including every Group and every Bone of every SkinnedMesh)
// and re-sorts all opaque render items on every single pass: main, shadow maps, water mirrors, and relays.
// A scene registered with a RenderListCache flattens its renderables, lights, LODs, and shadow candidates
// into pre-sorted contiguous arrays once, auto-invalidating in O(1) whenever scene topology changes,
// and filters items directly against C++ WASM frustum/Hi-Z visibility bitmasks (tools/three/shared.js).
import * as T from 'three'

export interface RenderListItem {
 id: number
 object: T.Object3D
 geometry: T.BufferGeometry
 material: T.Material
 groupOrder: number
 renderOrder: number
 z: number
 group: T.GeometryGroup | null
}

export type OpaqueSortFn = (a: RenderListItem, b: RenderListItem) => number

export interface CachedLightEntry {
 light: T.Light
 ancestors: readonly T.Object3D[] | null
}

export interface CachedLODEntry {
 lod: T.LOD
 ancestors: readonly T.Object3D[] | null
}

export interface CachedRenderEntry {
 object: T.Object3D
 ancestors: readonly T.Object3D[] | null
 groupIndex: number
 groupOrder: number
 renderOrder: number
 lastMaterial: T.Material
 isSprite: boolean
 isDynamic: boolean
 cullIndex: number
 renderItem: RenderListItem
}

export interface CachedShadowEntry {
 object: T.Object3D
 ancestors: readonly T.Object3D[] | null
 cullIndex: number
 kind: number
}

export interface VisibilityMaskRecord {
 bits: Uint32Array | null
 count: number
}

export interface DirectGLSyncOptions {
 program?: boolean
 vao?: boolean
 textures?: boolean
 maxTexSlot?: number
 framebuffer?: boolean
 keepRenderTarget?: boolean
 blend?: boolean
 depth?: boolean
 cull?: boolean
 colorMask?: boolean
 scissor?: boolean
 rebindUBO?: boolean
}

export interface FastWebGLRenderer extends T.WebGLRenderer {
 places?: Record<string, number>
 syncDirectGL?: (opts?: DirectGLSyncOptions) => void
 invalidateProgramState?: () => void
 uploadSharedCamera?: (camera: T.Camera) => void
 getGLTexture?: (texture: T.Texture) => WebGLTexture | undefined
 getGLFramebuffer?: (renderTarget: T.WebGLRenderTarget) => WebGLFramebuffer | undefined
}

type GlobalTopology = { __eqTopologyVersion?: number }
let manualTopologyBump = 0

export function bumpSceneTopologyVersion() {
 manualTopologyBump++
}

export function getSceneTopologyVersion(): number {
 return ((globalThis as GlobalTopology).__eqTopologyVersion ?? 0) + manualTopologyBump
}

type MatLike = T.Material & { id?: number; map?: T.Texture | null; alphaMap?: T.Texture | null }

// Default Three.js painterSortStable fallback when no custom opaque sort is installed.
function defaultOpaqueSort(a: RenderListItem, b: RenderListItem): number {
 if (a.groupOrder !== b.groupOrder) return a.groupOrder - b.groupOrder
 if (a.renderOrder !== b.renderOrder) return a.renderOrder - b.renderOrder
 const aid = (a.material as MatLike).id ?? 0
 const bid = (b.material as MatLike).id ?? 0
 if (aid !== bid) return aid - bid
 if (a.z !== b.z) return a.z - b.z
 return a.id - b.id
}

function shadowKindKey(o: T.Object3D): number {
 const custom = (o as T.Mesh).customDepthMaterial as MatLike | undefined
 if (custom) return 0x100000 + ((custom.id ?? 0) & 0xfffff)
 const m = (o as T.Mesh).material
 const mat = (Array.isArray(m) ? m[0] : m) as MatLike | undefined
 const g = (o as T.Mesh).geometry
 const morphs = g?.morphAttributes
 return (
  ((o as T.InstancedMesh).isInstancedMesh ? ((o as T.InstancedMesh).instanceColor !== null ? 3 : 1) : 0) +
  ((o as T.InstancedMesh).isInstancedMesh && (o as T.InstancedMesh).morphTexture !== null ? 4 : 0) +
  ((o as T.SkinnedMesh).isSkinnedMesh ? 8 : 0) +
  ((o as T.BatchedMesh).isBatchedMesh ? ((o as unknown as { _colorsTexture?: unknown })._colorsTexture !== null ? 48 : 16) : 0) +
  (morphs?.position ? 64 : 0) +
  (morphs?.normal ? 128 : 0) +
  (morphs?.color ? 256 : 0) +
  ((mat?.alphaTest ?? 0) > 0 || mat?.alphaToCoverage ? 512 : 0) +
  (mat?.map ? 1024 : 0) +
  (mat?.alphaMap ? 2048 : 0) +
  (((mat?.shadowSide ?? mat?.side ?? 0) & 3) << 12)
 )
}

function compareShadowEntries(a: CachedShadowEntry, b: CachedShadowEntry): number {
 return a.kind - b.kind || a.object.id - b.object.id
}

export class RenderListCache {
 readonly scene: T.Scene
 enabled = true
 sortOpaqueByZ = false
 version = 0
 builtTopology = -1
 rootChildren: T.Object3D[] | null = null
 rootLen = -1
 opaqueOrderDirty = false
 cachedOpaqueSort?: OpaqueSortFn

 readonly lights: CachedLightEntry[] = []
 readonly lods: CachedLODEntry[] = []
 readonly opaque: CachedRenderEntry[] = []
 readonly transmissive: CachedRenderEntry[] = []
 readonly transparent: CachedRenderEntry[] = []
 readonly shadows: CachedShadowEntry[] = []

 private readonly renderables: T.Object3D[] = []
 private readonly objectToCullIndex = new Map<T.Object3D, number>()
 private readonly masks = new Map<number, VisibilityMaskRecord>()
 private readonly entrySortFn = (a: CachedRenderEntry, b: CachedRenderEntry) => {
  const fn = this.activeSortFn
  return fn(a.renderItem, b.renderItem)
 }
 private activeSortFn: OpaqueSortFn = defaultOpaqueSort

 constructor(scene: T.Scene, opaqueSort?: OpaqueSortFn) {
  this.scene = scene
  this.cachedOpaqueSort = opaqueSort
  this.rebuild(opaqueSort)
 }

 getTopologyVersion(): number {
  return getSceneTopologyVersion()
 }

 invalidate(): void {
  this.builtTopology = -1
 }

 invalidateOrder(): void {
  this.opaqueOrderDirty = true
 }

 // Register/update a zero-copy C++ WASM visibility bitmask for a specific camera (main, shadow, mirror).
 // Reuses the stored record object per camera id so per-frame updates allocate 0 bytes.
 setVisibilityMask(camera: T.Camera, bits: Uint32Array | null, count?: number): void {
  const id = camera.id
  let rec = this.masks.get(id)
  const n = bits ? (count ?? bits.length * 32) : 0
  if (rec === undefined) {
   rec = { bits, count: n }
   this.masks.set(id, rec)
  } else {
   rec.bits = bits
   rec.count = n
  }
 }

 getMaskRecord(camera: T.Camera): VisibilityMaskRecord | undefined {
  return this.masks.get(camera.id)
 }

 clearVisibilityMasks(): void {
  this.masks.forEach(rec => {
   rec.bits = null
   rec.count = 0
  })
 }

 // Query visibility against the active bitmask for a camera (e.g. for Z-prepass).
 // Returns true if visible or if no mask / unregistered index is present.
 isVisibleInMask(camera: T.Camera, cullIndex: number): boolean {
  if (cullIndex < 0) return true
  const rec = this.masks.get(camera.id)
  if (!rec || !rec.bits || cullIndex >= rec.count) return true
  return (rec.bits[cullIndex >>> 5] & (1 << (cullIndex & 31))) !== 0
 }

 getRenderableObjects(): readonly T.Object3D[] {
  this.ensureFresh()
  return this.renderables
 }

 getOpaqueEntries(): readonly CachedRenderEntry[] {
  this.ensureFresh()
  return this.opaque
 }

 getShadowEntries(): readonly CachedShadowEntry[] {
  this.ensureFresh()
  return this.shadows
 }

 setCullIndex(object: T.Object3D, cullIndex: number): void {
  if (cullIndex < 0) this.objectToCullIndex.delete(object)
  else this.objectToCullIndex.set(object, cullIndex)
  this.syncCullIndex(object, cullIndex)
 }

 // Assign contiguous [0..N-1] cull indices to every unique renderable object in cache order
 // and return the flat list for direct registration in C++ WASM BVH/Hi-Z culling.
 assignSequentialCullIndices(): readonly T.Object3D[] {
  this.ensureFresh()
  this.objectToCullIndex.clear()
  const list = this.renderables
  for (let i = 0, l = list.length; i < l; i++) {
   this.objectToCullIndex.set(list[i], i)
  }
  this.applyCullIndexMap()
  return list
 }

 ensureFresh(opaqueSort?: OpaqueSortFn): void {
  const topo = getSceneTopologyVersion()
  if (this.builtTopology !== topo || this.rootChildren !== this.scene.children || this.rootLen !== this.scene.children.length) {
   this.rebuild(opaqueSort ?? this.cachedOpaqueSort)
  } else if (this.opaqueOrderDirty || (opaqueSort && opaqueSort !== this.cachedOpaqueSort)) {
   this.resortOpaque(opaqueSort ?? this.cachedOpaqueSort)
  }
 }

 resortOpaque(opaqueSort?: OpaqueSortFn): void {
  if (opaqueSort) this.cachedOpaqueSort = opaqueSort
  this.activeSortFn = this.cachedOpaqueSort ?? defaultOpaqueSort
  if (this.opaque.length > 1) this.opaque.sort(this.entrySortFn)
  this.opaqueOrderDirty = false
 }

 rebuild(opaqueSort?: OpaqueSortFn): void {
  if (opaqueSort) this.cachedOpaqueSort = opaqueSort
  const scene = this.scene
  this.lights.length = 0
  this.lods.length = 0
  this.opaque.length = 0
  this.transmissive.length = 0
  this.transparent.length = 0
  this.shadows.length = 0
  this.renderables.length = 0

  const seenRenderable = new Set<T.Object3D>()
  const stack: T.Object3D[] = []
  const addRenderable = (obj: T.Object3D): number => {
   if (!seenRenderable.has(obj)) {
    seenRenderable.add(obj)
    this.renderables.push(obj)
   }
   return this.objectToCullIndex.get(obj) ?? -1
  }

  const pushRenderEntry = (
   obj: T.Object3D,
   geometry: T.BufferGeometry,
   material: T.Material,
   groupOrder: number,
   groupIndex: number,
   group: T.GeometryGroup | null,
   ancestors: readonly T.Object3D[] | null,
   isSprite: boolean,
   isDynamic: boolean,
   cullIndex: number
  ) => {
   const entry: CachedRenderEntry = {
    object: obj,
    ancestors,
    groupIndex,
    groupOrder,
    renderOrder: obj.renderOrder,
    lastMaterial: material,
    isSprite,
    isDynamic,
    cullIndex,
    renderItem: {
     id: obj.id,
     object: obj,
     geometry,
     material,
     groupOrder,
     renderOrder: obj.renderOrder,
     z: 0,
     group
    }
   }
   if ((material as T.MeshPhysicalMaterial).transmission > 0) this.transmissive.push(entry)
   else if (material.transparent === true) this.transparent.push(entry)
   else this.opaque.push(entry)
  }

  const visit = (node: T.Object3D, groupOrder: number, parentDynamic: boolean, ancestors: readonly T.Object3D[] | null) => {
   const isLight = (node as T.Light).isLight === true
   const isGroup = (node as T.Group).isGroup === true
   const isLOD = (node as T.LOD).isLOD === true
   const isSprite = (node as T.Sprite).isSprite === true
   const isMesh = (node as T.Mesh).isMesh === true
   const isLine = (node as T.Line).isLine === true
   const isPoints = (node as T.Points).isPoints === true
   const isDynamic =
    parentDynamic ||
    (node as T.SkinnedMesh).isSkinnedMesh === true ||
    isSprite ||
    node.matrixAutoUpdate === false ||
    node.userData?.dynamic === true

   if (isGroup) {
    groupOrder = node.renderOrder
   } else if (isLOD) {
    this.lods.push({ lod: node as T.LOD, ancestors })
   } else if (isLight) {
    this.lights.push({ light: node as T.Light, ancestors })
   } else if (isSprite) {
    const sp = node as T.Sprite
    const mat = sp.material
    const geom = sp.geometry
    if (mat && geom) {
     const ci = addRenderable(node)
     pushRenderEntry(node, geom, mat, groupOrder, -1, null, ancestors, true, true, ci)
    }
   } else if (isMesh || isLine || isPoints) {
    const mesh = node as T.Mesh
    const geom = mesh.geometry
    const mat = mesh.material
    if (geom && mat) {
     const ci = addRenderable(node)
     this.shadows.push({
      object: node,
      ancestors,
      cullIndex: ci,
      kind: shadowKindKey(node)
     })
     if (Array.isArray(mat)) {
      const groups = geom.groups
      for (let i = 0, l = groups.length; i < l; i++) {
       const g = groups[i]
       const gm = g.materialIndex !== undefined ? mat[g.materialIndex] : undefined
       if (gm) pushRenderEntry(node, geom, gm, groupOrder, i, g, ancestors, false, isDynamic, ci)
      }
     } else {
      pushRenderEntry(node, geom, mat, groupOrder, -1, null, ancestors, false, isDynamic, ci)
     }
    }
   }

   const children = node.children
   const childCount = children.length
   if (childCount === 0) return

   // Skip recursing into Bone hierarchies when a Bone has no non-Bone descendants:
   // Bones are never renderable themselves, though accessories (like tack/reins) could hang off a Bone.
   const isRoot = node === scene
   let childAncestors: readonly T.Object3D[] | null = ancestors
   if (!isRoot) {
    stack.push(node)
    childAncestors = stack.slice()
   }
   for (let i = 0; i < childCount; i++) {
    visit(children[i], groupOrder, isDynamic, childAncestors)
   }
   if (!isRoot) stack.pop()
  }

  visit(scene, 0, false, null)

  this.resortOpaque(this.cachedOpaqueSort)
  if (this.shadows.length > 1) this.shadows.sort(compareShadowEntries)

  this.builtTopology = getSceneTopologyVersion()
  this.rootChildren = scene.children
  this.rootLen = scene.children.length
  this.version++
 }

 private syncCullIndex(object: T.Object3D, cullIndex: number): void {
  for (let i = 0, l = this.opaque.length; i < l; i++) if (this.opaque[i].object === object) this.opaque[i].cullIndex = cullIndex
  for (let i = 0, l = this.transparent.length; i < l; i++) if (this.transparent[i].object === object) this.transparent[i].cullIndex = cullIndex
  for (let i = 0, l = this.transmissive.length; i < l; i++) if (this.transmissive[i].object === object) this.transmissive[i].cullIndex = cullIndex
  for (let i = 0, l = this.shadows.length; i < l; i++) if (this.shadows[i].object === object) this.shadows[i].cullIndex = cullIndex
 }

 private applyCullIndexMap(): void {
  const map = this.objectToCullIndex
  for (let i = 0, l = this.opaque.length; i < l; i++) this.opaque[i].cullIndex = map.get(this.opaque[i].object) ?? -1
  for (let i = 0, l = this.transparent.length; i < l; i++) this.transparent[i].cullIndex = map.get(this.transparent[i].object) ?? -1
  for (let i = 0, l = this.transmissive.length; i < l; i++) this.transmissive[i].cullIndex = map.get(this.transmissive[i].object) ?? -1
  for (let i = 0, l = this.shadows.length; i < l; i++) this.shadows[i].cullIndex = map.get(this.shadows[i].object) ?? -1
 }

 dispose(): void {
  this.enabled = false
  this.lights.length = 0
  this.lods.length = 0
  this.opaque.length = 0
  this.transmissive.length = 0
  this.transparent.length = 0
  this.shadows.length = 0
  this.renderables.length = 0
  this.objectToCullIndex.clear()
  this.masks.clear()
  this.rootChildren = null
 }
}

type CachedScene = T.Scene & { __renderListCache?: RenderListCache }

export function attachRenderListCache(scene: T.Scene, opaqueSort?: OpaqueSortFn): RenderListCache {
 const existing = (scene as CachedScene).__renderListCache
 if (existing) {
  if (opaqueSort) existing.cachedOpaqueSort = opaqueSort
  existing.enabled = true
  existing.invalidate()
  return existing
 }
 const cache = new RenderListCache(scene, opaqueSort)
 ;(scene as CachedScene).__renderListCache = cache
 return cache
}

export function getRenderListCache(scene: T.Scene): RenderListCache | undefined {
 return (scene as CachedScene).__renderListCache
}

export function detachRenderListCache(scene: T.Scene | undefined): void {
 if (!scene) return
 const s = scene as CachedScene
 s.__renderListCache?.dispose()
 delete s.__renderListCache
}

// Safe typed wrappers for patched WebGLRenderer direct-GL state-sync hooks (with unpatched fallback).
export function syncDirectGL(r: T.WebGLRenderer, opts?: DirectGLSyncOptions): void {
 const fast = r as FastWebGLRenderer
 if (fast.syncDirectGL) fast.syncDirectGL(opts)
 else r.resetState()
}

export function invalidateProgramState(r: T.WebGLRenderer): void {
 const fast = r as FastWebGLRenderer
 if (fast.invalidateProgramState) fast.invalidateProgramState()
 else r.resetState()
}

export function uploadSharedCamera(r: T.WebGLRenderer, camera: T.Camera): void {
 ;(r as FastWebGLRenderer).uploadSharedCamera?.(camera)
}
