// Auto-detected and opt-in WebGPU capability probe, unified GPU capability flags,
// and lazy Three.js WebGPURenderer fast-path loader. The default WebGL2 entry path
// never statically imports `three/webgpu` so the 1.8 MB WebGPU bundle stays off the
// cold-open critical path unless explicitly activated.
import type * as T from 'three'
import {WebGpuCullPipeline} from './webgpu-cull'

// Numeric W3C WebGPU flag constants so runtime code works cleanly even when global
// GPUBufferUsage / GPUTextureUsage / GPUShaderStage / GPUMapMode are absent (Node/SSR).
export const GPU_BUFFER_USAGE={
 MAP_READ:0x0001,
 MAP_WRITE:0x0002,
 COPY_SRC:0x0004,
 COPY_DST:0x0008,
 INDEX:0x0010,
 VERTEX:0x0020,
 UNIFORM:0x0040,
 STORAGE:0x0080,
 INDIRECT:0x0100,
 QUERY_RESOLVE:0x0200,
} as const

export const GPU_TEXTURE_USAGE={
 COPY_SRC:0x01,
 COPY_DST:0x02,
 TEXTURE_BINDING:0x04,
 STORAGE_BINDING:0x08,
 RENDER_ATTACHMENT:0x10,
} as const

export const GPU_SHADER_STAGE={
 VERTEX:0x1,
 FRAGMENT:0x2,
 COMPUTE:0x4,
} as const

export const GPU_MAP_MODE={
 READ:0x0001,
 WRITE:0x0002,
} as const

// Minimal structural W3C WebGPU interfaces (avoids requiring @webgpu/types in tsconfig).
export interface GpuAdapterInfoLike{
 readonly vendor?:string
 readonly architecture?:string
 readonly device?:string
 readonly description?:string
 readonly isFallbackAdapter?:boolean
}

export interface GpuLimitsLike{
 readonly maxStorageBuffersPerShaderStage:number
 readonly maxComputeWorkgroupSizeX:number
 readonly maxComputeWorkgroupSizeY?:number
 readonly maxComputeWorkgroupSizeZ?:number
 readonly maxComputeInvocationsPerWorkgroup:number
 readonly maxComputeWorkgroupsPerDimension:number
 readonly maxBufferSize:number
 readonly maxStorageBufferBindingSize:number
 readonly maxTextureDimension2D:number
 readonly maxUniformBufferBindingSize:number
}

export interface GpuBufferLike{
 readonly size:number
 readonly usage:number
 mapAsync(mode:number,offset?:number,size?:number):Promise<void>
 getMappedRange(offset?:number,size?:number):ArrayBuffer
 unmap():void
 destroy():void
}

export interface GpuTextureViewLike{
 readonly label?:string
}

export interface GpuTextureLike{
 readonly width:number
 readonly height:number
 readonly mipLevelCount:number
 createView(descriptor?:{baseMipLevel?:number,mipLevelCount?:number,dimension?:string,aspect?:string}):GpuTextureViewLike
 destroy():void
}

export interface GpuShaderModuleLike{
 readonly label?:string
 getCompilationInfo?:()=>Promise<{messages:readonly {type:string,message:string,lineNum:number,linePos:number}[]}>
}

export interface GpuBindGroupLayoutLike{readonly label?:string}
export interface GpuPipelineLayoutLike{readonly label?:string}
export interface GpuBindGroupLike{readonly label?:string}
export interface GpuComputePipelineLike{readonly label?:string}
export interface GpuCommandBufferLike{readonly label?:string}

export interface GpuComputePassEncoderLike{
 setPipeline(pipeline:GpuComputePipelineLike):void
 setBindGroup(index:number,bindGroup:GpuBindGroupLike,dynamicOffsets?:Iterable<number>):void
 dispatchWorkgroups(workgroupCountX:number,workgroupCountY?:number,workgroupCountZ?:number):void
 end():void
}

export interface GpuCommandEncoderLike{
 beginComputePass(descriptor?:{label?:string}):GpuComputePassEncoderLike
 copyBufferToBuffer(source:GpuBufferLike,sourceOffset:number,destination:GpuBufferLike,destinationOffset:number,size:number):void
 finish(descriptor?:{label?:string}):GpuCommandBufferLike
}

