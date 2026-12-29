// Opens every scene of the yard in the real game, one after another in one page, draws a small
// picture of each and fails if anything is broken in one: an error on the page, a shader that
// cannot be made, a warning of the graphics driver, or a horse whose body is not in the picture.
//   flock /tmp/render.lock node tools/yard/scenes.mjs OUT-DIR [scene ...]
// Without names all scenes are opened. Names and ways in stand in scenes-page.ts. BASE is a server
// that already runs (take a fresh one after editing); without it one is started here and stopped.
// PAGES (1) is how many of them work side by side. W, H (640, 360), Q (3), LOG=1 says where the time goes. BREAK=1 spoils the coat on purpose, and then the check has to fail.
import {chromium} from 'playwright'
import {spawn} from 'node:child_process'
import {mkdirSync,writeFileSync} from 'node:fs'
const [out='/tmp/yard-scenes',...only]=process.argv.slice(2),W=Number(process.env.W||640),H=Number(process.env.H||360),port=5399;mkdirSync(out,{recursive:true})
let base=process.env.BASE,server
if(!base){
 base=`http://127.0.0.1:${port}/`;server=spawn('npx',['vite','--port',String(port),'--strictPort','--host','127.0.0.1'],{stdio:'ignore',detached:true})
 for(let i=0;;i++){if(await fetch(base).then(r=>r.ok,()=>false))break;if(i>100)throw Error('No server');await new Promise(r=>setTimeout(r,200))}
}
// What the browser says of itself and not of the game.
const idle=/GPU stall|\[vite\]|parallel_shader|favicon|AudioContext|willReadFrequently/
const began=Date.now(),wrong=[],shots=[],pages=Math.max(1,Number(process.env.PAGES||1)),browsers=[];let names
// One page takes every scene that is its turn. With PAGES more of them work side by side, each in a browser of its own.
async function walk(share){
 const browser=await chromium.launch({env:{...process.env,SWIFTSHADER_THREADS:process.env.THREADS||String(Math.max(1,Math.round(4/pages)))},executablePath:process.env.CHROME||'/opt/pw-browsers/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--use-angle=swiftshader']})
 browsers.push(browser);let faults=[]
 const p=await (await browser.newContext({viewport:{width:W,height:H}})).newPage();p.setDefaultTimeout(240000)
 p.on('pageerror',e=>faults.push('page: '+(e.stack??e.message).slice(0,500)))
 p.on('console',m=>{if(['error','warning'].includes(m.type())&&!idle.test(m.text()))faults.push(m.type()+': '+m.text().slice(0,900))})
 await p.routeWebSocket(/./,()=>{})
 if(process.env.BREAK)await p.route('**/web/yard/barn/coat.ts*',async r=>{const q=await r.fetch(),t=await q.text();await r.fulfill({response:q,body:t.replace('float dh_(vec3 p){','float dh_(vec3 p){p+=notThere_;')})})
 await p.addInitScript(q=>{
  performance.setResourceTimingBufferSize(6000);localStorage.setItem('last-stride-first','1');localStorage.setItem('athens-04',JSON.stringify({quality:q}))
  const real=requestAnimationFrame.bind(window),clock=performance.now.bind(performance);let mine=0,held=false,queue=[]
  performance.now=()=>held?mine:clock();window.requestAnimationFrame=f=>{if(!held)return real(f);queue.push(f);return queue.length}
  // The clock is held here, and the answer of the second core would never come: the page does that work itself.
  const Core=Worker;window.Worker=class extends Core{constructor(url,o){if(String(url).includes('second-core'))throw Error('No second core here');super(url,o)}}
  window.hold=()=>{mine=clock();held=true};window.tick=ms=>{mine+=ms;const q=queue;queue=[];for(const f of q)f(mine)}
 },Number(process.env.Q||3))
 await p.goto(base);await p.waitForSelector('body:not(.coming) .home')
 await p.evaluate(async()=>{window.Q=await import('/tools/yard/scenes-page.ts');Q.listen();Q.act('career')})
 if(await p.locator('#horsename').count())await p.locator('#horsename').fill('Bright Harbour')
 await p.evaluate(()=>{Q.act('c-look3');Q.act('c-found');Q.founded();Q.act('back');hold()});await p.waitForTimeout(150)
 const all=await p.evaluate(()=>Object.keys(Q.scenes)),asked=only.length?all.filter(n=>only.includes(n)):all;names=all
 for(const n of only)if(!all.includes(n))throw Error('No scene '+n+'. There are '+all.join(', '))
 // What belongs together stays on one page: the work in the box is one, and every other scene is one of its own.
 const heaps=[asked.filter(n=>/^(door|groom)/.test(n)),asked.filter(n=>/^(feed|treat|lead)$/.test(n)),...asked.filter(n=>!/^(door|groom|feed|treat|lead)/.test(n)).map(n=>[n])].filter(h=>h.length),turns=Array.from({length:pages},()=>[])
 for(const h of heaps)turns.reduce((a,b)=>b.length<a.length?b:a).push(...h)
 const list=pages>1?all.filter(n=>turns[share].includes(n)):asked;if(!list.length)return
 // Where a scene goes on in the one before it, that one is opened first and not judged.
 const goesOn={treat:['feed']},need=new Set(list);for(const n of list){for(const q of goesOn[n]??(/^groom-/.test(n)?['groom']:[]))need.add(q);if(n==='groom'||n.startsWith('groom-'))need.add('door')}
 for(const n of all.filter(q=>need.has(q))){
  const t=Date.now();faults=[];let found=[],lit=[0,0]
  try{
   await p.evaluate(n=>Q.scenes[n].open(),n)
   for(let i=0;;i++){if(await p.evaluate(n=>{tick(4);return Q.scenes[n].up()},n))break;if(Date.now()-t>200000)throw Error('It does not come to light in 200 s');await p.waitForTimeout(40)}
   // The pointer is over him before anybody asks where he is, as it is when a player begins.
   await p.mouse.move(W/2-3,H/2);await p.mouse.move(W/2,H/2);const light=Date.now()
   const s=await p.evaluate(n=>{const s=Q.scenes[n];Q.goes(s.first??.6);return {runs:s.runs??0,hand:s.hand?.(),to:s.to?.()}},n),at=Date.now()
   await p.evaluate(()=>Q.keepShaders())
   if(s.hand){const [x,y,down]=s.hand;await p.mouse.move(x*W,y*H);await p.evaluate(()=>Q.goes(.1));if(down)await p.mouse.down()}
   for(let i=1;i<=4&&s.runs;i++){if(s.to)await p.mouse.move((s.hand[0]+(s.to[0]-s.hand[0])*i/4)*W,(s.hand[1]+(s.to[1]-s.hand[1])*i/4)*H);await p.evaluate(sec=>Q.goes(sec),s.runs/4)}
   ;({found,lit}=await p.evaluate(async()=>({found:await Q.horses(),lit:Q.light()})))
   const f=`${out}/${n}.png`;await p.waitForTimeout(120);await p.screenshot({path:f});shots.push([n,f]);if(s.hand)await p.mouse.up();if(process.env.LOG)console.log('     to light',light-t,'first',at-light,'the rest',Date.now()-at)
  }catch(e){faults.push('check: '+String(e.message??e).slice(0,500));await p.mouse.up().catch(()=>{})}
  await p.evaluate(()=>Q.keepShaders()).catch(()=>{})
  for(const q of await p.evaluate(()=>Q.broken()).catch(e=>[e.message]))faults.push('shader: '+q)
  // The nearest horse fills its frame to a quarter and more. A dark night still has a lamp in it.
  const near=found[0];if(!near||near.box<.02)faults.push('No horse in the picture');else if(near.filled<.14)faults.push(`The body of the horse is not drawn: ${(near.filled*100).toFixed(0)} % of its frame`)
  if(lit[1]<40)faults.push('The picture is black')
  const bad=[...new Set(faults)];if(bad.length)wrong.push(n)
  console.log((bad.length?'BAD  ':'ok   ')+n.padEnd(17),((Date.now()-t)/1000).toFixed(1).padStart(5)+' s','horses',found.map(q=>`${(q.box*100).toFixed(0)}/${(q.filled*100).toFixed(0)}`).join(' ')||'none','light',lit.join('/'));for(const q of bad.slice(0,4))console.log('     '+q.replace(/\n/g,'\n     '))
 }
}
try{
 const done=await Promise.allSettled(Array.from({length:pages},(_,k)=>walk(k)));for(const d of done)if(d.status==='rejected')throw d.reason
 shots.sort((a,b)=>names.indexOf(a[0])-names.indexOf(b[0]))
 // All of them on one sheet, to be looked at in one go.
 const {readFileSync}=await import('node:fs'),sheet=await browsers[0].newPage({viewport:{width:W*4/2,height:Math.ceil(shots.length/4)*H/2}})
 await sheet.setContent('<body style="margin:0;display:flex;flex-wrap:wrap;font:12px sans-serif;color:#fff">'+shots.map(([n,f])=>`<div style="position:relative;width:${W/2}px;height:${H/2}px"><img style="width:100%;height:100%" src="data:image/png;base64,${readFileSync(f).toString('base64')}"><b style="position:absolute;left:4px;top:4px;background:#000;padding:1px 4px">${n}</b></div>`).join(''))
 writeFileSync(out+'/all.png',await sheet.screenshot())
}finally{for(const b of browsers)await b.close();if(server)try{process.kill(-server.pid)}catch{}}
console.log(wrong.length?`${wrong.length} broken: ${wrong.join(', ')}`:'Every scene stands',`in ${((Date.now()-began)/1000).toFixed(0)} s, ${out}/all.png`);process.exitCode=wrong.length?1:0
