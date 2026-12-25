// Photograph the empty hall in Paris without the rest of the game.
//   flock /tmp/render.lock node tools/shoot/yard-hall.mjs OUT step step ...
// go=seconds,x,y,down lets time pass with the hand there. shot=name,x,y,down takes a picture as OUTname.png.
// see=name;from;to;fov takes one from elsewhere (metres, three each). eval= anything with h and w, the hall and the walk. LOOK, COAT, FULL=1 (the place as on a graphics card), W, H.
import {chromium} from 'playwright'
import {writeFileSync} from 'node:fs'
const [out,...steps]=process.argv.slice(2),W=Number(process.env.W||960),H=Number(process.env.H||540)
const browser=await chromium.launch({env:{...process.env,SWIFTSHADER_THREADS:'4'},executablePath:process.env.CHROME||'/opt/pw-browsers/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--use-angle=swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:W,height:H}});p.setDefaultTimeout(900000)
 p.on('pageerror',e=>console.log('PAGE',e.message));p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,600))})
 await p.route('**/hall.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><body style="margin:0"><canvas id="arena"></canvas>'}));await p.routeWebSocket(/./,()=>{})
 const t0=Date.now();await p.goto((process.env.BASE||'http://127.0.0.1:5182/')+'hall.html')
 await p.evaluate(async([look,coat,full])=>{const m=await import('/tools/shoot/yard-hall.ts');await m.open(5,'cinematic',look,coat,full);m.begin()},[Number(process.env.LOOK||3),process.env.COAT||'',process.env.FULL==='1']);console.log('open',Date.now()-t0)
 const save=(name,s)=>writeFileSync(out+name+'.png',Buffer.from(s,'base64'))
 for(const step of steps){
  const k=step.slice(0,step.indexOf('=')),v=step.slice(k.length+1),t=Date.now()
  if(k==='go'){const [s,x,y,down]=v.split(',').map(Number);console.log(JSON.stringify(await p.evaluate(([s,x,y,down])=>window.go(s,{x,y,down:!!down}),[s,x||0,y||0,down||0])))}
  else if(k==='shot'){const [name,x,y,down]=v.split(',');save(name,await p.evaluate(([x,y,down])=>window.go(1/30,{x,y,down:!!down},true),[Number(x||0),Number(y||0),Number(down||0)]))}
  else if(k==='see'){const [name,from,to,fov]=v.split(';');save(name,await p.evaluate(([from,to,fov])=>{const w=window.w,l=w.lens,q=[l.from.clone(),l.to.clone(),l.fov];l.from.set(...from);l.to.set(...to);l.fov=fov;for(let i=0;i<2;i++)window.h.draw(l,innerWidth,innerHeight,i===0);const s=window.view.r.domElement.toDataURL('image/png').split(',')[1];l.from.copy(q[0]);l.to.copy(q[1]);l.fov=q[2];return s},[from.split(',').map(Number),to.split(',').map(Number),Number(fov||40)]))}
  else if(k==='eval')console.log(JSON.stringify(await p.evaluate(v)))
  console.log(step.slice(0,60),Date.now()-t)
 }
}finally{await browser.close()}
