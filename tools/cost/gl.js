// A graphics card that does everything except draw. It keeps the book of what
// it was given: textures, buffers and targets with their size. Shaders are
// compiled for real, because only then three knows which textures they read.
window.meter=(()=>{
 const gl=keeper.gl,P=WebGL2RenderingContext.prototype,own=n=>P[n].bind(gl)
 const G=k=>P[k]
 const texel=new Map(Object.entries({R8:1,R8UI:1,R8I:1,RG8:2,RGB8:3,SRGB8:3,RGBA8:4,SRGB8_ALPHA8:4,RGBA8UI:4,RGB565:2,RGBA4:2,RGB5_A1:2,R16F:2,RG16F:4,RGB16F:6,RGBA16F:8,R32F:4,RG32F:8,RGB32F:12,RGBA32F:16,R11F_G11F_B10F:4,RGB9_E5:4,RGB10_A2:4,R16UI:2,RG16UI:4,RGBA16UI:8,R32UI:4,RG32UI:8,RGBA32UI:16,DEPTH_COMPONENT16:2,DEPTH_COMPONENT24:4,DEPTH_COMPONENT32F:4,DEPTH24_STENCIL8:4,DEPTH32F_STENCIL8:8,RGBA:4,RGB:3,RED:1,LUMINANCE:1,ALPHA:1}).filter(([k])=>G(k)!==undefined).map(([k,v])=>[G(k),v]))
 // Bytes of a block of four by four.
 const block={0x83F0:8,0x83F1:8,0x83F2:16,0x83F3:16,0x8C4C:8,0x8C4D:8,0x8C4E:16,0x8C4F:16,0x8E8C:16,0x8E8D:16,0x8E8E:16,0x8E8F:16,0x9274:8,0x9275:8,0x9276:8,0x9277:8,0x9278:16,0x9279:16,0x93B0:16,0x93D0:16}
 const unknown=new Set()
 const bytes=(f,w,h)=>{if(block[f])return Math.ceil(w/4)*Math.ceil(h/4)*block[f];if(!texel.has(f)){unknown.add(f);return w*h*4}return w*h*texel.get(f)}
 const textures=new Map(),buffers=new Map(),stores=new Map(),targets=new Set()
 let unit=0;const at={},held={}
 let watch
 gl.activeTexture=u=>{unit=u;own('activeTexture')(u)}
 gl.bindTexture=(t,o)=>{(at[unit]??={})[t]=o;if(watch&&o)watch.textures.add(o);own('bindTexture')(t,o)}
 const face=t=>t>=gl.TEXTURE_CUBE_MAP_POSITIVE_X&&t<=gl.TEXTURE_CUBE_MAP_NEGATIVE_Z?gl.TEXTURE_CUBE_MAP:t
 const bound=t=>at[unit]?.[face(t)]
 // Everything that is made or sent anew while somebody listens, for tools/cost-hitches.mjs.
 let log
 const sent=(kind,o)=>{if(log&&o)log.push({kind,o})}
 const note=(o,part,b,info)=>{if(!o)return;if(!textures.has(o))sent('new',o);const q=textures.get(o)??{parts:{}};Object.assign(q,info);q.parts[part]=b;textures.set(o,q)}
 gl.texStorage2D=(t,levels,f,w,h)=>{let b=0;for(let i=0;i<levels;i++)b+=bytes(f,Math.max(1,w>>i),Math.max(1,h>>i));note(bound(t),'all',b*(t===gl.TEXTURE_CUBE_MAP?6:1),{w,h,levels,f})}
 gl.texStorage3D=(t,levels,f,w,h,d)=>{let b=0;for(let i=0;i<levels;i++)b+=bytes(f,Math.max(1,w>>i),Math.max(1,h>>i))*(t===gl.TEXTURE_3D?Math.max(1,d>>i):d);note(bound(t),'all',b,{w,h,d,levels,f})}
 const wide=(f,type)=>type===gl.HALF_FLOAT?2*texel.get(f):type===gl.FLOAT?4*texel.get(f):texel.get(f)
 gl.texImage2D=(t,level,f,...r)=>{const long=r.length>4,w=long?r[0]:r[2]?.width,h=long?r[1]:r[2]?.height;if(!w)return;note(bound(t),t+':'+level,texel.has(f)&&f<0x2000?w*h*wide(f,long?r[4]:r[1]):bytes(f,w,h),{w,h,levels:level+1,f})}
 gl.texImage3D=(t,level,f,w,h,d)=>note(bound(t),t+':'+level,bytes(f,w,h)*d,{w,h,d,levels:level+1,f})
 gl.compressedTexImage2D=(t,level,f,w,h)=>note(bound(t),t+':'+level,bytes(f,w,h),{w,h,levels:level+1,f})
 gl.generateMipmap=t=>{const q=textures.get(bound(t));if(q&&!q.parts.all&&!q.parts.mips)q.parts.mips=Object.values(q.parts).reduce((a,b)=>a+b,0)/3}
 gl.bindBuffer=(t,o)=>{held[t]=o;own('bindBuffer')(t,o)}
 gl.bufferData=(t,data)=>{if(held[t])buffers.set(held[t],typeof data==='number'?data:data?.byteLength??0)}
 let store
 gl.bindRenderbuffer=(t,o)=>{store=o}
 gl.renderbufferStorage=(t,f,w,h)=>stores.set(store,bytes(f,w,h))
 gl.renderbufferStorageMultisample=(t,n,f,w,h)=>stores.set(store,bytes(f,w,h)*Math.max(1,n))
 gl.framebufferTexture2D=(a,b,c,o)=>{if(o)targets.add(o)}
 gl.framebufferTextureLayer=(a,b,o)=>{if(o)targets.add(o)}
 for(const [kind,map] of [['Texture',textures],['Buffer',buffers],['Renderbuffer',stores]]){const drop=gl['delete'+kind];gl['delete'+kind]=o=>{map.delete(o);targets.delete(o);drop(o)}}
 // A second count, straight from what arrives here.
 const count=(mode,n,times=1)=>{if(watch){watch.calls++;if(mode===gl.TRIANGLES)watch.triangles+=n/3*times}}
 gl.drawArrays=(m,a,n)=>count(m,n);gl.drawElements=(m,n)=>count(m,n);gl.drawRangeElements=(m,a,b,n)=>count(m,n)
 gl.drawArraysInstanced=(m,a,n,k)=>count(m,n,k);gl.drawElementsInstanced=(m,n,t,o,k)=>count(m,n,k)
 for(const n of ['clear','clearBufferfv','clearBufferiv','clearBufferuiv','clearBufferfi','blitFramebuffer','invalidateFramebuffer','copyTexSubImage2D','copyTexSubImage3D','copyTexImage2D','bufferSubData','readPixels','framebufferRenderbuffer','finish','flush','drawBuffers','readBuffer','bindFramebuffer'])gl[n]=()=>{}
 for(const n of ['texSubImage2D','texSubImage3D','compressedTexSubImage2D','compressedTexSubImage3D'])gl[n]=(t,level)=>{if(!level)sent('sent',bound(t))}
 const link=gl.linkProgram.bind(gl);gl.linkProgram=p=>{sent('shader',p);link(p)}
 gl.checkFramebufferStatus=()=>gl.FRAMEBUFFER_COMPLETE
 gl.getError=()=>0
 const use=gl.useProgram
 gl.useProgram=p=>{if(watch&&p)watch.programs.add(p);use(p)}
 // The game treats a software renderer differently. Count what a card gets.
 const ask=own('getParameter')
 gl.getParameter=k=>k===0x9246&&!window.asSoftware?'ANGLE (Counting card)':ask(k)
 const size=o=>Object.values(textures.get(o)?.parts??{}).reduce((a,b)=>a+b,0)
 const sum=(list,f)=>{let n=0;for(const o of list)n+=f(o);return n}
 return {
  begin(){watch={textures:new Set(),programs:new Set(),calls:0,triangles:0}},
  // What came since the last question: new textures and shaders, and pictures sent again.
  heard(){const l=log??[],fresh=new Set(l.filter(q=>q.kind==='new').map(q=>q.o));log=[];return {shaders:l.filter(q=>q.kind==='shader').length,made:[...fresh].filter(o=>textures.has(o)&&!targets.has(o)).map(o=>({o,...textures.get(o),bytes:size(o)})),again:[...new Set(l.filter(q=>q.kind==='sent'&&!fresh.has(q.o)).map(q=>q.o))].filter(o=>textures.has(o)&&!targets.has(o)).map(o=>({o,...textures.get(o),bytes:size(o)})),targets:[...fresh].filter(o=>targets.has(o)).length}},
  // Bytes. Pictures are what was loaded or painted, targets what is drawn into.
  end(){
   const w=watch;watch=undefined
   const used=[...w.textures].filter(o=>textures.has(o)&&!targets.has(o)),all=[...textures.keys()].filter(o=>!targets.has(o)),mips=used.filter(o=>textures.get(o).levels>1)
   const byStore=o=>({o,...textures.get(o),bytes:size(o)})
   this.last=used.map(byStore);this.idle=all.filter(o=>!w.textures.has(o)).map(byStore)
   const packed=used.filter(o=>block[textures.get(o).f])
   return {drawn:{calls:w.calls,triangles:Math.round(w.triangles)},programs:w.programs.size,textures:used.length,textureBytes:sum(used,size),packedBytes:sum(packed,size),mipped:mips.length,heldTextures:all.length,heldTextureBytes:sum(all,size),
    targetBytes:sum([...targets].filter(o=>textures.has(o)),size)+sum(stores.values(),b=>b),bufferBytes:sum(buffers.values(),b=>b),
    largest:used.map(o=>[size(o),textures.get(o)]).sort((a,b)=>b[0]-a[0]).slice(0,12).map(([b,q])=>({mb:+(b/1048576).toFixed(1),w:q.w,h:q.h,d:q.d,levels:q.levels,format:q.f.toString(16)})),unknown:[...unknown]}
  }
 }
})()
