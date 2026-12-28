// A workbench for arena parts. It keeps one browser open with a real venue in
// it, puts a part into that venue and takes pictures, so that a change shows in
// seconds instead of a full page load for every picture.
//
//   node tools/arena/bench.mjs serve [port]          keeps running; BASE=http://127.0.0.1:5173/
//   node tools/arena/bench.mjs shot OUT_DIR JOB...   JOB is a JSON object, or @file with a list of them
//
// A job: {"name":"wall","site":1,"hour":"evening","module":"/web/arena/planters.ts","fn":"demo","args":[...],
//         "as":"masters219","hide":["Ring gardens"],"views":{"front":[x,y,z, tx,ty,tz, fov]},"w":960,"h":540}
// "pick":{"front":[[.25,.4]]} tells what stands at that point of the picture, in parts of its width and height.
// The function gets (group, {site, stop, low, scene, hour}, ...args) and may return a promise. Its triangles
// and draw calls are reported on their own. Without a module the venue is shown as it stands.
// The door of the ring is at z=+60, the far end at z=-60, the long sides at x=-45 and x=+45.
import {chromium} from 'playwright'
import {createServer} from 'node:http'
import {existsSync,mkdirSync,readdirSync,writeFileSync,readFileSync} from 'node:fs'
const [mode,...rest]=process.argv.slice(2),port=Number(process.env.BENCH||(mode==='serve'&&rest[0])||5290)

