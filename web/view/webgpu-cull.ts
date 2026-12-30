// GPU-driven frustum, bounding-sphere, distance, screen-size, and Hi-Z occlusion
// culling with indirect draw buffer compaction for the WebGPU fast path.
//
// Exports both the WebGPU compute pipeline (`WebGpuCullPipeline`) and exact
// binary-layout packers + CPU reference evaluator (`cullObjectsCpu`) so WGSL
// struct offsets, frustum extraction, Hi-Z mip generation, and indirect draw
// compaction can be unit-tested in Node and verified bit-for-bit against real
// WebGPU compute execution.
import {
 GPU_BUFFER_USAGE,
 GPU_MAP_MODE,
 GPU_SHADER_STAGE,
 GPU_TEXTURE_USAGE,
 type GpuBindGroupLayoutLike,
 type GpuBindGroupLike,
 type GpuBufferLike,
 type GpuCommandEncoderLike,
 type GpuComputePipelineLike,
 type GpuDeviceLike,
 type GpuTextureLike,
} from './webgpu'

export const CULL_WORKGROUP_SIZE=64
export const CULL_UNIFORM_BYTES=256   // 64 x 4 bytes, 256-byte uniform alignment
export const CULL_OBJECT_BYTES=48     // 3 x vec4 (sphere, extents+maxDist, meta)
export const DRAW_INDIRECT_BYTES=20   // WebGPU DrawIndexedIndirect: 5 x 4 bytes

export const CULL_FLAG_ACTIVE=1<<0
export const CULL_FLAG_SKIP_FRUSTUM=1<<1
export const CULL_FLAG_SKIP_HIZ=1<<2
export const CULL_FLAG_SKIP_DISTANCE=1<<3
export const CULL_FLAG_SKIP_SCREEN_SIZE=1<<4

export interface CullObjectDesc{
 cx:number
 cy:number
 cz:number
 radius:number
 ex?:number           // AABB half-extent X (defaults to radius if all extents omitted/<=0)
 ey?:number           // AABB half-extent Y
 ez?:number           // AABB half-extent Z
 maxDistance?:number  // Per-object draw distance override (<= 0 uses global maxDrawDistance)
 bucket?:number       // Draw bucket index into indirect draw commands
 instanceId?:number   // Instance index emitted into compacted visibleIndices
 flags?:number        // Bitmask of CULL_FLAG_* (defaults to CULL_FLAG_ACTIVE)
 minScreenPx?:number  // Per-object minimum projected diameter in pixels (<= 0 uses global)
}

export interface DrawBucketDesc{
 indexCount:number
 firstIndex?:number
 baseVertex?:number
 firstInstance:number // Base offset into visibleIndices[] for this bucket
 maxInstances:number  // Maximum capacity reserved for this bucket
}

export interface CullCameraParams{
 // Column-major 4x4 projection * view matrix (Three.js Matrix4.elements layout)
 viewProj:ArrayLike<number>
 // True if viewProj already outputs clip Z in [0, 1]; false (default) for Three.js [-1, 1]
 zZeroToOne?:boolean
 cameraX:number
 cameraY:number
 cameraZ:number
 maxDrawDistance?:number  // Global draw distance cap in metres (0 = unlimited)
 projScaleY?:number       // 0.5 * proj[1][1] * viewportHeight (for pixel-size culling)
 minScreenPx?:number      // Global minimum projected diameter in pixels (0 = disabled)
 nearPlane?:number        // Camera near plane in metres (default 0.04)
 farPlane?:number         // Camera far plane in metres (default 1800)
 hizEnabled?:boolean      // Enable Hi-Z occlusion testing against uploaded depth pyramid
 hizDepthBias?:number     // Conservative bias added to occluder max-depth (default 1e-4)
 hizWidth?:number
 hizHeight?:number
 hizMipCount?:number
}

export interface DrawIndirectResult{
 indexCount:number
 instanceCount:number
 firstIndex:number
 baseVertex:number
 firstInstance:number
}

export interface CullReadbackResult{
 buckets:DrawIndirectResult[]
 visibleIndices:Uint32Array
 visibilityBits:Uint32Array
 totalVisible:number
 totalObjects:number
}

export interface HiZPyramidCpu{
 width:number
 height:number
 mipCount:number
 levels:Float32Array[]
}

// WGSL Shader 1: Reset per-bucket indirect instanceCount and visibility bitmask words on GPU.
export const CULL_RESET_WGSL=/* wgsl */`
struct CullUniforms {
  planes: array<vec4<f32>, 6>,
  viewProj: mat4x4<f32>,
  cameraPos: vec4<f32>,
  hizParams: vec4<f32>,
  counts: vec4<u32>,
  lodParams: vec4<f32>,
  reserved0: vec4<f32>,
  reserved1: vec4<f32>,
};

struct DrawIndexedIndirect {
  indexCount: u32,
  instanceCount: atomic<u32>,
  firstIndex: u32,
  baseVertex: i32,
  firstInstance: u32,
};

@group(0) @binding(0) var<uniform> uniforms: CullUniforms;
@group(0) @binding(1) var<storage, read_write> drawCommands: array<DrawIndexedIndirect>;
@group(0) @binding(2) var<storage, read_write> visibilityBits: array<atomic<u32>>;

@compute @workgroup_size(64, 1, 1)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let i = gid.x;
  if (i < uniforms.counts.y) {
    atomicStore(&drawCommands[i].instanceCount, 0u);
  }
  let bitWords = (uniforms.counts.x + 31u) >> 5u;
  if (i < bitWords) {
    atomicStore(&visibilityBits[i], 0u);
  }
}
`

// WGSL Shader 2: Conservative odd-dimension-safe max-depth Hi-Z mip generator.
// Samples 2x2 texels (expanding to 3 along odd trailing edges) so occluder max-depth
// never underestimates any covered texel at any viewport resolution.
export const HIZ_DOWNSAMPLE_WGSL=/* wgsl */`
@group(0) @binding(0) var srcDepth: texture_2d<f32>;
@group(0) @binding(1) var dstDepth: texture_storage_2d<r32float, write>;

@compute @workgroup_size(8, 8, 1)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let dstSize = vec2<i32>(textureDimensions(dstDepth));
  let pos = vec2<i32>(gid.xy);
  if (pos.x >= dstSize.x || pos.y >= dstSize.y) {
    return;
  }
  let srcSize = vec2<i32>(textureDimensions(srcDepth, 0));
  let base = pos * 2;
  let x0 = min(base.x, srcSize.x - 1);
  let y0 = min(base.y, srcSize.y - 1);
  let x1 = min(base.x + 1, srcSize.x - 1);
  let y1 = min(base.y + 1, srcSize.y - 1);

  var d = max(
    max(textureLoad(srcDepth, vec2<i32>(x0, y0), 0).r, textureLoad(srcDepth, vec2<i32>(x1, y0), 0).r),
    max(textureLoad(srcDepth, vec2<i32>(x0, y1), 0).r, textureLoad(srcDepth, vec2<i32>(x1, y1), 0).r)
  );

  let extraX = (srcSize.x & 1) != 0 && pos.x == dstSize.x - 1 && base.x + 2 < srcSize.x;
  let extraY = (srcSize.y & 1) != 0 && pos.y == dstSize.y - 1 && base.y + 2 < srcSize.y;
  if (extraX) {
    let x2 = base.x + 2;
    d = max(d, max(textureLoad(srcDepth, vec2<i32>(x2, y0), 0).r, textureLoad(srcDepth, vec2<i32>(x2, y1), 0).r));
  }
  if (extraY) {
    let y2 = base.y + 2;
    d = max(d, max(textureLoad(srcDepth, vec2<i32>(x0, y2), 0).r, textureLoad(srcDepth, vec2<i32>(x1, y2), 0).r));
  }
  if (extraX && extraY) {
    d = max(d, textureLoad(srcDepth, vec2<i32>(base.x + 2, base.y + 2), 0).r);
  }

  textureStore(dstDepth, pos, vec4<f32>(d, 0.0, 0.0, 1.0));
}
`