export type GpuBufferSource=ArrayBuffer|SharedArrayBuffer|ArrayBufferView

export interface GpuQueueLike{
 writeBuffer(buffer:GpuBufferLike,bufferOffset:number,data:GpuBufferSource,dataOffset?:number,size?:number):void
 writeTexture(
  destination:{texture:GpuTextureLike,mipLevel?:number,origin?:{x?:number,y?:number,z?:number}},
  data:GpuBufferSource,
  dataLayout:{offset?:number,bytesPerRow?:number,rowsPerImage?:number},
  size:{width:number,height:number,depthOrArrayLayers?:number}
 ):void
 submit(commandBuffers:Iterable<GpuCommandBufferLike>):void
 onSubmittedWorkDone?:()=>Promise<void>
}

export interface GpuDeviceLike{
 readonly features:ReadonlySet<string>
 readonly limits:GpuLimitsLike
 readonly queue:GpuQueueLike
 readonly lost?:Promise<{reason?:string,message?:string}>
 createBuffer(descriptor:{label?:string,size:number,usage:number,mappedAtCreation?:boolean}):GpuBufferLike
 createTexture(descriptor:{label?:string,size:{width:number,height:number,depthOrArrayLayers?:number},mipLevelCount?:number,format:string,usage:number}):GpuTextureLike
 createShaderModule(descriptor:{label?:string,code:string}):GpuShaderModuleLike
 createBindGroupLayout(descriptor:{label?:string,entries:readonly Record<string,unknown>[]}):GpuBindGroupLayoutLike
 createPipelineLayout(descriptor:{label?:string,bindGroupLayouts:readonly GpuBindGroupLayoutLike[]}):GpuPipelineLayoutLike
 createBindGroup(descriptor:{label?:string,layout:GpuBindGroupLayoutLike,entries:readonly {binding:number,resource:unknown}[]}):GpuBindGroupLike
 createComputePipeline(descriptor:{label?:string,layout:GpuPipelineLayoutLike|'auto',compute:{module:GpuShaderModuleLike,entryPoint:string}}):GpuComputePipelineLike
 createCommandEncoder(descriptor?:{label?:string}):GpuCommandEncoderLike
 destroy():void
}

export interface GpuAdapterLike{
 readonly features:ReadonlySet<string>
 readonly limits:GpuLimitsLike
 readonly isFallbackAdapter?:boolean
 readonly info?:GpuAdapterInfoLike
 requestDevice(descriptor?:{label?:string,requiredFeatures?:readonly string[],requiredLimits?:Record<string,number>}):Promise<GpuDeviceLike>
}

export interface GpuApi{
 requestAdapter(options?:{powerPreference?:'low-power'|'high-performance',forceFallbackAdapter?:boolean}):Promise<GpuAdapterLike|null>
 getPreferredCanvasFormat?:()=>string
}

export type GraphicsPreference='auto'|'gpu'|'gl'
export type GraphicsBackend='WebGL 2'|'WebGPU'

export interface WebGpuFeatureSet{
 bc:boolean
 etc2:boolean
 astc:boolean
 indirectFirstInstance:boolean
 r11g11b10fRenderable:boolean
 timestampQuery:boolean
 float32Filterable:boolean
 subgroups:boolean
}

export interface WebGpuLimitsSummary{
 maxStorageBuffersPerShaderStage:number
 maxComputeWorkgroupSizeX:number
 maxComputeInvocationsPerWorkgroup:number
 maxComputeWorkgroupsPerDimension:number
 maxBufferSize:number
 maxStorageBufferBindingSize:number
 maxTextureDimension2D:number
 maxUniformBufferBindingSize:number
}

export interface WebGpuProbe{
 available:boolean
 computeCull:boolean
 software:boolean
 adapterName:string
 features:WebGpuFeatureSet
 limits:WebGpuLimitsSummary|null
 reason?:string
 adapter?:GpuAdapterLike
 device?:GpuDeviceLike
}

