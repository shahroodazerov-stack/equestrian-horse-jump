// Photograph the riders' faces without the rest of the game.
// node tools/shoot/portrait.mjs OUT.png COLS "who:light:view[:field=value]..." ...
// who 0 to 5, from 3 on the rivals in their own clothes (web/people/ride-rivals.ts). light: low, high, cloud, night, behind, against (the low sun stands beyond the face), lawn. The last two stand on turf, the others on sand. view: front, quarter, other,
// profile, near, nearother, eye, eyes, mouth, nape, chest, side (chest from the quarter). Fields: gaze, raise, close and anything of
// the rider's kit, as in skin=5 or hair=blonde, like=1 to 5 for a face from web/faces/kin.ts, and the movements of face-shapes.ts: jaw=.3.
// Views hand handtop handin handfront show the right hand: grip=0 to 1, flat=0 to 1. coat back backside show the coat at 2 m, rear and rearside the helmet and the knot from behind, tails and tailside the skirts.
// browDown, cheek, smile and nose stand for both sides. heat=1 is a face after a long ride. nod=.5 leans the whole person forward, view bow looks at that from above and beside. View temple shows the hair round the ear from where its single hairs are drawn: nape stands too near for them. mode=1 is the tailcoat, mode=2 cross-country, low=1 Performance. EACH=dir keeps single pictures.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
const shapes=['heat','tears','browDownL','browDownR','browIn','browOut','cheekL','cheekR','wide','smileL','smileR','jaw','press','down','noseL','noseR','blow','grin']
const [out,cols,...shots]=process.argv.slice(2),W=Number(process.env.W||640),H=Number(process.env.H||640),frames=Number(process.env.FRAMES||8)
const browser=await chromium.launch({executablePath:process.env.CHROME||'/opt/pw-browsers/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--use-angle=swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:W,height:H}});p.setDefaultTimeout(300000)
 p.on('pageerror',e=>console.log('PAGE',e.message))
 p.on('console',m=>{if(m.type()!=='debug'&&!/vite|ReadPixels/.test(m.text()))console.log(m.type(),m.text().slice(0,1800))})
 await p.route('**/portrait.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><body style="margin:0"><canvas></canvas>'}))
 await p.routeWebSocket(/./,()=>{})
 await p.goto((process.env.BASE||'http://127.0.0.1:5173/')+'portrait.html')
 const t0=Date.now(),who=[...new Set(shots.map(s=>+s.split(':')[0]))]
 await p.evaluate(async([W,H,who])=>{const {open}=await import('/tools/shoot/portrait-page.ts');window.shoot=await open(W,H,who)},[W,H,who])
 console.log('open',Date.now()-t0)
 const done=[]
 for(const s of shots){
  const [w,light,view,...rest]=s.split(':'),o={gaze:0,raise:.05,close:0,frames,kit:{},feel:{}}
  for(const q of rest){const [k,v]=q.split('=');if(k in o&&k!=='kit'||k==='grip'||k==='flat'||k==='nod')o[k]=+v;else if(k==='smile'||k==='cheek'||k==='browDown'||k==='nose')for(const s of 'LR')o.feel[k+s]=+v;else if(shapes.includes(k))o.feel[k]=+v;else o.kit[k]=/^[0-9a-f]{6}$/.test(v)?'#'+v:v}
  const {png,ms}=await p.evaluate(a=>window.shoot(...a),[+w,light,view,o]);done.push(png);console.log(s,ms)
  if(process.env.EACH){mkdirSync(process.env.EACH,{recursive:true});writeFileSync(process.env.EACH+'/'+s.replaceAll(':','-')+'.png',Buffer.from(png,'base64'))}
 }
 const n=Math.min(+cols,done.length),sheet=await browser.newPage({viewport:{width:W*n,height:H*Math.ceil(done.length/n)}})
 await sheet.setContent('<body style="margin:0;display:flex;flex-wrap:wrap">'+done.map(s=>`<img style="display:block;width:${W}px;height:${H}px" src="data:image/png;base64,${s}">`).join(''))
 await sheet.screenshot({path:out,...(out.endsWith('.jpg')?{quality:93}:{})})
}finally{await browser.close()}
