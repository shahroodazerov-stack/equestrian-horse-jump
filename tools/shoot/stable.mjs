// Photograph the pair in the stable without the rest of the game.
// node tools/shoot/stable.mjs OUT.png COLS "mount:part[:turn,rise,zoom][:field=value]..." ...
// Fields belong to the horse; prefix a rider's with r. as in r.jacket=#101f3d.
// mode=1 turns out for dressage and mode=2 for cross-country.
// Colours lose their hash on the way: pad=101f3d. LOW=1 draws the light version.
import {chromium} from 'playwright'
import {writeFileSync} from 'node:fs'
const [out,cols,...views]=process.argv.slice(2),W=Number(process.env.W||800),H=Number(process.env.H||600)
const browser=await chromium.launch({executablePath:process.env.CHROME||'/opt/pw-browsers/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--use-angle=swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:W,height:H}})
 p.setDefaultTimeout(900000)
 p.on('pageerror',e=>console.log('PAGE',e.message))
 p.on('console',m=>{if(m.type()!=='debug'&&!/vite/.test(m.text()))console.log(m.type(),m.text().slice(0,1500))})
 await p.route('**/stable.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><body style="margin:0"><canvas></canvas>'}))
 // Edits made while this runs must not reload the page.
 await p.routeWebSocket(/./,()=>{})
 await p.goto((process.env.BASE||'http://127.0.0.1:5181/')+'stable.html')
 await p.evaluate(async([W,H,low,frames])=>{const {open}=await import('/tools/shoot/stable-page.ts');window.shoot=await open(W,H,low,frames)},[W,H,process.env.LOW==='1',Number(process.env.FRAMES||6)])
 const shots=[]
 for(const v of views){
  const [mount,part='pair',...rest]=v.split(':'),orbit=rest.find(q=>!q.includes('='))?.split(',').map(Number),fields=rest.filter(q=>q.includes('=')).map(q=>q.split('='))
  const {png,...info}=await p.evaluate(a=>window.shoot(...a),[+mount,part,orbit,fields]);shots.push(png);console.log(v,JSON.stringify(info))
 }
 const n=Number(cols),sheet=await browser.newPage({viewport:{width:W*Math.min(n,shots.length),height:H*Math.ceil(shots.length/n)}})
 await sheet.setContent('<body style="margin:0;display:flex;flex-wrap:wrap">'+shots.map(s=>`<img style="display:block;width:${W}px;height:${H}px" src="data:image/png;base64,${s}">`).join(''))
 writeFileSync(out,await sheet.screenshot())
}finally{await browser.close()}