// WGSL Shader 3: Frustum + Bounding-Sphere + Distance + Screen-Size + Hi-Z Compute Cull
// & Atomic Indirect-Draw Compaction + Visibility Bitmask Output.
export const CULL_DISPATCH_WGSL=/* wgsl */`
struct CullUniforms {
  planes: array<vec4<f32>, 6>,
  viewProj: mat4x4<f32>,
  cameraPos: vec4<f32>,
  hizParams: vec4<f32>,
  counts: vec4<u32>,
  lodParams: vec4<f32>,
  reserved0: vec4<f32>,
  reserved1: vec4<f32>,
};

struct CullObject {
  sphere: vec4<f32>,
  extentsAndMaxDist: vec4<f32>,
  info: vec4<u32>,
};

struct DrawIndexedIndirect {
  indexCount: u32,
  instanceCount: atomic<u32>,
  firstIndex: u32,
  baseVertex: i32,
  firstInstance: u32,
};

@group(0) @binding(0) var<uniform> uniforms: CullUniforms;
@group(0) @binding(1) var<storage, read> objects: array<CullObject>;
@group(0) @binding(2) var<storage, read_write> drawCommands: array<DrawIndexedIndirect>;
@group(0) @binding(3) var<storage, read_write> visibleIndices: array<u32>;
@group(0) @binding(4) var<storage, read_write> visibilityBits: array<atomic<u32>>;
@group(0) @binding(5) var hizTex: texture_2d<f32>;

@compute @workgroup_size(64, 1, 1)
fn main(@builtin(global_invocation_id) gid: vec3<u32>) {
  let idx = gid.x;
  if (idx >= uniforms.counts.x) {
    return;
  }
  let obj = objects[idx];
  let flags = obj.info.z;
  let radius = obj.sphere.w;
  if ((flags & 1u) == 0u || radius <= 0.0) {
    return;
  }
  let bucket = obj.info.x;
  if (bucket >= uniforms.counts.y) {
    return;
  }

  let center = obj.sphere.xyz;

  // 1. 6-plane world-space frustum sphere cull
  if ((flags & 2u) == 0u) {
    for (var p = 0u; p < 6u; p = p + 1u) {
      let plane = uniforms.planes[p];
      if (dot(plane.xyz, center) + plane.w < -radius) {
        return;
      }
    }
  }

  // 2. Distance cull (sphere edge against per-object or global draw distance)
  let delta = center - uniforms.cameraPos.xyz;
  let distSq = dot(delta, delta);
  if ((flags & 8u) == 0u) {
    let maxDist = select(uniforms.cameraPos.w, obj.extentsAndMaxDist.w, obj.extentsAndMaxDist.w > 0.0);
    if (maxDist > 0.0) {
      let limit = maxDist + radius;
      if (distSq > limit * limit) {
        return;
      }
    }
  }

  // 3. Projected screen-size cull (skip tiny distant props without culling nearby ones)
  if ((flags & 16u) == 0u && uniforms.lodParams.x > 0.0) {
    let objMinPx = bitcast<f32>(obj.info.w);
    let minPx = select(uniforms.lodParams.y, objMinPx, objMinPx > 0.0);
    if (minPx > 0.0) {
      let dist = sqrt(distSq);
      if (dist > radius * 2.0) {
        let screenPx = (2.0 * radius * uniforms.lodParams.x) / max(dist, uniforms.lodParams.z);
        if (screenPx < minPx) {
          return;
        }
      }
    }
  }

  // 4. Conservative Hierarchical-Z occlusion cull
  if (uniforms.counts.w != 0u && (flags & 4u) == 0u && uniforms.hizParams.z >= 1.0) {
    let hasExtents = obj.extentsAndMaxDist.x > 0.0 || obj.extentsAndMaxDist.y > 0.0 || obj.extentsAndMaxDist.z > 0.0;
    let ext = select(vec3<f32>(radius), max(obj.extentsAndMaxDist.xyz, vec3<f32>(0.0)), hasExtents);
    let nearEps = max(uniforms.lodParams.z, 1e-4);

    var minX = 1e9;
    var maxX = -1e9;
    var minY = 1e9;
    var maxY = -1e9;
    var minZ = 1.0;
    var straddlesNear = false;

    for (var c = 0u; c < 8u; c = c + 1u) {
      let sx = select(-1.0, 1.0, (c & 1u) != 0u);
      let sy = select(-1.0, 1.0, (c & 2u) != 0u);
      let sz = select(-1.0, 1.0, (c & 4u) != 0u);
      let corner = center + vec3<f32>(sx * ext.x, sy * ext.y, sz * ext.z);
      let clip = uniforms.viewProj * vec4<f32>(corner, 1.0);
      if (clip.w <= nearEps) {
        straddlesNear = true;
        break;
      }
      let invW = 1.0 / clip.w;
      let ndc = clip.xyz * invW;
      minX = min(minX, ndc.x);
      maxX = max(maxX, ndc.x);
      minY = min(minY, ndc.y);
      maxY = max(maxY, ndc.y);
      minZ = min(minZ, ndc.z);
    }

    if (!straddlesNear) {
      if (maxX < -1.0 || minX > 1.0 || maxY < -1.0 || minY > 1.0 || minZ > 1.0) {
        return;
      }
      let clampedZ = clamp(minZ, 0.0, 1.0);
      let u0 = clamp(0.5 * minX + 0.5, 0.0, 1.0);
      let u1 = clamp(0.5 * maxX + 0.5, 0.0, 1.0);
      let v0 = clamp(0.5 - 0.5 * maxY, 0.0, 1.0);
      let v1 = clamp(0.5 - 0.5 * minY, 0.0, 1.0);

      let hizW = uniforms.hizParams.x;
      let hizH = uniforms.hizParams.y;
      let maxMip = u32(max(0.0, uniforms.hizParams.z - 1.0));
      let span = max((u1 - u0) * hizW, (v1 - v0) * hizH);
      var mip = min(u32(ceil(log2(max(span, 1.0)))), maxMip);

      var mipW = max(1u, u32(hizW) >> mip);
      var mipH = max(1u, u32(hizH) >> mip);
      var x0 = min(mipW - 1u, u32(floor(u0 * f32(mipW))));
      var x1 = min(mipW - 1u, u32(floor(u1 * f32(mipW))));
      var y0 = min(mipH - 1u, u32(floor(v0 * f32(mipH))));
      var y1 = min(mipH - 1u, u32(floor(v1 * f32(mipH))));
      if ((x1 > x0 + 1u || y1 > y0 + 1u) && mip < maxMip) {
        mip = mip + 1u;
        mipW = max(1u, u32(hizW) >> mip);
        mipH = max(1u, u32(hizH) >> mip);
        x0 = min(mipW - 1u, u32(floor(u0 * f32(mipW))));
        x1 = min(mipW - 1u, u32(floor(u1 * f32(mipW))));
        y0 = min(mipH - 1u, u32(floor(v0 * f32(mipH))));
        y1 = min(mipH - 1u, u32(floor(v1 * f32(mipH))));
      }

      let imip = i32(mip);
      let d00 = textureLoad(hizTex, vec2<i32>(i32(x0), i32(y0)), imip).r;
      let d10 = textureLoad(hizTex, vec2<i32>(i32(x1), i32(y0)), imip).r;
      let d01 = textureLoad(hizTex, vec2<i32>(i32(x0), i32(y1)), imip).r;
      let d11 = textureLoad(hizTex, vec2<i32>(i32(x1), i32(y1)), imip).r;
      let maxOccluderZ = max(max(d00, d10), max(d01, d11));
      if (clampedZ > maxOccluderZ + uniforms.hizParams.w) {
        return;
      }
    }
  }

  // 5. Compact surviving instance into its indirect draw bucket + set visibility bit
  let localSlot = atomicAdd(&drawCommands[bucket].instanceCount, 1u);
  let writeAt = drawCommands[bucket].firstInstance + localSlot;
  if (writeAt < arrayLength(&visibleIndices)) {
    visibleIndices[writeAt] = obj.info.y;
  }
  atomicOr(&visibilityBits[idx >> 5u], 1u << (idx & 31u));
}
`