// Unified GPU capability flags consumed by post-FX, uber-shaders, texture pipeline,
// three.js patches, and scene setup from a single place.
export interface GpuCaps{
 multiDraw:boolean
 parallelCompile:boolean
 bc7:boolean
 rgtc:boolean
 s3tc:boolean
 astc:boolean
 etc2:boolean
 r11g11b10f:boolean
 colorBufferHalfFloat:boolean
 floatLinear:boolean
 timerQuery:boolean
 maxAnisotropy:number
 maxTextureSize:number
 maxUniformBufferBindings:number
 maxSamples:number
 webgpu:boolean
 webgpuSoftware:boolean
 webgpuActive:boolean
 computeCull:boolean
 indirectFirstInstance:boolean
 timestampQuery:boolean
 preference:GraphicsPreference
 fallbackReason?:string
}

export interface ProbeWebGpuOptions{
 gpu?:GpuApi|null
 preference?:GraphicsPreference
 allowSoftware?:boolean
 requestDevice?:boolean
 timeoutMs?:number
}

export interface WebGpuRendererOptions{
 allowSoftware?:boolean
 antialias?:boolean
 alpha?:boolean
 timeoutMs?:number
}

export interface WebGpuFastPath{
 r:unknown
 backend:'WebGPU'
 gpu:string
 software:boolean
 device:GpuDeviceLike
 adapter:GpuAdapterLike
 probe:WebGpuProbe
 culler:WebGpuCullPipeline
 caps:GpuCaps
 dispose:()=>void
}

export const MIN_COMPUTE_LIMITS={
 maxStorageBuffersPerShaderStage:4,
 maxComputeWorkgroupSizeX:64,
 maxComputeInvocationsPerWorkgroup:64,
 maxComputeWorkgroupsPerDimension:1024,
 maxBufferSize:16*1024*1024,
 maxStorageBufferBindingSize:16*1024*1024,
} as const

const OPTIONAL_DEVICE_FEATURES=[
 'indirect-first-instance',
 'texture-compression-bc',
 'texture-compression-etc2',
 'texture-compression-astc',
 'rg11b10ufloat-renderable',
 'timestamp-query',
 'float32-filterable',
] as const

const SOFTWARE_ADAPTER_RE=/swiftshader|llvmpipe|software|basic render|microsoft basic|lavapipe|warp|cpu/i

const emptyFeatures=():WebGpuFeatureSet=>({
 bc:false,
 etc2:false,
 astc:false,
 indirectFirstInstance:false,
 r11g11b10fRenderable:false,
 timestampQuery:false,
 float32Filterable:false,
 subgroups:false,
})

export function graphicsPreference(search?:string):GraphicsPreference{
 const raw=search??(typeof location!=='undefined'?location.search:'')
 if(!raw)return 'auto'
 try{
  const q=new URLSearchParams(raw.startsWith('?')?raw:'?'+raw)
  const g=(q.get('graphics')||'').trim().toLowerCase()
  if(g==='gl'||g==='webgl'||g==='webgl2')return 'gl'
  if(g==='gpu'||g==='webgpu')return 'gpu'
  if(g==='auto')return 'auto'
  const w=(q.get('webgpu')||'').trim().toLowerCase()
  if(w==='1'||w==='true')return 'gpu'
  if(w==='0'||w==='false')return 'gl'
 }catch{}
 return 'auto'
}

export function isSoftwareAdapterName(name:string):boolean{
 return SOFTWARE_ADAPTER_RE.test(name)
}

export function adapterDescription(adapter:GpuAdapterLike):string{
 const info=adapter.info
 if(info){
  const parts=[info.description,info.vendor,info.architecture,info.device].map(s=>s?.trim()).filter(Boolean) as string[]
  if(parts.length)return [...new Set(parts)].join(' ')
 }
 return adapter.isFallbackAdapter?'WebGPU Software Adapter':'WebGPU Adapter'
}

export function readWebGpuFeatures(features:ReadonlySet<string>|undefined):WebGpuFeatureSet{
 const has=(name:string)=>Boolean(features?.has(name))
 return {
  bc:has('texture-compression-bc'),
  etc2:has('texture-compression-etc2'),
  astc:has('texture-compression-astc'),
  indirectFirstInstance:has('indirect-first-instance'),
  r11g11b10fRenderable:has('rg11b10ufloat-renderable'),
  timestampQuery:has('timestamp-query'),
  float32Filterable:has('float32-filterable'),
  subgroups:has('subgroups'),
 }
}

