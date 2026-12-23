// Photograph four bays of a stand without the rest of the game.
// node tools/shoot/stand.mjs OUT.png COLS SITE[:evening|:night] "view[:k=v...]" ...
// Views: far (60 m), mid (25 m), near (8 m), rail, lane, or six numbers and a
// field of view. k=v sets the state of the ride, as in 1=30 for the horse at
// x 30 m; end=SECONDS shows the time after a clear round. LOW=1 for Performance.
import {chromium} from 'playwright'
import {writeFileSync} from 'node:fs'
const [out,cols,place,...views]=process.argv.slice(2),W=Number(process.env.W||800),H=Number(process.env.H||450),[site,mode='day']=place.split(':')
const eyes={far:[-12,2.2,8,52,6,-1,26],mid:[27,2.4,6,51,5,-2,40],near:[42.5,3.2,2,52,3.4,-3,40],rail:[38,1.6,6,46.3,1.2,-6,36],lane:[40.5,1.6,1,46.3,1.1,-1.5,40],top:[36,6,2,56,7,-3,34]}
const browser=await chromium.launch({executablePath:process.env.CHROME||'/opt/pw-browsers/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--use-angle=swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:W,height:H}});p.setDefaultTimeout(900000)
 p.on('pageerror',e=>console.log('PAGE',e.message))
 p.on('console',m=>{if(m.type()!=='debug'&&!/vite|ReadPixels/.test(m.text()))console.log(m.type(),m.text().slice(0,1500))})
 await p.route('**/stand.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><body style="margin:0"><canvas></canvas>'}))
 await p.routeWebSocket(/./,()=>{})
 await p.goto((process.env.BASE||'http://127.0.0.1:5175/')+'stand.html')
 await p.evaluate(async a=>{const {open}=await import('/tools/shoot/stand-page.ts');window.shoot=await open(...a)},[W,H,+site,mode,process.env.LOW==='1'])
 const shots=[]
 for(const v of views){
  const [name,...rest]=v.split(':'),state={};let end;for(const q of rest){const [k,x]=q.split('=');if(k==='end')end=+x;else state[k]=+x}
  const {png,...info}=await p.evaluate(a=>window.shoot(...a),[eyes[name]??name.split(',').map(Number),state,Number(process.env.FRAMES||3),end]);shots.push(png);console.log(v,JSON.stringify(info))
 }
 if(out.endsWith('/'))shots.forEach((s,i)=>writeFileSync(out+String(i).padStart(2,'0')+'.png',Buffer.from(s,'base64')))
 else{
  const n=Number(cols),sheet=await browser.newPage({viewport:{width:W*Math.min(n,shots.length),height:H*Math.ceil(shots.length/n)}})
  await sheet.setContent('<body style="margin:0;display:flex;flex-wrap:wrap">'+shots.map(s=>`<img style="display:block;width:${W}px;height:${H}px" src="data:image/png;base64,${s}">`).join(''))
  writeFileSync(out,await sheet.screenshot())
 }
}finally{await browser.close()}
