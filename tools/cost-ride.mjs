// EVERY PICTURE OF ONE ROUND. The real game, from the page before the ride to the page
// after it, with a rider of the test bench in the saddle and a card that draws nothing.
// For each picture: shaders, new pictures and buffers for the card, targets that change
// their size, calls and triangles, the time of the script and what it leaves for the
// collector. A count and not a speed: nothing here says how fast a card draws.
//   node tools/cost-ride.mjs [site=5] [preset=3] [view=0] [who=good] [day=weather=…]
//                            [setup="JS before the ride"] [out=/tmp/ride.json] [size=1280x720] [most=9000]
//   node tools/cost-ride.mjs look=heap most=1800    which functions leave something for the collector
//   node tools/cost-ride.mjs look=time most=1800    and which take the time of the script
import {readFileSync,writeFileSync} from 'node:fs'
import {root,serve,start} from './shoot/host.mjs'
const word=Object.fromEntries(process.argv.slice(2).map(a=>{const i=a.indexOf('=');return [a.slice(0,i),a.slice(i+1)]})),site=+(word.site??5),preset=+(word.preset??3),fps=+(word.fps??60)
const {vite,base}=await serve(t=>console.log(t),5397)
const {chromium}=await import('playwright')
const browser=await chromium.launch({executablePath:process.env.CHROME||'/opt/pw-browsers/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--use-angle=swiftshader','--enable-precise-memory-info','--js-flags=--expose-gc']})
const t0=Date.now(),[width,height]=(word.size??'1280x720').split('x').map(Number)
try{
 const c=await browser.newContext({viewport:{width,height}}),p=await c.newPage();p.setDefaultTimeout(400000)
 p.on('pageerror',e=>console.log('PAGE '+(e.stack??e.message).slice(0,600)));p.on('console',m=>{if(m.type()==='log')console.log(((Date.now()-t0)/1000).toFixed(1)+' '+m.text());if(m.type()==='error'&&!/websocket|vite/i.test(m.text()))console.log('error '+m.text().slice(0,300))})
 await p.routeWebSocket(/./,()=>{})
 await p.addInitScript(q=>{localStorage.setItem('last-stride-first','1');localStorage.setItem('athens-04',JSON.stringify({quality:q}))},preset)
 await p.addInitScript(readFileSync(root+'/tools/cost/ride.js','utf8'))
 await p.addInitScript(()=>{window.blind=true})
 await p.goto(base+'?graphics=gl')
 for(;;){if(await p.evaluate(async()=>!!(await import('/web/app/state.ts')).app.view))break;await p.waitForTimeout(200)}
 console.log('open')
 const eye=await c.newCDPSession(p),look=word.look
 if(look)await p.evaluate(()=>{window.plain=true})
 // Only from the first picture of the ride on: the building of the ring is behind the loading screen.
 await p.exposeFunction('startLook',async()=>{
  if(look==='heap'){await eye.send('HeapProfiler.enable');await eye.send('HeapProfiler.startSampling',{samplingInterval:8192,includeObjectsCollectedByMajorGC:true,includeObjectsCollectedByMinorGC:true})}
  if(look==='time'){await eye.send('Profiler.enable');await eye.send('Profiler.setSamplingInterval',{interval:500});await eye.send('Profiler.start')}
 })
 const {rows:got,from}=await p.evaluate(async([site,cam,who,setup,fps,most])=>{
  const own=f=>performance.getEntriesByType('resource').map(e=>e.name).find(u=>u.split('?')[0].endsWith(f))??f
  const {app}=await import(own('/web/app/state.ts')),{input}=await import(own('/web/app/input.ts')),{pick}=await import(own('/web/app/pages/brief.ts')),{visit,coursesAt}=await import(own('/content/circuit.ts')),{Rider,skills}=await import('/tools/riding/players.ts')
  const {action}=await import(own('/web/app/flow.ts'))
  window.app=app
  const rest=ms=>new Promise(r=>setTimeout(r,ms))
  let course=visit(coursesAt(site)[3],site,0,true);if(setup)course=await(0,eval)('('+setup+')')(course,own)??course
  pick(course,'circuit');await rest(300)
  for(let i=0;i<600&&document.getElementById('preparing');i++)await rest(100)
  await rest(500);window.hold();for(let i=0;i<6;i++){window.tick(1000/fps);await rest(5)}
  console.log('standing');const rows=[],r=app.view.r,seen=new Set(r.info.programs)
  const who_=p=>{const who=new Set();app.view.scene.traverse(o=>{for(const m of [o.material,o.customDepthMaterial,o.customDistanceMaterial].flat())if(m&&[...(r.properties.get(m).programs?.values()??[])].includes(p))who.add(o.name||o.parent?.name||m.name||m.type)});return (p.name||'')+' '+(who.size?[...who].slice(0,3).join(', '):'(a pass or gone) '+Object.keys(p.getUniforms().map).slice(0,8).join(' '))}
  // In what a late shader differs from the one that is most like it and was there before.
  const odd=p=>{const a=p.cacheKey.split(',');let best=1e9,said='';for(const q of seen){const b=q.cacheKey?.split(',');if(!b||b.length!==a.length)continue;const d=a.map((v,i)=>v===b[i]?'':i+': '+b[i].slice(0,60)+' > '+v.slice(0,60)).filter(Boolean);if(d.length&&d.length<best){best=d.length;said=d.join('; ')}}return '['+(best>12?'like no other':said)+']'}
  const line=at=>{const names=[];for(const q of r.info.programs)if(!seen.has(q)){names.push(who_(q)+(names.length<2?' '+odd(q):''))}for(const q of r.info.programs)seen.add(q);return {at,...window.book.close(),names}}
  window.book.close();let t=clock();action('start');rows.push({...line('start'),ms:clock()-t})
  // A place in the country takes longer than an arena until he sits in the saddle.
  for(let i=0;i<600&&app.screen!=='riding';i++){window.tick(1);await rest(100)}
  const read=input.read;let run,rider;input.read=m=>{if(app.run!==run){run=app.run;rider=new Rider(app.course,skills[who],1)}return rider.ride(app.run.s)}
  window.gc?.()
  let after=0,looked=false,from=0
  for(let n=0;n<most;n++){
   const heap=performance.memory.usedJSHeapSize,t=clock();app.cam=app.screen==='riding'&&!app.opening?cam:app.cam;app.lastDisplay=performance.now();window.tick(1000/fps);const ms=clock()-t
   const s=app.run?.s;rows.push({...line(n),ms,heap:performance.memory.usedJSHeapSize-heap,tick:s?.[0],clock:s?.[26],fence:s?.[24],air:s?.[19],faults:s?.[9],screen:app.screen,opening:app.opening,wait:!!app.presentation})
   if(n%10===9)await rest(0)
   if(app.run?.s[0]>30&&!looked){looked=true;await startLook();from=n}
   if(n%600===0)console.log('picture '+n+' tick '+s?.[0]+' '+app.screen)
   if(app.presentation)await rest(5)
   if(app.screen!=='riding'&&++after>fps*1.5)break
  }
  input.read=read;rows.from=from;return {rows,from}
 },[site,+(word.view??0),word.who??'good',word.setup??'',fps,+(word.most??9000)])
 if(look){
  // By function. What three does counts for the function of the game that asked for it.
  const sum=new Map(),of=f=>f.functionName+' '+f.url.replace(/^.*?\/(?=web\/|node_modules|content)/,'').replace(/\?.*/,'').replace(/node_modules.*\//,'')+':'+f.lineNumber,ours=f=>/\/(web|content)\//.test(f.url)
  const add=(f,by,n)=>{const k=(by&&by!==f?of(by)+'  >  ':'')+of(f);sum.set(k,(sum.get(k)??0)+n)}
  if(look==='heap'){const {profile}=await eye.send('HeapProfiler.stopSampling');const walk=(q,by)=>{const mine=ours(q.callFrame)?q.callFrame:by;add(q.callFrame,mine,q.selfSize/1024);for(const c of q.children)walk(c,mine)};walk(profile.head)}
  else{
   const {profile}=await eye.send('Profiler.stop'),by=new Map(profile.nodes.map(q=>[q.id,q])),up=new Map();for(const q of profile.nodes)for(const c of q.children??[])up.set(c,q)
   profile.samples.forEach((id,i)=>{let q=by.get(id);const f=q.callFrame;while(q&&!ours(q.callFrame))q=up.get(q.id);add(f,q?.callFrame,profile.timeDeltas[i]/1000)})
  }
  console.log('\nfor each picture, in '+(look==='heap'?'kB':'ms'));for(const [k,v] of [...sum].sort((a,b)=>b[1]-a[1]).slice(0,45))console.log((v/(got.length-from)).toFixed(3).padStart(9),k)
 }
 writeFileSync(word.out??'/tmp/ride.json',JSON.stringify(got))
 console.log(got.length+' pictures, last page '+got.at(-1).screen)
}catch(e){console.error(e.message);process.exitCode=1}
finally{await browser.close();await vite.close()}
process.exit()
