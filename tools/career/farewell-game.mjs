// The farewell inside the running game, from a saved career that stands after the last class
// of the last show of a horse: the ring, the three facts on it, and the page that follows.
//   npx vite --port 5197 &
//   BASE=http://127.0.0.1:5197/ flock /tmp/render.lock node tools/career/farewell-game.mjs OUT CAREER.json SECOND,SECOND…
// W and H set the size, Q the quality (1 to 3), CALM=1 asks for reduced motion.
import {mkdirSync,readFileSync} from 'node:fs'
import {start} from '../shoot/host.mjs'
const [out,save,when]=process.argv.slice(2),W=Number(process.env.W||1280),H=Number(process.env.H||720),calm=!!process.env.CALM
mkdirSync(out,{recursive:true})
const b=await start()
try{
 const p=await (await b.newContext({viewport:{width:W,height:H},reducedMotion:calm?'reduce':'no-preference'})).newPage(),t0=Date.now(),say=(...t)=>console.log(((Date.now()-t0)/1000).toFixed(1),...t);p.setDefaultTimeout(900000)
 p.on('pageerror',e=>say('PAGE',e.stack?.slice(0,700)));p.on('console',m=>{if(m.type()==='error')say('ERR',m.text().slice(0,300))});await p.routeWebSocket(/./,()=>{})
 await p.addInitScript(q=>{localStorage.setItem('last-stride-first','1');localStorage.setItem('athens-04',JSON.stringify(q))},{quality:Number(process.env.Q||1),...(calm?{reduced:true}:{})})
 await p.goto((process.env.BASE||'http://127.0.0.1:5197/')+'?graphics=gl');await p.waitForSelector('body:not(.coming) .home');say('the game is open')
 await p.evaluate(async c=>{
  const own=f=>performance.getEntriesByType('resource').map(e=>e.name).find(u=>u.split('?')[0].endsWith(f))??f
  window.app=(await import(own('/web/app/state.ts'))).app;window.trial=(await import(own('/web/career/last/play.ts'))).trial;trial.hold(true);app.disk.career=c
  const b=document.createElement('button');b.dataset.act='career';document.getElementById('ui').append(b);b.click()
 },JSON.parse(readFileSync(save,'utf8')))
 say('screen',await p.evaluate('app.screen'))
 for(let i=0;i<3000&&!(await p.evaluate('trial.state?.seen'));i++)await p.waitForTimeout(200)
 say(JSON.stringify(await p.evaluate('trial.state')))
 for(const t of calm?[0]:when.split(',').map(Number)){await p.evaluate(`trial.to(${t})`);await p.waitForTimeout(400);await p.screenshot({path:`${out}/game-${String(t).padStart(4,'0')}.jpg`,type:'jpeg',quality:90});say(t,JSON.stringify(await p.evaluate('trial.state')))}
 await p.keyboard.press('Space');await p.waitForTimeout(800);say('then',await p.evaluate('app.screen'),(await p.locator('#ui').innerText()).replace(/\s*\n\s*/g,' | ').slice(0,300))
 // The pair is as it was: the saddle on, nothing over it, the rider on top.
 say('left over',JSON.stringify(await p.evaluate(()=>{const s=app.view.scene;let n=[];s.traverse(o=>{if(/^(Folded rug|Winner rug|Saddle )/.test(o.name))n.push(o.name)});return {n,afoot:!!app.view.actor.way.afoot,hidden:s.children.filter(o=>o.layers.mask===0).map(o=>o.name)}})))
}finally{await b.close()}
