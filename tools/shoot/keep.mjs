// The browser that stays open. quick.mjs starts it when it is needed and talks
// to it over a socket, so nobody has to run this by hand.
//   node tools/shoot/keep.mjs          run it in this terminal and watch it
//   node tools/shoot/quick.mjs --stop  end it
// It serves the files of its own checkout and needs no other server. It ends
// by itself after half an hour without work.
import {connect,createServer} from 'node:net'
import {createHash} from 'node:crypto'
import {mkdirSync,readFileSync,readdirSync,statSync,unlinkSync,writeFileSync} from 'node:fs'
import {totalmem} from 'node:os'
import {dirname,join,relative} from 'node:path'
import {pathToFileURL} from 'node:url'
import {keptPage,root,serve as openServer,start} from './host.mjs'
import {parse} from './views.mjs'
import {take} from './lock.mjs'
export const socket='/tmp/last-stride-shoot-'+createHash('sha1').update(root).digest('hex').slice(0,10)+'.sock'
const idle=Number(process.env.IDLE||30)*60000
const own=['keep.mjs','host.mjs','views.mjs','lock.mjs','keeper.js'].map(n=>join(root,'tools/shoot',n))
const born=Date.now()
const touched=(file,since)=>{try{return statSync(file).ctimeMs>=since}catch{return true}}
// Older than the files it runs from: the client starts a new one.
const outdated=()=>own.some(f=>touched(f,born))

