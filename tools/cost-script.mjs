// HOW LONG DOES THE GAME THINK FOR ONE PICTURE? The real game rides, with a card
// that draws nothing, and every picture is timed: riding, poses, sound, display
// and all that three.js does before the card has its orders. What the card and
// its driver need comes on top. Seconds are those of this machine, so compare
// before with after and never with a player's computer.
//
//   node tools/cost-script.mjs                          Paris on Cinematic
//   node tools/cost-script.mjs Rome --preset=balanced
//   node tools/cost-script.mjs --seconds=40 --most=40   longer, and more lines
//   node tools/cost-script.mjs --json=before.json       keep the numbers
//   node tools/cost-script.mjs --who=toArray,normalize  who calls these, and how much of their time is whose
import {writeFileSync} from 'node:fs'
import {serve,start} from './shoot/host.mjs'
import {heldByCaller,take} from './shoot/lock.mjs'
const args=process.argv.slice(2),value=(n,d)=>args.find(a=>a.startsWith('--'+n+'='))?.slice(n.length+3)??d,place=args.find(a=>!a.startsWith('--'))??'Paris'
const quality=['auto','performance','balanced','cinematic'].indexOf(value('preset','cinematic')),seconds=Number(value('seconds',20)),most=Number(value('most',25))
if(quality<0)throw Error('Unknown preset')
const free=heldByCaller()?()=>{}:await take(()=>console.error('waiting for the render lock')),trouble=new Set()
const {vite,base}=await serve(t=>trouble.add(t),5199),browser=await start()
// Runs before the game. Shaders and pictures are real, drawing is not.
function quiet(){
 const P=WebGL2RenderingContext.prototype,ask=P.getParameter
 for(const n of ['drawArrays','drawElements','drawRangeElements','drawArraysInstanced','drawElementsInstanced','clear','clearBufferfv','clearBufferiv','clearBufferuiv','clearBufferfi','blitFramebuffer','generateMipmap'])P[n]=()=>{}
 P.getParameter=function(k){return k===0x9246?'ANGLE (Counting card)':ask.call(this,k)}
 const ext=P.getExtension;P.getExtension=function(n){const e=ext.call(this,n);if(e&&/multi_draw/.test(n))for(const k in e)if(typeof e[k]==='function')e[k]=()=>{};return e}
 const real=requestAnimationFrame.bind(window),frames=window.frames_=[]
 window.requestAnimationFrame=f=>real(t=>{const a=performance.now();try{f(t)}finally{frames.push([a,performance.now()-a,t])}})
}
try{
 const p=await browser.newPage({viewport:{width:1920,height:1080}});p.setDefaultTimeout(180000)
 p.on('pageerror',e=>trouble.add('PAGE '+e.message));p.on('console',m=>{if(m.type()==='error')trouble.add(m.text().slice(0,300))})
 await p.addInitScript(quiet)
 await p.routeWebSocket(/./,()=>{})
 await p.goto(base+'index.html?graphics=gl&menu');await p.waitForSelector('.home')
 const city=await p.evaluate(async([place,quality])=>{
  const [{app},{begin},{goHome},{stops,coursesAt,visit}]=await Promise.all(['/web/app/state.ts','/web/app/ride/ride.ts','/web/app/pages/home.ts','/content/circuit.ts'].map(f=>import(f)))
  const site=stops.findIndex(s=>s.city.toLowerCase().includes(place.toLowerCase()));if(site<0)throw Error('No place is called '+place)
  Object.assign(app.cfg,{quality,help:0,render:1,fps:0,reduced:false,mute:false,hud:0});app.audio.set(app.cfg)
  Object.assign(app,{lessonAt:-1,round:undefined,rehearsal:true,withGhost:false,wide:false,planned:undefined,rideStart:0,horse:0,course:visit(coursesAt(site)[0],site,0,stops[site].sand,false,false)})
  goHome();const old=app.run;begin();window.app_=app
  const until=performance.now()+120000,next=()=>new Promise(r=>setTimeout(r,30))
  while(app.run===old||app.screen!=='riding'||app.startWait||app.presentation||app.opening){
   if(performance.now()>until)throw Error('The ride does not begin: '+app.screen)
   if(app.screen==='pause')(await import('/web/app/flow.ts')).action('continue')
   await next()
  }
  return stops[site].city
 },[place,quality])
 const c=await p.context().newCDPSession(p);await c.send('Profiler.enable');await c.send('Profiler.setSamplingInterval',{interval:250})
 // Setting off. Guided, he needs one word and then goes by himself.
 const go=setInterval(()=>p.evaluate(()=>{const a=window.app_;if(a.screen==='pause')document.querySelector('[data-act=continue]')?.click();else if(a.run.s[4]<2)for(const type of ['keydown','keyup'])dispatchEvent(new KeyboardEvent(type,{code:a.cfg.bindings.up,bubbles:true}))}).catch(()=>{}),700)
 await p.waitForTimeout(3000)
 await p.evaluate(()=>{window.frames_.length=0;window.ticks_=window.app_.run.s[0]})
 const born=(await (async()=>{await c.send('Performance.enable');return (await c.send('Performance.getMetrics')).metrics})()).find(m=>m.name==='NavigationStart').value
 await c.send('Profiler.start');await p.waitForTimeout(seconds*1000)
 const {profile}=await c.send('Profiler.stop');clearInterval(go)
 const {frames,screen,ticks,jumps}=await p.evaluate(()=>({frames:window.frames_,screen:window.app_.screen,ticks:window.app_.run.s[0]-window.ticks_,jumps:window.app_.run.s[24]}))
 // A frame can hold several callbacks. Those with the same time belong together.
 const beats=[];let was;for(const [at,ms,t] of frames){if(t!==was)beats.push({at,ms,to:at+ms});else{const b=beats.at(-1);b.ms+=ms;b.to=at+ms}was=t}
 const line=beats.map(b=>b.ms).sort((a,b)=>a-b),q=x=>+line[Math.min(line.length-1,Math.floor(line.length*x))].toFixed(2),mid=q(.5)
 const n=beats.length,sum={place:city,preset:value('preset','cinematic'),pictures:n,screen,ridden:+(ticks/120).toFixed(1),fence:jumps,ms:{middle:mid,slow:q(.95),slowest:q(.99),worst:q(1)},over:line.filter(b=>b>8).length}
 // Own time by function, and time with all that it calls. Pictures that took
 // more than twice the usual are stops and are told apart from the rest.
 const node=new Map(profile.nodes.map(k=>[k.id,k])),up=new Map();for(const k of profile.nodes)for(const j of k.children??[])up.set(j,k.id)
 const name=k=>{const f=k.callFrame,u=f.url.replace(/^.*?127\.0\.0\.1:\d+\//,'').replace(/\?.*/,'').replace(/^node_modules\/\.vite[^/]*\/deps\//,'');return u?u+' '+(f.functionName||'(no name)')+':'+(f.lineNumber+1):f.functionName}
 // For a function of three.js that everybody uses: the nearest file of the game above it.
 const asked=(value('who')??'').split(',').filter(Boolean),callers=new Map(asked.map(w=>[w,new Map()]))
 const add=(m,k,t)=>m.set(k,(m.get(k)??0)+t),own=new Map(),all=new Map(),files=new Map(),usual=beats.filter(b=>b.ms<=2*mid).length
 let clock=profile.startTime/1000-born*1000,j_=0
 profile.samples.forEach((id,i)=>{
  clock+=profile.timeDeltas[i]/1000;const t=(profile.timeDeltas[i+1]??0)/1000;while(j_<n-1&&beats[j_].to<clock)j_++
  const b=beats[j_];if(clock<b.at||clock>b.to)return
  const me=name(node.get(id)),stop=b.ms>2*mid,A=stop?b.all??=new Map():all
  if(!stop){add(own,me,t);add(files,me.split(' ')[0],t)}
  if(!stop&&asked.length){const line=[];for(let j=id;j;j=up.get(j))line.push(name(node.get(j)));for(const w of asked){const at=line.findLastIndex(l=>l.replace(/:\d+$/,'').endsWith(w));if(at>=0)add(callers.get(w),line.slice(at+1).filter(l=>l.startsWith('web/')).slice(0,3).join(' < ')||'three alone',t)}}
  const seen=new Set();for(let j=id;j;j=up.get(j)){const w=name(node.get(j));if(!seen.has(w)){seen.add(w);add(A,w,t)}}})
 const top=(m,k=most)=>[...m].sort((a,b)=>b[1]-a[1]).slice(0,k).map(([w,t])=>[w,+(t/usual).toFixed(3)])
 // Of a stop only what lies deep: a caller that is nearly all its callee says nothing.
 const stops=beats.filter(b=>b.all).sort((a,b)=>b.ms-a.ms).slice(0,Number(value('stops',6))).map(b=>({after:+((b.at-beats[0].at)/1000).toFixed(1),ms:Math.round(b.ms),in:[...b.all].filter(([w])=>!/^\(root|^ |loop\.ts/.test(w)).sort((a,b)=>b[1]-a[1]).slice(0,30).filter(([w])=>/web\/|^get|^tex|^buffer|^\(garb|Pixels/.test(w)).slice(0,9).map(([w,t])=>w+' '+Math.round(t))}))
 Object.assign(sum,{usual,files:top(files),own:top(own),all:top(all,most*2),stops})
 console.log(`${city}, ${sum.preset}: ${n} pictures in ${seconds} s, ${sum.ridden} s ridden, at fence ${jumps}, page ${screen}\nScript for one picture: middle ${sum.ms.middle} ms, 95 of 100 under ${sum.ms.slow}, 99 under ${sum.ms.slowest}, worst ${sum.ms.worst}. ${sum.over} over 8 ms.`)
 for(const b of stops)console.log('  stop of '+b.ms+' ms after '+b.after+' s: '+b.in.join(', '))
 for(const [w,m] of callers){console.log('\nWho calls '+w+', ms in a usual picture');for(const [l,t] of top(m,10))console.log('  '+t.toFixed(3).padStart(7)+'  '+l)}
 for(const [title,list] of [['By file, own time',sum.files],['By function, own time',sum.own],['With all it calls',sum.all]]){console.log('\n'+title+', ms in a usual picture');for(const [w,t] of list)console.log('  '+t.toFixed(3).padStart(7)+'  '+w)}
 if(value('json'))writeFileSync(value('json'),JSON.stringify(sum,null,1))
}catch(e){console.error(e.message);process.exitCode=1}
finally{await browser.close();await vite.close();await free()}
for(const t of trouble)console.log('! '+t.split('\n')[0])
process.exit()
