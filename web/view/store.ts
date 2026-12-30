// NO QUESTIONS TO THE CARD. Before three hands on a part of a picture it asks how the last one
// was laid out, and puts that back afterwards. The answer comes from the process that talks to
// the driver, and only when it has worked off everything it was given before: the script stands
// still for that long, several times in each picture. But only this page ever sets these values,
// so they are remembered here and nobody has to be asked.
const zeroNames=['UNPACK_ROW_LENGTH','UNPACK_IMAGE_HEIGHT','UNPACK_SKIP_PIXELS','UNPACK_SKIP_ROWS','UNPACK_SKIP_IMAGES'] as const
const boolNames=['UNPACK_FLIP_Y_WEBGL','UNPACK_PREMULTIPLY_ALPHA_WEBGL'] as const
const limitNames=['MAX_UNIFORM_BUFFER_BINDINGS','MAX_UNIFORM_BLOCK_SIZE','MAX_TEXTURE_IMAGE_UNITS','MAX_COMBINED_TEXTURE_IMAGE_UNITS','MAX_VERTEX_TEXTURE_IMAGE_UNITS','MAX_TEXTURE_SIZE','MAX_CUBE_MAP_TEXTURE_SIZE','MAX_3D_TEXTURE_SIZE','MAX_ARRAY_TEXTURE_LAYERS','MAX_SAMPLES','MAX_DRAW_BUFFERS','MAX_COLOR_ATTACHMENTS','MAX_RENDERBUFFER_SIZE','MAX_VERTEX_ATTRIBS','MAX_VERTEX_UNIFORM_VECTORS','MAX_VARYING_VECTORS','MAX_FRAGMENT_UNIFORM_VECTORS'] as const
type Store=Pick<WebGL2RenderingContext,'getParameter'|'pixelStorei'|typeof zeroNames[number]>&Partial<Record<typeof boolNames[number]|typeof limitNames[number]|'UNPACK_ALIGNMENT'|'UNPACK_COLORSPACE_CONVERSION_WEBGL'|'BROWSER_DEFAULT_WEBGL',number>>
const wrapped=new WeakSet<object>()
export function remembered(gl:Store,canvas?:EventTarget){
 if(wrapped.has(gl))return
 wrapped.add(gl)
 const ask=gl.getParameter.bind(gl),set=gl.pixelStorei.bind(gl)
 const kept=new Map<number,number|boolean>(),boolKeys=new Set<number>(),limitKeys=new Set<number>(),limits=new Map<number,unknown>()
 const alignKey=typeof gl.UNPACK_ALIGNMENT==='number'?gl.UNPACK_ALIGNMENT:undefined
 const convKey=typeof gl.UNPACK_COLORSPACE_CONVERSION_WEBGL==='number'?gl.UNPACK_COLORSPACE_CONVERSION_WEBGL:undefined
 const convDefault=typeof gl.BROWSER_DEFAULT_WEBGL==='number'?gl.BROWSER_DEFAULT_WEBGL:0x9244
 // As a new context has them, also the one after a loss.
 const start=()=>{
  for(const n of zeroNames)kept.set(gl[n],0)
  if(alignKey!==undefined)kept.set(alignKey,4)
  if(convKey!==undefined)kept.set(convKey,convDefault)
  for(const k of boolKeys)kept.set(k,false)
  limits.clear()
 }
 for(const n of zeroNames)kept.set(gl[n],Number(ask(gl[n]))||0)
 if(alignKey!==undefined)kept.set(alignKey,Number(ask(alignKey))||4)
 if(convKey!==undefined){const v=ask(convKey);kept.set(convKey,typeof v==='number'?v:convDefault)}
 for(const n of boolNames){const k=gl[n];if(typeof k==='number'){boolKeys.add(k);kept.set(k,Boolean(ask(k)))}}
 for(const n of limitNames){const k=gl[n];if(typeof k==='number')limitKeys.add(k)}
 gl.pixelStorei=(name,value)=>{
  if(kept.has(name)){
   const next=boolKeys.has(name)?Boolean(value):Number(value)
   if(kept.get(name)===next)return
   set(name,value);kept.set(name,next);return
  }
  set(name,value)
 }
 gl.getParameter=name=>{
  const cached=kept.get(name);if(cached!==undefined)return cached
  if(limitKeys.has(name)){
   let v=limits.get(name)
   if(v===undefined){v=ask(name);limits.set(name,v)}
   return v
  }
  return ask(name)
 }
 canvas?.addEventListener('webglcontextrestored',start,true)
}
