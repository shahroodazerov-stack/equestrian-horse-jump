// Photograph wet surfaces without the rest of the game.
// node tools/shoot/wet.mjs OUT.png COLS "ground:sky:state[:mN][:face=deg][:eye=up,back,aim,fov][:wet=x][:roof=1]" ...
// ground is sand or turf, sky is low (evening sun) or grey (closed), state is
// dry, damp, soaked or rain, or bare for a scene that soak() never saw. mN puts the pair with coat N there: m0 dark bay,
// m1 black, m3 dapple grey. Without it the picture looks along the ground from
// 1.3 m, past a row of samples. face turns the lens away from the sun.
// LOW=1 draws the Performance version, FRAMES gathers.
import {chromium} from 'playwright'
import {writeFileSync} from 'node:fs'
const [out,cols,...views]=process.argv.slice(2),W=Number(process.env.W||640),H=Number(process.env.H||400)
const browser=await chromium.launch({executablePath:process.env.CHROME||'/opt/pw-browsers/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--use-angle=swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:W,height:H}})
 p.setDefaultTimeout(900000)
 p.on('pageerror',e=>console.log('PAGE',e.message))
 p.on('console',m=>{if(m.type()!=='debug'&&!/vite/.test(m.text()))console.log(m.type(),m.text().slice(0,2500))})
 await p.route('**/wet.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><body style="margin:0"><canvas></canvas>'}))
 // Edits made while this runs must not reload the page.
 await p.routeWebSocket(/./,()=>{})
 await p.goto((process.env.BASE||'http://127.0.0.1:5173/')+'wet.html')
 await p.evaluate(async([W,H,low,frames])=>{const {open}=await import('/tools/shoot/wet-page.ts');window.shoot=await open(W,H,low,frames)},[W,H,process.env.LOW==='1',Number(process.env.FRAMES||1)])
 const shots=[]
 for(const v of views){
  const [ground,sky,state,...rest]=v.split(':'),field=k=>rest.find(q=>q.startsWith(k+'='))?.slice(k.length+1),horse=rest.find(q=>/^m\d$/.test(q))
  const {png,...info}=await p.evaluate(a=>window.shoot(a),{ground,sky,state,horse:horse?+horse.slice(1):-1,eye:field('eye')?.split(',').map(Number),face:field('face')&&+field('face'),wet:field('wet')&&+field('wet'),roof:!!field('roof')})
  shots.push([v,png]);console.log(v,JSON.stringify(info))
  if(process.env.SINGLE)writeFileSync(out.replace(/\.png$/,'-'+shots.length+'.png'),Buffer.from(png,'base64'))
 }
 const n=Number(cols),sheet=await browser.newPage({viewport:{width:W*Math.min(n,shots.length),height:H*Math.ceil(shots.length/n)}})
 await sheet.setContent('<body style="margin:0;display:flex;flex-wrap:wrap;font:14px sans-serif">'+shots.map(([v,s])=>`<div style="position:relative;width:${W}px;height:${H}px"><img style="display:block;width:100%" src="data:image/png;base64,${s}"><b style="position:absolute;left:8px;top:6px;color:#fff;text-shadow:0 0 4px #000">${v}</b></div>`).join(''))
 writeFileSync(out,await sheet.screenshot())
}finally{await browser.close()}