const _f32Scratch=new Float32Array(1)
const _u32Scratch=new Uint32Array(_f32Scratch.buffer)
function floatToU32Bits(v:number):number{
 _f32Scratch[0]=v
 return _u32Scratch[0]
}

export function hizMipCountFor(width:number,height:number):number{
 const m=Math.max(1,width|0,height|0)
 return Math.floor(Math.log2(m))+1
}

// Extracts 6 normalized world-space frustum planes (left, right, bottom, top, near, far)
// from a column-major 4x4 projection*view matrix (Three.js Matrix4.elements layout).
// Planes face inward: dot(plane.xyz, p) + plane.w >= -radius means sphere intersects frustum.
export function extractFrustumPlanes(
 m:ArrayLike<number>,
 out:Float32Array=new Float32Array(24),
 zZeroToOne=false
):Float32Array{
 const setPlane=(offset:number,nx:number,ny:number,nz:number,d:number)=>{
  const len=Math.hypot(nx,ny,nz)
  const inv=len>1e-12?1/len:0
  out[offset]=nx*inv
  out[offset+1]=ny*inv
  out[offset+2]=nz*inv
  out[offset+3]=d*inv
 }
 // Row r of column-major 4x4 matrix m is (m[r], m[4+r], m[8+r], m[12+r]).
 // Left:   row3 + row0 >= 0
 setPlane(0,m[3]+m[0],m[7]+m[4],m[11]+m[8],m[15]+m[12])
 // Right:  row3 - row0 >= 0
 setPlane(4,m[3]-m[0],m[7]-m[4],m[11]-m[8],m[15]-m[12])
 // Bottom: row3 + row1 >= 0
 setPlane(8,m[3]+m[1],m[7]+m[5],m[11]+m[9],m[15]+m[13])
 // Top:    row3 - row1 >= 0
 setPlane(12,m[3]-m[1],m[7]-m[5],m[11]-m[9],m[15]-m[13])
 // Near:   row2 >= 0 (WebGPU [0,1]) or row3 + row2 >= 0 (OpenGL [-1,1])
 if(zZeroToOne)setPlane(16,m[2],m[6],m[10],m[14])
 else setPlane(16,m[3]+m[2],m[7]+m[6],m[11]+m[10],m[15]+m[14])
 // Far:    row3 - row2 >= 0
 setPlane(20,m[3]-m[2],m[7]-m[6],m[11]-m[10],m[15]-m[14])
 return out
}

// Converts a Three.js OpenGL clip-space [-1, 1] viewProj matrix to WebGPU [0, 1] Z depth.
export function toZeroToOneViewProj(
 m:ArrayLike<number>,
 out:Float32Array=new Float32Array(16),
 alreadyZeroToOne=false
):Float32Array{
 for(let i=0;i<16;i++)out[i]=m[i]
 if(!alreadyZeroToOne){
  // z_gpu = 0.5 * z_gl + 0.5 * w => row2' = 0.5 * (row2 + row3)
  out[2]=0.5*(m[2]+m[3])
  out[6]=0.5*(m[6]+m[7])
  out[10]=0.5*(m[10]+m[11])
  out[14]=0.5*(m[14]+m[15])
 }
 return out
}

// Zero-allocation writer into pre-allocated Float32Array / Uint32Array views of a 256-byte buffer.
export function writeCullUniforms(
 f32:Float32Array,
 u32:Uint32Array,
 params:CullCameraParams,
 objectCount:number,
 bucketCount:number,
 hizEnabled=Boolean(params.hizEnabled),
 hizWidth=params.hizWidth??1,
 hizHeight=params.hizHeight??1,
 hizMipCount=params.hizMipCount??1
):void{
 f32.fill(0,0,64)
 // Offset 0..23 floats: 6 frustum planes
 const m=params.viewProj,z01=Boolean(params.zZeroToOne)
 const setPlane=(offset:number,nx:number,ny:number,nz:number,d:number)=>{
  const len=Math.hypot(nx,ny,nz)
  const inv=len>1e-12?1/len:0
  f32[offset]=nx*inv;f32[offset+1]=ny*inv;f32[offset+2]=nz*inv;f32[offset+3]=d*inv
 }
 setPlane(0,m[3]+m[0],m[7]+m[4],m[11]+m[8],m[15]+m[12])
 setPlane(4,m[3]-m[0],m[7]-m[4],m[11]-m[8],m[15]-m[12])
 setPlane(8,m[3]+m[1],m[7]+m[5],m[11]+m[9],m[15]+m[13])
 setPlane(12,m[3]-m[1],m[7]-m[5],m[11]-m[9],m[15]-m[13])
 if(z01)setPlane(16,m[2],m[6],m[10],m[14])
 else setPlane(16,m[3]+m[2],m[7]+m[6],m[11]+m[10],m[15]+m[14])
 setPlane(20,m[3]-m[2],m[7]-m[6],m[11]-m[10],m[15]-m[14])
 // Offset 24..39 floats: viewProj with WebGPU [0, 1] Z depth
 for(let i=0;i<16;i++)f32[24+i]=m[i]
 if(!z01){
  f32[26]=0.5*(m[2]+m[3])
  f32[30]=0.5*(m[6]+m[7])
  f32[34]=0.5*(m[10]+m[11])
  f32[38]=0.5*(m[14]+m[15])
 }
 // Offset 40..43 floats: cameraPos.xyz + maxDrawDistance
 f32[40]=params.cameraX
 f32[41]=params.cameraY
 f32[42]=params.cameraZ
 f32[43]=params.maxDrawDistance??0
 // Offset 44..47 floats: hizParams (w, h, mipCount, depthBias)
 f32[44]=hizWidth
 f32[45]=hizHeight
 f32[46]=hizMipCount
 f32[47]=params.hizDepthBias??1e-4
 // Offset 48..51 u32: counts (objectCount, bucketCount, flags, hizEnabled)
 u32[48]=objectCount>>>0
 u32[49]=bucketCount>>>0
 u32[50]=0
 u32[51]=hizEnabled?1:0
 // Offset 52..55 floats: lodParams (projScaleY, minScreenPx, nearPlane, farPlane)
 f32[52]=params.projScaleY??0
 f32[53]=params.minScreenPx??0
 f32[54]=params.nearPlane??0.04
 f32[55]=params.farPlane??1800
}

