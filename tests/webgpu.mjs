// End-to-end WebGPU capability probe, WGSL compute frustum + distance + screen-size
// + Hi-Z occlusion culling & indirect draw compaction, opt-in Three.js WebGPURenderer
// fast path, and seamless WebGL2 fallback verification.
//
// Run standalone:  node tests/webgpu.mjs
// Against server:  BASE=http://127.0.0.1:5173/ CHROME=/path/to/chrome node tests/webgpu.mjs
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {dirname,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {chromium} from 'playwright'

const root=resolve(dirname(fileURLToPath(import.meta.url)),'..')

function findChrome(){
 if(process.env.CHROME&&existsSync(process.env.CHROME))return process.env.CHROME
 for(const p of [
  '/opt/ms-playwright/chromium-1255/chrome-linux64/chrome',
  '/opt/pw-browsers/chromium',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
 ])if(existsSync(p))return p
 return undefined
}

async function startServer(){
 if(process.env.BASE)return {base:process.env.BASE.replace(/\/?$/,'/'),close:async()=>{}}
 const {createServer}=await import('vite')
 const vite=await createServer({
  root,
  logLevel:'error',
  cacheDir:root+'/node_modules/.vite-webgpu-test',
  optimizeDeps:{entries:['web/render.ts','web/view/webgpu.ts','web/view/webgpu-cull.ts'],include:['three']},
  server:{host:'127.0.0.1',port:0,hmr:false,watch:null},
 })
 await vite.listen()
 const addr=vite.httpServer.address()
 const port=typeof addr==='object'&&addr?addr.port:5173
 return {base:`http://127.0.0.1:${port}/`,close:()=>vite.close()}
}

const executablePath=findChrome()
const server=await startServer()

const webgpuFlags=[
 '--no-sandbox',
 '--disable-dev-shm-usage',
 '--enable-unsafe-swiftshader',
 '--ignore-gpu-blocklist',
 '--use-angle=swiftshader',
 '--enable-unsafe-webgpu',
 '--use-vulkan=swiftshader',
 '--enable-features=Vulkan',
 '--disable-features=VulkanFromANGLE',
]

const glOnlyFlags=[
 '--no-sandbox',
 '--disable-dev-shm-usage',
 '--enable-unsafe-swiftshader',
 '--ignore-gpu-blocklist',
 '--use-angle=swiftshader',
]

const harnessHtml='<!doctype html><html><head><meta charset="utf-8"><link rel="icon" href="data:,"></head><body><canvas id="arena" width="320" height="180"></canvas><canvas id="gpu-canvas" width="256" height="256"></canvas></body></html>'

function attachErrorCollector(page){
 const errors=[]
 page.on('pageerror',e=>errors.push('PAGEERROR: '+e.message))
 page.on('console',m=>{
  if(m.type()==='error')errors.push('CONSOLE: '+m.text().slice(0,500))
 })
 return errors
}

let browserGpu
let browserGl

try{
 // ==========================================================================
 // PART 1: Browser with WebGPU enabled (SwiftShader Vulkan)
 // ==========================================================================
 browserGpu=await chromium.launch({executablePath,args:webgpuFlags})
 const ctxGpu=await browserGpu.newContext({viewport:{width:640,height:360}})
 const page=await ctxGpu.newPage()
 page.setDefaultTimeout(60000)
 const gpuErrors=attachErrorCollector(page)

 await page.route('**/webgpu-test.html*',r=>r.fulfill({
  status:200,
  contentType:'text/html',
  headers:{'Cross-Origin-Opener-Policy':'same-origin','Cross-Origin-Embedder-Policy':'require-corp'},
  body:harnessHtml,
 }))

 // 1A. Unit tests for query parsing, probeWebGPU matrix, binary layouts, and CPU culler
 await page.goto(server.base+'webgpu-test.html?graphics=gpu')
 const unitReport=await page.evaluate(async()=>{
  const T=await import('/node_modules/three/build/three.module.js')
  const wgpu=await import('/web/view/webgpu.ts')
  const cull=await import('/web/view/webgpu-cull.ts')

  const checks=[]
  const ok=(cond,msg)=>{if(!cond)throw new Error('FAIL: '+msg);checks.push(msg)}

  // Preference parsing
  ok(wgpu.graphicsPreference('?graphics=gpu')==='gpu','pref gpu')
  ok(wgpu.graphicsPreference('?graphics=webgpu')==='gpu','pref webgpu')
  ok(wgpu.graphicsPreference('?graphics=gl')==='gl','pref gl')
  ok(wgpu.graphicsPreference('?graphics=webgl2')==='gl','pref webgl2')
  ok(wgpu.graphicsPreference('?graphics=auto')==='auto','pref auto')
  ok(wgpu.graphicsPreference('')==='auto','pref empty -> auto')
  ok(wgpu.graphicsPreference('?webgpu=1')==='gpu','pref webgpu=1')
  ok(wgpu.graphicsPreference('?webgpu=0')==='gl','pref webgpu=0')

  // Probe matrix with deterministic mocks
  const goodLimits={
   maxStorageBuffersPerShaderStage:8,
   maxComputeWorkgroupSizeX:256,
   maxComputeInvocationsPerWorkgroup:256,
   maxComputeWorkgroupsPerDimension:65535,
   maxBufferSize:256*1024*1024,
   maxStorageBufferBindingSize:128*1024*1024,
   maxTextureDimension2D:8192,
   maxUniformBufferBindingSize:65536,
  }
  const goodFeatures=new Set(['indirect-first-instance','texture-compression-bc','texture-compression-etc2','texture-compression-astc','rg11b10ufloat-renderable','timestamp-query'])
  const mockDevice=(features=goodFeatures,limits=goodLimits)=>({features,limits,queue:{},destroy(){}})

  // Forced GL must never touch navigator.gpu
  let touched=false
  const pGl=await wgpu.probeWebGPU({preference:'gl',gpu:{async requestAdapter(){touched=true;return null}}})
  ok(!touched&&!pGl.available&&pGl.reason==='forced-gl','forced-gl skips adapter request')

  // Missing navigator.gpu
  const pNone=await wgpu.probeWebGPU({preference:'gpu',gpu:null})
  ok(!pNone.available&&pNone.reason==='no-navigator-gpu','null gpu falls back cleanly')

  // Software adapter rejected in auto mode, accepted in explicit gpu mode
  const softAdapter={
   features:goodFeatures,limits:goodLimits,isFallbackAdapter:true,
   info:{vendor:'google',architecture:'swiftshader',isFallbackAdapter:true},
   async requestDevice(){return mockDevice()},
  }
  const softGpu={async requestAdapter(){return softAdapter}}
  const pSoftAuto=await wgpu.probeWebGPU({preference:'auto',gpu:softGpu})
  ok(!pSoftAuto.available&&pSoftAuto.software&&pSoftAuto.reason==='software-adapter','auto rejects software adapter')
  const pSoftOpt=await wgpu.probeWebGPU({preference:'gpu',gpu:softGpu})
  ok(pSoftOpt.available&&pSoftOpt.software&&pSoftOpt.computeCull,'explicit gpu allows software adapter')

  // Insufficient compute limits rejected
  const weakGpu={async requestAdapter(){return {features:goodFeatures,limits:{...goodLimits,maxStorageBuffersPerShaderStage:2},info:{vendor:'test',architecture:'tiny'},async requestDevice(){return mockDevice()}}}}
  const pWeak=await wgpu.probeWebGPU({preference:'gpu',gpu:weakGpu})
  ok(!pWeak.available&&pWeak.reason==='insufficient-limits','insufficient compute limits rejected')

  // Device creation failure falls back cleanly
  const failDevGpu={async requestAdapter(){return {features:goodFeatures,limits:goodLimits,info:{vendor:'nvidia',description:'RTX'},async requestDevice(){throw new Error('OOM')}}}}
  const pFail=await wgpu.probeWebGPU({preference:'auto',gpu:failDevGpu})
  ok(!pFail.available&&pFail.reason==='device-init-failed','device init failure falls back cleanly')

  // Hardware adapter succeeds in auto mode with full feature detection
  const hwGpu={async requestAdapter(){return {features:goodFeatures,limits:goodLimits,info:{vendor:'amd',architecture:'rdna3',description:'RX 7800'},async requestDevice(){return mockDevice()}}}}
  const pHw=await wgpu.probeWebGPU({preference:'auto',gpu:hwGpu})
  ok(pHw.available&&!pHw.software&&pHw.computeCull&&pHw.features.bc&&pHw.features.etc2&&pHw.features.astc&&pHw.features.indirectFirstInstance&&pHw.features.r11g11b10fRenderable,'hardware adapter detected with full features')

  // Struct layout byte sizes match WGSL ABI
  ok(cull.CULL_UNIFORM_BYTES===256,'CULL_UNIFORM_BYTES === 256')
  ok(cull.CULL_OBJECT_BYTES===48,'CULL_OBJECT_BYTES === 48')
  ok(cull.DRAW_INDIRECT_BYTES===20,'DRAW_INDIRECT_BYTES === 20')

  // Verify binary packers & odd-dimension Hi-Z CPU pyramid
  const oddBase=new Float32Array(13*9).fill(0.3)
  oddBase[8*13+12]=0.95 // Bottom-right odd corner must propagate all the way to top mip!
  const oddPyr=cull.buildHiZMipsCpu(oddBase,13,9)
  ok(oddPyr.mipCount===4,'odd 13x9 Hi-Z has 4 mip levels')
  ok(Math.abs(oddPyr.levels[oddPyr.mipCount-1][0]-0.95)<1e-6,'odd trailing texel conservatively propagated to 1x1 top mip')

  // Verify Three.js PerspectiveCamera viewProj conversion to [0, 1] depth
  const cam=new T.PerspectiveCamera(60,16/9,0.5,200)
  cam.position.set(0,2,0)
  cam.lookAt(0,2,-10)
  cam.updateMatrixWorld()
  cam.updateProjectionMatrix()
  const vp=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
  const z01=cull.toZeroToOneViewProj(vp.elements)
  const projectZ=(x,y,z)=>{
   const cw=z01[3]*x+z01[7]*y+z01[11]*z+z01[15]
   const cz=z01[2]*x+z01[6]*y+z01[10]*z+z01[14]
   return cz/cw
  }
  ok(Math.abs(projectZ(0,2,-0.5)-0)<1e-4,'near plane maps to Z=0')
  ok(Math.abs(projectZ(0,2,-200)-1)<1e-4,'far plane maps to Z=1')
  const midZ=projectZ(0,2,-10)
  ok(midZ>0.9&&midZ<1.0,'perspective mid-depth is strictly within (0,1)')

  return {passed:checks.length,checks}
 })
 assert.ok(unitReport.passed>=15,'Unit test checks ran')
 console.log(`1A. Unit probe & layout matrix: ${unitReport.passed} checks OK`)

 // 1B. Live Chromium WebGPU WGSL compilation + GPU Compute Culling vs CPU bit-for-bit parity
 const gpuComputeReport=await page.evaluate(async()=>{
  const T=await import('/node_modules/three/build/three.module.js')
  const wgpu=await import('/web/view/webgpu.ts')
  const cull=await import('/web/view/webgpu-cull.ts')

  const probe=await wgpu.probeWebGPU({preference:'gpu',allowSoftware:true,requestDevice:true})
  if(!probe.available||!probe.device){
   return {skipped:true,reason:probe.reason||'no-device'}
  }
  const device=probe.device

  // Verify zero Tint/WGSL compilation errors on all 3 compute shaders
  for(const [name,code] of [
   ['CULL_RESET_WGSL',cull.CULL_RESET_WGSL],
   ['HIZ_DOWNSAMPLE_WGSL',cull.HIZ_DOWNSAMPLE_WGSL],
   ['CULL_DISPATCH_WGSL',cull.CULL_DISPATCH_WGSL],
  ]){
   const mod=device.createShaderModule({label:name,code})
   if(mod.getCompilationInfo){
    const info=await mod.getCompilationInfo()
    const errs=info.messages.filter(m=>m.type==='error')
    if(errs.length)throw new Error(`${name} WGSL errors: `+errs.map(e=>`L${e.lineNum}:${e.linePos} ${e.message}`).join('; '))
   }
  }

  // Camera looking down -Z from (0, 2, 0), FOV 60, aspect 16/9, near 0.5, far 200
  const cam=new T.PerspectiveCamera(60,16/9,0.5,200)
  cam.position.set(0,2,0)
  cam.lookAt(0,2,-10)
  cam.updateMatrixWorld()
  cam.updateProjectionMatrix()
  const vp=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
  const projScaleY=0.5*cam.projectionMatrix.elements[5]*720

  // Build 3-bucket test scene with 160 diverse objects exercising every cull path
  const objects=[]
  const add=(o)=>objects.push({bucket:0,instanceId:objects.length,flags:cull.CULL_FLAG_ACTIVE,...o})

  // Bucket 0: fences & visible/culled geometry (capacity 80)
  for(let i=0;i<24;i++)add({cx:-6+i*0.5,cy:2,cz:-15-(i%5)*4,radius:0.8,ex:0.6,ey:1.0,ez:0.6,bucket:0}) // visible
  for(let i=0;i<16;i++)add({cx:0,cy:2,cz:5+i*2,radius:1.0,bucket:0})                                   // behind camera -> frustum culled
  for(let i=0;i<16;i++)add({cx:80+i*3,cy:2,cz:-20,radius:1.0,bucket:0})                                // far right -> frustum culled
  for(let i=0;i<10;i++)add({cx:0,cy:2,cz:-120-i*5,radius:1.0,maxDistance:60,bucket:0})                 // per-object distance culled
  for(let i=0;i<10;i++)add({cx:0,cy:2,cz:-90-i*2,radius:0.05,minScreenPx:8,bucket:0})                  // screen-size culled (tiny pebble)
  add({cx:0,cy:2,cz:-10,radius:1.0,flags:0,bucket:0})                                                  // inactive -> culled
  add({cx:0,cy:2,cz:-10,radius:0,bucket:0})                                                            // zero radius -> culled
  add({cx:0,cy:2,cz:25,radius:1.0,flags:cull.CULL_FLAG_ACTIVE|cull.CULL_FLAG_SKIP_FRUSTUM|cull.CULL_FLAG_SKIP_HIZ,bucket:0}) // skip-frustum stays visible

  // Bucket 1: trees & Hi-Z occlusion cases (capacity 50)
  // Left side (x < 0) will have a near occluder wall at depth 0.72 (~1.8m from camera), right side (x > 0) stays open sky (depth 1.0)
  for(let i=0;i<14;i++)add({cx:-5-i*0.3,cy:2,cz:-25-i,radius:0.7,ex:0.5,ey:0.8,ez:0.5,bucket:1})       // behind left wall -> Hi-Z culled!
  for(let i=0;i<14;i++)add({cx:5+i*0.3,cy:2,cz:-25-i,radius:0.7,ex:0.5,ey:0.8,ez:0.5,bucket:1})        // right side open -> visible!
  for(let i=0;i<6;i++)add({cx:-0.4-i*0.1,cy:2,cz:-1.1,radius:0.2,ex:0.15,ey:0.2,ez:0.15,bucket:1})     // IN FRONT of left wall -> visible!
  add({cx:-0.5,cy:2,cz:-0.4,radius:0.6,ex:0.4,ey:0.5,ez:0.4,bucket:1})                                 // straddles near plane -> conservatively visible!
  add({cx:-6,cy:2,cz:-30,radius:0.7,ex:0.5,ey:0.8,ez:0.5,flags:cull.CULL_FLAG_ACTIVE|cull.CULL_FLAG_SKIP_HIZ,bucket:1}) // behind wall, SKIP_HIZ -> visible!

  // Bucket 2: crowd stands & global distance limit cases (capacity 40)
  for(let i=0;i<20;i++)add({cx:-8+i*0.8,cy:3,cz:-40,radius:1.2,bucket:2})                              // within global 140m -> visible
  for(let i=0;i<12;i++)add({cx:0,cy:3,cz:-165-i*2,radius:1.0,bucket:2})                                // beyond global 140m -> distance culled

  const buckets=[
   {indexCount:36,firstIndex:0,baseVertex:0,firstInstance:0,maxInstances:90},
   {indexCount:72,firstIndex:36,baseVertex:10,firstInstance:90,maxInstances:50},
   {indexCount:108,firstIndex:108,baseVertex:24,firstInstance:140,maxInstances:40},
  ]

  const cameraParams={
   viewProj:Array.from(vp.elements),
   cameraX:cam.position.x,
   cameraY:cam.position.y,
   cameraZ:cam.position.z,
   maxDrawDistance:140,
   projScaleY,
   minScreenPx:2.0,
   nearPlane:cam.near,
   farPlane:cam.far,
   hizEnabled:false,
   hizDepthBias:1e-4,
  }

  const pipeline=new cull.WebGpuCullPipeline(device)
  try{
   pipeline.uploadScene(objects,buckets)

   // Pass 1: Frustum + Distance + Screen-Size (Hi-Z OFF)
   const cpuNoHiz=cull.cullObjectsCpu(objects,buckets,cameraParams)
   const gpuNoHiz=await pipeline.dispatchAndReadback(cameraParams)

   const compareResults=(label,cpu,gpu)=>{
    if(gpu.totalVisible!==cpu.totalVisible){
     throw new Error(`${label}: totalVisible GPU=${gpu.totalVisible} vs CPU=${cpu.totalVisible}`)
    }
    for(let b=0;b<buckets.length;b++){
     const cb=cpu.buckets[b],gb=gpu.buckets[b]
     if(gb.indexCount!==cb.indexCount||gb.instanceCount!==cb.instanceCount||gb.firstIndex!==cb.firstIndex||gb.baseVertex!==cb.baseVertex||gb.firstInstance!==cb.firstInstance){
      throw new Error(`${label}: bucket ${b} mismatch GPU=${JSON.stringify(gb)} CPU=${JSON.stringify(cb)}`)
     }
     const cIds=[...cpu.visibleIndices.subarray(cb.firstInstance,cb.firstInstance+cb.instanceCount)].sort((a,b)=>a-b)
     const gIds=[...gpu.visibleIndices.subarray(gb.firstInstance,gb.firstInstance+gb.instanceCount)].sort((a,b)=>a-b)
     if(cIds.length!==gIds.length||cIds.some((v,idx)=>v!==gIds[idx])){
      throw new Error(`${label}: bucket ${b} visibleIndices mismatch GPU=[${gIds}] CPU=[${cIds}]`)
     }
    }
    for(let w=0;w<cpu.visibilityBits.length;w++){
     if((gpu.visibilityBits[w]>>>0)!==(cpu.visibilityBits[w]>>>0)){
      throw new Error(`${label}: visibilityBits[${w}] GPU=${gpu.visibilityBits[w].toString(16)} CPU=${cpu.visibilityBits[w].toString(16)}`)
     }
    }
   }

   compareResults('No-HiZ',cpuNoHiz,gpuNoHiz)

   // Pass 2: Odd-dimension (65x37) Hi-Z Occlusion Culling (wall on left half at depth 0.72)
   const hizW=65,hizH=37
   const depthBuf=new Float32Array(hizW*hizH)
   for(let y=0;y<hizH;y++){
    for(let x=0;x<hizW;x++){
     depthBuf[y*hizW+x]=x<Math.floor(hizW/2)?0.72:1.0
    }
   }
   const cpuHizPyr=cull.buildHiZMipsCpu(depthBuf,hizW,hizH)
   pipeline.uploadHiZDepth(depthBuf,hizW,hizH)

   const hizParams={...cameraParams,hizEnabled:true,hizWidth:hizW,hizHeight:hizH,hizMipCount:cpuHizPyr.mipCount}
   const cpuHiz=cull.cullObjectsCpu(objects,buckets,hizParams,cpuHizPyr)
   const gpuHiz=await pipeline.dispatchAndReadback(hizParams)
   compareResults('With-HiZ-65x37',cpuHiz,gpuHiz)

   if(!(gpuHiz.totalVisible<gpuNoHiz.totalVisible)){
    throw new Error(`Expected Hi-Z to cull occluded objects behind wall: noHiz=${gpuNoHiz.totalVisible}, withHiz=${gpuHiz.totalVisible}`)
   }

   // Pass 3: Dynamic single-object update (knocked fence rail moves from behind camera into view)
   const behindIdx=objects.findIndex(o=>o.cz>0&&o.flags===cull.CULL_FLAG_ACTIVE)
   const movedObj={...objects[behindIdx],cx:2,cy:2,cz:-12,radius:0.8}
   objects[behindIdx]=movedObj
   pipeline.updateObject(behindIdx,movedObj)
   const cpuMoved=cull.cullObjectsCpu(objects,buckets,hizParams,cpuHizPyr)
   const gpuMoved=await pipeline.dispatchAndReadback(hizParams)
   compareResults('Dynamic-Update',cpuMoved,gpuMoved)
   if(gpuMoved.totalVisible!==gpuHiz.totalVisible+1){
    throw new Error(`Expected +1 visible after updateObject: before=${gpuHiz.totalVisible}, after=${gpuMoved.totalVisible}`)
   }

   return {
    skipped:false,
    adapterName:probe.adapterName,
    software:probe.software,
    totalObjects:objects.length,
    visibleNoHiz:gpuNoHiz.totalVisible,
    visibleWithHiz:gpuHiz.totalVisible,
    hizCulledCount:gpuNoHiz.totalVisible-gpuHiz.totalVisible,
    visibleAfterMove:gpuMoved.totalVisible,
    bucketCounts:gpuHiz.buckets.map(b=>b.instanceCount),
   }
  }finally{
   pipeline.dispose()
  }
 })

 assert.equal(gpuComputeReport.skipped,false,'Live WebGPU compute culling ran (not skipped): '+JSON.stringify(gpuComputeReport))
 console.log('1B. Live WebGPU Compute Culling parity:',JSON.stringify(gpuComputeReport))

 // 1C. Opt-in Three.js WebGPURenderer fast path (dynamic three/webgpu import + real render)
 const threeWebGpuReport=await page.evaluate(async()=>{
  const T=await import('/node_modules/three/build/three.module.js')
  const {createWebGpuRenderer}=await import('/web/view/webgpu.ts')
  const canvas=document.getElementById('gpu-canvas')
  const fast=await createWebGpuRenderer(canvas,{allowSoftware:true})
  if(!fast)return {ok:false,reason:'createWebGpuRenderer returned null'}
  try{
   const scene=new T.Scene()
   const camera=new T.PerspectiveCamera(50,1,0.1,100)
   camera.position.set(0,0,4)
   const mesh=new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({color:0x33aa66}))
   scene.add(mesh)
   fast.r.setSize(128,128,false)
   fast.r.render(scene,camera)
   return {
    ok:true,
    backend:fast.backend,
    gpu:fast.gpu,
    software:fast.software,
    webgpuActive:fast.caps.webgpuActive,
    computeCull:fast.caps.computeCull,
    hasCuller:Boolean(fast.culler),
   }
  }finally{
   fast.dispose()
  }
 })
 assert.equal(threeWebGpuReport.ok,true,'Opt-in Three.js WebGPURenderer rendered cleanly: '+JSON.stringify(threeWebGpuReport))
 assert.equal(threeWebGpuReport.backend,'WebGPU')
 assert.equal(threeWebGpuReport.webgpuActive,true)
 assert.equal(threeWebGpuReport.hasCuller,true)
 console.log('1C. Opt-in Three.js WebGPURenderer fast path:',JSON.stringify(threeWebGpuReport))

 // 1D. web/render.ts integration across ?graphics=gpu, ?graphics=auto, ?graphics=gl
 const renderModes=[]
 for(const query of ['?graphics=gl','?graphics=auto','?graphics=gpu']){
  await page.goto(server.base+'webgpu-test.html'+query)
  const res=await page.evaluate(async()=>{
   const {renderer,gpuCaps,cullerFor}=await import('/web/render.ts')
   const canvas=document.getElementById('arena')
   const out=await renderer(canvas)
   const sameCaps=gpuCaps(out.r)===out.caps
   const sameGlobalCaps=gpuCaps()===out.caps
   const sameCuller=cullerFor(out.r)===out.culler
   let cullerRan=false
   if(out.culler){
    const T=await import('/node_modules/three/build/three.module.js')
    const cam=new T.PerspectiveCamera(50,1,0.5,100)
    cam.position.set(0,0,0);cam.lookAt(0,0,-10);cam.updateMatrixWorld();cam.updateProjectionMatrix()
    const vp=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
    out.culler.uploadScene([{cx:0,cy:0,cz:-5,radius:1,bucket:0}], [{indexCount:3,firstInstance:0,maxInstances:4}])
    const rb=await out.culler.dispatchAndReadback({viewProj:Array.from(vp.elements),cameraX:0,cameraY:0,cameraZ:0})
    cullerRan=rb.totalVisible===1
   }
   const summary={
    backend:out.backend,
    software:out.software,
    gpu:out.gpu,
    sameCaps,
    sameGlobalCaps,
    sameCuller,
    hasCuller:Boolean(out.culler),
    cullerRan,
    caps:out.caps,
   }
   out.culler?.dispose()
   out.r.dispose()
   return summary
  })
  renderModes.push({query,...res})
 }

 const glMode=renderModes.find(m=>m.query==='?graphics=gl')
 assert.equal(glMode.backend,'WebGL 2')
 assert.equal(glMode.caps.preference,'gl')
 assert.equal(glMode.caps.webgpu,false)
 assert.equal(glMode.caps.computeCull,false)
 assert.equal(glMode.caps.fallbackReason,'forced-gl')
 assert.equal(glMode.hasCuller,false)
 assert.ok(glMode.sameCaps&&glMode.sameGlobalCaps&&glMode.sameCuller)

 const autoMode=renderModes.find(m=>m.query==='?graphics=auto')
 assert.equal(autoMode.backend,'WebGL 2')
 assert.equal(autoMode.caps.preference,'auto')
 assert.equal(autoMode.caps.webgpu,false,'auto mode rejects software WebGPU adapter')
 assert.equal(autoMode.caps.webgpuSoftware,true)
 assert.equal(autoMode.caps.fallbackReason,'software-adapter')
 assert.equal(autoMode.hasCuller,false)

 const gpuMode=renderModes.find(m=>m.query==='?graphics=gpu')
 assert.equal(gpuMode.backend,'WebGL 2','custom GLSL materials stay on maxed-out WebGL2 backend')
 assert.equal(gpuMode.caps.preference,'gpu')
 assert.equal(gpuMode.caps.webgpu,true)
 assert.equal(gpuMode.caps.computeCull,true)
 assert.equal(gpuMode.caps.fallbackReason,'custom-glsl-materials')
 assert.equal(gpuMode.hasCuller,true)
 assert.equal(gpuMode.cullerRan,true,'attached WebGpuCullPipeline executed live GPU cull pass')
 assert.ok(gpuMode.sameCaps&&gpuMode.sameGlobalCaps&&gpuMode.sameCuller)

 assert.deepEqual(gpuErrors,[],'Zero console/page errors on WebGPU-enabled browser')
 console.log('1D. web/render.ts modes verified:',renderModes.map(m=>`${m.query} -> ${m.backend} (webgpu=${m.caps.webgpu}, cull=${m.caps.computeCull}, reason=${m.caps.fallbackReason})`).join(' | '))

 // ==========================================================================
 // PART 2: Browser WITHOUT navigator.gpu (headless SwiftShader GL-only fallback)
 // ==========================================================================
 browserGl=await chromium.launch({executablePath,args:glOnlyFlags})
 const ctxGl=await browserGl.newContext({viewport:{width:640,height:360}})
 const pageGl=await ctxGl.newPage()
 pageGl.setDefaultTimeout(60000)
 const glErrors=attachErrorCollector(pageGl)

 await pageGl.route('**/webgpu-test.html*',r=>r.fulfill({
  status:200,
  contentType:'text/html',
  headers:{'Cross-Origin-Opener-Policy':'same-origin','Cross-Origin-Embedder-Policy':'require-corp'},
  body:harnessHtml,
 }))
 await pageGl.addInitScript(()=>{
  try{Object.defineProperty(Navigator.prototype,'gpu',{configurable:true,get(){return undefined}})}catch{}
 })
 await pageGl.goto(server.base+'webgpu-test.html?graphics=gpu')
 const noGpuRes=await pageGl.evaluate(async()=>{
  const {renderer,createWebGpuRenderer,gpuCaps}=await import('/web/render.ts')
  const canvas=document.getElementById('arena')
  const out=await renderer(canvas)
  const fast=await createWebGpuRenderer(document.getElementById('gpu-canvas'),{allowSoftware:true})
  const summary={
   hasNavigatorGpu:'gpu' in navigator&&Boolean(navigator.gpu),
   backend:out.backend,
   caps:out.caps,
   sameCaps:gpuCaps(out.r)===out.caps,
   hasCuller:Boolean(out.culler),
   fastIsNull:fast===null,
  }
  out.r.dispose()
  return summary
 })
 assert.equal(noGpuRes.hasNavigatorGpu,false)
 assert.equal(noGpuRes.backend,'WebGL 2')
 assert.equal(noGpuRes.caps.webgpu,false)
 assert.equal(noGpuRes.caps.computeCull,false)
 assert.equal(noGpuRes.caps.fallbackReason,'no-navigator-gpu')
 assert.equal(noGpuRes.hasCuller,false)
 assert.equal(noGpuRes.fastIsNull,true)
 assert.equal(noGpuRes.sameCaps,true)
 assert.deepEqual(glErrors,[],'Zero console/page errors when navigator.gpu is absent')
 console.log('2. No-WebGPU graceful fallback verified:',JSON.stringify({backend:noGpuRes.backend,reason:noGpuRes.caps.fallbackReason,multiDraw:noGpuRes.caps.multiDraw,r11g11b10f:noGpuRes.caps.r11g11b10f,bc7:noGpuRes.caps.bc7}))

 console.log('ALL WEBGPU TESTS PASSED')
}finally{
 await browserGpu?.close().catch(()=>{})
 await browserGl?.close().catch(()=>{})
 await server.close().catch(()=>{})
}
