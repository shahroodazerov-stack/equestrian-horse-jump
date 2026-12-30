import * as T from 'three'
import {watchShadows} from './view/shadow-only'
import {remembered} from './view/store'
import {loadEngine} from './engine/engine'
import {readyLamps} from './engine/render/lamps'
import {inOrder} from './engine/render/order'
import {watchSlant} from './engine/render/slant'
import {
 createWebGpuRenderer,
 defaultCaps,
 graphicsPreference,
 probeWebGL2Caps,
 probeWebGPU,
 type GpuCaps,
 type GraphicsBackend,
 type GraphicsPreference,
 type WebGpuFastPath,
 type WebGpuProbe,
} from './view/webgpu'
import {WebGpuCullPipeline} from './view/webgpu-cull'
export type Renderer=T.WebGLRenderer
export type {GpuCaps,GraphicsBackend,GraphicsPreference,WebGpuFastPath,WebGpuProbe}
export {createWebGpuRenderer,defaultCaps,graphicsPreference,probeWebGPU,WebGpuCullPipeline}

const capsByRenderer=new WeakMap<T.WebGLRenderer,GpuCaps>()
const cullerByRenderer=new WeakMap<T.WebGLRenderer,WebGpuCullPipeline>()
let lastCaps:GpuCaps|undefined
let lastCuller:WebGpuCullPipeline|undefined

// Unified GPU capability flags for post-FX, uber-shaders, texture pipeline,
// three.js patches, and scene setup. Reads cached caps in O(1) when created via renderer().
export function gpuCaps(r?:Renderer):GpuCaps{
 if(r){
  const kept=capsByRenderer.get(r)
  if(kept)return kept
  const probed=probeWebGL2Caps(r.getContext() as WebGL2RenderingContext,name=>r.extensions.has(name))
  capsByRenderer.set(r,probed)
  return probed
 }
 return lastCaps??defaultCaps()
}

export function cullerFor(r?:Renderer):WebGpuCullPipeline|undefined{
 const c=r?cullerByRenderer.get(r):lastCuller
 if(c?.isDisposed){
  if(r)cullerByRenderer.delete(r)
  if(lastCuller===c)lastCuller=undefined
  return undefined
 }
 return c
}

// One renderer for every machine. The picture is resolved, focused and
// graded in our own passes, so the canvas itself needs no multisampling.
export async function renderer(canvas:HTMLCanvasElement){
 const preference=graphicsPreference()
 // Nothing in the game draws or sorts with WebGPU yet. A second device beside this one costs memory and time at every start,
 // so it is only asked for by ?graphics=gpu.
 const webgpuProbe:Promise<WebGpuProbe|undefined>=preference==='gpu'?probeWebGPU({preference,allowSoftware:true,requestDevice:true}):Promise.resolve(undefined)
 const r=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance',alpha:true,preserveDrawingBuffer:false})
 r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.setOpaqueSort(inOrder as unknown as (a:object,b:object)=>number)
 const gl=r.getContext() as WebGL2RenderingContext,ext=gl.getExtension('WEBGL_debug_renderer_info')
 watchSlant(r)
 remembered(gl,canvas)
 // The compiled side of the drawing. A page that cannot load it draws as before, without the many lamps of a hall.
 const [,webgpu]=await Promise.all([
  loadEngine().then(()=>readyLamps(gl)).catch(e=>console.warn('The engine is missing: '+(e as Error).message)),
  webgpuProbe,
 ])
 const gpu=String(ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER))
 const software=/swiftshader|llvmpipe|software|basic render/i.test(gpu)
 // Asking after each shader whether it is right stops everything until the driver
 // answers. The checks run without a card, and there it is still asked.
 r.debug.checkShaderErrors=software||import.meta.env.DEV
 watchShadows(r)
 const caps=probeWebGL2Caps(gl,name=>r.extensions.has(name),webgpu,preference)
 let culler:WebGpuCullPipeline|undefined
 if(webgpu?.available&&webgpu.computeCull&&webgpu.device){
  try{
   culler=new WebGpuCullPipeline(webgpu.device)
   cullerByRenderer.set(r,culler)
   lastCuller=culler
  }catch{
   caps.computeCull=false
  }
 }
 capsByRenderer.set(r,caps)
 lastCaps=caps
 return {r,gpu,software,backend:'WebGL 2' as GraphicsBackend,caps,culler,webgpu}
}
