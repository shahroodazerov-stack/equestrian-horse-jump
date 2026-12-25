// Pictures of a guest who gets off in your ring, as the game plays it, without a career and a ride before it.
//   W=1280 H=720 node tools/career/guest.mjs OUT-PREFIX '{"who":"luana","look":"hurt","met":0,"line":"…","hour":15,"week":24,"seconds":[1,3,7]}' …
// See Ask in guest-page.ts. `met` is how often it has ended like this before.
import {realpathSync,writeFileSync} from 'node:fs'
import {basename} from 'node:path'
import {createServer} from 'vite'
import {root,start,page} from '../shoot/host.mjs'
import {heldByCaller,take} from '../shoot/lock.mjs'
const [out,...asks]=process.argv.slice(2),W=Number(process.env.W||960),H=Number(process.env.H||540)
const vite=await createServer({root,logLevel:'error',cacheDir:'/tmp/vite-guest-'+basename(root),server:{host:'127.0.0.1',port:5232,hmr:false,watch:null,fs:{allow:[root,realpathSync(root+'/node_modules')]}},optimizeDeps:{include:['three','three/addons/loaders/GLTFLoader.js','three/addons/loaders/KTX2Loader.js','three/addons/utils/BufferGeometryUtils.js','three/addons/utils/SkeletonUtils.js']}})
await vite.listen()
const base='http://127.0.0.1:'+vite.httpServer.address().port+'/',free=heldByCaller()?()=>{}:await take(()=>console.log('waiting for the render lock')),browser=await start(),said=new Set()
try{
 const p=await browser.newPage({viewport:{width:W,height:H}});p.setDefaultTimeout(900000)
 p.on('pageerror',e=>console.log('PAGE',e.message));p.on('console',m=>{const t=m.text().slice(0,300);if(m.type()==='error'&&!said.has(t)){said.add(t);console.log(t)}})
 await p.routeWebSocket(/./,()=>{});await p.route('**/ride.html*',r=>r.fulfill({contentType:'text/html',body:page('<canvas></canvas>')}));await p.goto(base+'ride.html?graphics=gl')
 await p.evaluate(async()=>{window.guest=await (await import('/tools/career/guest-page.ts')).open(document.querySelector('canvas'))})
 for(const [n,a] of asks.entries()){
  const q=JSON.parse(a),t0=Date.now()
  try{const got=await p.evaluate(q=>window.guest(q),q);console.log(JSON.stringify(got.says),((Date.now()-t0)/1000).toFixed(0)+' s');got.out.forEach((d,i)=>writeFileSync(`${out}${n}-${q.who}-${q.look}${q.met}-${q.seconds[i]}.jpg`,Buffer.from(d,'base64')))}
  catch(e){console.log('FAILED',a.slice(0,80),String(e).slice(0,900))}
 }
}finally{await browser.close();await vite.close();await free()}
