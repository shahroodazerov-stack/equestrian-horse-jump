// FINISHED WORK FOR THE GAME. Plays the build in dist/ and packs what comes out the same at every
// start into dist/kept/*.vault, where the game finds it (web/engine/kept.ts). Belongs to every build that players get:
//   npm run build && npm run keep
// It needs Chromium (npx playwright install chromium, or CHROMIUM=/path). Without it the game works all of it out at
// each start, as before. GAME names another folder than dist/.
import {createServer} from 'node:http'
import {existsSync,mkdirSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {readFile} from 'node:fs/promises'
import {extname,join} from 'node:path'
import {chromium} from 'playwright'
import {Engine} from '../web/engine/engine.ts'
import {packed} from '../web/engine/kept.ts'
import {hours,stops} from '../content/circuit.ts'
import {trails} from '../content/country.ts'
const game=process.env.GAME||'dist',out=join(game,'kept'),kinds={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.wasm':'application/wasm','.webp':'image/webp','.woff2':'font/woff2','.ktx2':'image/ktx2','.glb':'model/gltf-binary','.eqmp':'application/octet-stream','.vault':'application/octet-stream'}
rmSync(out,{recursive:true,force:true});mkdirSync(out,{recursive:true})
const server=createServer(async(q,r)=>{
 try{const n=decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'),b=await readFile(join(game,n));r.writeHead(200,{'content-type':kinds[extname(n)]??'application/octet-stream','cache-control':n.endsWith('.html')?'no-cache':'public, max-age=31536000, immutable','cross-origin-opener-policy':'same-origin','cross-origin-embedder-policy':'require-corp'}).end(b)}catch{r.writeHead(404).end()}
});await new Promise(go=>server.listen(0,'127.0.0.1',go))
const at=[process.env.CHROMIUM,process.env.CHROME,'/usr/bin/google-chrome','/opt/pw-browsers/chromium'].find(p=>p&&existsSync(p))
const browser=await chromium.launch({...at?{executablePath:at}:{},args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--use-angle=swiftshader']})
const page=await browser.newPage({viewport:{width:1280,height:720}});page.setDefaultTimeout(240000);page.on('console',m=>/warn|error/.test(m.type())&&!/GL Driver|404/.test(m.text())&&console.log('  said: '+m.text().slice(0,240)));
const heard=new Map();page.on('pageerror',e=>{const m=e.message.slice(0,200),n=(heard.get(m)??0)+1;heard.set(m,n);if(n===1)console.log('  page: '+(e.stack??m).slice(0,700));if(n===300)throw Error('300 times: '+m)})
const all=new Map(),times=new Map(),again=new Set()
// Nobody looks at the picture, so nothing is drawn, and no shader is built.
await page.addInitScript(plain=>{
 for(const n of ['drawArrays','drawElements','drawRangeElements','drawArraysInstanced','drawElementsInstanced'])WebGL2RenderingContext.prototype[n]=()=>{}
 const give=WebGL2RenderingContext.prototype.shaderSource;WebGL2RenderingContext.prototype.shaderSource=function(s,text){give.call(this,s,'#version 300 es\n'+(/gl_Position/.test(text)?'void main(){gl_Position=vec4(0.);}':'precision highp float;out vec4 o;void main(){o=vec4(1.);}'))}
 const ask=WebGL2RenderingContext.prototype.getParameter;WebGL2RenderingContext.prototype.getParameter=function(n){return n===37446?'ANGLE (NVIDIA GeForce RTX 3060 Direct3D11)':ask.call(this,n)}
 // What lies on the card, by the names that WebGL has for it: pictures, targets and numbers.
 const G=WebGL2RenderingContext.prototype,own=new Map(),bound=new Map();window.onCard=()=>{const sum={files:0,canvases:0,targets:0,numbers:0,list:[]};for(const o of own.values()){sum[o.kind]+=o.bytes;if(o.kind!=='numbers')sum.list.push(o)}sum.list.sort((a,b)=>b.bytes-a.bytes);sum.list=sum.list.slice(0,70).map(o=>`${(o.bytes/1e6).toFixed(1)} ${o.kind} ${o.w}x${o.h}${o.d>1?'x'+o.d:''} ${o.f.toString(16)} ${o.from??''}`);return sum}
 const wrap=(n,f)=>{const g=G[n];if(g)G[n]=function(...a){const r=g.apply(this,a);f.call(this,a,r);return r}}
 const cube=t=>t>=0x8515&&t<=0x851a?0x8513:t
 let unit=0;wrap('activeTexture',([u])=>{unit=u});wrap('bindTexture',([t,x])=>{bound.set(unit+' '+t,x)});wrap('bindBuffer',([t,b])=>{bound.set('b'+t,b)});wrap('bindRenderbuffer',([t,b])=>{bound.set('r',b)})
 for(const n of ['deleteTexture','deleteBuffer','deleteRenderbuffer'])wrap(n,([x])=>{own.delete(x)})
 const per={0x8058:4,0x8c43:4,0x881a:8,0x822d:2,0x822e:4,0x822f:4,0x8230:8,0x8814:16,0x8229:1,0x822b:2,0x8cac:4,0x81a6:4,0x88f0:4,0x8c3a:4,0x81a5:2,0x83f0:.5,0x83f1:.5,0x83f3:1,0x8c4c:.5,0x8c4d:.5,0x8c4f:1,0x8e8c:1,0x8e8d:1,0x8e8e:1,0x8e8f:1,0x93b0:1,0x93d0:1}
 const say=(x,w,h,d,f,levels,faces,kind)=>{if(!x)return;let bytes=0;for(let i=0;i<levels;i++)bytes+=Math.max(1,w>>i)*Math.max(1,h>>i)*d*faces*(per[f]??4);own.set(x,{bytes,w,h,d,f,kind})}
 wrap('texStorage2D',([t,l,f,w,h])=>say(bound.get(unit+' '+t),w,h,1,f,l,t===0x8513?6:1,per[f]&&(f>=0x83f0&&f<=0x83f3||f>=0x8c4c&&f<=0x8c4f||f>=0x8e8c)?'files':'canvases'))
 wrap('texStorage3D',([t,l,f,w,h,d])=>say(bound.get(unit+' '+t),w,h,d,f,l,1,f>=0x8e8c?'files':'canvases'))
 wrap('texImage2D',a=>{const [t,l,f,w,h]=a;if(!l&&typeof h==='number'&&a.length>8)say(bound.get(unit+' '+cube(t)),w,h,1,f,1,t===cube(t)?1:6,'targets')})
 const from=function(a){const o=own.get(bound.get(unit+' '+cube(a[0]))),q=a.at(-1);if(o&&!o.from){const src=q?.src||q?.currentSrc;o.from=src?String(src).slice(-40):q?.constructor?.name}};wrap('texSubImage2D',from)
 wrap('renderbufferStorageMultisample',([,n,f,w,h])=>say(bound.get('r'),w,h,n,f,1,1,'targets'));wrap('renderbufferStorage',([,f,w,h])=>say(bound.get('r'),w,h,1,f,1,1,'targets'))
 wrap('bufferData',([t,q])=>{const b=bound.get('b'+t);if(b)own.set(b,{bytes:typeof q==='number'?q:q?.byteLength??0,kind:'numbers'})})
 window.plainPictures=plain;window.keptHere=[];window.keeping=(name,bytes,ms)=>window.keptHere.push([name,bytes.slice(),ms])
},process.argv.includes('--plain'))
const e=new Engine(new WebAssembly.Module(readFileSync('public/engine.wasm'))),home=`http://127.0.0.1:${server.address().port}/`
const quiet=()=>page.waitForFunction(()=>!/Loading/.test(document.body.innerText)&&!document.getElementById('preparing'),undefined,{polling:200})
// Before the page goes: what it worked out comes over here in parallel batches.
const fetchAll=async()=>{
 const meta=await page.evaluate(()=>window.keptHere.map(([n,,ms])=>[n,ms]))
 const wanted=[]
 for(const [i,[name,ms]] of meta.entries()){
  if(all.has(name)){again.add(name);continue}
  wanted.push([i,name,ms])
 }
 for(let at=0;at<wanted.length;at+=8){
  const batch=wanted.slice(at,at+8)
  const texts=await page.evaluate(idxs=>Promise.all(idxs.map(i=>new Promise(go=>{const r=new FileReader();r.onload=()=>go(r.result.slice(r.result.indexOf(',')+1));r.readAsDataURL(new Blob([window.keptHere[i][1]]))}))),batch.map(([i])=>i))
  batch.forEach(([,name,ms],k)=>{all.set(name,Buffer.from(texts[k],'base64'));times.set(name,ms);if(process.env.SAY)console.log('  '+name)})
 }
 await page.evaluate(()=>{window.keptHere.length=0})
}
const taken=new Set()
// Whatever was worked out since the last file goes into this one.
const file=async name=>{
 await fetchAll()
 const own=[...all].filter(([n])=>!taken.has(n));own.forEach(([n])=>taken.add(n));if(!own.length)return
 if(process.env.RAW)for(const [n,b] of own)writeFileSync(join(process.env.RAW,n.replaceAll(' ','-')+'.bin'),b)
 const bytes=packed(e,own);writeFileSync(join(out,name+'.vault'),bytes)
 console.log(`${name}: ${own.length} things, ${(own.reduce((n,[,b])=>n+b.length,0)/1e6).toFixed(1)} MB in ${(bytes.length/1e6).toFixed(1)}, ${(own.reduce((n,[k])=>n+times.get(k),0)/1000).toFixed(1)} s of work`)
 for(const [n,b] of own.sort((a,b)=>times.get(b[0])-times.get(a[0])))console.log(`   ${String(times.get(n)|0).padStart(5)} ms ${(b.length/1e6).toFixed(2).padStart(6)} MB  ${n}`)
}
const words=process.argv.slice(2),named=k=>words.find(w=>w.startsWith('--'+k+'='))?.split('=')[1]
// `--profile=DIR` writes down where the time goes in each place, to be opened in the developer tools of a browser.
const cdp=await page.context().newCDPSession(page),profile=named('profile')
const measured=async(name,f)=>{
 if(profile){await cdp.send('Profiler.enable');await cdp.send('Profiler.setSamplingInterval',{interval:500});await cdp.send('Profiler.start')}
 const from=Date.now();await f()
 if(profile){const {profile:p}=await cdp.send('Profiler.stop');mkdirSync(profile,{recursive:true});writeFileSync(join(profile,name+'.cpuprofile'),JSON.stringify(p))}
 console.log(`${name}: ${((Date.now()-from)/1000).toFixed(1)} s`)
}
const press=async act=>{await page.evaluate(a=>{const b=document.createElement('button');b.dataset.act=a;b.hidden=true;document.getElementById('ui').append(b);b.click();b.remove()},act);await page.waitForTimeout(350)}
const see=async quality=>page.evaluate(quality=>{localStorage.setItem('last-stride-first','1');localStorage.setItem('athens-04',JSON.stringify({...JSON.parse(localStorage.getItem('athens-04')??'{}'),quality,mute:true}))},quality)
try{
 // The first minute of a new player, then the first page of one who knows the game.
 await measured('first',async()=>{await page.goto(home);await page.waitForFunction(()=>/Start riding/.test(document.body.innerText),undefined,{polling:200});await quiet();await fetchAll()})
 await see(3);await measured('home',async()=>{await page.reload();await page.waitForSelector('body:not(.coming) .home',{state:'attached'});await quiet();await page.waitForTimeout(6000);await quiet()})
 if(words.includes('--card')){const {list,...sum}=await page.evaluate(()=>window.onCard());console.log('   on the card: '+Object.entries(sum).map(([k,v])=>`${k} ${(v/1e6).toFixed(0)} MB`).join(', '))}
 await file('start');const first=new Set(taken)
 // What more than one ring asks for goes into a second file. The rest belongs to one place at one hour: there are too many of
 // them to be sent along, and the player's own disk keeps those that are ridden. `--rings=paris-day,...` takes others than these three,
 // `--rings=` none, and `--card` says of each what it puts on the card, with `--plain` as if no picture were written in blocks.
 const rings=(named('rings')??'athens-day,aachen-day,paris-day').split(',').filter(Boolean),asked=new Map()
 const qualities=named('quality')?.split(',').map(Number)??[3,1]
 // From a fresh page into a place, or the second would find in memory what the first has made. Notes who asked for what.
 const enter=async(name,quality,acts,site)=>{
   await see(quality);await page.reload();await page.waitForSelector('body:not(.coming) .home',{state:'attached'});await page.waitForSelector('#load',{state:'detached'});await quiet();await fetchAll();const before=new Set(all.keys());again.clear()
   await measured(name,async()=>{
    for(const a of acts)await press(a)
    for(let i=0;i<60&&!await page.evaluate(()=>!!document.getElementById('hud')||!!document.getElementById('preparing')||/Loading/.test(document.body.innerText));i++)await press('before-ride')
    await page.waitForFunction(()=>!!document.getElementById('hud')&&/\d\.\d\d m\b|\bFaults\b/.test(document.body.innerText)&&!/Loading/.test(document.body.innerText)&&!document.getElementById('preparing'),undefined,{polling:200})
   })
   // The coats are bent and pressed in quiet moments of the first seconds.
   await page.waitForTimeout(typeof site==='number'?8000:1500)
   if(words.includes('--card')){const {list,...sum}=await page.evaluate(()=>window.onCard());console.log('   on the card: '+Object.entries(sum).map(([k,v])=>`${k} ${(v/1e6).toFixed(0)} MB`).join(', ')+'  '+await page.evaluate(()=>JSON.stringify(window.pictures)));if(process.env.SAY)console.log('   '+list.join('\n   '))}
   await fetchAll();for(const n of again)if(!taken.has(n))asked.set(n,(asked.get(n)??new Set()).add(site))
   for(const n of all.keys())if(!before.has(n)&&!taken.has(n))asked.set(n,(asked.get(n)??new Set()).add(site))
 }
 for(const quality of qualities)for(const [site,s] of stops.entries())for(const [h,hour] of hours(site).entries()){
  const name=`${s.city} ${hour} ${quality}`.toLowerCase().replaceAll(' ','-');if(rings.some(o=>name.includes(o)))await enter(name,quality,['circuit','city'+site,'lights'+h,'enterGP'],site)
 }
 const once=[...asked].filter(([,sites])=>sites.size<2).map(([n])=>n);for(const n of once)taken.add(n)
 if(process.env.SAY)console.log('only in one: '+once.map(n=>`${n} ${times.get(n)|0} ms ${(all.get(n).length/1e6).toFixed(1)} MB`).join('\n   '))
 if(asked.size)await file('rings')
 // Open country: there are eight courses, and each stands at one hour, so all that is planned of them goes along. What two of
 // them ask for lies in one file, the rest with its land. The file of the rings
 // stays shut there, so what is in it goes along once more. `--lands=autumn,...` takes only these, `--lands=` none.
 const lands=named('lands')?.split(',').filter(Boolean);asked.clear();taken.clear();for(const n of first)taken.add(n)
 for(const [i,c] of trails.entries())if(c.land&&(!lands||lands.includes(c.land)))for(const quality of qualities)await enter(c.land+'-'+quality,quality,['trails','land'+i,'enterLand'],c.land)
 // The shape of the ground is five megabytes for each and half a second of work. The player's own disk keeps it.
 for(const n of all.keys())if(!asked.has(n)||n.startsWith('relief '))taken.add(n)
 const alone=[...asked].filter(([n,by])=>by.size<2&&!taken.has(n));for(const [n] of alone)taken.add(n)
 if(asked.size)await file('country')
 for(const land of new Set(alone.map(([,by])=>[...by][0]))){for(const [n,by] of alone)if(by.has(land))taken.delete(n);await file('land-'+land)}
}finally{await browser.close();server.close()}
process.exit(0)