// Packs CullUniforms (256 bytes) matching WGSL struct layout identically.
export function packCullUniforms(
 params:CullCameraParams,
 objectCount:number,
 bucketCount:number,
 target:ArrayBuffer=new ArrayBuffer(CULL_UNIFORM_BYTES)
):ArrayBuffer{
 const f32=new Float32Array(target,0,CULL_UNIFORM_BYTES/4)
 const u32=new Uint32Array(target,0,CULL_UNIFORM_BYTES/4)
 writeCullUniforms(f32,u32,params,objectCount,bucketCount)
 return target
}

// Packs CullObject[] (48 bytes each) matching WGSL struct layout identically.
export function packCullObjects(
 objects:readonly CullObjectDesc[],
 target:ArrayBuffer=new ArrayBuffer(Math.max(1,objects.length)*CULL_OBJECT_BYTES)
):ArrayBuffer{
 const f32=new Float32Array(target)
 const u32=new Uint32Array(target)
 for(let i=0;i<objects.length;i++){
  const o=objects[i]
  const base=i*12
  f32[base]=o.cx
  f32[base+1]=o.cy
  f32[base+2]=o.cz
  f32[base+3]=o.radius
  f32[base+4]=o.ex??0
  f32[base+5]=o.ey??0
  f32[base+6]=o.ez??0
  f32[base+7]=o.maxDistance??0
  u32[base+8]=(o.bucket??0)>>>0
  u32[base+9]=(o.instanceId??i)>>>0
  u32[base+10]=(o.flags??CULL_FLAG_ACTIVE)>>>0
  u32[base+11]=o.minScreenPx&&o.minScreenPx>0?floatToU32Bits(o.minScreenPx):0
 }
 return target
}

// Packs DrawIndexedIndirect[] (20 bytes each) matching WebGPU drawIndexedIndirect ABI.
export function packDrawBuckets(
 buckets:readonly DrawBucketDesc[],
 target:ArrayBuffer=new ArrayBuffer(Math.max(1,buckets.length)*DRAW_INDIRECT_BYTES)
):ArrayBuffer{
 const u32=new Uint32Array(target)
 const i32=new Int32Array(target)
 for(let i=0;i<buckets.length;i++){
  const b=buckets[i]
  const base=i*5
  u32[base]=b.indexCount>>>0
  u32[base+1]=0
  u32[base+2]=(b.firstIndex??0)>>>0
  i32[base+3]=(b.baseVertex??0)|0
  u32[base+4]=b.firstInstance>>>0
 }
 return target
}

// Builds a conservative max-depth Hi-Z mip pyramid on CPU (identical rules to HIZ_DOWNSAMPLE_WGSL).
export function buildHiZMipsCpu(baseDepth:Float32Array,width:number,height:number):HiZPyramidCpu{
 const w=Math.max(1,width|0),h=Math.max(1,height|0)
 const mipCount=hizMipCountFor(w,h)
 const levels:Float32Array[]=[new Float32Array(baseDepth.subarray(0,w*h))]
 let srcW=w,srcH=h
 for(let mip=1;mip<mipCount;mip++){
  const dstW=Math.max(1,srcW>>1),dstH=Math.max(1,srcH>>1)
  const src=levels[mip-1],dst=new Float32Array(dstW*dstH)
  const oddX=(srcW&1)!==0,oddY=(srcH&1)!==0
  for(let y=0;y<dstH;y++){
   const by=y*2
   const y0=Math.min(by,srcH-1),y1=Math.min(by+1,srcH-1)
   const extraY=oddY&&y===dstH-1&&by+2<srcH
   for(let x=0;x<dstW;x++){
    const bx=x*2
    const x0=Math.min(bx,srcW-1),x1=Math.min(bx+1,srcW-1)
    const extraX=oddX&&x===dstW-1&&bx+2<srcW
    let d=Math.max(
     Math.max(src[y0*srcW+x0],src[y0*srcW+x1]),
     Math.max(src[y1*srcW+x0],src[y1*srcW+x1])
    )
    if(extraX){
     const x2=bx+2
     d=Math.max(d,src[y0*srcW+x2],src[y1*srcW+x2])
    }
    if(extraY){
     const y2=by+2
     d=Math.max(d,src[y2*srcW+x0],src[y2*srcW+x1])
    }
    if(extraX&&extraY){
     d=Math.max(d,src[(by+2)*srcW+(bx+2)])
    }
    dst[y*dstW+x]=d
   }
  }
  levels.push(dst)
  srcW=dstW;srcH=dstH
 }
 return {width:w,height:h,mipCount,levels}
}

