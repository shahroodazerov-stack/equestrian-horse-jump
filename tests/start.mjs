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
 await p.addInitScript(()=>localStorage.setItem('athens-04',JSON.stringify({quality:2,render:.5,help:0})))
 await p.goto(url+'?graphics=gl');await p.waitForSelector('.home');said('First page')
 const picture=async name=>{
  const image=await p.screenshot({timeout:120000,...(shots?{path:`${shots}/${name}.png`}:{})})
  assert.ok(image.length>20000,name+' is empty')
 }
 await picture('home')
 // Through the menu as a player goes.
 for(const a of ['ride','start'])await p.locator(`[data-act="${a}"]`).first().evaluate(e=>e.click())
 await p.waitForSelector('#hud',{state:'attached'});said('Round begins')
 await p.keyboard.press('KeyW')
 await p.waitForFunction(()=>Number(document.querySelector('#hud')?.dataset.pace)>2);said('Horse in canter')
 await picture('round')
 assert.deepEqual([...new Set(errors)],[]);said('No errors in the console')
}catch(e){console.error(e.message);console.error([...new Set(errors)].slice(0,8).join('\n'));process.exitCode=1}
finally{await b?.close();server.kill()}
