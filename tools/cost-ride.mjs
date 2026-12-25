// EVERY PICTURE OF ONE ROUND. The real game, from the page before the ride to the page
// after it, with a rider of the test bench in the saddle and a card that draws nothing.
// For each picture: shaders, new pictures and buffers for the card, targets that change
// their size, calls and triangles, the time of the script and what it leaves for the
// collector. A count and not a speed: nothing here says how fast a card draws.
//   node tools/cost-ride.mjs [site=5] [preset=3] [view=0] [who=good] [day=weather=…]
//                            [setup="JS before the ride"] [out=/tmp/ride.json] [size=1280x720] [most=9000] [port=5397]
//   node tools/cost-ride.mjs look=heap most=1800    which functions leave something for the collector
//   node tools/cost-ride.mjs look=time most=1800    and which take the time of the script (keep=FILE.json: the profile)
//   node tools/cost-ride.mjs draws=12               the heaviest picture on the way to each fence, and the 12 things
//                                                   with the most calls in it (the time of the script means nothing then),
//                                                   and the median, the highest and the share above 245 calls of the whole ride
//   leap=700 fps=60                                only samples of a long ride: ahead by so many milliseconds, uncounted, and then
//                                                   one picture as a player has it. Never count with a low fps alone: an eye that
//                                                   leaps is a cut for web/broadcast.ts, which then leaves out the picture of movements
//                                                   (some twenty calls), and the ride looks cheaper than it is.
//   shade=2 with leap                              the large shadow is drawn anew in every second counted picture. In a ride with leaps the
//                                                   leap always takes it, so that without this word the dearest pictures are never counted.
//                                                   Across the country it is drawn over a dozen pictures (web/sun-shadow.ts), four or five things in
//                                                   each: then every second counted picture has one such part in it.
//                                                   A picture over 2.6 M triangles keeps its list by triangles (`dear` in the file of out=).
//   Sites 200 to 207 are the courses across the country. One of them takes six minutes in the saddle.
import {readFileSync,writeFileSync} from 'node:fs'
import {root,serve,start} from './shoot/host.mjs'
const word=Object.fromEntries(process.argv.slice(2).map(a=>{const i=a.indexOf('=');return [a.slice(0,i),a.slice(i+1)]})),site=+(word.site??5),preset=+(word.preset??3),fps=+(word.fps??60)
const {vite,base}=await serve(t=>console.log(t),+(word.port??5397))
const {chromium}=await import('playwright')
const browser=await chromium.launch({executablePath:process.env.CHROME||'/opt/pw-browsers/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--use-angle=swiftshader','--enable-precise-memory-info','--js-flags=--expose-gc']})
const t0=Date.now(),[width,height]=(word.size??'1280x720').split('x').map(Number)
try{
 const c=await browser.newContext({viewport:{width,height}}),p=await c.newPage();p.setDefaultTimeout(400000)
 // A page that the machine has killed for its memory never answers again.
 p.on('crash',()=>{console.log('the page was killed, probably for lack of memory');process.exit(1)})
 p.on('pageerror',e=>console.log('PAGE '+(e.stack??e.message).slice(0,600)));p.on('console',m=>{if(m.type()==='log')console.log(((Date.now()-t0)/1000).toFixed(1)+' '+m.text());if(m.type()==='error'&&!/websocket|vite/i.test(m.text()))console.log('error '+m.text().slice(0,300))})
 await p.routeWebSocket(/./,()=>{})
 await p.addInitScript(q=>{localStorage.setItem('last-stride-first','1');localStorage.setItem('athens-04',JSON.stringify({quality:q}))},preset)
 await p.addInitScript(readFileSync(root+'/tools/cost/ride.js','utf8'))
 await p.addInitScript(()=>{window.blind=true})
 // Which file made a thing is only known if somebody listens before the game begins.
 if(word.draws)await p.route(u=>u.pathname==='/',async q=>{const got=await q.fetch(),text=await got.text();await q.fulfill({response:got,body:text.replace(/<script type="module" src="(?!\/@vite)/,'<script type="module" src="/tools/cost/origin.ts"></script>$&')})})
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
 const {rows:got,from,heavy,mean}=await p.evaluate(async([site,cam,who,setup,fps,most,draws,leap,shade])=>{
  const own=f=>performance.getEntriesByType('resource').map(e=>e.name).find(u=>u.split('?')[0].endsWith(f))??f
  const {app}=await import(own('/web/app/state.ts')),{input}=await import(own('/web/app/input.ts')),{pick}=await import(own('/web/app/pages/brief.ts')),{visit,coursesAt}=await import(own('/content/circuit.ts')),{trails}=await import(own('/content/country.ts')),{Rider,skills}=await import('/tools/riding/players.ts')
  const {action}=await import(own('/web/app/flow.ts'))
  window.app=app
  const rest=ms=>new Promise(r=>setTimeout(r,ms))
  let course=site>=200?trails[site-200]:visit(coursesAt(site)[3],site,0,true);if(setup)course=await(0,eval)('('+setup+')')(course,own)??course
  // The files of a far place come first, or the ride would wait for them and nothing would be counted.
  await (await import(own('/web/travel.ts'))).travel(course)
  pick(course,'circuit');await rest(300)
  for(let i=0;i<600&&document.getElementById('preparing');i++)await rest(100)
  // As for a player who looks at the course first: the ring stands and the clothes have come.
  for(let i=0;i<900&&!document.querySelector('.before.alive');i++)await rest(100)
  await rest(3000);window.hold();for(let i=0;i<6;i++){window.tick(1000/fps);await rest(5)}
  console.log('standing');const rows=[],r=app.view.r,seen=new Set(r.info.programs)
  const who_=p=>{const who=new Set();app.view.scene.traverse(o=>{for(const m of [o.material,o.customDepthMaterial,o.customDistanceMaterial].flat())if(m&&[...(r.properties.get(m).programs?.values()??[])].includes(p))who.add(o.name||o.parent?.name||m.name||m.type)});return (p.name||'')+' '+(who.size?[...who].slice(0,3).join(', '):'(a pass or gone) '+Object.keys(p.getUniforms().map).slice(0,8).join(' '))}
  // In what a late shader differs from the one that is most like it and was there before.
  const odd=p=>{const a=p.cacheKey.split(',');let best=1e9,said='';for(const q of seen){const b=q.cacheKey?.split(',');if(!b||b.length!==a.length)continue;const d=a.map((v,i)=>v===b[i]?'':i+': '+b[i].slice(0,60)+' > '+v.slice(0,60)).filter(Boolean);if(d.length&&d.length<best){best=d.length;said=d.join('; ')}}return '['+(best>12?'like no other':said)+']'}
  const line=at=>{const names=[];for(const q of r.info.programs)if(!seen.has(q)){names.push(who_(q)+(names.length<2?' '+odd(q):''))}for(const q of r.info.programs)seen.add(q);return {at,...window.book.close(),names}}
  window.book.close();let t=clock();action('start');rows.push({...line('start'),ms:clock()-t})
  // A place in the country takes longer than an arena until he sits in the saddle.
  for(let i=0;i<600&&app.screen!=='riding';i++){window.tick(1);await rest(100)}
  // What the rider of the test bench thinks about is not the game's time.
  let thought=0
  const read=input.read;let run,rider;input.read=m=>{if(app.run!==run){run=app.run;rider=new Rider(app.course,skills[who],1)}const from=clock();try{return rider.ride(app.run.s)}finally{thought+=clock()-from}}
  let looked=false
  // Who asks for the calls: by the name of the thing, or of the nearest group around it.
  const heavy=new Map(),mean=new Map();let tally
  if(draws){
   const {origin}=await import('/tools/cost/origin.ts')
   const draw=r.renderBufferDirect.bind(r),shadow=r.shadowMap.render.bind(r.shadowMap),named=o=>{for(let q=o;q;q=q.parent)if(q.name)return q.name;return o.material?.name||o.type};let dark=false
   r.shadowMap.render=(...a)=>{dark=true;try{shadow(...a)}finally{dark=false}}
   r.renderBufferDirect=(camera,scene,geometry,material,object,group)=>{
    const {calls,triangles}=r.info.render,had=r.info.programs.length;draw(camera,scene,geometry,material,object,group);
    if(looked&&r.info.programs.length>had)console.log('new shader in picture '+rows.length+' for '+named(object)+(dark?' (shadow)':'')+', '+origin(object).slice(0,3).join(' < ')+', '+material.type+' '+(material.name||'')+', count '+object.count+', target '+r.getRenderTarget()?.width);
    const c=r.info.render.calls-calls;if(!c||!tally)return
    const k=named(object)+', '+(origin(object)[0]??'?')+(dark?' (shadow)':''),t=tally.get(k)??[0,0];t[0]+=c;t[1]+=r.info.render.triangles-triangles;tally.set(k,t)
   }
  }
  window.gc?.()
  let after=0,from=0
  for(let n=0;n<most;n++){
   if(leap&&looked&&app.screen==='riding'){tally=undefined;app.lastDisplay=performance.now();window.tick(leap);window.book.close()
    if(shade&&n%shade===0)app.view.scene.traverse(o=>{if(o.name==='Distant shadow')if(o.userData.renew)o.userData.renew();else o.shadow.needsUpdate=true})}
   const heap=performance.memory.usedJSHeapSize,t=clock();app.cam=app.screen==='riding'&&!app.opening?cam:app.cam;app.lastDisplay=performance.now();thought=0;tally=draws?new Map():undefined;window.tick(1000/fps);const ms=clock()-t-thought
   const s=app.run?.s;rows.push({...line(n),ms,thought,heap:performance.memory.usedJSHeapSize-heap,tick:s?.[0],clock:s?.[26],fence:s?.[24],air:s?.[19],faults:s?.[9],screen:app.screen,opening:app.opening,wait:!!app.presentation})
   if(tally&&app.screen==='riding'&&s?.[0]>30){
    let calls=0,triangles=0,dim=0;for(const [k,[c,t]] of tally){calls+=c;triangles+=t;if(k.endsWith("(shadow)"))dim+=c;const m=mean.get(k)??[0,0];m[0]+=c;m[1]+=t;mean.set(k,m)}
    rows.at(-1).all=calls;rows.at(-1).allTriangles=triangles;rows.at(-1).shade=dim;rows.at(-1).at=[s[1],-s[2]].map(v=>Math.round(v));if(calls>245)rows.at(-1).list=[...tally].sort((a,b)=>b[1][0]-a[1][0]).slice(0,40).map(([k,v])=>[k,...v])
    if(triangles>2.6e6)rows.at(-1).dear=[...tally].sort((a,b)=>b[1][1]-a[1][1]).slice(0,40).map(([k,v])=>[k,...v])
    // The large shadow is drawn anew in one picture of eighty. That is no picture to judge a place by.
    const all=[...tally.values()].reduce((n,[c])=>n+c,0),own=[...tally].filter(([k])=>k.endsWith('(shadow)')).reduce((n,[,[c]])=>n+c,0),was=heavy.get(s[24]),least=Math.min(own,was?.least??own)
    if(!was||was.own>least*1.5||all>was.all&&own<=least*1.5)heavy.set(s[24],{all,own,least,triangles:[...tally.values()].reduce((n,[,t])=>n+t,0),at:[s[1],-s[2]].map(v=>Math.round(v)),list:[...tally].sort((a,b)=>b[1][0]-a[1][0]).slice(0,draws)})
   }
   // Pictures come here faster than any display would ask for them. The process that talks to
   // the driver falls behind, and then a hand-over waits for seconds, which is no stop of the game.
   if(n%10===9){const gl=r.getContext(),mark=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush();do await rest(0);while(gl.getSyncParameter(mark,gl.SYNC_STATUS)!==gl.SIGNALED);gl.deleteSync(mark)}
   if(app.run?.s[0]>30&&!looked){looked=true;await startLook();from=n}
   if(n%600===0)console.log('picture '+n+' tick '+s?.[0]+' '+app.screen)
   if(app.presentation)await rest(5)
   if(app.screen!=='riding'&&++after>fps*1.5)break
  }
  input.read=read;rows.from=from;return {rows,from,heavy:[...heavy],mean:[...mean]}
 },[site,+(word.view??0),word.who??'good',word.setup??'',fps,+(word.most??9000),+(word.draws??0),+(word.leap??0),+(word.shade??0)])
 if(look){
  // By function. What three does counts for the function of the game that asked for it.
  const sum=new Map(),of=f=>f.functionName+' '+f.url.replace(/^.*?\/(?=web\/|node_modules|content)/,'').replace(/\?.*/,'').replace(/node_modules.*\//,'')+':'+f.lineNumber,ours=f=>/\/(web|content)\//.test(f.url)
  const add=(f,by,n)=>{const k=(by&&by!==f?of(by)+'  >  ':'')+of(f);sum.set(k,(sum.get(k)??0)+n)}
  if(look==='heap'){const {profile}=await eye.send('HeapProfiler.stopSampling');const walk=(q,by)=>{const mine=ours(q.callFrame)?q.callFrame:by;add(q.callFrame,mine,q.selfSize/1024);for(const c of q.children)walk(c,mine)};walk(profile.head)}
  else{
   const {profile}=await eye.send('Profiler.stop');if(word.keep)writeFileSync(word.keep,JSON.stringify(profile))
   const by=new Map(profile.nodes.map(q=>[q.id,q])),up=new Map();for(const q of profile.nodes)for(const c of q.children??[])up.set(c,q)
   profile.samples.forEach((id,i)=>{let q=by.get(id);const f=q.callFrame;while(q&&!ours(q.callFrame))q=up.get(q.id);add(f,q?.callFrame,profile.timeDeltas[i]/1000)})
  }
  console.log('\nfor each picture, in '+(look==='heap'?'kB':'ms'));for(const [k,v] of [...sum].sort((a,b)=>b[1]-a[1]).slice(0,45))console.log((v/(got.length-from)).toFixed(3).padStart(9),k)
 }
 for(const [fence,q] of heavy)console.log(`\nto fence ${fence} at ${q.at}: ${q.all} calls, ${q.own} of them for shadows, ${(q.triangles/1e6).toFixed(2)} M triangles\n`+q.list.map(([k,[c,t]])=>`  ${String(c).padStart(4)} ${String(Math.round(t/1000)).padStart(5)} k  ${k}`).join('\n'))
 const told=got.filter(q=>q.all),mid=(f,p=.5)=>told.map(f).sort((a,b)=>a-b)[Math.min(told.length-1,Math.floor(told.length*p))]
 if(told.length){
  console.log(`\nthe whole ride, ${told.length} pictures: calls median ${mid(q=>q.all)}, 95 of 100 below ${mid(q=>q.all,.95)}, highest ${mid(q=>q.all,1)}; above 245 ${(100*told.filter(q=>q.all>245).length/told.length).toFixed(1)} %, above 200 ${(100*told.filter(q=>q.all>200).length/told.length).toFixed(1)} %; triangles median ${(mid(q=>q.allTriangles)/1e6).toFixed(2)} M, highest ${(mid(q=>q.allTriangles,1)/1e6).toFixed(2)} M; shadows median ${mid(q=>q.shade)}\n${(n=>`without the ${told.length-n.length} pictures that draw the large shadow anew: highest ${Math.max(...n.map(q=>q.all))}, above 245 ${(100*n.filter(q=>q.all>245).length/n.length).toFixed(1)} %, highest ${(Math.max(...n.map(q=>q.allTriangles))/1e6).toFixed(2)} M`)(told.filter((q,i)=>q.shade<=1.5*Math.min(...told.slice(Math.max(0,i-6),i+7).map(o=>o.shade))+4))}\nmean of each thing in a picture`)
  for(const [k,[c,t]] of mean.sort((a,b)=>b[1][0]-a[1][0]).slice(0,60))console.log(`  ${(c/told.length).toFixed(1).padStart(6)} ${String(Math.round(t/told.length/1000)).padStart(5)} k  ${k}`)
 }
 if(told.length)writeFileSync((word.out??'/tmp/ride.json').replace(/\.json$/,'')+'-things.txt',mean.map(([k,[c,t]])=>`${(c/told.length).toFixed(2)} ${Math.round(t/told.length)} ${k}`).join('\n'))
 {const q=told.filter(q=>q.dear).sort((a,b)=>b.allTriangles-a.allTriangles)[0];if(q)console.log(`\nmost triangles, tick ${q.tick} at ${q.at}: ${q.all} calls, ${(q.allTriangles/1e6).toFixed(2)} M\n`+q.dear.slice(0,30).map(([k,c,t])=>`  ${String(c).padStart(4)} ${String(Math.round(t/1000)).padStart(5)} k  ${k}`).join('\n'))}
 writeFileSync(word.out??'/tmp/ride.json',JSON.stringify(got))
 console.log(got.length+' pictures, last page '+got.at(-1).screen)
}catch(e){console.error(e.message);process.exitCode=1}
finally{await browser.close();await vite.close()}
process.exit()