// CPU reference implementation mirroring CULL_DISPATCH_WGSL step-for-step for deterministic testing
// and cross-checking GPU compute output.
export function cullObjectsCpu(
 objects:readonly CullObjectDesc[],
 buckets:readonly DrawBucketDesc[],
 camera:CullCameraParams,
 hiz?:HiZPyramidCpu
):CullReadbackResult{
 const planes=extractFrustumPlanes(camera.viewProj,new Float32Array(24),Boolean(camera.zZeroToOne))
 const vp=toZeroToOneViewProj(camera.viewProj,new Float32Array(16),Boolean(camera.zZeroToOne))
 const globalMaxDist=camera.maxDrawDistance??0
 const projScaleY=camera.projScaleY??0
 const globalMinPx=camera.minScreenPx??0
 const nearPlane=camera.nearPlane??0.04
 const nearEps=Math.max(nearPlane,1e-4)
 const hizEnabled=Boolean(camera.hizEnabled&&hiz&&hiz.levels.length>0)
 const hizBias=camera.hizDepthBias??1e-4

 let totalCapacity=0
 const outBuckets:DrawIndirectResult[]=buckets.map(b=>{
  totalCapacity=Math.max(totalCapacity,b.firstInstance+b.maxInstances)
  return {
   indexCount:b.indexCount>>>0,
   instanceCount:0,
   firstIndex:(b.firstIndex??0)>>>0,
   baseVertex:(b.baseVertex??0)|0,
   firstInstance:b.firstInstance>>>0,
  }
 })
 const visibleIndices=new Uint32Array(Math.max(1,totalCapacity))
 const bitWords=Math.max(1,(objects.length+31)>>>5)
 const visibilityBits=new Uint32Array(bitWords)
 let totalVisible=0

 outer:for(let i=0;i<objects.length;i++){
  const o=objects[i]
  const flags=o.flags??CULL_FLAG_ACTIVE
  const r=o.radius
  if((flags&CULL_FLAG_ACTIVE)===0||r<=0)continue
  const bIdx=o.bucket??0
  if(bIdx<0||bIdx>=outBuckets.length)continue

  // 1. Frustum sphere cull
  if((flags&CULL_FLAG_SKIP_FRUSTUM)===0){
   for(let p=0;p<6;p++){
    const po=p*4
    if(planes[po]*o.cx+planes[po+1]*o.cy+planes[po+2]*o.cz+planes[po+3]<-r)continue outer
   }
  }

  // 2. Distance cull
  const dx=o.cx-camera.cameraX,dy=o.cy-camera.cameraY,dz=o.cz-camera.cameraZ
  const distSq=dx*dx+dy*dy+dz*dz
  if((flags&CULL_FLAG_SKIP_DISTANCE)===0){
   const maxDist=o.maxDistance&&o.maxDistance>0?o.maxDistance:globalMaxDist
   if(maxDist>0){
    const limit=maxDist+r
    if(distSq>limit*limit)continue
   }
  }

  // 3. Projected screen-size cull
  if((flags&CULL_FLAG_SKIP_SCREEN_SIZE)===0&&projScaleY>0){
   const minPx=o.minScreenPx&&o.minScreenPx>0?o.minScreenPx:globalMinPx
   if(minPx>0){
    const dist=Math.sqrt(distSq)
    if(dist>r*2){
     const screenPx=(2*r*projScaleY)/Math.max(dist,nearPlane)
     if(screenPx<minPx)continue
    }
   }
  }

  // 4. Conservative Hi-Z occlusion cull
  if(hizEnabled&&hiz&&(flags&CULL_FLAG_SKIP_HIZ)===0){
   const hasExt=(o.ex??0)>0||(o.ey??0)>0||(o.ez??0)>0
   const ex=hasExt?Math.max(0,o.ex??0):r
   const ey=hasExt?Math.max(0,o.ey??0):r
   const ez=hasExt?Math.max(0,o.ez??0):r
   let minX=1e9,maxX=-1e9,minY=1e9,maxY=-1e9,minZ=1
   let straddles=false
   for(let c=0;c<8;c++){
    const wx=o.cx+((c&1)?ex:-ex)
    const wy=o.cy+((c&2)?ey:-ey)
    const wz=o.cz+((c&4)?ez:-ez)
    const cw=vp[3]*wx+vp[7]*wy+vp[11]*wz+vp[15]
    if(cw<=nearEps){straddles=true;break}
    const invW=1/cw
    const nx=(vp[0]*wx+vp[4]*wy+vp[8]*wz+vp[12])*invW
    const ny=(vp[1]*wx+vp[5]*wy+vp[9]*wz+vp[13])*invW
    const nz=(vp[2]*wx+vp[6]*wy+vp[10]*wz+vp[14])*invW
    if(nx<minX)minX=nx;if(nx>maxX)maxX=nx
    if(ny<minY)minY=ny;if(ny>maxY)maxY=ny
    if(nz<minZ)minZ=nz
   }
   if(!straddles){
    if(maxX<-1||minX>1||maxY<-1||minY>1||minZ>1)continue
    const clampedZ=Math.max(0,Math.min(1,minZ))
    const u0=Math.max(0,Math.min(1,0.5*minX+0.5))
    const u1=Math.max(0,Math.min(1,0.5*maxX+0.5))
    const v0=Math.max(0,Math.min(1,0.5-0.5*maxY))
    const v1=Math.max(0,Math.min(1,0.5-0.5*minY))
    const maxMip=hiz.mipCount-1
    const span=Math.max((u1-u0)*hiz.width,(v1-v0)*hiz.height)
    let mip=Math.min(Math.ceil(Math.log2(Math.max(span,1))),maxMip)
    let mipW=Math.max(1,hiz.width>>mip),mipH=Math.max(1,hiz.height>>mip)
    let x0=Math.min(mipW-1,Math.floor(u0*mipW)),x1=Math.min(mipW-1,Math.floor(u1*mipW))
    let y0=Math.min(mipH-1,Math.floor(v0*mipH)),y1=Math.min(mipH-1,Math.floor(v1*mipH))
    if((x1>x0+1||y1>y0+1)&&mip<maxMip){
     mip++
     mipW=Math.max(1,hiz.width>>mip);mipH=Math.max(1,hiz.height>>mip)
     x0=Math.min(mipW-1,Math.floor(u0*mipW));x1=Math.min(mipW-1,Math.floor(u1*mipW))
     y0=Math.min(mipH-1,Math.floor(v0*mipH));y1=Math.min(mipH-1,Math.floor(v1*mipH))
    }
    const level=hiz.levels[mip]
    const maxOcc=Math.max(
     Math.max(level[y0*mipW+x0],level[y0*mipW+x1]),
     Math.max(level[y1*mipW+x0],level[y1*mipW+x1])
    )
    if(clampedZ>maxOcc+hizBias)continue
   }
  }

  // 5. Compact surviving instance
  const bucket=outBuckets[bIdx]
  const writeAt=bucket.firstInstance+bucket.instanceCount
  bucket.instanceCount++
  if(writeAt<visibleIndices.length)visibleIndices[writeAt]=(o.instanceId??i)>>>0
  visibilityBits[i>>>5]|=(1<<(i&31))>>>0
  totalVisible++
 }

 return {buckets:outBuckets,visibleIndices,visibilityBits,totalVisible,totalObjects:objects.length}
}

// Tests object visibility in a packed Uint32Array bitmask (bit (i & 31) of bits[i >>> 5]),
// matching both C++ SceneCuller and Three.js RenderListCache bitmask conventions.
export function isObjectVisible(visibilityBits:Uint32Array,index:number):boolean{
 const word=index>>>5
 return word<visibilityBits.length&&((visibilityBits[word]>>>(index&31))&1)!==0
}

function nextCapacity(current:number,needed:number,floor:number):number{
 let cap=Math.max(floor,current)
 while(cap<needed)cap=Math.max(cap*2,needed)
 return cap
}

// Live WebGPU Compute Culling & Indirect-Draw Compaction Pipeline.
// Pre-allocates and reuses all GPU buffers & bind groups to keep per-frame dispatch zero-alloc.
export class WebGpuCullPipeline{
 readonly device:GpuDeviceLike
 private readonly resetLayout:GpuBindGroupLayoutLike
 private readonly cullLayout:GpuBindGroupLayoutLike
 private readonly hizLayout:GpuBindGroupLayoutLike
 private readonly resetPipeline:GpuComputePipelineLike
 private readonly cullPipeline:GpuComputePipelineLike
 private readonly hizPipeline:GpuComputePipelineLike

