// Runs before the game. A card that takes everything and draws nothing, a clock that
// the tool moves by hand, and a book with one line for each picture: what was compiled,
// sent, made or resized for it, and what was drawn. For tools/cost-ride.mjs.
(()=>{
 const P=WebGL2RenderingContext.prototype,G=WebGL2RenderingContext
 const get=P.getParameter;P.getParameter=function(k){return k===37446||k===7937?'A graphics card':get.call(this,k)}
 const texel={33321:1,33323:2,32856:4,35907:4,33325:2,33327:4,34842:8,33326:4,33328:8,34836:16,35898:4,35901:4,32857:4,33189:2,33190:4,36012:4,35056:4,36013:8,33332:2,33333:4,33334:4,36214:4,36208:16,33338:8},block={33776:8,33777:8,33778:16,33779:16,35916:8,35917:8,35918:16,35919:16,36492:16,36493:16,36494:16,36495:16,37492:8,37493:8,37494:8,37495:8,37496:16,37497:16,37808:16,37840:16}
 const bytes=(f,w,h)=>block[f]?Math.ceil(w/4)*Math.ceil(h/4)*block[f]:w*h*(texel[f]??4)
 const fresh=()=>({shaders:0,made:[],sent:0,sentList:[],buffers:0,bufferList:[],targets:[],calls:0,triangles:0,fbos:new Map()})
 let now=fresh(),unit=0,frame=0
 const at=[],sizes=new WeakMap(),attached=new WeakSet(),held=new Map(),lengths=new WeakMap(),drawn=new WeakMap()
 let program,target=null
 const names=new WeakMap()
 // Who in the game asked for it: the first lines of the stack that are not three.
 Error.stackTraceLimit=60
 const who=()=>window.plain?'':[...new Set((new Error().stack||'').split('\n').map(l=>/\/(web|content)\/([\w/.-]+\.ts)[^:]*:(\d+)/.exec(l)).filter(Boolean).map(m=>m[2]))].slice(0,4).join(' < ')
 const wrap=(n,f)=>{const own=P[n];P[n]=function(...a){return f.call(this,own,a)}}
 const face=t=>t>=34069&&t<=34074?34067:t
 const cur=t=>(at[unit]??={})[face(t)]
 wrap('activeTexture',function(own,a){unit=a[0]-33984;own.apply(this,a)})
 wrap('bindTexture',function(own,a){(at[unit]??={})[a[0]]=a[1];own.apply(this,a)})
 const made=(o,mb,info)=>{if(!o)return;if(!sizes.has(o))now.made.push({o,...info,by:who()});sizes.set(o,(sizes.get(o)??0)+mb)}
 wrap('texStorage2D',function(own,a){const [t,l,f,w,h]=a;let b=0;for(let i=0;i<l;i++)b+=bytes(f,Math.max(1,w>>i),Math.max(1,h>>i));made(cur(t),b*(t===34067?6:1),{w,h,f});own.apply(this,a)})
 wrap('texStorage3D',function(own,a){const [t,l,f,w,h,d]=a;let b=0;for(let i=0;i<l;i++)b+=bytes(f,Math.max(1,w>>i),Math.max(1,h>>i))*(t===32879?Math.max(1,d>>i):d);made(cur(t),b,{w,h,d,f});own.apply(this,a)})
 wrap('texImage2D',function(own,a){const [t,l,f]=a,w=a.length>6?a[3]:a[5]?.width,h=a.length>6?a[4]:a[5]?.height,o=cur(t);if(w){if(o&&attached.has(o)&&!l)now.targets.push(w+'x'+h);made(o,bytes(f,w,h),{w,h,f})}own.apply(this,a)})
 for(const [n,W] of [['texSubImage2D',4],['texSubImage3D',5],['compressedTexSubImage2D',4],['compressedTexSubImage3D',5]])wrap(n,function(own,a){
  const three=n.includes('3D'),long=a.length>(three?9:7),src=a.at(-1),w=long?a[W]:src?.width??0,h=long?a[W+1]:src?.height??0,o=cur(a[0]),mb=n.startsWith('comp')?src?.byteLength??0:w*h*(three?a[6]:1)*4
  now.sent+=mb;if(mb>4096)now.sentList.push({w,h,mb,by:who()});own.apply(this,a)
 })
 wrap('bindBuffer',function(own,a){held.set(a[0],a[1]);own.apply(this,a)})
 wrap('bufferData',function(own,a){const b=typeof a[1]==='number'?a[1]:a[1]?.byteLength??0;now.buffers+=b;const o=held.get(a[0]);if(b>2048)now.bufferList.push({b,first:!lengths.has(o),by:who()});if(o)lengths.set(o,b);own.apply(this,a)})
 wrap('bufferSubData',function(own,a){const b=a[4]?a[4]*(a[2].BYTES_PER_ELEMENT??1):a[2]?.byteLength??0;now.buffers+=b;if(b>2048)now.bufferList.push({b,by:who()});own.apply(this,a)})
 wrap('renderbufferStorage',function(own,a){now.targets.push('r'+a[2]+'x'+a[3]);own.apply(this,a)})
 wrap('renderbufferStorageMultisample',function(own,a){now.targets.push('m'+a[3]+'x'+a[4]);own.apply(this,a)})
 const label=o=>{if(!o)return 'canvas';if(!names.has(o))names.set(o,'?');return names.get(o)}
 wrap('framebufferTexture2D',function(own,a){if(a[3]){attached.add(a[3])}own.apply(this,a)})
 wrap('bindFramebuffer',function(own,a){if(a[0]!==36008)target=a[1];own.apply(this,a)})
 let port=[0,0];wrap('viewport',function(own,a){port=[a[2],a[3]];own.apply(this,a)})
 const count=(mode,n,k=1)=>{now.calls++;const t=mode===4?n/3*k:0;now.triangles+=t;const key=port.join('x'),q=now.fbos.get(key)??[0,0];q[0]++;q[1]+=t;now.fbos.set(key,q)}
 // Nothing is drawn but the very first pictures, or the browser never hands them out.
 window.blind??=false
 for(const [n,f] of [['drawArrays',a=>count(a[0],a[2])],['drawElements',a=>count(a[0],a[1])],['drawRangeElements',a=>count(a[0],a[3])],['drawArraysInstanced',a=>count(a[0],a[2],a[3])],['drawElementsInstanced',a=>count(a[0],a[1],a[4])]])wrap(n,function(own,a){f(a);if(!window.blind)own.apply(this,a)})
 for(const n of ['clear','blitFramebuffer','generateMipmap','clearBufferfv'])wrap(n,function(own,a){if(!window.blind)own.apply(this,a)})
 const fresh_=[];wrap('linkProgram',function(own,a){now.shaders++;fresh_.push(a[0]);own.apply(this,a)})
 window.book={
  // Everything since the last question.
  close(){const q=now;now=fresh();return {shaders:q.shaders,made:q.made.map(({o,...m})=>({...m,target:attached.has(o),mb:sizes.get(o)/1048576})),sent:q.sent,sentList:q.sentList,buffers:q.buffers,bufferList:q.bufferList,targets:q.targets,calls:q.calls,triangles:q.triangles,ports:[...q.fbos].map(([k,v])=>[k,...v])}}
 }
 // The clock.
 const real=requestAnimationFrame.bind(window),clock=performance.now.bind(performance);let mine=0,stopped=false,queue=[]
 window.clock=clock;performance.now=()=>stopped?mine:clock();window.requestAnimationFrame=f=>{if(!stopped)return real(f);queue.push(f);return queue.length}
 window.hold=()=>{if(!stopped){mine=clock();stopped=true}};window.tick=ms=>{mine+=ms;const q=queue;queue=[];for(const f of q)f(mine)}
})()
