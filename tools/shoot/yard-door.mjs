// A horse at the door of his box without the rest of the game: yard-look.mjs in a third of the time. Needs the server.
//   flock /tmp/render.lock node tools/shoot/yard-door.mjs OUT-DIR
// LOOKS, HOURS, W, H, T, LOW=1 and EYE as in yard-look.mjs, TRY=code over y (the yard) before it is drawn. Each picture is written as OUT-DIR/look-hour.png.
import {writeFileSync,mkdirSync} from 'node:fs'
import {start} from './host.mjs'
const [out]=process.argv.slice(2),W=Number(process.env.W||1280),H=Number(process.env.H||800),all={noon:[12.6,0],evening:[18.3,0],lamp:[21.6,0],wet:[11,.9]}
const browser=await start()
try{
 const p=await browser.newPage({viewport:{width:W,height:H}});p.setDefaultTimeout(900000);mkdirSync(out,{recursive:true})
 p.on('pageerror',e=>console.log('PAGE',e.stack?.slice(0,600)));p.on('console',m=>{if(m.type()!=='debug'&&!/vite|GPU stall/.test(m.text()))console.log(m.type(),m.text().slice(0,1500))})
 await p.route('**/yard.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><body style="margin:0"><canvas></canvas>'}));await p.routeWebSocket(/./,()=>{})
 const began=Date.now();await p.goto((process.env.BASE||'http://127.0.0.1:5173/')+'yard.html')
 await p.evaluate(async([W,H,low])=>{const {open}=await import('/tools/shoot/yard-door.ts');window.shoot=await open(W,H,low)},[W,H,process.env.LOW==='1']);console.log('open',Date.now()-began)
 for(const look of (process.env.LOOKS||'0').split(',').map(Number))for(const hour of (process.env.HOURS||'noon').split(',')){
  const t=Date.now(),{png,cost}=await p.evaluate(a=>window.shoot(...a),[look,...all[hour],Number(process.env.T||6.5),process.env.EYE,process.env.TRY]);writeFileSync(`${out}/${look}-${hour}.png`,Buffer.from(png,'base64'));console.log(look,hour,cost.join(' '),Date.now()-t)
 }
}finally{await browser.close()}