 private readonly uniformData=new ArrayBuffer(CULL_UNIFORM_BYTES)
 private readonly uniformF32=new Float32Array(this.uniformData)
 private readonly uniformU32=new Uint32Array(this.uniformData)
 private readonly singleObjectData=new ArrayBuffer(CULL_OBJECT_BYTES)
 private readonly singleObjectF32=new Float32Array(this.singleObjectData)
 private readonly singleObjectU32=new Uint32Array(this.singleObjectData)
 private readonly uniformBuffer:GpuBufferLike

 private objectBuffer:GpuBufferLike|null=null
 private indirectBuffer_:GpuBufferLike|null=null
 private visibleIndexBuffer_:GpuBufferLike|null=null
 private visibilityBitsBuffer_:GpuBufferLike|null=null

 private readIndirectBuffer:GpuBufferLike|null=null
 private readVisibleBuffer:GpuBufferLike|null=null
 private readBitsBuffer:GpuBufferLike|null=null

 private hizTexture:GpuTextureLike
 private hizWidth=1
 private hizHeight=1
 private hizMipCount=1
 private hizReady=false

 private resetBindGroup:GpuBindGroupLike|null=null
 private cullBindGroup:GpuBindGroupLike|null=null
 private hizBindGroups:GpuBindGroupLike[]=[]

 private objectCapacity=0
 private bucketCapacity=0
 private visibleCapacity=0
 private bitWordCapacity=0

 private objectCount_=0
 private bucketCount_=0
 private visibleTotalCapacity_=0
 private disposed=false

 constructor(device:GpuDeviceLike){
  this.device=device
  this.resetLayout=device.createBindGroupLayout({
   label:'cull-reset-bgl',
   entries:[
    {binding:0,visibility:GPU_SHADER_STAGE.COMPUTE,buffer:{type:'uniform'}},
    {binding:1,visibility:GPU_SHADER_STAGE.COMPUTE,buffer:{type:'storage'}},
    {binding:2,visibility:GPU_SHADER_STAGE.COMPUTE,buffer:{type:'storage'}},
   ],
  })
  this.cullLayout=device.createBindGroupLayout({
   label:'cull-dispatch-bgl',
   entries:[
    {binding:0,visibility:GPU_SHADER_STAGE.COMPUTE,buffer:{type:'uniform'}},
    {binding:1,visibility:GPU_SHADER_STAGE.COMPUTE,buffer:{type:'read-only-storage'}},
    {binding:2,visibility:GPU_SHADER_STAGE.COMPUTE,buffer:{type:'storage'}},
    {binding:3,visibility:GPU_SHADER_STAGE.COMPUTE,buffer:{type:'storage'}},
    {binding:4,visibility:GPU_SHADER_STAGE.COMPUTE,buffer:{type:'storage'}},
    {binding:5,visibility:GPU_SHADER_STAGE.COMPUTE,texture:{sampleType:'unfilterable-float',viewDimension:'2d'}},
   ],
  })
  this.hizLayout=device.createBindGroupLayout({
   label:'cull-hiz-bgl',
   entries:[
    {binding:0,visibility:GPU_SHADER_STAGE.COMPUTE,texture:{sampleType:'unfilterable-float',viewDimension:'2d'}},
    {binding:1,visibility:GPU_SHADER_STAGE.COMPUTE,storageTexture:{access:'write-only',format:'r32float',viewDimension:'2d'}},
   ],
  })

  this.resetPipeline=device.createComputePipeline({
   label:'cull-reset-pipeline',
   layout:device.createPipelineLayout({bindGroupLayouts:[this.resetLayout]}),
   compute:{module:device.createShaderModule({label:'cull-reset-wgsl',code:CULL_RESET_WGSL}),entryPoint:'main'},
  })
  this.cullPipeline=device.createComputePipeline({
   label:'cull-dispatch-pipeline',
   layout:device.createPipelineLayout({bindGroupLayouts:[this.cullLayout]}),
   compute:{module:device.createShaderModule({label:'cull-dispatch-wgsl',code:CULL_DISPATCH_WGSL}),entryPoint:'main'},
  })
  this.hizPipeline=device.createComputePipeline({
   label:'cull-hiz-pipeline',
   layout:device.createPipelineLayout({bindGroupLayouts:[this.hizLayout]}),
   compute:{module:device.createShaderModule({label:'cull-hiz-wgsl',code:HIZ_DOWNSAMPLE_WGSL}),entryPoint:'main'},
  })

  this.uniformBuffer=device.createBuffer({
   label:'cull-uniforms',
   size:CULL_UNIFORM_BYTES,
   usage:GPU_BUFFER_USAGE.UNIFORM|GPU_BUFFER_USAGE.COPY_DST,
  })

  // 1x1 default Hi-Z texture cleared to 1.0 (far plane) so bind group 5 is always valid.
  this.hizTexture=this.createHiZTexture(1,1)
  device.queue.writeTexture(
   {texture:this.hizTexture,mipLevel:0},
   new Float32Array([1.0]),
   {bytesPerRow:4,rowsPerImage:1},
   {width:1,height:1,depthOrArrayLayers:1}
  )
 }

 get objectCount():number{return this.objectCount_}
 get bucketCount():number{return this.bucketCount_}
 get isDisposed():boolean{return this.disposed}
 get indirectBuffer():GpuBufferLike|null{return this.indirectBuffer_}
 get visibleIndexBuffer():GpuBufferLike|null{return this.visibleIndexBuffer_}
 get visibilityBitsBuffer():GpuBufferLike|null{return this.visibilityBitsBuffer_}
 get hizDimensions():{width:number,height:number,mipCount:number,ready:boolean}{
  return {width:this.hizWidth,height:this.hizHeight,mipCount:this.hizMipCount,ready:this.hizReady}
 }

 private createHiZTexture(width:number,height:number):GpuTextureLike{
  const mipCount=hizMipCountFor(width,height)
  this.hizWidth=width
  this.hizHeight=height
  this.hizMipCount=mipCount
  const tex=this.device.createTexture({
   label:'cull-hiz-pyramid',
   size:{width,height,depthOrArrayLayers:1},
   mipLevelCount:mipCount,
   format:'r32float',
   usage:GPU_TEXTURE_USAGE.TEXTURE_BINDING|GPU_TEXTURE_USAGE.STORAGE_BINDING|GPU_TEXTURE_USAGE.COPY_DST,
  })
  this.hizBindGroups=[]
  for(let m=0;m<mipCount-1;m++){
   this.hizBindGroups.push(this.device.createBindGroup({
    label:`cull-hiz-bg-${m}`,
    layout:this.hizLayout,
    entries:[
     {binding:0,resource:tex.createView({baseMipLevel:m,mipLevelCount:1,dimension:'2d'})},
     {binding:1,resource:tex.createView({baseMipLevel:m+1,mipLevelCount:1,dimension:'2d'})},
    ],
   }))
  }
  return tex
 }

