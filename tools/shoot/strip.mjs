// A sheet of twelve pictures of one camera while the horse goes on, drawn one
// after the other as in the game, and how fast the ground moves in them.
//   node tools/shoot/strip.mjs OUT.jpg '{"site":1,"cam":0,"near":[4,28],"every":6}' ...
// Several jobs: OUT.jpg REEL OUT2.jpg REEL2. site, cam and near as in shoot.mjs,
// every = ticks between two pictures, 120 a second. The other words are in Reel in
// strip-page.ts. The arenas show a good rider on the newest riding, the country a
// guided gallop. The first sheet takes two minutes here, the next ones half a minute.
// flow is in pixels a second for a picture 720 lines high: at the lower edge,
// beside the horse and 35 metres ahead. horizon is its place from the top in percent.
import {mkdirSync,writeFileSync} from 'node:fs'
import {dirname} from 'node:path'
import {listen,page,serve,start} from './host.mjs'
import {heldByCaller,take} from './lock.mjs'
const args=process.argv.slice(2),mine=heldByCaller()
// The lock is taken for each sheet, so that others get their turn in between.
const alone=async act=>{const free=mine?()=>{}:await take(()=>console.log('waiting for the render lock'));try{return await act()}finally{await free()}}
const {vite,base}=await serve(text=>console.log(text),5290),browser=await start()
try{
 const p=await browser.newPage({viewport:{width:Number(process.env.W||640),height:Number(process.env.H||360)}})
 p.setDefaultTimeout(600000);listen(p,text=>{if(!/websocket/i.test(text))console.log(text)})
 await p.route('**/ride.html*',r=>r.fulfill({contentType:'text/html',body:page('<canvas></canvas>')}))
 await p.goto(base+'ride.html?graphics=gl')
 await alone(()=>p.evaluate(async()=>{const m=await import('/tools/shoot/strip-page.ts');await m.open(document.querySelector('canvas'));window.flow=m.flow}))
 for(let i=0;i+1<args.length;i+=2){
  const {jpg,flow}=await alone(()=>p.evaluate(async o=>{const r=await window.film(o);return {jpg:r.jpg,flow:window.flow(r.track)}},JSON.parse(args[i+1])))
  mkdirSync(dirname(args[i]),{recursive:true});writeFileSync(args[i],Buffer.from(jpg,'base64'));console.log(args[i],JSON.stringify(flow))
 }
}finally{await browser.close();await vite.close()}