export function summarizeWebGpuLimits(limits:Partial<GpuLimitsLike>|null|undefined):WebGpuLimitsSummary|null{
 if(!limits)return null
 return {
  maxStorageBuffersPerShaderStage:Number(limits.maxStorageBuffersPerShaderStage)||0,
  maxComputeWorkgroupSizeX:Number(limits.maxComputeWorkgroupSizeX)||0,
  maxComputeInvocationsPerWorkgroup:Number(limits.maxComputeInvocationsPerWorkgroup)||0,
  maxComputeWorkgroupsPerDimension:Number(limits.maxComputeWorkgroupsPerDimension)||0,
  maxBufferSize:Number(limits.maxBufferSize)||0,
  maxStorageBufferBindingSize:Number(limits.maxStorageBufferBindingSize)||0,
  maxTextureDimension2D:Number(limits.maxTextureDimension2D)||0,
  maxUniformBufferBindingSize:Number(limits.maxUniformBufferBindingSize)||0,
 }
}

export function hasComputeLimits(limits:Partial<GpuLimitsLike>|null|undefined):boolean{
 if(!limits)return false
 return (
  (limits.maxStorageBuffersPerShaderStage??0)>=MIN_COMPUTE_LIMITS.maxStorageBuffersPerShaderStage&&
  (limits.maxComputeWorkgroupSizeX??0)>=MIN_COMPUTE_LIMITS.maxComputeWorkgroupSizeX&&
  (limits.maxComputeInvocationsPerWorkgroup??0)>=MIN_COMPUTE_LIMITS.maxComputeInvocationsPerWorkgroup&&
  (limits.maxComputeWorkgroupsPerDimension??0)>=MIN_COMPUTE_LIMITS.maxComputeWorkgroupsPerDimension&&
  (limits.maxBufferSize??0)>=MIN_COMPUTE_LIMITS.maxBufferSize&&
  (limits.maxStorageBufferBindingSize??0)>=MIN_COMPUTE_LIMITS.maxStorageBufferBindingSize
 )
}

function withTimeout<X>(promise:Promise<X>,ms:number,label:string):Promise<X>{
 if(!(ms>0))return promise
 return new Promise<X>((resolve,reject)=>{
  const timer=setTimeout(()=>reject(new Error(label)),ms)
  promise.then(
   v=>{clearTimeout(timer);resolve(v)},
   e=>{clearTimeout(timer);reject(e)}
  )
 })
}

// Probes WebGPU adapter, feature flags, compute-culling limits, and optionally requests a GPUDevice.
// Never throws; returns a structured probe describing why WebGPU is available or fell back.
export async function probeWebGPU(options:ProbeWebGpuOptions={}):Promise<WebGpuProbe>{
 const preference=options.preference??graphicsPreference()
 const allowSoftware=options.allowSoftware??(preference==='gpu')
 const wantDevice=options.requestDevice??true
 const timeoutMs=options.timeoutMs??1500
 if(preference==='gl'){
  return {available:false,computeCull:false,software:false,adapterName:'',features:emptyFeatures(),limits:null,reason:'forced-gl'}
 }
 const gpu=options.gpu!==undefined?options.gpu:(globalThis as {navigator?:{gpu?:GpuApi}}).navigator?.gpu
 if(!gpu||typeof gpu.requestAdapter!=='function'){
  return {available:false,computeCull:false,software:false,adapterName:'',features:emptyFeatures(),limits:null,reason:'no-navigator-gpu'}
 }
 let adapter:GpuAdapterLike|null=null
 try{
  adapter=await withTimeout(gpu.requestAdapter({powerPreference:'high-performance'}),timeoutMs,'adapter-timeout')
  if(!adapter&&allowSoftware){
   adapter=await withTimeout(gpu.requestAdapter({forceFallbackAdapter:true}),timeoutMs,'fallback-adapter-timeout')
  }
 }catch(e){
  const msg=e instanceof Error&&e.message.includes('timeout')?'probe-timeout':'adapter-failed'
  return {available:false,computeCull:false,software:false,adapterName:'',features:emptyFeatures(),limits:null,reason:msg}
 }
 if(!adapter){
  return {available:false,computeCull:false,software:false,adapterName:'',features:emptyFeatures(),limits:null,reason:'no-adapter'}
 }
 const adapterName=adapterDescription(adapter)
 const software=Boolean(adapter.isFallbackAdapter||adapter.info?.isFallbackAdapter||isSoftwareAdapterName(adapterName))
 const features=readWebGpuFeatures(adapter.features)
 const limits=summarizeWebGpuLimits(adapter.limits)
 const computeOk=hasComputeLimits(limits)
 if(!computeOk){
  return {available:false,computeCull:false,software,adapterName,features,limits,reason:'insufficient-limits',adapter}
 }
 if(software&&!allowSoftware){
  return {available:false,computeCull:false,software:true,adapterName,features,limits,reason:'software-adapter',adapter}
 }
 if(!wantDevice){
  return {available:true,computeCull:computeOk,software,adapterName,features,limits,adapter}
 }
 const requiredFeatures=OPTIONAL_DEVICE_FEATURES.filter(f=>adapter!.features?.has(f))
 let device:GpuDeviceLike
 try{
  device=await withTimeout(
   adapter.requestDevice(requiredFeatures.length?{label:'showjumper-webgpu',requiredFeatures}:{label:'showjumper-webgpu'}),
   timeoutMs,
   'device-timeout'
  )
 }catch(e){
  const msg=e instanceof Error&&e.message.includes('timeout')?'probe-timeout':'device-init-failed'
  return {available:false,computeCull:false,software,adapterName,features,limits,reason:msg,adapter}
 }
 // Observe device loss quietly so an unexpected driver reset never triggers an unhandled rejection.
 device.lost?.catch(()=>{})
 const activeFeatures=readWebGpuFeatures(device.features??adapter.features)
 const activeLimits=summarizeWebGpuLimits(device.limits??adapter.limits)
 const deviceComputeOk=hasComputeLimits(activeLimits)
 return {
  available:true,
  computeCull:deviceComputeOk,
  software,
  adapterName,
  features:activeFeatures,
  limits:activeLimits,
  adapter,
  device,
 }
}

