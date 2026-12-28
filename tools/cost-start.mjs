// WHAT TAKES THE TIME BEFORE THE MENU AND BEFORE A RIDE? Opens the real game with
// a card that draws nothing, once as far as the first page and once into a ride,
// and says for which files and for whose work the player waited. The seconds are
// those of this machine, the megabytes are those of everybody.
//
//   node tools/cost-start.mjs                     to the menu, then a ride in Paris
//   node tools/cost-start.mjs Rome --most=30
import {serve,start} from './shoot/host.mjs'
import {heldByCaller,take} from './shoot/lock.mjs'
import {quiet,named,ride} from './cost/quiet.mjs'
const args=process.argv.slice(2),value=(n,d)=>args.find(a=>a.startsWith('--'+n+'='))?.slice(n.length+3)??d,place=args.find(a=>!a.startsWith('--'))??'Paris',most=Number(value('most',22))
const free=heldByCaller()?()=>{}:await take(()=>console.error('waiting for the render lock')),trouble=new Set()
const {vite,base}=await serve(t=>trouble.add(t),5201),browser=await start()
try{
 const p=await browser.newPage({viewport:{width:1920,height:1080}});p.setDefaultTimeout(120000)
 p.on('pageerror',e=>trouble.add('PAGE '+e.message))
 await p.addInitScript(quiet);await p.addInitScript(()=>{performance.setResourceTimingBufferSize(9999);new MutationObserver((_,o)=>{if(document.querySelector('.home')){window.menu_=performance.now();o.disconnect()}}).observe(document,{childList:true,subtree:true})});await p.routeWebSocket(/./,()=>{})
 let files=[];p.on('response',async r=>{const u=new URL(r.url());if(/^\/(web|content|node_modules|@)/.test(u.pathname))return;const n=Number(r.headers()['content-length']??0);files.push([u.pathname.slice(1)||'index.html',n])})
 const c=await p.context().newCDPSession(p);await c.send('Profiler.enable');await c.send('Profiler.setSamplingInterval',{interval:1000})
 const tell=async(title,go)=>{
  files=[];await c.send('Profiler.start');const t=Date.now();await go();const took=Date.now()-t,{profile}=await c.send('Profiler.stop')
  const mb=files.reduce((n,f)=>n+f[1],0)/1e6,by=new Map();for(const [f,n] of files){const d=f.split('/')[0];by.set(d,(by.get(d)??0)+n/1e6)}
  const {own,all}=named(profile),list=(m,n)=>[...m].sort((a,b)=>b[1]-a[1]).filter(([w])=>!/^\((root|idle|program)\)/.test(w)).slice(0,n).map(([w,t])=>'  '+(t/1000).toFixed(2).padStart(6)+' s  '+w).join('\n')
  const busy=[...own].filter(([w])=>!/^\((idle|program)\)/.test(w)).reduce((n,q)=>n+q[1],0)
  console.log(`\n${title}: ${(took/1000).toFixed(1)} s, of it ${(busy/1000).toFixed(1)} s of script, ${files.length} files, ${mb.toFixed(1)} MB\n${[...by].sort((a,b)=>b[1]-a[1]).slice(0,14).map(([d,n])=>d+' '+n.toFixed(1)).join(', ')}\nOwn time\n${list(own,most)}\nWith all it calls\n${list(new Map([...all].filter(([w])=>/web\/|content\//.test(w))),most*2)}`)
  return files
 }
 const toMenu=await tell('To the menu',async()=>{await p.goto(base+'index.html?graphics=gl&menu');await p.waitForSelector('body:not(.coming) .home')})
 await p.waitForTimeout(3000)
 // The riders and the guests come behind the menu (web/view/ring-files.ts), so not all of these were waited for.
 const [menu,came]=await p.evaluate(()=>[menu_,performance.getEntriesByType('resource').filter(e=>e.responseEnd<menu_).map(e=>new URL(e.name).pathname.slice(1))]),had=new Set(came),waited=toMenu.filter(([f])=>had.has(f))
 console.log(`\nThe menu itself stood after ${(menu/1000).toFixed(1)} s, with ${waited.length} files and ${(waited.reduce((n,f)=>n+f[1],0)/1e6).toFixed(1)} MB. The others came behind it.`)
 await tell('Into the ride, with the walk-in',()=>p.evaluate(ride,[place,3]))
 console.log(`\nFrom the button to the first picture of the place: ${((await p.evaluate(()=>window.seen_??0))/1000).toFixed(1)} s. Longest pictures: ${(await p.evaluate(()=>window.frames_.map(f=>Math.round(f[1])).sort((a,b)=>b-a).slice(0,6))).join(', ')} ms`)
}catch(e){console.error(e.message);process.exitCode=1}
finally{await browser.close();await vite.close();await free()}
for(const t of trouble)console.log('! '+t.split('\n')[0])
process.exit()