 private ensureCapacity(objectsNeeded:number,bucketsNeeded:number,visibleNeeded:number):void{
  const bitWordsNeeded=Math.max(1,(objectsNeeded+31)>>>5)
  let dirty=false
  if(!this.objectBuffer||objectsNeeded>this.objectCapacity){
   this.objectBuffer?.destroy()
   this.objectCapacity=nextCapacity(this.objectCapacity,Math.max(1,objectsNeeded),64)
   this.objectBuffer=this.device.createBuffer({
    label:'cull-objects',
    size:this.objectCapacity*CULL_OBJECT_BYTES,
    usage:GPU_BUFFER_USAGE.STORAGE|GPU_BUFFER_USAGE.COPY_DST,
   })
   dirty=true
  }
  if(!this.indirectBuffer_||bucketsNeeded>this.bucketCapacity){
   this.indirectBuffer_?.destroy()
   this.readIndirectBuffer?.destroy();this.readIndirectBuffer=null
   this.bucketCapacity=nextCapacity(this.bucketCapacity,Math.max(1,bucketsNeeded),16)
   this.indirectBuffer_=this.device.createBuffer({
    label:'cull-indirect',
    size:this.bucketCapacity*DRAW_INDIRECT_BYTES,
    usage:GPU_BUFFER_USAGE.STORAGE|GPU_BUFFER_USAGE.INDIRECT|GPU_BUFFER_USAGE.COPY_DST|GPU_BUFFER_USAGE.COPY_SRC,
   })
   dirty=true
  }
  if(!this.visibleIndexBuffer_||visibleNeeded>this.visibleCapacity){
   this.visibleIndexBuffer_?.destroy()
   this.readVisibleBuffer?.destroy();this.readVisibleBuffer=null
   this.visibleCapacity=nextCapacity(this.visibleCapacity,Math.max(1,visibleNeeded),64)
   this.visibleIndexBuffer_=this.device.createBuffer({
    label:'cull-visible-indices',
    size:this.visibleCapacity*4,
    usage:GPU_BUFFER_USAGE.STORAGE|GPU_BUFFER_USAGE.COPY_SRC,
   })
   dirty=true
  }
  if(!this.visibilityBitsBuffer_||bitWordsNeeded>this.bitWordCapacity){
   this.visibilityBitsBuffer_?.destroy()
   this.readBitsBuffer?.destroy();this.readBitsBuffer=null
   this.bitWordCapacity=nextCapacity(this.bitWordCapacity,bitWordsNeeded,16)
   this.visibilityBitsBuffer_=this.device.createBuffer({
    label:'cull-visibility-bits',
    size:this.bitWordCapacity*4,
    usage:GPU_BUFFER_USAGE.STORAGE|GPU_BUFFER_USAGE.COPY_SRC,
   })
   dirty=true
  }
  if(dirty||!this.resetBindGroup||!this.cullBindGroup)this.rebuildBindGroups()
 }

 private rebuildBindGroups():void{
  if(!this.objectBuffer||!this.indirectBuffer_||!this.visibleIndexBuffer_||!this.visibilityBitsBuffer_)return
  this.resetBindGroup=this.device.createBindGroup({
   label:'cull-reset-bg',
   layout:this.resetLayout,
   entries:[
    {binding:0,resource:{buffer:this.uniformBuffer}},
    {binding:1,resource:{buffer:this.indirectBuffer_}},
    {binding:2,resource:{buffer:this.visibilityBitsBuffer_}},
   ],
  })
  this.cullBindGroup=this.device.createBindGroup({
   label:'cull-dispatch-bg',
   layout:this.cullLayout,
   entries:[
    {binding:0,resource:{buffer:this.uniformBuffer}},
    {binding:1,resource:{buffer:this.objectBuffer}},
    {binding:2,resource:{buffer:this.indirectBuffer_}},
    {binding:3,resource:{buffer:this.visibleIndexBuffer_}},
    {binding:4,resource:{buffer:this.visibilityBitsBuffer_}},
    {binding:5,resource:this.hizTexture.createView({baseMipLevel:0,mipLevelCount:this.hizMipCount,dimension:'2d'})},
   ],
  })
 }

 // Uploads static/semi-static scene objects and indirect draw bucket descriptors.
 uploadScene(objects:readonly CullObjectDesc[],buckets:readonly DrawBucketDesc[]):void{
  if(this.disposed)return
  this.objectCount_=objects.length
  this.bucketCount_=buckets.length
  let visibleCap=0
  for(const b of buckets)visibleCap=Math.max(visibleCap,b.firstInstance+b.maxInstances)
  this.visibleTotalCapacity_=Math.max(1,visibleCap)
  this.ensureCapacity(Math.max(1,objects.length),Math.max(1,buckets.length),this.visibleTotalCapacity_)
  if(objects.length>0){
   const objBuf=packCullObjects(objects)
   this.device.queue.writeBuffer(this.objectBuffer!,0,objBuf)
  }
  if(buckets.length>0){
   const indBuf=packDrawBuckets(buckets)
   this.device.queue.writeBuffer(this.indirectBuffer_!,0,indBuf)
  }
 }

 // Updates a single moved object (e.g. a knocked rail or moving horse/rider) in-place without re-uploading the venue.
 updateObject(index:number,desc:CullObjectDesc):void{
  if(this.disposed||!this.objectBuffer||index<0||index>=this.objectCount_)return
  const f=this.singleObjectF32,u=this.singleObjectU32
  f[0]=desc.cx;f[1]=desc.cy;f[2]=desc.cz;f[3]=desc.radius
  f[4]=desc.ex??0;f[5]=desc.ey??0;f[6]=desc.ez??0;f[7]=desc.maxDistance??0
  u[8]=(desc.bucket??0)>>>0
  u[9]=(desc.instanceId??index)>>>0
  u[10]=(desc.flags??CULL_FLAG_ACTIVE)>>>0
  u[11]=desc.minScreenPx&&desc.minScreenPx>0?floatToU32Bits(desc.minScreenPx):0
  this.device.queue.writeBuffer(this.objectBuffer,index*CULL_OBJECT_BYTES,this.singleObjectData)
 }

 // Uploads base mip 0 depth (WebGPU [0, 1] float depth buffer) and builds the full conservative Hi-Z mip pyramid on GPU.
 uploadHiZDepth(depthF32:Float32Array,width:number,height:number,encoder?:GpuCommandEncoderLike):void{
  if(this.disposed)return
  const w=Math.max(1,width|0),h=Math.max(1,height|0)
  if(w!==this.hizWidth||h!==this.hizHeight){
   this.hizTexture.destroy()
   this.hizTexture=this.createHiZTexture(w,h)
   this.rebuildBindGroups()
  }
  this.device.queue.writeTexture(
   {texture:this.hizTexture,mipLevel:0},
   depthF32,
   {offset:0,bytesPerRow:w*4,rowsPerImage:h},
   {width:w,height:h,depthOrArrayLayers:1}
  )
  const ownEncoder=!encoder
  const enc=encoder??this.device.createCommandEncoder({label:'cull-hiz-build'})
  this.encodeHiZBuild(enc)
  if(ownEncoder)this.device.queue.submit([enc.finish()])
  this.hizReady=true
 }

