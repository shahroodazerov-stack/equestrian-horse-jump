// WHAT LIES ON THE CARD? Pictures, buffers that are drawn into and shapes in megabytes, after each of some places that are
// ridden one after the other in the same page. The real game, with a card that draws nothing.
//
//   node tools/cost-card.mjs                         Athens
//   node tools/cost-card.mjs Athens Burghley Athens  what is there the second time and was not the first is a leak
//   node tools/cost-card.mjs Paris --preset=performance --seconds=70 --most=40
//
// --seconds: how long after the first stride it looks. Pictures that nothing shows leave after a minute at the next place.
import {serve,start} from './shoot/host.mjs'
import {quiet,ride} from './cost/quiet.mjs'
const args=process.argv.slice(2),value=(n,d)=>args.find(a=>a.startsWith('--'+n+'='))?.slice(n.length+3)??d,given=args.filter(a=>!a.startsWith('--'))
const quality=['auto','performance','balanced','cinematic'].indexOf(value('preset','cinematic')),seconds=Number(value('seconds',45)),most=Number(value('most',20));if(quality<0)throw Error('Unknown preset')
// Every size is what the numbers of a level take. A driver rounds up, never by much.
const count=()=>{
 const P=WebGL2RenderingContext.prototype,G=WebGL2RenderingContext,on=window.card_=new Map(),lost=new FinalizationRegistry(k=>on.delete(k));let place=0,ids=0;const id=new WeakMap();window.placed_=n=>{place=n}
 const dots={[G.R8]:1,[G.R16F]:2,[G.RG8]:2,[G.RG16F]:4,[G.R32F]:4,[G.RGBA16F]:8,[G.RGBA32F]:16,[G.RG32F]:8,[G.DEPTH_COMPONENT16]:2,[G.RED]:1,[G.R8I]:1,[G.R8UI]:1,[G.DEPTH32F_STENCIL8]:8},blocks=f=>f===0x9274||f===0x9275||f===0x83f0||f===0x83f1||f===0x8c4c||f===0x8c4d||f===0x8dbb||f===0x8dbc?8:16
 const named=f=>Object.keys(G).find(k=>G[k]===f&&/^(R|RG|RGB|RGBA|SRGB|DEPTH)\d*/.test(k))??({0x8e8c:'BC7',0x8e8d:'BC7 colour'})[f]??'0x'+f.toString(16)
 const at=(g,t)=>g.getParameter(t===g.TEXTURE_2D?g.TEXTURE_BINDING_2D:t===g.TEXTURE_3D?g.TEXTURE_BINDING_3D:t===g.TEXTURE_2D_ARRAY?g.TEXTURE_BINDING_2D_ARRAY:t===g.RENDERBUFFER?g.RENDERBUFFER_BINDING:g.TEXTURE_BINDING_CUBE_MAP)
 const put=(o,what,size,key)=>{if(!o)return;if(!id.has(o)){id.set(o,++ids);lost.register(o,ids)}const k=id.get(o),e=on.get(k)??{place,levels:{}};e.what=what;e.levels[key]=size;on.set(k,e)}
 const wrap=(n,f)=>{const old=P[n];P[n]=function(...a){f(this,...a);return old.apply(this,a)}},tight=f=>f>=0x8e8c&&f<=0x8e8f||f>=0x9270&&f<=0x9279||f>=0x83f0&&f<=0x83f3||f>=0x8c4c&&f<=0x8c4f||f>=0x8dbb&&f<=0x8dbe||f>=0x93b0
 const size=(f,w,h,d,l)=>{let s=0;for(let i=0;i<l;i++){const x=Math.max(1,w>>i),y=Math.max(1,h>>i);s+=d*(tight(f)?Math.ceil(x/4)*Math.ceil(y/4)*blocks(f):x*y*(dots[f]??4))}return s}
 wrap('texStorage2D',(g,t,l,f,w,h)=>put(at(g,t),`${w}x${h} ${named(f)}`,size(f,w,h,t===g.TEXTURE_CUBE_MAP?6:1,l),0))
 wrap('texStorage3D',(g,t,l,f,w,h,d)=>put(at(g,t),`${w}x${h}x${d} ${named(f)}`,size(f,w,h,d,l),0))
 wrap('texImage2D',(g,t,l,f,...a)=>{const [w,h]=a.length>4?a:[a[2]?.width??0,a[2]?.height??0];put(at(g,t>=g.TEXTURE_CUBE_MAP_POSITIVE_X&&t<g.TEXTURE_CUBE_MAP_POSITIVE_X+6?g.TEXTURE_CUBE_MAP:t),`${w<<l}x${h<<l} ${named(f)}`,size(f,w,h,1,1),t+':'+l)})
 wrap('texImage3D',(g,t,l,f,w,h,d)=>put(at(g,t),`${w}x${h}x${d} ${named(f)}`,size(f,w,h,d,1),l))
 wrap('compressedTexImage2D',(g,t,l,f,w,h)=>put(at(g,t),`${w<<l}x${h<<l} ${named(f)}`,size(f,w,h,1,1),l))
 wrap('renderbufferStorage',(g,t,f,w,h)=>put(at(g,t),`drawn into ${w}x${h} ${named(f)}`,size(f,w,h,1,1),0))
 wrap('renderbufferStorageMultisample',(g,t,n,f,w,h)=>put(at(g,t),`drawn into ${w}x${h} ${named(f)} ${n} times`,size(f,w,h,1,1)*Math.max(1,n),0))
 wrap('bufferData',(g,t,d)=>{const b=g.getParameter(t===g.ELEMENT_ARRAY_BUFFER?g.ELEMENT_ARRAY_BUFFER_BINDING:t===g.UNIFORM_BUFFER?g.UNIFORM_BUFFER_BINDING:t===g.PIXEL_PACK_BUFFER?g.PIXEL_PACK_BUFFER_BINDING:t===g.COPY_WRITE_BUFFER?g.COPY_WRITE_BUFFER_BINDING:t===g.COPY_READ_BUFFER?g.COPY_READ_BUFFER_BINDING:g.ARRAY_BUFFER_BINDING);put(b,'shape',typeof d==='number'?d:d?.byteLength??0,0)})
 // three keeps what it knows of a picture in a weak map. Whoever is put into one is remembered, to say its name later.
 const all=[],set=WeakMap.prototype.set;WeakMap.prototype.set=function(k,v){if(k?.isTexture&&v&&typeof v==='object'&&Object.getPrototypeOf(v)===Object.prototype)all.push([new WeakRef(k),new WeakRef(v)]);return set.call(this,k,v)}
 window.names_=()=>{const said=new Map();for(const [a,b] of all){const t=a.deref(),i=id.get(b.deref()?.__webglTexture);if(!t||!i)continue;const im=t.image,src=im?.currentSrc||im?.src||'';said.set(i,t.name||src.replace(/^.*?127\.0\.0\.1:\d+\//,'').slice(0,60)||'a '+(t.isRenderTargetTexture?'picture of ours':im?.constructor?.name??'picture'))}return said}
 for(const n of ['deleteTexture','deleteBuffer','deleteRenderbuffer'])wrap(n,(g,o)=>{if(o)on.delete(id.get(o))})
}
const {vite,base}=await serve(()=>{},Number(value('port',5211))),browser=await start(),MB=n=>(n/1e6).toFixed(1).padStart(7)+' MB'
try{
 const p=await browser.newPage({viewport:{width:1920,height:1080}});p.setDefaultTimeout(200000);const trouble=new Set();p.on('pageerror',e=>{if(!trouble.has(e.message)&&trouble.size<20)console.log('! '+e.message);trouble.add(e.message)})
 await p.addInitScript(quiet);await p.addInitScript(count);await p.routeWebSocket(/./,()=>{})
 await p.goto(base+'index.html?graphics=gl&menu');await p.waitForSelector('body:not(.coming) .home')
 for(const [i,place] of (given.length?given:['Athens']).entries()){
  await p.evaluate(n=>placed_(n),i);const name=await p.evaluate(ride,[place,quality]);await p.waitForTimeout(seconds*1000)
  const rows=await p.evaluate(()=>{const said=names_();return [...card_].map(([i,e])=>[e.what+(said.has(i)?'  '+said.get(i):''),Object.values(e.levels).reduce((a,b)=>a+b,0),e.place])}),sum=f=>rows.filter(f).reduce((n,r)=>n+r[1],0)
  console.log(`\n${name}, ${seconds} s after the first stride\n${MB(sum(r=>r[0]!=='shape'&&!r[0].startsWith('drawn')))} pictures, ${MB(sum(r=>r[0].startsWith('drawn')))} drawn into, ${MB(sum(r=>r[0]==='shape'))} shapes, ${rows.length} things in all. ${i?MB(sum(r=>r[2]<i&&r[0]!=='shape'))+' of the pictures were there before':''}`)
  const by=new Map();for(const [w,s,at] of rows)if(w!=='shape'){const k=w+(i?at<i?'   since place '+(at+1):'   new':''),e=by.get(k)??[0,0];e[0]++;e[1]+=s;by.set(k,e)}
  for(const [k,[n,s]] of [...by].sort((a,b)=>b[1][1]-a[1][1]).slice(0,most))console.log(MB(s)+String(n).padStart(5)+'  '+k)
 }
}catch(e){console.error(e.message);process.exitCode=1}
finally{await browser.close();await vite.close()}
process.exit()
