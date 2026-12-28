// ONE MORE GO. How long from the key to the first picture of the same course again?
// The real game with a card that draws nothing: a ride begins, and is begun again
// twice, then the jump-off or another class in the same ring, and back. Seconds of this machine.
//   node tools/cost-again.mjs [Paris] [--most=20] [--out=profile.json]
import {writeFileSync} from 'node:fs'
import {serve,start} from './shoot/host.mjs'
import {heldByCaller,take} from './shoot/lock.mjs'
import {quiet,named,ride} from './cost/quiet.mjs'
const args=process.argv.slice(2),place=args.find(a=>!a.startsWith('--'))??'Paris',most=Number(args.find(a=>a.startsWith('--most='))?.slice(7)??20)
const free=heldByCaller()?()=>{}:await take(()=>console.error('waiting for the render lock')),out=args.find(a=>a.startsWith('--out='))?.slice(6),trouble=new Set()
const {vite,base}=await serve(t=>trouble.add(t),5204),browser=await start()
try{
 const p=await browser.newPage({viewport:{width:1920,height:1080}});p.setDefaultTimeout(110000);p.on('pageerror',e=>trouble.add('PAGE '+e.message))
 await p.addInitScript(quiet);await p.routeWebSocket(/./,()=>{})
 await p.goto(base+'index.html?graphics=gl&menu');await p.waitForSelector('body:not(.coming) .home');await p.evaluate(ride,[place,3]);await p.waitForTimeout(4000)
 const c=await p.context().newCDPSession(p);await c.send('Profiler.enable');await c.send('Profiler.setSamplingInterval',{interval:200});await c.send('Profiler.start')
 for(const way of ['the same','the same','another course of the show','and back']){
  console.log(way.padEnd(28),JSON.stringify(await p.evaluate(async([way,place])=>{
   const {begin}=await import('/web/app/ride/ride.ts'),app=window.app_,{stops,coursesAt,visit}=await import('/content/circuit.ts'),site=stops.findIndex(s=>s.city.toLowerCase().includes(place.toLowerCase())),old=window.frames_.length,had=window.shaders_,k=way==='another course of the show'?1:way==='and back'?0:-1;if(k>=0)app.course=visit(coursesAt(site)[k],site,0,stops[site].sand,false,false)
   const t=performance.now();begin(true);const called=performance.now()-t
   while(app.startWait||app.presentation)await new Promise(r=>setTimeout(r,2))
   const ready=performance.now()-t;await new Promise(r=>setTimeout(r,1500))
   return {'new shaders':window.shaders_-had,'call ms':Math.round(called),'ready ms':Math.round(ready),'longest pictures ms':window.frames_.slice(old).map(f=>Math.round(f[1])).sort((a,b)=>b-a).slice(0,5)}
  },[way,place])))
 }
 const {profile}=await c.send('Profiler.stop');if(out)writeFileSync(out,JSON.stringify(profile));const {own,all}=named(profile),list=m=>[...m].sort((a,b)=>b[1]-a[1]).filter(([w])=>!/^\((root|idle|program)\)/.test(w)).slice(0,most).map(([w,t])=>'  '+t.toFixed(0).padStart(6)+' ms  '+w).join('\n')
 console.log('Own time\n'+list(own)+'\nWith all it calls\n'+list(new Map([...all].filter(([w])=>/web\/|content\//.test(w)))))
}catch(e){console.error(e.message);process.exitCode=1}
finally{await browser.close();await vite.close();await free()}
for(const t of trouble)console.log('! '+t.split('\n')[0])
process.exit()