if(mode==='shot'){
 const [out,...jobs]=rest,list=jobs.flatMap(j=>{const v=JSON.parse(j.startsWith('@')?readFileSync(j.slice(1),'utf8'):j);return Array.isArray(v)?v:[v]})
 mkdirSync(out,{recursive:true})
 for(const job of list){
  const r=await fetch(`http://127.0.0.1:${port}/`,{method:'POST',body:JSON.stringify(job)}),d=await r.json()
  if(d.error){console.log(job.name,'FAILED',d.error);process.exitCode=1;continue}
  for(const [view,png] of Object.entries(d.pictures))writeFileSync(`${out}/${job.name}${view==='_'?'':'-'+view}.jpg`,Buffer.from(png,'base64'))
  console.log(job.name,JSON.stringify(d.info));for(const m of d.log)console.log('  ',m)
 }
}else{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/opt/pw-browsers/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--use-angle=swiftshader']})
 let page,log=[],busy=Promise.resolve()
 async function open(){
  await page?.close()
  const p=await browser.newPage({viewport:{width:960,height:540}});p.setDefaultTimeout(600000)
  p.on('pageerror',e=>log.push('page: '+e.message))
  // The server answers with the front page where a file is missing.
  p.on('response',r=>{if(/\.(webp|ktx2|bin|glb|json)(\?|$)/.test(r.url())&&(r.status()>399||(r.headers()['content-type']??'').includes('text/html')))log.unshift('missing file: '+r.url())})
  p.on('console',m=>{if((m.type()==='error'||m.type()==='warning')&&!m.text().includes('GPU stall'))log.push(m.text().slice(0,600))})
  await p.route('**/ride.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><link rel="stylesheet" href="/node_modules/@fontsource/barlow-condensed/latin-600.css"><link rel="stylesheet" href="/node_modules/@fontsource/barlow-condensed/latin-700.css"><body style="margin:0"><canvas></canvas>'}))
  await p.goto((process.env.BASE||'http://127.0.0.1:5173/')+'ride.html?graphics=gl')
  await p.evaluate(async()=>{
   await import('/tools/arena/features.ts')
   const {gameView}=await import('/web/scene.ts'),{Run}=await import('/web/run.ts'),{visit,tracks,stops,floodlit,coursesAt}=await import('/content/circuit.ts'),{schooling:source}=await import('/content/courses.ts')
   const {PerspectiveCamera}=await import('/tests/film-camera.ts'),{group}=await import('/web/mesh.ts'),{travel}=await import('/web/travel.ts')
   const schooling=tracks.find(t=>t.id===source.id),canvas=document.querySelector('canvas'),view=await gameView(canvas)
   const wasm=await WebAssembly.compile(await (await fetch('/ride.wasm')).arrayBuffer()),data=(await (await fetch('/rounds.json')).json()).find(r=>r.id==='balanced')
   data.c=schooling;data.version=14
   const run=new Run(wasm,schooling,0,data.help,0,0,data)
   window.view=view
   let key='',root,hidden=[]
   window.bench=async job=>{
    const site=job.site??1,hour=job.hour??'day',next=[site,hour,job.low,job.ring,job.real,job.course,job.as].join()
    if(next!==key||job.fresh){
      // `as`: a course of the place itself stands with all its fences, any other name only says which ring it is.
      // `course` is the number of one of the courses of the place, 0 its Grand Prix.
      const own=job.as&&coursesAt(site).find(q=>q.id===job.as),c=visit(own||(job.course!==undefined?coursesAt(site)[job.course]:job.ring===undefined?schooling:tracks[job.ring]),site,0,stops[site].sand||hour==='night'&&site<1,hour==='night'&&(site===0||floodlit(site)),hour==='evening')
      if(job.as)c.id=job.as
     // `real` shows the ring in the shape and size of the place, which only courses drawn for it have.
     if(job.real&&job.course===undefined)c.id='bench'+(300+site)
      await Promise.all([travel(c),import('/web/arena/planters-leaves.ts').then(m=>m.loadGreens())]);root=undefined;hidden=[];view.prepare(c,0,!!job.low,!job.low,false);key=next
     // What the ring asks for while it is built, its leaves above all, comes a moment later.
     for(let n=-1,calm=0;calm<4;){const now=performance.getEntriesByType('resource').length;calm=now===n?calm+1:0;n=now;await new Promise(r=>setTimeout(r,200))}
    }
    // The picture of the leaves comes a few seconds after the first place of a fresh page: "wait":6000.
    if(job.wait)await new Promise(r=>setTimeout(r,job.wait))
    const sc=view.scene
    for(const o of hidden)o.visible=true
    hidden=[]
    if(root){sc.remove(root);root.traverse(o=>{o.geometry?.dispose?.()})}
    root=group(sc);root.name='Bench'
    for(const name of job.hide??[])for(const o of sc.children)if(o!==root&&(o.name===name||name==='*')&&o.visible&&!o.isLight){o.visible=false;hidden.push(o)}
    let plants
    if(job.module){
     const m=await import(job.module+'?t='+Date.now()),f=await import('/web/flora.ts'),before=new Set(sc.children)
     f.sown.length=0
     await m[job.fn??'demo'](root,{site,stop:stops[site],low:!!job.low,scene:sc,hour},...(job.args??[]))
     plants=f.flora(sc,!!job.low,true)
     for(const o of sc.children)if(!before.has(o)&&o!==root)root.attach(o)
    }
    view.land.distant?.stale()
    let tris=0,calls=0
    root.updateMatrixWorld(true)
    root.traverseVisible(o=>{if(!o.isMesh)return;calls++;const g=o.geometry,n=(g.index?g.index.count:g.attributes.position.count)/3;tris+=n*(o.isInstancedMesh?o.count:1)})
    run.seek(job.tick??0)
    const w=job.w??960,h=job.h??540,pictures={},s=run.s
    view.resize(1);await new Promise(requestAnimationFrame);view.reset()
    const t0=performance.now()
    let info={}
    for(const [name,e] of Object.entries(job.views??{_:[-20,2.6,75,0,3,0,55]})){
     const lens=new PerspectiveCamera(e[6]??50,innerWidth/innerHeight,.03,1800);lens.position.set(e[0],e[1],e[2]);lens.lookAt(e[3],e[4],e[5]);lens.updateMatrixWorld()
     plants?.select(lens,innerHeight)
     view.lend(lens,{focus:Math.hypot(e[3]-e[0],e[4]-e[1],e[5]-e[2]),aperture:e[7]??.004})
     for(let f=0;f<(job.frames??1);f++)view.draw(s,1/120,s[0]/120,0,false,6.1,47,0,0,run.landingAt(s),false,false,run.prepared,run.leanAt(s),run.lookAt(),run.rec.version,run.travelAt(),run.shoesAt())
     pictures[name]=canvas.toDataURL('image/jpeg',.9).split(',')[1]
     if(job.pick?.[name]){const {pick}=await import('/tools/arena/pick.ts');info['at '+name]=job.pick[name].map(([x,y])=>pick(sc,lens,x,y))}
     const q=view.r.info.render;info[name]={calls:q.calls,tris:q.triangles}
    }
    view.lend()
    return {pictures,info:{part:{tris:Math.round(tris),calls},ms:Math.round(performance.now()-t0),whole:info}}
   }
  },readdirSync('web').map(d=>`/web/${d}/feature.ts`).filter(f=>existsSync('.'+f)&&!f.includes('/speed/')))
  page=p
 }
 await open()
 createServer((q,a)=>{let body='';q.on('data',d=>body+=d).on('end',()=>{busy=busy.then(async()=>{
  log=[]
  try{
   const job=JSON.parse(body)
   if(job.reload)await open()
   await page.setViewportSize({width:job.w??960,height:job.h??540})
   const d=await page.evaluate(j=>window.bench(j),job);a.end(JSON.stringify({...d,log}))
  }catch(e){a.end(JSON.stringify({error:String(e.message??e).slice(0,1500)+'\n'+log.join('\n')}));if(/closed|crash/i.test(String(e)))await open().catch(()=>{})}
 })})}).listen(port,'127.0.0.1',()=>console.log('bench ready on',port))
}