 // Encodes the GPU mip-chain downsample passes into an existing command encoder.
 encodeHiZBuild(encoder:GpuCommandEncoderLike):void{
  if(this.disposed||this.hizBindGroups.length===0)return
  const pass=encoder.beginComputePass({label:'cull-hiz-downsample'})
  pass.setPipeline(this.hizPipeline)
  let mipW=this.hizWidth,mipH=this.hizHeight
  for(let m=0;m<this.hizBindGroups.length;m++){
   mipW=Math.max(1,mipW>>1);mipH=Math.max(1,mipH>>1)
   pass.setBindGroup(0,this.hizBindGroups[m])
   pass.dispatchWorkgroups(Math.ceil(mipW/8),Math.ceil(mipH/8),1)
  }
  pass.end()
 }

 // Zero-allocation GPU cull pass encoder for direct drawIndexedIndirect submission.
 encodeCull(encoder:GpuCommandEncoderLike,camera:CullCameraParams):void{
  if(this.disposed||this.objectCount_===0||this.bucketCount_===0||!this.resetBindGroup||!this.cullBindGroup)return
  writeCullUniforms(
   this.uniformF32,
   this.uniformU32,
   camera,
   this.objectCount_,
   this.bucketCount_,
   Boolean(camera.hizEnabled&&this.hizReady),
   this.hizWidth,
   this.hizHeight,
   this.hizMipCount
  )
  this.device.queue.writeBuffer(this.uniformBuffer,0,this.uniformData)

  const bitWords=(this.objectCount_+31)>>>5
  const resetCount=Math.max(this.bucketCount_,bitWords)
  const resetPass=encoder.beginComputePass({label:'cull-reset'})
  resetPass.setPipeline(this.resetPipeline)
  resetPass.setBindGroup(0,this.resetBindGroup)
  resetPass.dispatchWorkgroups(Math.ceil(resetCount/CULL_WORKGROUP_SIZE),1,1)
  resetPass.end()

  const cullPass=encoder.beginComputePass({label:'cull-dispatch'})
  cullPass.setPipeline(this.cullPipeline)
  cullPass.setBindGroup(0,this.cullBindGroup)
  cullPass.dispatchWorkgroups(Math.ceil(this.objectCount_/CULL_WORKGROUP_SIZE),1,1)
  cullPass.end()
 }

 // Submits GPU culling and asynchronously reads back indirect draw args, compacted instance indices,
 // and visibility bitmasks (used for tests, diagnostics, and hybrid CPU/WebGL2 consumers).
 async dispatchAndReadback(camera:CullCameraParams):Promise<CullReadbackResult>{
  const bitWords=Math.max(1,(this.objectCount_+31)>>>5)
  if(this.disposed||this.objectCount_===0||this.bucketCount_===0){
   return {buckets:[],visibleIndices:new Uint32Array(0),visibilityBits:new Uint32Array(bitWords),totalVisible:0,totalObjects:this.objectCount_}
  }
  const indBytes=this.bucketCount_*DRAW_INDIRECT_BYTES
  const visBytes=this.visibleTotalCapacity_*4
  const bitsBytes=bitWords*4

  if(!this.readIndirectBuffer||this.readIndirectBuffer.size<indBytes){
   this.readIndirectBuffer?.destroy()
   this.readIndirectBuffer=this.device.createBuffer({label:'cull-read-indirect',size:Math.max(DRAW_INDIRECT_BYTES,this.bucketCapacity*DRAW_INDIRECT_BYTES),usage:GPU_BUFFER_USAGE.MAP_READ|GPU_BUFFER_USAGE.COPY_DST})
  }
  if(!this.readVisibleBuffer||this.readVisibleBuffer.size<visBytes){
   this.readVisibleBuffer?.destroy()
   this.readVisibleBuffer=this.device.createBuffer({label:'cull-read-visible',size:Math.max(4,this.visibleCapacity*4),usage:GPU_BUFFER_USAGE.MAP_READ|GPU_BUFFER_USAGE.COPY_DST})
  }
  if(!this.readBitsBuffer||this.readBitsBuffer.size<bitsBytes){
   this.readBitsBuffer?.destroy()
   this.readBitsBuffer=this.device.createBuffer({label:'cull-read-bits',size:Math.max(4,this.bitWordCapacity*4),usage:GPU_BUFFER_USAGE.MAP_READ|GPU_BUFFER_USAGE.COPY_DST})
  }

  const encoder=this.device.createCommandEncoder({label:'cull-readback'})
  this.encodeCull(encoder,camera)
  encoder.copyBufferToBuffer(this.indirectBuffer_!,0,this.readIndirectBuffer,0,indBytes)
  encoder.copyBufferToBuffer(this.visibleIndexBuffer_!,0,this.readVisibleBuffer,0,visBytes)
  encoder.copyBufferToBuffer(this.visibilityBitsBuffer_!,0,this.readBitsBuffer,0,bitsBytes)
  this.device.queue.submit([encoder.finish()])

  await Promise.all([
   this.readIndirectBuffer.mapAsync(GPU_MAP_MODE.READ,0,indBytes),
   this.readVisibleBuffer.mapAsync(GPU_MAP_MODE.READ,0,visBytes),
   this.readBitsBuffer.mapAsync(GPU_MAP_MODE.READ,0,bitsBytes),
  ])

  const buckets:DrawIndirectResult[]=[]
  let totalVisible=0
  let visibleIndices:Uint32Array
  let visibilityBits:Uint32Array
  try{
   const indRaw=this.readIndirectBuffer.getMappedRange(0,indBytes)
   const indU32=new Uint32Array(indRaw)
   const indI32=new Int32Array(indRaw)
   for(let i=0;i<this.bucketCount_;i++){
    const base=i*5
    const count=indU32[base+1]
    totalVisible+=count
    buckets.push({
     indexCount:indU32[base],
     instanceCount:count,
     firstIndex:indU32[base+2],
     baseVertex:indI32[base+3],
     firstInstance:indU32[base+4],
    })
   }
   visibleIndices=new Uint32Array(this.readVisibleBuffer.getMappedRange(0,visBytes)).slice()
   visibilityBits=new Uint32Array(this.readBitsBuffer.getMappedRange(0,bitsBytes)).slice()
  }finally{
   this.readIndirectBuffer.unmap()
   this.readVisibleBuffer.unmap()
   this.readBitsBuffer.unmap()
  }

  return {buckets,visibleIndices,visibilityBits,totalVisible,totalObjects:this.objectCount_}
 }

 dispose():void{
  if(this.disposed)return
  this.disposed=true
  this.uniformBuffer.destroy()
  this.objectBuffer?.destroy();this.objectBuffer=null
  this.indirectBuffer_?.destroy();this.indirectBuffer_=null
  this.visibleIndexBuffer_?.destroy();this.visibleIndexBuffer_=null
  this.visibilityBitsBuffer_?.destroy();this.visibilityBitsBuffer_=null
  this.readIndirectBuffer?.destroy();this.readIndirectBuffer=null
  this.readVisibleBuffer?.destroy();this.readVisibleBuffer=null
  this.readBitsBuffer?.destroy();this.readBitsBuffer=null
  this.hizTexture.destroy()
  this.resetBindGroup=null
  this.cullBindGroup=null
  this.hizBindGroups=[]
 }
}
