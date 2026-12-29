// HOW LONG A PLAYER WAITS ON WINDOWS, from the start of the program to the first ride, to the first page
// and into a ring. The same build, once with Microsoft's compiler alone and once with the shaders finished.
//   npx tsx tools/windows/first-minute.mjs PROGRAM --store=STORE [--place=5] [--sandbox] [--only=before|after] [--profile=DIR] [--trace=DIR] [--card] [--again] [--game=DIR]
// PROGRAM is Electron for Windows, unpacked, STORE what finished-shaders.mjs made. A shader that was missing is
// put with the others there, and is finished the next time. On Linux it runs in Wine.
// There is no graphics card here, so the calls that draw are taken out of the page: what is left is
// files, script and shaders, which is what loading is made of. A player's processor is faster than ours,
// and the driver of a real card has some work of its own that does not show here.
import {cpSync,existsSync,mkdirSync,readFileSync,renameSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {chromium} from 'playwright'
import {begin,end,env,start,z} from './wine.mjs'
const words=process.argv.slice(2),program=words.find(w=>!w.startsWith('--')),named=(k,d)=>words.find(w=>w.startsWith('--'+k+'='))?.split('=')[1]??d
if(!program||!named('store'))throw Error('npx tsx tools/windows/first-minute.mjs PROGRAM --store=STORE')
const port=+named('port',9430),place=named('place','5'),root=resolve(import.meta.dirname,'../..'),top=join(tmpdir(),'first-minute-'+port),wait=ms=>new Promise(go=>setTimeout(go,ms))
async function measure(which){
 const home=join(top,which),data=join(home,'data'),at=join(home,'program'),log=join(home,'shaders.txt');rmSync(data,{recursive:true,force:true});rmSync(at,{recursive:true,force:true});rmSync(log,{force:true})
 await begin(home,[0x10de,0x1c03]);cpSync(program,at,{recursive:true})
 // Both go through our file, so that both are counted. Without a vault it only hands on.
 renameSync(join(at,'d3dcompiler_47.dll'),join(at,'d3dcompiler_ms.dll'));cpSync(join(named('store'),'ready/d3dcompiler_47.dll'),join(at,'d3dcompiler_47.dll'))
 if(which==='after')cpSync(join(named('store'),'ready/shaders.vault'),join(at,'shaders.vault'))
 const child=start(join(at,'electron.exe'),[...words.includes('--sandbox')?[]:['--no-sandbox'],...process.platform==='win32'?[]:['--disable-gpu-compositing'],'--remote-debugging-port='+port,z(join(root,'desktop')),'--game='+z(named('game',join(root,'dist')))],{env:{...env(home),STRIDE_DATA:z(data),WINEDLLOVERRIDES:'d3dcompiler_47=n;mscoree,mshtml=',SHOWJUMPER_SHADER_LOG:z(log),...which==='after'?{SHOWJUMPER_SHADER_TAKE:z(resolve(named('store'),'taken'))}:{}},stdio:'ignore'})
 const times=[]
 try{
  let browser;for(let i=0;!browser&&i<300;i++){await wait(200);browser=await chromium.connectOverCDP('http://127.0.0.1:'+port).catch(()=>undefined)}
  if(!browser)throw Error('The program did not start')
  const context=browser.contexts()[0],page=context.pages()[0]??await context.waitForEvent('page');page.setDefaultTimeout(300000)
  await context.addInitScript(()=>{const made=window.madeContexts=[],get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(...a){const c=get.apply(this,a);if(c instanceof WebGL2RenderingContext&&!made.includes(c))made.push(c);return c};const G=WebGL2RenderingContext.prototype,ask=G.getParameter;for(const n of ['drawArrays','drawElements','drawRangeElements','drawArraysInstanced','drawElementsInstanced'])G[n]=()=>{};G.getParameter=function(n){return n===37446?'ANGLE (NVIDIA GeForce RTX 3060 Direct3D11)':ask.call(this,n)}})
  // --card waits after each call that is not a drawing until the card has done it, and says in the end what took longest there.
  if(words.includes('--card'))await context.addInitScript(()=>{
   const G=WebGL2RenderingContext.prototype,sum=window.cardTimes={},wait=(g,what)=>{
    const from=performance.now(),had=g.getParameter(g.READ_FRAMEBUFFER_BINDING),own=g.pixel_??=(()=>{const f=g.createFramebuffer(),r=g.createRenderbuffer(),was=g.getParameter(g.RENDERBUFFER_BINDING);g.bindRenderbuffer(g.RENDERBUFFER,r);store.call(g,g.RENDERBUFFER,g.RGBA8,1,1);g.bindFramebuffer(g.READ_FRAMEBUFFER,f);g.framebufferRenderbuffer(g.READ_FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.RENDERBUFFER,r);g.bindRenderbuffer(g.RENDERBUFFER,was);return f})(),pack=g.getParameter(g.PIXEL_PACK_BUFFER_BINDING)
    g.bindBuffer(g.PIXEL_PACK_BUFFER,null);g.bindFramebuffer(g.READ_FRAMEBUFFER,own);read.call(g,0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array(4));g.bindFramebuffer(g.READ_FRAMEBUFFER,had);g.bindBuffer(g.PIXEL_PACK_BUFFER,pack)
    const s=sum[what]??=[0,0];s[0]+=performance.now()-from;s[1]++
   },store=G.renderbufferStorage,read=G.readPixels,wide=new WeakMap()
   for(const n of ['texStorage2D','texStorage3D','texSubImage2D','texSubImage3D','compressedTexSubImage2D','compressedTexSubImage3D','texImage2D','generateMipmap','blitFramebuffer','renderbufferStorageMultisample','clear','copyTexSubImage2D']){
    const f=G[n];G[n]=function(...a){if(!window.cardOn){const r=f.apply(this,a);return r}wait(this,'before');const r=f.apply(this,a),b=/^tex|^gen|^comp/.test(n)&&this.getParameter(a[0]===3553?this.TEXTURE_BINDING_2D:a[0]===35866?this.TEXTURE_BINDING_2D_ARRAY:this.TEXTURE_BINDING_CUBE_MAP);if(/^texStorage/.test(n)&&b)wide.set(b,a.slice(2).join('x'));wait(this,n+' '+(b?wide.get(b)??a.slice(2,5).join('x'):n==='renderbufferStorageMultisample'?a.slice(1).join('x'):''));return r}}
  })
  // --profile=DIR writes what the script did in each stretch, for the page Performance of Chrome.
  const probe=named('profile')&&await context.newCDPSession(page);if(probe){await probe.send('Profiler.enable');await probe.send('Profiler.setSamplingInterval',{interval:1000});await probe.send('Profiler.start')}
  const from=Date.now();await page.reload()
  // The page is ahead of the graphics: it says that it is ready while the shaders still wait their turn. One pixel
  // read back comes only when all before it is done, and somebody sees a picture when that takes no time any more.
  const seen=async()=>{const long=Date.now(),all=[];for(let calm=0;calm<4;){const took=await page.evaluate(async()=>{const from=performance.now();for(const g of window.madeContexts)if(!g.isContextLost())g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array(4));await new Promise(go=>requestAnimationFrame(()=>requestAnimationFrame(go)));return performance.now()-from});all.push(took);calm=took<400?calm+1:0;await wait(150)
   // A machine without a card may need longer than that for every picture. Then what counts is that they all take alike.
   const last=all.slice(-8);if(Date.now()-long>60000&&last.length===8&&Math.max(...last)<1.5*Math.min(...last)||Date.now()-long>180000){console.error(`${which}: a picture takes ${last.map(t=>t.toFixed(0)).join(' ')} ms here`);return}}}
  const told=async(what,since)=>{await seen();times.push([what,(Date.now()-since)/1000]);console.error(`${which}: ${what} ${times.at(-1)[1].toFixed(1)}`);if(probe){const {profile}=await probe.send('Profiler.stop');writeFileSync(join(named('profile'),`${which} ${times.length}.cpuprofile`),JSON.stringify(profile));await probe.send('Profiler.start')}},until=async(f,what=String(f))=>{
   // Asked in the page itself. Playwright waits from a room of its own, and now and then it never gets one (shader-tour.mjs). Whoever
   // waits for nothing says after five minutes what the page showed, and does not keep a machine for an hour.
   for(const end=Date.now()+300000;Date.now()<end;await wait(100))if(await Promise.race([page.evaluate(f).catch(()=>false),wait(30000)]))return
   throw Error(`${which}: waited five minutes for ${what}. The page: `+await Promise.race([page.evaluate(()=>location.href+' '+(document.body?.innerText??'').replace(/\s+/g,' ').slice(0,400)+' lost '+window.madeContexts?.map(g=>g.isContextLost())),wait(5000).then(()=>'does not answer')]).catch(e=>e.message.split('\n')[0]))
  }
  await until(()=>{const t=document.body?.innerText??'';return /Start riding/.test(t)&&!/Loading/.test(t)});await told('to the first ride',from)
  await page.evaluate(()=>localStorage.setItem('last-stride-first','1'));const again=Date.now();await page.reload()
  await until(()=>!!document.querySelector('.home'));times.push(['to the first page, started again',(Date.now()-again)/1000])
  await until(()=>!!document.querySelector('body:not(.coming) .home'));await until(()=>!/Loading/.test(document.body.innerText));await told('until horse and ground are there behind it',again)
  const press=async act=>{await page.evaluate(a=>{const b=document.createElement('button');b.dataset.act=a;b.hidden=true;document.getElementById('ui').append(b);b.click();b.remove()},act);await wait(300)}
  // --trace=DIR writes what all processes of the program did on the way into the ring, the graphics among them, for ui.perfetto.dev
  const all=named('trace')&&await browser.newBrowserCDPSession(),events=[]
  if(all){all.on('Tracing.dataCollected',({value})=>{for(const v of value)events.push(v)});await all.send('Tracing.start',{transferMode:'ReportEvents',traceConfig:{recordMode:'recordAsMuchAsPossible',includedCategories:['gpu','gpu.angle','toplevel','viz','disabled-by-default-gpu.service','__metadata'],excludedCategories:['*']}})}
  const ringIn=async what=>{
  await press('circuit');await press('city'+place);if(words.includes('--card'))await page.evaluate(()=>{window.cardOn=true});await page.evaluate(()=>{window.sawLoading=false;new MutationObserver((_,o)=>{if(document.getElementById('preparing')){window.sawLoading=true;o.disconnect()}}).observe(document.body,{childList:true,subtree:true})});const ring=Date.now();await press('enterGP')
  // Somebody who wants to ride presses as soon as the page is there, and once more if nothing happens.
  for(let i=0;i<20&&!await page.evaluate(()=>!!document.getElementById('hud')||/Loading/.test(document.body.innerText));i++){await press('before-ride');await wait(700)}
  // The frame of the page is there long before the ring, and the sign that something is loading comes and goes in it.
  await until(()=>window.sawLoading);await until(()=>!document.getElementById('preparing')&&!/Loading/.test(document.body.innerText));await told(what,ring)}
  await ringIn('from Ride to the picture of ring '+place)
  if(words.includes('--card')){const rows=Object.entries(await page.evaluate(()=>window.cardTimes)).sort((a,b)=>b[1][0]-a[1][0]);for(const [k,[ms,n]] of rows.slice(0,45))console.log(`${ms.toFixed(0).padStart(7)} ms ${String(n).padStart(6)}  ${k}`)}
  if(all){const over=new Promise(go=>all.once('Tracing.tracingComplete',go));await all.send('Tracing.end');await over;mkdirSync(named('trace'),{recursive:true});writeFileSync(join(named('trace'),which+'.trace.json'),JSON.stringify({traceEvents:events}))}
  // --again: another day in the same ring. What this machine worked out for it lies on the player's disk by then, once the ring has stood for a while.
  if(words.includes('--again')){
   const kept=()=>page.evaluate(async()=>{const out=[],walk=async(d,at)=>{for await(const [n,h] of d.entries())if(h.kind==='file')out.push(at+n+' '+((await h.getFile()).size/1e6).toFixed(1)+' MB');else await walk(h,at+n+'/')};await walk(await navigator.storage.getDirectory(),'');return out})
   for(let i=0,n=0;i<30&&n<2;i++){await wait(5000);n=(await kept()).length};console.log('on the disk: '+(await kept()).join(', '))
   await page.reload();await until(()=>!!document.querySelector('body:not(.coming) .home'));await until(()=>!/Loading/.test(document.body.innerText));await seen();await ringIn('the same ring another day')
  }
  await browser.close().catch(()=>{})
 }finally{child.kill();await end(home)}
 // In the sandbox of a player it cannot write its log. Then only the times count.
 const all=(existsSync(log)?readFileSync(log,'utf8'):'').split(/\r?\n/).map(l=>l.split(' ')).filter(l=>l.length>4),sum=what=>[all.filter(l=>l[0]===what).length,all.filter(l=>l[0]===what).reduce((n,l)=>n+ +l[4],0)/1000]
 return {times,found:sum('found'),built:sum('built')}
}
const both={};for(const which of named('only')?[named('only')]:['before','after'])both[which]=await measure(which)
const first=both.before??both.after;console.log('seconds'.padEnd(36)+Object.keys(both).map(k=>k.padStart(9)).join(''))
for(const [i,[what]] of first.times.entries())console.log(what.padEnd(36)+Object.values(both).map(m=>m.times[i][1].toFixed(1).padStart(9)).join(''))
for(const [k,m] of Object.entries(both))console.log(m.built[0]+m.found[0]===0?k+': no count of the shaders from inside the sandbox':`${k}: ${m.built[0]} shaders compiled in ${m.built[1].toFixed(0)} s of one core, ${m.found[0]} found finished in ${m.found[1].toFixed(2)} s`)
// Somebody who changes the game and forgets the shaders hears of it here.
if(both.after&&both.after.built[0]>both.after.found[0]*.05){console.log('Too many were not in the vault');process.exit(1)}
process.exit(0)
