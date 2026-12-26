// WHAT DOES THE YARD COST? The real game with a card that draws nothing, from the menu into the
// ring at home, then into the barn and the brush in the hand. For each step: the seconds of this
// machine, files, shaders that the driver was asked for and who asked, and what one picture draws.
//   node tools/yard/cost.mjs [--say]      --say names every shader. BASE is a server that already runs.
//   node tools/yard/cost.mjs --keep=FILE  writes the sources of the shaders, to be laid side by side
import {writeFileSync} from 'node:fs'
import {serve,start} from '../shoot/host.mjs'
import {heldByCaller,take} from '../shoot/lock.mjs'
import {quiet} from '../cost/quiet.mjs'
const args=process.argv.slice(2),say=args.includes('--say'),keep=args.find(a=>a.startsWith('--keep='))?.slice(7),trouble=new Set(),kept=[]
const free=heldByCaller()?()=>{}:await take(()=>console.error('waiting for the render lock')),{vite,base}=process.env.BASE?{base:process.env.BASE}:await serve(t=>trouble.add(t),5207),browser=await start()
try{
 const p=await browser.newPage({viewport:{width:1920,height:1080}});p.setDefaultTimeout(150000);p.on('pageerror',e=>trouble.add('PAGE '+(e.stack??e.message).replace(/\n/g,' / ').slice(0,900)))
 let files=[];p.on('response',r=>{const u=new URL(r.url()).pathname;if(!/^\/(web|content|tools|node_modules|@)/.test(u))files.push([u,Number(r.headers()['content-length']??0)])})
 await p.addInitScript(quiet);await p.addInitScript(()=>{
  // Who in the game asked for each shader.
  Error.stackTraceLimit=60;const P=WebGL2RenderingContext.prototype,link=P.linkProgram;window.asked=new WeakMap()
  P.linkProgram=function(q){asked.set(q,[...new Set((new Error().stack||'').split('\n').map(l=>/\/((?:web|content)\/[\w/.-]+\.ts)[^:]*:(\d+)/.exec(l)).filter(Boolean).map(m=>m[1].replace(/^web\//,'')))].slice(0,6).join(' < '));return link.call(this,q)}
 });await p.addInitScript(()=>localStorage.setItem('last-stride-first','1'));await p.routeWebSocket(/./,()=>{})
 const step=async(name,go,up)=>{
  files=[];const t=Date.now();await p.evaluate(go);for(;;){if(await p.evaluate(up))break;if(Date.now()-t>140000)throw Error(name+' does not come');await p.waitForTimeout(30)}
  const s=(Date.now()-t)/1000;await p.waitForTimeout(3500)
  const q=await p.evaluate(()=>C.read()),mb=files.reduce((n,f)=>n+f[1],0)/1e6
  console.log(`\n${name}: ${s.toFixed(1)} s, ${files.length} files with ${mb.toFixed(1)} MB, ${q.fresh.length} new shaders (${Math.round(q.fresh.reduce((n,f)=>n+f.size,0)/1000)} thousand signs), a picture has ${q.calls} calls and ${(q.triangles/1e6).toFixed(2)} million triangles in ${q.passes} passes`)
  if(say)for(const f of q.fresh.sort((a,b)=>b.size-a.size))console.log('  ',String(Math.round(f.size/1000)).padStart(4),f.name,'|',f.who.slice(0,70),'|',f.from.slice(0,170))
  if(say){console.log(files.sort((a,b)=>b[1]-a[1]).slice(0,14).map(f=>'   '+(f[1]/1e6).toFixed(2)+' '+f[0]).join('\n'));console.log('   heaviest: '+q.top.join('; '))}
  kept.push(...q.fresh.map(f=>({step:name,...f})))
 }
 await p.goto(base+'index.html?graphics=gl&menu');await p.waitForSelector('.home')
 await p.evaluate(async()=>{const [Q,{app}]=await Promise.all([import('/tools/yard/scenes-page.ts'),import('/web/app/state.ts')]);window.Q=Q;window.app_=app
  Object.assign(app.cfg,{quality:3,help:0,render:1,fps:0,reduced:false,mute:true})
  const r=app.view.r,seen=new Set(),users=new Map(),draw=r.renderBufferDirect.bind(r),render=r.render.bind(r);let calls=0,tri=0,passes=0,by=new Map(),last
  const trail=o=>{const t=[];for(let q=o;q&&t.length<4;q=q.parent)if(q.name)t.push(q.name);return t.join('<')||o.type}
  // The program of a mesh stands with its material, and three has no name for it but the object.
  r.renderBufferDirect=(c,s,g,m,o,gr)=>{const i=r.info.render,a=i.calls,b=i.triangles;draw(c,s,g,m,o,gr);const w=r.properties.get(m).currentProgram;if(w&&!users.has(w))users.set(w,trail(o));calls+=i.calls-a;tri+=i.triangles-b;const n=trail(o)+(m.isMeshDepthMaterial||m.isMeshDistanceMaterial?' (shade)':'');const e=by.get(n)??[0,0];e[0]+=i.calls-a;e[1]+=i.triangles-b;by.set(n,e)}
  r.render=(s,c)=>{passes++;render(s,c)}
  let began;const turn=()=>{last={calls,triangles:tri,passes,by};calls=tri=passes=0;by=new Map();requestAnimationFrame(turn)};turn()
  const gl=r.getContext();window.C={read(){
   const fresh=(r.info.programs??[]).filter(q=>!seen.has(q)).map(q=>{seen.add(q);const f=gl.getShaderSource(q.fragmentShader)??'',v=gl.getShaderSource(q.vertexShader)??'';return {name:q.name||q.type||'?',who:users.get(q)??'-',size:f.length+v.length,from:asked.get(q.program)??'-',key:String(q.cacheKey).replace(/\n/g,' ').slice(0,3000).replace(/.*?(#|void main)/,'$1'),f,v}})
   // The page that is on now may rest between two pictures, so the fullest of the last ones counts.
   return {fresh,calls:last.calls,triangles:last.triangles,passes:last.passes,top:[...last.by].sort((a,b)=>b[1][1]-a[1][1]).slice(0,22).map(([n,[c,t]])=>`${n} ${c}/${Math.round(t/1000)}k`)}}}
 })
 await step('The menu',()=>{},()=>true)
 await step('The first lesson',()=>Q.act('lesson0'),()=>app_.screen==='riding'&&!app_.startWait&&!app_.presentation)
 await step('A career, and the front of the barn',async()=>{const {goHome}=await import('/web/app/pages/home.ts');goHome();app_.view.software=true;Q.act('career');Q.act('c-look3');Q.act('c-found');Q.founded();Q.act('back');app_.view.software=false},()=>true)
 await step('To the door of the box',()=>{Q.scenes.door.open();app_.view.software=false},()=>Q.scenes.door.up())
 await step('The brush',()=>{Q.scenes.groom.open();app_.view.software=false},()=>Q.scenes.groom.up())
 await step('The hoof',()=>Q.act('yard-tool3'),()=>true)
}catch(e){console.error(e.message);process.exitCode=1}
finally{if(keep)writeFileSync(keep,JSON.stringify(kept));await browser.close();await vite?.close();await free()}
for(const t of trouble)console.log('! '+t.split('\n')[0])
process.exit()
