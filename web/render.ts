import * as T from 'three'
import {watchShadows} from './view/shadow-only'
import {remembered} from './view/store'
import {loadEngine} from './engine/engine'
import {readyLamps} from './engine/render/lamps'
import {inOrder} from './engine/render/order'
import {watchSlant} from './engine/render/slant'
export type Renderer=T.WebGLRenderer
// One renderer for every machine. The picture is resolved, focused and
// graded in our own passes, so the canvas itself needs no multisampling.
export async function renderer(canvas:HTMLCanvasElement){
 const r=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance',alpha:true,preserveDrawingBuffer:false})
 r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.setOpaqueSort(inOrder as unknown as (a:object,b:object)=>number)
 const gl=r.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
 watchSlant(r)
 remembered(gl as WebGL2RenderingContext,canvas)
 // The compiled side of the drawing. A page that cannot load it draws as before, without the many lamps of a hall.
 await loadEngine().then(()=>readyLamps(gl as WebGL2RenderingContext)).catch(e=>console.warn('The engine is missing: '+(e as Error).message))
 const gpu=String(ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER))
 const software=/swiftshader|llvmpipe|software|basic render/i.test(gpu)
 // Asking after each shader whether it is right stops everything until the driver
 // answers. The checks run without a card, and there it is still asked.
 r.debug.checkShaderErrors=software||import.meta.env.DEV
 watchShadows(r)
 return {r,gpu,software,backend:'WebGL 2'}
}
