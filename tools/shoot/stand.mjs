// Photograph four bays of a stand without the rest of the game.
// node tools/shoot/stand.mjs OUT.png COLS SITE[:evening|:night] "view[:k=v...]" ...
// Views: far (60 m), mid (25 m), near (8 m), rail, lane, or six numbers and a
// field of view. k=v sets the state of the ride, as in 1=30 for the horse at
// x 30 m; end=SECONDS shows the time after a clear round, t=SECONDS the clock,
// rail=FENCE,SECONDS a rail that fell so long ago, to=FENCE,METRES the approach,
// fall=SECONDS the rider fell so long ago where to= put the pair,
// event=TYPE,SECONDS,VALUE,FENCE one event of content/ride-events.ts,
// landed=SECONDS a landing, scene=0,SECONDS a pair rides in, scene=1,SECONDS the prize-giving, mood=TOMEK,HANNEKE how the two feel (0 rest, 1 warm, 2 cold,
// 3 worry, 4 hurt, 5 joy), and cards=1 leaves everybody on their cards. LOW=1 for Performance.
// WEATHER=wet,rain,cloud,mist,wind,change sets the sky, see stand-page.ts.
// It serves its own files and takes the render lock, like quick.mjs.
import {mkdirSync,writeFileSync} from 'node:fs'
import {serve,start} from './host.mjs'
import {heldByCaller,take} from './lock.mjs'
const [out,cols,place,...views]=process.argv.slice(2),W=Number(process.env.W||800),H=Number(process.env.H||450),[site,mode='day']=place.split(':')
const eyes={far:[-12,2.2,8,52,6,-1,26],mid:[27,2.4,6,51,5,-2,40],near:[42.5,3.2,2,52,3.4,-3,40],rail:[38,1.6,6,46.3,1.2,-6,36],lane:[40.5,1.6,1,46.3,1.1,-1.5,40],row:[46.2,2.5,-1,50,2.4,-2.6,40],top:[36,6,2,56,7,-3,34]}
const free=heldByCaller()?()=>{}:await take(()=>console.log('waiting for the render lock'))
const {vite,base}=process.env.BASE?{base:process.env.BASE}:await serve(text=>console.log(text),5195),browser=await start()
try{
 const p=await browser.newPage({viewport:{width:W,height:H}});p.setDefaultTimeout(900000)
 p.on('pageerror',e=>console.log('PAGE',e.message))
 p.on('console',m=>{if(m.type()!=='debug'&&!/vite|ReadPixels/.test(m.text()))console.log(m.type(),m.text().slice(0,1500))})
 await p.route('**/stand.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><body style="margin:0"><canvas></canvas>'}))
 await p.routeWebSocket(/./,()=>{})
 await p.goto(base+'stand.html')
 await p.evaluate(async a=>{const {open}=await import('/tools/shoot/stand-page.ts');window.shoot=await open(...a)},[W,H,+site,mode,process.env.LOW==='1',process.env.WEATHER?.split(',').map(Number)])
 const shots=[]
 for(const v of views){
  const [name,...rest]=v.split(':'),state={};let end,more={};for(const q of rest){const [k,x]=q.split('=');if(k==='end')end=+x;else if(/^\d+$/.test(k))state[k]=+x;else more[k]=x.split(',').map(Number)}
  const {png,...info}=await p.evaluate(a=>window.shoot(...a),[eyes[name]??name.split(',').map(Number),state,Number(process.env.FRAMES||3),end,more]);shots.push(png);console.log(v,JSON.stringify(info))
 }
 if(out.endsWith('/')){mkdirSync(out,{recursive:true});shots.forEach((s,i)=>writeFileSync(out+String(i).padStart(2,'0')+'.png',Buffer.from(s,'base64')))}
 else{
  const n=Number(cols),sheet=await browser.newPage({viewport:{width:W*Math.min(n,shots.length),height:H*Math.ceil(shots.length/n)}})
  await sheet.setContent('<body style="margin:0;display:flex;flex-wrap:wrap">'+shots.map(s=>`<img style="display:block;width:${W}px;height:${H}px" src="data:image/png;base64,${s}">`).join(''))
  writeFileSync(out,await sheet.screenshot())
 }
}finally{await browser.close();await vite?.close();free()}
