// WHAT DOES THE GAME THROW AWAY WHILE IT RIDES? Script asks for memory in small pieces, drops them, and now and then the
// browser stands still to collect them. This names who asks for how much in one picture, also for what was collected since.
//
//   node tools/cost-garbage.mjs Burghley --seconds=12 --preset=cinematic --most=30
import {serve,start} from './shoot/host.mjs'
import {heldByCaller,take} from './shoot/lock.mjs'
import {nameOf,quiet,ride} from './cost/quiet.mjs'
const args=process.argv.slice(2),value=(n,d)=>args.find(a=>a.startsWith('--'+n+'='))?.slice(n.length+3)??d,place=args.find(a=>!a.startsWith('--'))??'Paris'
const quality=['auto','performance','balanced','cinematic'].indexOf(value('preset','cinematic')),seconds=Number(value('seconds',12)),most=Number(value('most',30))
if(quality<0)throw Error('Unknown preset')
const free=heldByCaller()?()=>{}:await take(()=>console.error('waiting for the render lock')),{vite,base}=await serve(()=>{},5227),browser=await start()
try{
 const p=await browser.newPage({viewport:{width:1920,height:1080}});p.setDefaultTimeout(180000)
 await p.addInitScript(quiet);await p.routeWebSocket(/./,()=>{});await p.goto(base+'index.html?graphics=gl&menu');await p.waitForSelector('body:not(.coming) .home')
 const city=await p.evaluate(ride,[place,quality]),c=await p.context().newCDPSession(p);await c.send('HeapProfiler.enable')
 const go=setInterval(()=>p.evaluate(()=>{const a=window.app_;if(a.screen==='pause')document.querySelector('[data-act=continue]')?.click();else if(a.run.s[4]<2)for(const type of ['keydown','keyup'])dispatchEvent(new KeyboardEvent(type,{code:a.cfg.bindings.up,bubbles:true}))}).catch(()=>{}),700)
 await p.waitForTimeout(6000);await p.evaluate(()=>{window.frames_.length=0})
 await c.send('HeapProfiler.startSampling',{samplingInterval:8192,includeObjectsCollectedByMajorGC:true,includeObjectsCollectedByMinorGC:true})
 await p.waitForTimeout(seconds*1000);const {profile}=await c.send('HeapProfiler.stopSampling');clearInterval(go)
 const pictures=await p.evaluate(()=>new Set(window.frames_.map(f=>f[2])).size),own=new Map(),all=new Map(),add=(m,k,v)=>m.set(k,(m.get(k)??0)+v);let sum=0
 const walk=(n,above)=>{const me=nameOf({callFrame:n.callFrame}),line=above.includes(me)?above:[...above,me];sum+=n.selfSize;add(own,me,n.selfSize);for(const w of line)add(all,w,n.selfSize);for(const k of n.children)walk(k,line)}
 walk(profile.head,[])
 const list=m=>[...m].sort((a,b)=>b[1]-a[1]).slice(0,most).map(([w,b])=>(b/pictures/1024).toFixed(2).padStart(8)+'  '+w).join('\n')
 console.log(`${city}: ${pictures} pictures, ${(sum/pictures/1024).toFixed(1)} KB in each, ${(sum/seconds/1048576).toFixed(1)} MB a second\nIts own, KB in a picture:\n${list(own)}\nWith all that it calls:\n${list(all)}`)
}finally{await browser.close();await vite.close();free()}
process.exit()
