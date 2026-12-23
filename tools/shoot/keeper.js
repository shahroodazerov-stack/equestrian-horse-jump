// Runs in the page of keep.mjs, outside the game. The canvas and its compiled
// shaders stay here, while the game lives in a frame that can be thrown away
// and loaded again after a change in the code. On a software renderer the
// shaders are two thirds of the first picture, and most of them never change.
window.keeper=(()=>{
 const canvas=document.querySelector('canvas')
 const gl=canvas.getContext('webgl2',{alpha:true,depth:true,stencil:false,antialias:false,premultipliedAlpha:true,preserveDrawingBuffer:false,powerPreference:'high-performance',failIfMajorPerformanceCaveat:false})
 const own=name=>WebGL2RenderingContext.prototype[name].bind(gl)
 // What the game has made and must be gone before the next one starts.
 const made={}
 for(const kind of ['Texture','Buffer','Framebuffer','Renderbuffer','VertexArray','Sampler','Query','TransformFeedback']){
  const all=made[kind]=new Set(),make=own('create'+kind),drop=own('delete'+kind)
  gl['create'+kind]=()=>{const o=make();all.add(o);return o}
  gl['delete'+kind]=o=>{all.delete(o);drop(o)}
 }
 // A program with the same text is not compiled again. One is lent to one
 // owner at a time, because an owner remembers which values it has set.
 const shelf=new Map(),lent=new Set(),count={made:0,again:0}
 const real=Object.fromEntries(['createShader','shaderSource','compileShader','deleteShader','getShaderParameter','getShaderInfoLog','getShaderSource','createProgram','attachShader','bindAttribLocation','linkProgram','deleteProgram','detachShader'].map(n=>[n,own(n)]))
 gl.createShader=type=>({type,text:''})
 gl.shaderSource=(s,text)=>{s.text=text}
 gl.compileShader=()=>{}
 gl.deleteShader=()=>{}
 gl.detachShader=()=>{}
 gl.getShaderSource=s=>s.text
 gl.getShaderParameter=(s,what)=>s.real?real.getShaderParameter(s.real,what):true
 gl.getShaderInfoLog=s=>s.real?real.getShaderInfoLog(s.real):''
 gl.createProgram=()=>{const p={shaders:[],names:[]};lent.add(p);return p}
 gl.attachShader=(p,s)=>{p.shaders.push(s)}
 gl.bindAttribLocation=(p,at,name)=>{p.names.push([at,name])}
 gl.linkProgram=p=>{
  p.key=JSON.stringify(p.names)+p.shaders.map(s=>s.type+s.text).join('\u0000')
  const free=shelf.get(p.key)
  if(free?.length){Object.assign(p,free.pop());count.again++;for(const [i,s] of p.shaders.entries())s.real=p.parts[i];return}
  count.made++
  p.real=real.createProgram()
  p.parts=p.shaders.map(s=>{const o=real.createShader(s.type);real.shaderSource(o,s.text);real.compileShader(o);real.attachShader(p.real,o);return s.real=o})
  for(const [at,name] of p.names)real.bindAttribLocation(p.real,at,name)
  real.linkProgram(p.real)
 }
 const back=p=>{
  if(!lent.delete(p)||!p.real)return
  if(own('getProgramParameter')(p.real,gl.LINK_STATUS)){if(!shelf.has(p.key))shelf.set(p.key,[]);shelf.get(p.key).push({real:p.real,parts:p.parts})}
  else{for(const s of p.parts)real.deleteShader(s);real.deleteProgram(p.real)}
  p.real=null
 }
 gl.deleteProgram=p=>{if(p)back(p)}
 for(const n of ['useProgram','getProgramParameter','getProgramInfoLog','getActiveUniform','getActiveAttrib','getActiveUniforms','getActiveUniformBlockName','getActiveUniformBlockParameter','getUniformBlockIndex','getUniformIndices','uniformBlockBinding','getUniformLocation','getAttribLocation','getFragDataLocation','getUniform','transformFeedbackVaryings','validateProgram','isProgram']){
  const f=own(n);gl[n]=(p,...rest)=>f(p&&p.real,...rest)
 }
 // Everything the context remembers goes back to how it began.
 function fresh(){
  gl.bindVertexArray(null);gl.useProgram(null)
  for(let i=0,n=gl.getParameter(gl.MAX_VERTEX_ATTRIBS);i<n;i++){gl.disableVertexAttribArray(i);gl.vertexAttribDivisor(i,0)}
  for(const b of ['ARRAY_BUFFER','ELEMENT_ARRAY_BUFFER','UNIFORM_BUFFER','PIXEL_PACK_BUFFER','PIXEL_UNPACK_BUFFER','COPY_READ_BUFFER','COPY_WRITE_BUFFER'])gl.bindBuffer(gl[b],null)
  for(let i=0,n=gl.getParameter(gl.MAX_COMBINED_TEXTURE_IMAGE_UNITS);i<n;i++){gl.activeTexture(gl.TEXTURE0+i);for(const t of ['TEXTURE_2D','TEXTURE_CUBE_MAP','TEXTURE_3D','TEXTURE_2D_ARRAY'])gl.bindTexture(gl[t],null);gl.bindSampler(i,null)}
  gl.activeTexture(gl.TEXTURE0)
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindRenderbuffer(gl.RENDERBUFFER,null);gl.drawBuffers([gl.BACK]);gl.readBuffer(gl.BACK)
  for(const k of ['BLEND','CULL_FACE','DEPTH_TEST','POLYGON_OFFSET_FILL','SAMPLE_ALPHA_TO_COVERAGE','SAMPLE_COVERAGE','SCISSOR_TEST','STENCIL_TEST','RASTERIZER_DISCARD'])gl.disable(gl[k])
  gl.enable(gl.DITHER);gl.blendEquation(gl.FUNC_ADD);gl.blendFunc(gl.ONE,gl.ZERO);gl.blendColor(0,0,0,0);gl.colorMask(true,true,true,true);gl.clearColor(0,0,0,0)
  gl.depthMask(true);gl.depthFunc(gl.LESS);gl.clearDepth(1);gl.depthRange(0,1);gl.stencilMask(-1);gl.stencilFunc(gl.ALWAYS,0,-1);gl.stencilOp(gl.KEEP,gl.KEEP,gl.KEEP);gl.clearStencil(0)
  gl.cullFace(gl.BACK);gl.frontFace(gl.CCW);gl.polygonOffset(0,0);gl.lineWidth(1);gl.scissor(0,0,canvas.width,canvas.height);gl.viewport(0,0,canvas.width,canvas.height)
  for(const [k,v] of [['UNPACK_ALIGNMENT',4],['PACK_ALIGNMENT',4],['UNPACK_FLIP_Y_WEBGL',false],['UNPACK_PREMULTIPLY_ALPHA_WEBGL',false],['UNPACK_COLORSPACE_CONVERSION_WEBGL',gl.BROWSER_DEFAULT_WEBGL],['UNPACK_ROW_LENGTH',0],['UNPACK_IMAGE_HEIGHT',0],['UNPACK_SKIP_PIXELS',0],['UNPACK_SKIP_ROWS',0],['UNPACK_SKIP_IMAGES',0],['PACK_ROW_LENGTH',0],['PACK_SKIP_PIXELS',0],['PACK_SKIP_ROWS',0]])gl.pixelStorei(gl[k],v)
  while(gl.getError());
 }
 return {canvas,gl,count,
  // The game is gone. Take back its programs and free the rest.
  clear(){
   for(const p of [...lent])back(p)
   fresh()
   for(const [kind,all] of Object.entries(made)){const drop=own('delete'+kind);for(const o of all)drop(o);all.clear()}
   canvas.width=canvas.height=16
   for(const o of [...document.body.children])if(o!==canvas&&o.tagName!=='IFRAME'&&o.tagName!=='SCRIPT')o.remove()
  },
  lost:()=>gl.isContextLost()
 }
})()
