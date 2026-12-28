import * as T from 'three'
import {watchShadows} from './view/shadow-only'
import {remembered} from './view/store'
export type Renderer=T.WebGLRenderer
// One renderer for every machine. The picture is resolved, focused and
// graded in our own passes, so the canvas itself needs no multisampling.
export async function renderer(canvas:HTMLCanvasElement){
 const r=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance',alpha:true,preserveDrawingBuffer:false})
 r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
 const gl=r.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
 remembered(gl as WebGL2RenderingContext,canvas)
 const gpu=String(ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER))
 const software=/swiftshader|llvmpipe|software|basic render/i.test(gpu)
 // Asking after each shader whether it is right stops everything until the driver
 // answers. The checks run without a card, and there it is still asked.
 r.debug.checkShaderErrors=software||import.meta.env.DEV
 watchShadows(r)
 return {r,gpu,software,backend:'WebGL 2'}
}
