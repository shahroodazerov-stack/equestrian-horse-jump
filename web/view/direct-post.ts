// Razor-thin direct WebGL2 fullscreen-triangle pass executor and pooled
// R11F_G11F_B10F / R8 render target manager for web/broadcast.ts.
// Bypasses Three.js scene traversal, render-list rebuilds, and per-pass state
// diffs so the entire post-processing chain runs in < 0.1 ms CPU.
import * as T from 'three'

export type PostCaps={
 colorBufferFloat:boolean
 colorBufferHalfFloat:boolean
 r11f:boolean
 rg16f:boolean
}

export type DirectTex={
 readonly tex:WebGLTexture
 w:number
 h:number
 readonly internalFormat:number
 readonly format:number
 readonly type:number
 readonly filter:number
 resize:(w:number,h:number)=>boolean
 dispose:()=>void
}

export type DirectFbo={
 readonly fbo:WebGLFramebuffer
 readonly color0:DirectTex
 readonly color1?:DirectTex
 w:number
 h:number
 resize:(w:number,h:number)=>boolean
 dispose:()=>void
}

export type DirectPass={
 readonly name:string
 readonly prog:WebGLProgram
 readonly ready:boolean
 compile:()=>WebGLProgram
 loc:(name:string)=>WebGLUniformLocation|null
 dispose:()=>void
}

export const FULLSCREEN_VS=`#version 300 es
precision highp float;
out vec2 at;
void main(){
 vec2 p=vec2(float((gl_VertexID&1)<<2),float((gl_VertexID&2)<<1))-1.;
 at=p*.5+.5;
 gl_Position=vec4(p,0.,1.);
}`

type RendererExt=T.WebGLRenderer&{
 syncDirectGL?:(opts?:Record<string,unknown>)=>void
 getGLTexture?:(tex:T.Texture)=>WebGLTexture|null
 getGLFramebuffer?:(rt:T.WebGLRenderTarget)=>WebGLFramebuffer|null
 __directPasses?:{calls:number,triangles:number}
}

function probeColorTarget(gl:WebGL2RenderingContext,internalFormat:number,format:number,type:number){
 const tex=gl.createTexture(),fbo=gl.createFramebuffer()
 if(!tex||!fbo){if(tex)gl.deleteTexture(tex);if(fbo)gl.deleteFramebuffer(fbo);return false}
 gl.bindTexture(gl.TEXTURE_2D,tex)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
 gl.texImage2D(gl.TEXTURE_2D,0,internalFormat,2,2,0,format,type,null)
 gl.bindFramebuffer(gl.FRAMEBUFFER,fbo)
 gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0)
 const ok=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE
 gl.bindFramebuffer(gl.FRAMEBUFFER,null)
 gl.bindTexture(gl.TEXTURE_2D,null)
 gl.deleteFramebuffer(fbo)
 gl.deleteTexture(tex)
 return ok
}

export function detectPostCaps(gl:WebGL2RenderingContext):PostCaps{
 const colorBufferFloat=!!gl.getExtension('EXT_color_buffer_float')
 const colorBufferHalfFloat=colorBufferFloat||!!gl.getExtension('EXT_color_buffer_half_float')
 const r11f=colorBufferFloat&&probeColorTarget(gl,gl.R11F_G11F_B10F,gl.RGB,gl.UNSIGNED_INT_10F_11F_11F_REV)
 const rg16f=colorBufferFloat&&probeColorTarget(gl,gl.RG16F,gl.RG,gl.HALF_FLOAT)
 return {colorBufferFloat,colorBufferHalfFloat,r11f,rg16f}
}

export class DirectPost{
 readonly gl:WebGL2RenderingContext
 readonly renderer:RendererExt
 readonly caps:PostCaps
 private readonly vao:WebGLVertexArrayObject
 private readonly dummy2D:WebGLTexture
 private readonly dummy3D:WebGLTexture
 private readonly passes:DirectPass[]=[]
 private readonly textures:DirectTex[]=[]
 private readonly fbos:DirectFbo[]=[]
 private readonly extraFbos:WebGLFramebuffer[]=[]
 private readonly directCounter:{calls:number,triangles:number}
 private readonly screenVP=new T.Vector4()
 private readonly screenSC=new T.Vector4()
 private screenScissorOn=false
 private dpr=1
 private curProg:WebGLProgram|null=null
 private curFbo:WebGLFramebuffer|null|undefined=undefined
 private curBlend:'none'|'const'='none'
 private curBlendK=-1
 private curMaskR=true
 private curMaskG=true
 private curMaskB=true
 private curMaskA=true
 private curScissor=false
 private curVpX=-1
 private curVpY=-1
 private curVpW=-1
 private curVpH=-1
 private readonly bound2D:(WebGLTexture|null|undefined)[]=new Array(16)
 private readonly bound3D:(WebGLTexture|null|undefined)[]=new Array(16)
 private activeUnit=-1
 private active=false

