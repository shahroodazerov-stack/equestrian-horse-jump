// The packed game as a player gets it, on a machine without a graphics card:
// it opens, draws, and a round begins. Every console error counts.
//   npm run build && CHROME=/path/to/chrome node tests/start.mjs [folder for pictures]
import {chromium} from 'playwright'
import {spawn} from 'node:child_process'
import assert from 'node:assert/strict'
const port=process.env.PORT||'4178',url=`http://127.0.0.1:${port}/`,shots=process.argv[2]
const server=spawn('node',['node_modules/vite/bin/vite.js','preview','--port',port,'--strictPort','--host','127.0.0.1'],{stdio:'ignore'}),errors=[],begun=Date.now()
const said=t=>console.log(((Date.now()-begun)/1000).toFixed(1)+' s',t)
let b
try{
 for(let i=0;;i++){try{if((await fetch(url)).ok)break}catch{}if(i>60)throw Error('The server does not answer');await new Promise(r=>setTimeout(r,250))}
 b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']})
 const p=await (await b.newContext({viewport:{width:640,height:360}})).newPage()
 p.setDefaultTimeout(150000)
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,400))})
 // The lightest picture: this asks whether the game runs, not how it looks.
 await p.addInitScript(()=>localStorage.setItem('athens-04',JSON.stringify({quality:1,render:.4,help:0})))
 await p.goto(url+'?graphics=gl');await p.waitForSelector('body:not(.coming) .home');said('First page')
 const picture=async name=>{
  const image=await p.screenshot({timeout:120000,...(shots?{path:`${shots}/${name}.png`}:{})})
  assert.ok(image.length>20000,name+' is empty')
 }
 await picture('home')
 // A new player has one button: it starts the first lesson.
 await p.locator('[data-act="lesson"]').first().evaluate(e=>e.click())
 await p.waitForSelector('#hud',{state:'attached'});said('Round begins')
 // Without a graphics card a frame can take seconds. The game then holds the
 // ride and says so, and the player goes on.
 let held=0
 for(const start=Date.now();;){
  const at=await p.evaluate(()=>({over:!!document.querySelector('.stats .stat')&&!document.querySelector('[data-act=continue]'),pace:Number(document.querySelector('#hud')?.dataset.pace||0),go:!!document.querySelector('[data-act=continue]'),busy:!!document.querySelector('#preparing')}))
  // The round is short. On a slow machine it can be over between two looks.
  if(at.pace>2||at.over)break
  if(Date.now()-start>150000){
   const beats=await p.evaluate(()=>new Promise(r=>{let n=0;const f=()=>{n++;requestAnimationFrame(f)};requestAnimationFrame(f);setTimeout(()=>r(n),3000)}))
   throw Error('The horse does not move. '+JSON.stringify(at)+', '+beats+' frames in three seconds')
  }
  if(at.go){held++;await p.locator('[data-act=continue]').first().evaluate(e=>e.click())}
  else if(!at.busy)await p.keyboard.press('KeyW')
  await p.waitForTimeout(400)
 }
 if(held)said('The ride was held '+held+' times for a slow picture')
 said('Horse in canter')
 await picture('round')
 assert.deepEqual([...new Set(errors)],[]);said('No errors in the console')
}catch(e){
 const last=b?.contexts()[0]?.pages()[0]
 if(last){console.error((await last.locator('#ui').innerText().catch(()=>'')).slice(0,600));if(shots)await last.screenshot({path:shots+'/failed.png',timeout:60000}).catch(()=>{})}
 console.error(e.message);console.error([...new Set(errors)].slice(0,8).join('\n'));process.exitCode=1}
finally{await b?.close();server.kill()}