let vite,browser,kept,frame,since=0,base=process.env.BASE,say=()=>{},listing=new Set()
const assets=new Map()
const files=(dir,out=[])=>{for(const e of readdirSync(join(root,dir),{withFileTypes:true}))e.isDirectory()?files(join(dir,e.name),out):out.push(join(root,dir,e.name));return out}
const sources=()=>[...files('web'),...files('content')]
async function serve(){
 if(!base)({vite,base}=await openServer((text,wrong)=>say(text,wrong)))
}
const graph=()=>vite?.environments?.client?.moduleGraph??vite?.moduleGraph
const loaded=()=>vite?[...graph().fileToModulesMap.keys()].filter(f=>f.startsWith(root)&&!f.includes('node_modules')):sources()
// Patterns such as ./*/feature.ts pick up a file that nobody imports by name.
const picked=file=>{
 for(const f of loaded()){
  if(!/\.ts$/.test(f))continue
  let text='';try{text=readFileSync(f,'utf8')}catch{}
  if(!text.includes('import.meta.glob'))continue
  for(const [,q] of text.matchAll(/import\.meta\.glob[^(]*\(\s*\[?\s*['"`]([^'"`]+)/g)){
   const full=q.startsWith('/')?join(root,q):join(dirname(f),q)
   if(new RegExp('^'+full.replace(/[.+^${}()|[\]\\]/g,'\\$&').replace(/\*\*\//g,'(.*/)?').replace(/(?<!\))\*/g,'[^/]*')+'$').test(file))return true
  }
 }
}
function changes(){
 const at=sources(),fresh=at.filter(f=>!listing.has(f)&&picked(f))
 const list=[...new Set([...loaded().filter(f=>touched(f,since)),...[...assets.values()].filter(f=>touched(f,since)),...fresh])]
 return {list,at,added:fresh.length>0}
}
async function game(){
 await serve()
 if(!browser?.isConnected()){browser=await start();kept=frame=undefined}
 if(kept?.page.isClosed()||kept&&await kept.page.evaluate(()=>window.keeper.lost()).catch(()=>true)){await kept.page.close().catch(()=>{});kept=frame=undefined}
 const {list,at,added}=changes(),names=list.map(f=>relative(root,f))
 if(frame&&!list.length)return 'page kept'
 if(added)graph()?.invalidateAll()
 else for(const f of list)graph()?.onFileChange(f)
 if(!vite&&list.length)await new Promise(r=>setTimeout(r,400)) // Its own watcher needs a moment.
 const why=frame?'page loaded again: '+names.slice(0,3).join(', ')+(names.length>3?' and '+(names.length-3)+' more':'')+' changed':kept?'page loaded again after the error':'browser opened'
 frame=undefined;listing=new Set(at);since=Date.now();assets.clear()
 if(!kept){
  kept=await keptPage(browser,base,{width:1280,height:720},(text,wrong)=>say(text,wrong))
  kept.page.on('request',r=>{try{const u=new URL(r.url()),path=decodeURIComponent(u.pathname);if(!u.href.startsWith(base)||/^\/(node_modules|@)/.test(path)||/\.(ts|html)$/.test(path))return;for(const f of [join(root,'public',path),join(root,path)])try{statSync(f);assets.set(path,f);break}catch{}}catch{}})
 }
 frame=await kept.load()
 return why
}
const quietly=(p,ms)=>{let t;return Promise.race([p,new Promise((_,no)=>{t=setTimeout(()=>no(Error('no picture after '+ms/1000+' s')),ms)})]).finally(()=>clearTimeout(t))}
let turn=Promise.resolve(),last=Date.now(),busy=0
async function work(job,tell){
 busy++
 let wrong=0
 // Others may take their turn between two views.
 try{for(const v of job.views)wrong+=await one(v,job,tell)}finally{busy--;last=Date.now()}
 return wrong
}
async function one(v,job,tell){
 // Take the machine first and our own turn after it. The other way round, a
 // caller inside flock could wait for one who waits for that same flock.
 const free=job.locked?()=>{}:await take(()=>tell({log:'waiting for the render lock'}))
 const mine=turn;let done;turn=new Promise(r=>{done=r});await mine
 let wrong=0;const t0=Date.now()
 try{
  say=(log,error)=>{if(error)wrong++;tell({log})}
  const {name,o}=parse(v),{W,H,...way}=job.way
  const how=await game()
  await kept.page.setViewportSize({width:W,height:H})
  await frame.waitForFunction(([w,h])=>innerWidth===w&&innerHeight===h,[W,H])
  // A view with the name `none` only opens the page for what ASK does there.
  if(name==='none'&&job.ask)tell({log:how})
  else{
   const {png,...info}=await quietly(frame.evaluate(([o,way])=>window.shoot(o,way),[o,way]),900000)
   mkdirSync(job.out,{recursive:true});writeFileSync(join(job.out,name+'.png'),Buffer.from(png,'base64'))
   tell({log:name+' '+JSON.stringify(info)+' · '+((Date.now()-t0)/1000).toFixed(1)+' s · '+how})
  }
  if(job.ask)tell({log:JSON.stringify(await frame.evaluate(job.ask))})
 }catch(e){
  wrong++;tell({log:'FAILED '+v+': '+String(e?.message??e).split('\n').filter(l=>!/^\s+at (eval|UtilityScript|new Promise|<anonymous>)/.test(l)).slice(0,12).join('\n')})
  // The next picture starts from a clean page, unless only the words were wrong.
  if(!/No part of the frame|does not see that part|no jump ahead|no such flock|not a view/.test(String(e)))frame=undefined
  if(/no picture after|closed|crashed/i.test(String(e))){await browser?.close().catch(()=>{});browser=kept=undefined}
 }finally{
  // Start afresh before the machine runs out of memory.
  if(weight()>Math.max(7e9,totalmem()*.62)){await browser?.close().catch(()=>{});browser=kept=frame=undefined}
  say=()=>{};done();await free()
 }
 return wrong
}
// The memory of the browser with all its helpers, in bytes.
function weight(){
 const list=readdirSync('/proc').filter(n=>/^\d+$/.test(n)).map(n=>{try{const [name,...f]=readFileSync(`/proc/${n}/stat`,'utf8').replace(/^\d+ \(/,'').split(/\) (?=\S )/);return {pid:+n,parent:+f[0].split(' ')[1],size:+f[0].split(' ')[21]*4096}}catch{}}).filter(Boolean)
 const mine=new Set([process.pid]);let n=0
 for(let more=true;more;){more=false;for(const q of list)if(!mine.has(q.pid)&&mine.has(q.parent)){mine.add(q.pid);n+=q.size;more=true}}
 return n
}
async function end(){try{unlinkSync(socket)}catch{};await browser?.close().catch(()=>{});await vite?.close().catch(()=>{});process.exit(0)}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 // Only one for each checkout.
 const live=await new Promise(r=>{const c=connect(socket,()=>{c.destroy();r(true)});c.on('error',()=>r(false))})
 if(live){console.log('It is running already.');process.exit(0)}
 try{unlinkSync(socket)}catch{}
 const server=createServer(c=>{
  let text='';c.on('error',()=>{})
  const tell=m=>{if(m.log)console.log(m.log);if(!c.destroyed)c.write(JSON.stringify(m)+'\n')}
  c.on('data',async d=>{
   text+=d;let i
   while((i=text.indexOf('\n'))>=0){
    const job=JSON.parse(text.slice(0,i));text=text.slice(i+1)
    if(job.stop||outdated()&&!busy){c.end(JSON.stringify({gone:true})+'\n');server.close();return void end()}
    const wrong=await work(job,tell).catch(e=>{tell({log:'FAILED '+e.message});return 1})
    c.end(JSON.stringify({done:true,wrong})+'\n')
   }
  })
 })
 server.listen(socket,()=>console.log('Ready at '+socket+' for '+root))
 setInterval(()=>{if(!busy&&Date.now()-last>idle)void end()},30000)
 process.on('SIGTERM',()=>void end());process.on('SIGINT',()=>void end())
}