 constructor(renderer:T.WebGLRenderer){
  this.renderer=renderer as RendererExt
  const gl=this.gl=renderer.getContext() as WebGL2RenderingContext
  this.caps=detectPostCaps(gl)
  this.directCounter=this.renderer.__directPasses??=(this.renderer.__directPasses={calls:0,triangles:0})
  const vao=gl.createVertexArray()
  if(!vao)throw new Error('DirectPost: failed to create VAO')
  this.vao=vao
  // Tiny 1x1 dummy textures so unused 2D/3D samplers never emit WebGL warnings.
  const d2=gl.createTexture()!
  gl.bindTexture(gl.TEXTURE_2D,d2)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([0,0,0,255]))
  gl.bindTexture(gl.TEXTURE_2D,null)
  this.dummy2D=d2

  const d3=gl.createTexture()!
  gl.bindTexture(gl.TEXTURE_3D,d3)
  gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_WRAP_R,gl.CLAMP_TO_EDGE)
  gl.texImage3D(gl.TEXTURE_3D,0,gl.RG8,1,1,1,0,gl.RG,gl.UNSIGNED_BYTE,new Uint8Array([0,0]))
  gl.bindTexture(gl.TEXTURE_3D,null)
  this.dummy3D=d3

  this.syncThree()
 }

 createTex(internalFormat:number,format:number,type:number,filter:number=this.gl.LINEAR):DirectTex{
  const gl=this.gl,tex=gl.createTexture()!
  gl.bindTexture(gl.TEXTURE_2D,tex)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,filter)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,filter)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
  gl.bindTexture(gl.TEXTURE_2D,null)
  const self:DirectTex={
   tex,w:0,h:0,internalFormat,format,type,filter,
   resize(w:number,h:number){
    const nw=Math.max(1,w|0),nh=Math.max(1,h|0)
    if(nw===self.w&&nh===self.h)return false
    self.w=nw;self.h=nh
    gl.bindTexture(gl.TEXTURE_2D,tex)
    gl.texImage2D(gl.TEXTURE_2D,0,internalFormat,nw,nh,0,format,type,null)
    gl.bindTexture(gl.TEXTURE_2D,null)
    return true
   },
   dispose(){gl.deleteTexture(tex)}
  }
  this.textures.push(self)
  return self
 }

 createFbo(color0:DirectTex,color1?:DirectTex):DirectFbo{
  const gl=this.gl,fbo=gl.createFramebuffer()!
  gl.bindFramebuffer(gl.FRAMEBUFFER,fbo)
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,color0.tex,0)
  if(color1){
   gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT1,gl.TEXTURE_2D,color1.tex,0)
   gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1])
  }else{
   gl.drawBuffers([gl.COLOR_ATTACHMENT0])
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER,null)
  const self:DirectFbo={
   fbo,color0,color1,w:color0.w,h:color0.h,
   resize(w:number,h:number){
    const c0=color0.resize(w,h),c1=color1?color1.resize(w,h):false
    self.w=color0.w;self.h=color0.h
    return c0||c1
   },
   dispose(){gl.deleteFramebuffer(fbo)}
  }
  this.fbos.push(self)
  return self
 }

 // Color-only FBO wrapping an external WebGLTexture (e.g. stage.texture without
 // depth attachment so shaders can safely sample stage.depthTexture with zero
 // feedback loop).
 createColorOnlyFbo(colorTex:WebGLTexture,existing?:WebGLFramebuffer):WebGLFramebuffer{
  const gl=this.gl,fbo=existing??gl.createFramebuffer()!
  if(!existing)this.extraFbos.push(fbo)
  gl.bindFramebuffer(gl.FRAMEBUFFER,fbo)
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,colorTex,0)
  gl.drawBuffers([gl.COLOR_ATTACHMENT0])
  gl.bindFramebuffer(gl.FRAMEBUFFER,null)
  return fbo
 }

 createPass(name:string,fragmentSrc:string,defines:Record<string,number|string|undefined>={},vertexSrc:string=FULLSCREEN_VS):DirectPass{
  const gl=this.gl,renderer=this.renderer
  let defBlock=''
  for(const k in defines){const v=defines[k];if(v!==undefined)defBlock+=`#define ${k} ${v}\n`}
  const inject=(src:string)=>{
   const idx=src.indexOf('\n')
   return src.startsWith('#version')&&idx>=0?src.slice(0,idx+1)+defBlock+src.slice(idx+1):`#version 300 es\nprecision highp float;\n${defBlock}${src}`
  }
  const vsSrc=inject(vertexSrc),fsSrc=inject(fragmentSrc)
  let prog:WebGLProgram|null=null
  const locs:Record<string,WebGLUniformLocation|null>=Object.create(null)
  const compile=()=>{
   if(prog)return prog
   const vs=gl.createShader(gl.VERTEX_SHADER)!,fs=gl.createShader(gl.FRAGMENT_SHADER)!
   gl.shaderSource(vs,vsSrc);gl.compileShader(vs)
   gl.shaderSource(fs,fsSrc);gl.compileShader(fs)
   const p=gl.createProgram()!
   gl.attachShader(p,vs);gl.attachShader(p,fs);gl.linkProgram(p)
   if(renderer.debug.checkShaderErrors){
    if(!gl.getProgramParameter(p,gl.LINK_STATUS)){
     console.error(`DirectPost[${name}] link failed:`,gl.getProgramInfoLog(p),gl.getShaderInfoLog(vs),gl.getShaderInfoLog(fs))
    }
   }
   gl.deleteShader(vs);gl.deleteShader(fs)
   prog=p
   return p
  }
  const pass:DirectPass={
   name,
   get prog(){return prog??compile()},
   get ready(){return prog!==null},
   compile,
   loc(u:string){
    const cached=locs[u]
    if(cached!==undefined)return cached
    const p=prog??compile()
    let l=gl.getUniformLocation(p,u)
    if(l===null&&!u.includes('['))l=gl.getUniformLocation(p,u+'[0]')
    return locs[u]=l
   },
   dispose(){if(prog){gl.deleteProgram(prog);prog=null}}
  }
  this.passes.push(pass)
  return pass
 }

 // Compile & link all registered passes in a single batch so drivers with
 // KHR_parallel_shader_compile can compile them concurrently before any
 // getUniformLocation queries stall the pipeline.
 warmAll(){
  for(let i=0;i<this.passes.length;i++)this.passes[i].compile()
 }

 glTexture(tex:T.Texture|null|undefined):WebGLTexture|null{
  if(!tex)return null
  const r=this.renderer
  let handle=r.getGLTexture?.(tex)??(r.properties.get(tex) as {__webglTexture?:WebGLTexture}|undefined)?.__webglTexture??null
  if(!handle&&!tex.isRenderTargetTexture){
   r.initTexture(tex)
   handle=r.getGLTexture?.(tex)??(r.properties.get(tex) as {__webglTexture?:WebGLTexture}|undefined)?.__webglTexture??null
  }
  return handle
 }

 glFramebuffer(rt:T.WebGLRenderTarget):WebGLFramebuffer|null{
  const r=this.renderer
  let handle=r.getGLFramebuffer?.(rt)??(r.properties.get(rt) as {__webglFramebuffer?:WebGLFramebuffer}|undefined)?.__webglFramebuffer??null
  if(!handle){
   r.initRenderTarget(rt)
   handle=r.getGLFramebuffer?.(rt)??(r.properties.get(rt) as {__webglFramebuffer?:WebGLFramebuffer}|undefined)?.__webglFramebuffer??null
  }
  return handle
 }

 begin(){
  const gl=this.gl,r=this.renderer
  this.dpr=r.getPixelRatio()
  r.getViewport(this.screenVP)
  r.getScissor(this.screenSC)
  this.screenScissorOn=r.getScissorTest()
  this.active=true
  this.resetLocalState()
  gl.disable(gl.DEPTH_TEST)
  gl.depthMask(false)
  gl.disable(gl.CULL_FACE)
  gl.disable(gl.SCISSOR_TEST)
  gl.disable(gl.BLEND)
  gl.disable(gl.STENCIL_TEST)
  gl.colorMask(true,true,true,true)
  gl.bindVertexArray(this.vao)
 }

 // Hand WebGL control temporarily back to Three.js (e.g. rain / plunge pass).
 pause(){
  if(!this.active)return
  const gl=this.gl
  gl.bindVertexArray(null)
  gl.bindFramebuffer(gl.FRAMEBUFFER,null)
  if(this.curBlend!=='none')gl.disable(gl.BLEND)
  if(!this.curMaskR||!this.curMaskG||!this.curMaskB||!this.curMaskA)gl.colorMask(true,true,true,true)
  gl.enable(gl.DEPTH_TEST)
  gl.depthMask(true)
  this.syncThree()
 }

 resume(){
  if(!this.active)return
  const gl=this.gl
  this.resetLocalState()
  gl.disable(gl.DEPTH_TEST)
  gl.depthMask(false)
  gl.disable(gl.CULL_FACE)
  gl.disable(gl.SCISSOR_TEST)
  gl.disable(gl.BLEND)
  gl.disable(gl.STENCIL_TEST)
  gl.colorMask(true,true,true,true)
  gl.bindVertexArray(this.vao)
 }

 end(){
  if(!this.active)return
  this.active=false
  const gl=this.gl
  gl.bindVertexArray(null)
  gl.bindFramebuffer(gl.FRAMEBUFFER,null)
  if(this.curBlend!=='none')gl.disable(gl.BLEND)
  if(!this.curMaskR||!this.curMaskG||!this.curMaskB||!this.curMaskA)gl.colorMask(true,true,true,true)
  if(this.screenScissorOn){
   const d=this.dpr,s=this.screenSC
   gl.enable(gl.SCISSOR_TEST)
   gl.scissor(Math.round(s.x*d),Math.round(s.y*d),Math.round(s.z*d),Math.round(s.w*d))
  }else if(this.curScissor){
   gl.disable(gl.SCISSOR_TEST)
  }
  gl.enable(gl.DEPTH_TEST)
  gl.depthMask(true)
  this.syncThree()
 }

 private resetLocalState(){
  this.curProg=null
  this.curFbo=undefined
  this.curBlend='none'
  this.curBlendK=-1
  this.curMaskR=this.curMaskG=this.curMaskB=this.curMaskA=true
  this.curScissor=false
  this.curVpX=this.curVpY=this.curVpW=this.curVpH=-1
  this.activeUnit=-1
  this.bound2D.fill(undefined)
  this.bound3D.fill(undefined)
 }

 private syncThree(){
  if(typeof this.renderer.syncDirectGL==='function')this.renderer.syncDirectGL()
  else this.renderer.resetState()
 }

 bindFbo(fbo:WebGLFramebuffer|null,w:number,h:number,x=0,y=0){
  const gl=this.gl
  if(this.curFbo!==fbo){
   gl.bindFramebuffer(gl.FRAMEBUFFER,fbo)
   this.curFbo=fbo
  }
  if(fbo===null){
   const d=this.dpr,v=this.screenVP
   const vx=Math.round(v.x*d),vy=Math.round(v.y*d),vw=Math.round(v.z*d),vh=Math.round(v.w*d)
   if(vx!==this.curVpX||vy!==this.curVpY||vw!==this.curVpW||vh!==this.curVpH){
    gl.viewport(vx,vy,vw,vh)
    this.curVpX=vx;this.curVpY=vy;this.curVpW=vw;this.curVpH=vh
   }
   if(this.screenScissorOn){
    const s=this.screenSC
    if(!this.curScissor){gl.enable(gl.SCISSOR_TEST);this.curScissor=true}
    gl.scissor(Math.round(s.x*d),Math.round(s.y*d),Math.round(s.z*d),Math.round(s.w*d))
   }else if(this.curScissor){
    gl.disable(gl.SCISSOR_TEST);this.curScissor=false
   }
  }else{
   if(this.curScissor){gl.disable(gl.SCISSOR_TEST);this.curScissor=false}
   if(x!==this.curVpX||y!==this.curVpY||w!==this.curVpW||h!==this.curVpH){
    gl.viewport(x,y,w,h)
    this.curVpX=x;this.curVpY=y;this.curVpW=w;this.curVpH=h
   }
  }
 }

 use(pass:DirectPass){
  const p=pass.prog
  if(this.curProg!==p){
   this.gl.useProgram(p)
   this.curProg=p
  }
 }

 bind2D(unit:number,tex:WebGLTexture|null|undefined){
  const t=tex??this.dummy2D
  if(this.bound2D[unit]===t)return
  const gl=this.gl
  if(this.activeUnit!==unit){gl.activeTexture(gl.TEXTURE0+unit);this.activeUnit=unit}
  gl.bindTexture(gl.TEXTURE_2D,t)
  this.bound2D[unit]=t
 }

 bind3D(unit:number,tex:WebGLTexture|null|undefined){
  const t=tex??this.dummy3D
  if(this.bound3D[unit]===t)return
  const gl=this.gl
  if(this.activeUnit!==unit){gl.activeTexture(gl.TEXTURE0+unit);this.activeUnit=unit}
  gl.bindTexture(gl.TEXTURE_3D,t)
  this.bound3D[unit]=t
 }

 setBlend(mode:'none'|'const',k=.62){
  const gl=this.gl
  if(mode==='none'){
   if(this.curBlend!=='none'){gl.disable(gl.BLEND);this.curBlend='none'}
   return
  }
  if(this.curBlend!=='const'){
   gl.enable(gl.BLEND)
   gl.blendEquation(gl.FUNC_ADD)
   gl.blendFunc(gl.CONSTANT_COLOR,gl.ONE_MINUS_CONSTANT_COLOR)
   this.curBlend='const'
  }
  if(this.curBlendK!==k){
   gl.blendColor(k,k,k,1)
   this.curBlendK=k
  }
 }

 setColorMask(r:boolean,g:boolean,b:boolean,a:boolean){
  if(r===this.curMaskR&&g===this.curMaskG&&b===this.curMaskB&&a===this.curMaskA)return
  this.gl.colorMask(r,g,b,a)
  this.curMaskR=r;this.curMaskG=g;this.curMaskB=b;this.curMaskA=a
 }

 u1i(pass:DirectPass,name:string,v:number){const l=pass.loc(name);if(l!==null)this.gl.uniform1i(l,v)}
 u1f(pass:DirectPass,name:string,v:number){const l=pass.loc(name);if(l!==null)this.gl.uniform1f(l,v)}
 u2f(pass:DirectPass,name:string,x:number,y:number){const l=pass.loc(name);if(l!==null)this.gl.uniform2f(l,x,y)}
 u3f(pass:DirectPass,name:string,x:number,y:number,z:number){const l=pass.loc(name);if(l!==null)this.gl.uniform3f(l,x,y,z)}
 u4f(pass:DirectPass,name:string,x:number,y:number,z:number,w:number){const l=pass.loc(name);if(l!==null)this.gl.uniform4f(l,x,y,z,w)}
 u3fv(pass:DirectPass,name:string,v:Float32Array){const l=pass.loc(name);if(l!==null)this.gl.uniform3fv(l,v)}
 uMat3(pass:DirectPass,name:string,m:T.Matrix3){const l=pass.loc(name);if(l!==null)this.gl.uniformMatrix3fv(l,false,m.elements)}
 uMat4(pass:DirectPass,name:string,m:T.Matrix4){const l=pass.loc(name);if(l!==null)this.gl.uniformMatrix4fv(l,false,m.elements)}

 draw(){
  const gl=this.gl
  gl.drawArrays(gl.TRIANGLES,0,3)
  this.renderer.info.render.calls+=1
  this.renderer.info.render.triangles+=1
  this.directCounter.calls+=1
  this.directCounter.triangles+=1
 }

 blitColor(srcFbo:WebGLFramebuffer,dstFbo:WebGLFramebuffer,w:number,h:number){
  const gl=this.gl
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER,srcFbo)
  gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,dstFbo)
  gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT,gl.NEAREST)
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER,null)
  gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,null)
  this.curFbo=undefined
 }

 readPixel1x1(fbo:WebGLFramebuffer,isFloat:boolean):[number,number]{
  const gl=this.gl
  gl.bindFramebuffer(gl.FRAMEBUFFER,fbo)
  if(isFloat){
   const out=new Float32Array(4)
   gl.readPixels(0,0,1,1,gl.RGBA,gl.FLOAT,out)
   gl.bindFramebuffer(gl.FRAMEBUFFER,null)
   this.syncThree()
   return [out[0],out[1]]
  }
  const out=new Uint8Array(4)
  gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,out)
  gl.bindFramebuffer(gl.FRAMEBUFFER,null)
  this.syncThree()
  return [out[0]/255,out[1]/255]
 }

 dispose(){
  const gl=this.gl
  for(let i=0;i<this.passes.length;i++)this.passes[i].dispose()
  for(let i=0;i<this.fbos.length;i++)this.fbos[i].dispose()
  for(let i=0;i<this.extraFbos.length;i++)gl.deleteFramebuffer(this.extraFbos[i])
  for(let i=0;i<this.textures.length;i++)this.textures[i].dispose()
  gl.deleteTexture(this.dummy2D)
  gl.deleteTexture(this.dummy3D)
  gl.deleteVertexArray(this.vao)
  this.passes.length=this.fbos.length=this.extraFbos.length=this.textures.length=0
 }
}