export function defaultCaps(preference:GraphicsPreference=graphicsPreference()):GpuCaps{
 return {
  multiDraw:false,
  parallelCompile:false,
  bc7:false,
  rgtc:false,
  s3tc:false,
  astc:false,
  etc2:false,
  r11g11b10f:false,
  colorBufferHalfFloat:false,
  floatLinear:false,
  timerQuery:false,
  maxAnisotropy:1,
  maxTextureSize:4096,
  maxUniformBufferBindings:24,
  maxSamples:0,
  webgpu:false,
  webgpuSoftware:false,
  webgpuActive:false,
  computeCull:false,
  indirectFirstInstance:false,
  timestampQuery:false,
  preference,
  fallbackReason:preference==='gl'?'forced-gl':'no-renderer',
 }
}

// Probes WebGL2 capabilities cleanly without triggering Three.js warnOnce console warnings,
// merging in WebGPU capability probe findings into one unified GpuCaps object.
export function probeWebGL2Caps(
 gl:WebGL2RenderingContext,
 extHas?:(name:string)=>boolean,
 webgpu?:WebGpuProbe,
 preference:GraphicsPreference=graphicsPreference()
):GpuCaps{
 const has=(name:string)=>{
  try{return extHas?extHas(name):gl.getExtension(name)!==null}
  catch{return false}
 }
 const param=(key:number,fallback:number)=>{
  try{const v=Number(gl.getParameter(key));return Number.isFinite(v)&&v>0?v:fallback}
  catch{return fallback}
 }
 let maxAnisotropy=1
 try{
  const aniso=gl.getExtension('EXT_texture_filter_anisotropic') as {MAX_TEXTURE_MAX_ANISOTROPY_EXT:number}|null
  if(aniso)maxAnisotropy=Math.max(1,param(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT,1))
 }catch{}
 const colorBufferFloat=has('EXT_color_buffer_float')
 const colorBufferHalfFloat=colorBufferFloat||has('EXT_color_buffer_half_float')
 const webgpuReady=Boolean(webgpu?.available)
 const computeCull=Boolean(webgpu?.computeCull&&webgpu?.device)
 return {
  multiDraw:has('WEBGL_multi_draw'),
  parallelCompile:has('KHR_parallel_shader_compile'),
  bc7:has('EXT_texture_compression_bptc'),
  rgtc:has('EXT_texture_compression_rgtc'),
  s3tc:has('WEBGL_compressed_texture_s3tc'),
  astc:has('WEBGL_compressed_texture_astc'),
  etc2:has('WEBGL_compressed_texture_etc'),
  r11g11b10f:colorBufferFloat,
  colorBufferHalfFloat,
  floatLinear:has('OES_texture_float_linear'),
  timerQuery:has('EXT_disjoint_timer_query_webgl2'),
  maxAnisotropy,
  maxTextureSize:param(gl.MAX_TEXTURE_SIZE,4096),
  maxUniformBufferBindings:param(gl.MAX_UNIFORM_BUFFER_BINDINGS,24),
  maxSamples:param(gl.MAX_SAMPLES,0),
  webgpu:webgpuReady,
  webgpuSoftware:Boolean(webgpu?.software),
  webgpuActive:false,
  computeCull,
  indirectFirstInstance:Boolean(webgpu?.features.indirectFirstInstance),
  timestampQuery:Boolean(webgpu?.features.timestampQuery),
  preference,
  fallbackReason:webgpuReady?'custom-glsl-materials':(webgpu?.reason??(preference==='gl'?'forced-gl':preference==='auto'?'not-asked':'no-navigator-gpu')),
 }
}

