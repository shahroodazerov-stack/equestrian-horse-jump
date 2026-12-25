// One moment of a ride, sharp: the ride stands, the lens stands, and the picture may settle. For looking at
// what lies on the ground, at prints and at cloth, which a film with a moving lens blurs.
//   W=1280 H=720 node tools/shoot/still.mjs OUT.jpg '{"site":5,"off":[3,1.6],"side":[-2.2,0.9,-1.4,-3.2,0,0,45]}' ...
// The words are those of strip.mjs. frames: how often the same moment is drawn, 12 without it.
import {writeFileSync} from 'node:fs'
import {listen,page,serve,start} from './host.mjs'
import {heldByCaller,take} from './lock.mjs'
const args=process.argv.slice(2),free=heldByCaller()?()=>{}:await take(()=>console.log('waiting for the render lock'))
const {vite,base}=await serve(text=>console.log(text),5291),browser=await start()
try{
 const p=await browser.newPage({viewport:{width:Number(process.env.W||1280),height:Number(process.env.H||720)}})
 p.setDefaultTimeout(600000);listen(p,text=>{if(!/websocket|is missing in this/i.test(text))console.log(text)})
 await p.route('**/ride.html*',r=>r.fulfill({contentType:'text/html',body:page('<canvas></canvas>')}))
 await p.goto(base+'ride.html?graphics=gl')
 await p.evaluate(async()=>{const m=await import('/tools/shoot/strip-page.ts');await m.open(document.querySelector('canvas'))})
 for(let i=0;i+1<args.length;i+=2){
  const jpg=await p.evaluate(async o=>{
   await window.reel({every:2,lead:3,cam:3,open:8000,shake:0,...o});await window.more(1)
   for(let k=0;k<(o.frames??12);k++){window.same(0);await new Promise(requestAnimationFrame)}
   window.same(0);return document.querySelector('canvas').toDataURL('image/jpeg',.93).split(',')[1]
  },JSON.parse(args[i+1]))
  writeFileSync(args[i],Buffer.from(jpg,'base64'));console.log(args[i])
 }
}finally{await browser.close();await vite.close();free()}