// Opt-in Three.js WebGPURenderer + GPU Compute-Culling fast path.
// Dynamically imports `three/webgpu` only when explicitly invoked so WebGL2 builds never pay
// for the WebGPU renderer bundle. Returns null cleanly if WebGPU cannot initialize on canvas.
export async function createWebGpuRenderer(
 canvas:HTMLCanvasElement,
 options:WebGpuRendererOptions={}
):Promise<WebGpuFastPath|null>{
 const probe=await probeWebGPU({
  preference:'gpu',
  allowSoftware:options.allowSoftware??false,
  requestDevice:true,
  timeoutMs:options.timeoutMs??2500,
 })
 if(!probe.available||!probe.adapter||!probe.device)return null
 let culler:WebGpuCullPipeline|undefined
 let webgpuRenderer:{init:()=>Promise<unknown>,dispose?:()=>void,backend?:{isWebGPUBackend?:boolean,device?:GpuDeviceLike}}|undefined
 try{
  const mod=await import('three/webgpu')
  const WebGPURendererCtor=mod.WebGPURenderer as unknown as new (params:Record<string,unknown>)=>typeof webgpuRenderer
  webgpuRenderer=new WebGPURendererCtor({
   canvas,
   antialias:options.antialias??false,
   alpha:options.alpha??true,
   powerPreference:'high-performance',
   device:probe.device,
  })
  await webgpuRenderer!.init()
  if(!webgpuRenderer!.backend?.isWebGPUBackend){
   webgpuRenderer!.dispose?.()
   return null
  }
  const activeDevice=(webgpuRenderer!.backend.device??probe.device) as GpuDeviceLike
  culler=new WebGpuCullPipeline(activeDevice)
  const caps:GpuCaps={
   multiDraw:true,
   parallelCompile:true,
   bc7:probe.features.bc,
   rgtc:probe.features.bc,
   s3tc:probe.features.bc,
   astc:probe.features.astc,
   etc2:probe.features.etc2,
   r11g11b10f:probe.features.r11g11b10fRenderable,
   colorBufferHalfFloat:true,
   floatLinear:probe.features.float32Filterable,
   timerQuery:probe.features.timestampQuery,
   maxAnisotropy:16,
   maxTextureSize:probe.limits?.maxTextureDimension2D??8192,
   maxUniformBufferBindings:12,
   maxSamples:4,
   webgpu:true,
   webgpuSoftware:probe.software,
   webgpuActive:true,
   computeCull:probe.computeCull,
   indirectFirstInstance:probe.features.indirectFirstInstance,
   timestampQuery:probe.features.timestampQuery,
   preference:'gpu',
  }
  return {
   r:webgpuRenderer,
   backend:'WebGPU',
   gpu:probe.adapterName,
   software:probe.software,
   device:activeDevice,
   adapter:probe.adapter,
   probe,
   culler,
   caps,
   dispose(){
    culler?.dispose()
    try{webgpuRenderer?.dispose?.()}catch{}
   },
  }
 }catch{
  culler?.dispose()
  try{webgpuRenderer?.dispose?.()}catch{}
  return null
 }
}

// Re-export Three.js WebGLRenderer type alias helper for callers inspecting caps.
export type WebGLCapsTarget=Pick<T.WebGLRenderer,'getContext'|'extensions'>
