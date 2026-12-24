// Pictures of the farewell of a horse, as the game plays it, without a career behind it.
//   node tools/career/farewell.mjs OUT "SITE:SECOND,SECOND…[:m=N][:k=N][:low][:q=balanced][:evening][:name=X][:colour=N][:see=X+Y/X+Y, what is there in the picture]" …
// SITE as in tools/shoot/shoot.mjs. W and H set the size, and SHEET=n puts the pictures of
// all views on one sheet with n in a row.
import {mkdirSync,realpathSync,writeFileSync} from 'node:fs'
import {basename} from 'node:path'
import {createServer} from 'vite'
import {root,start,page} from '../shoot/host.mjs'
import {heldByCaller,take} from '../shoot/lock.mjs'
const [out,...views]=process.argv.slice(2),W=Number(process.env.W||640),H=Number(process.env.H||360)
mkdirSync(out,{recursive:true})
const vite=await createServer({root,logLevel:'error',cacheDir:'/tmp/vite-farewell-'+basename(root),server:{host:'127.0.0.1',port:5231,hmr:false,watch:null,fs:{allow:[root,realpathSync(root+'/node_modules')]}},optimizeDeps:{include:['three','three/addons/loaders/GLTFLoader.js','three/addons/loaders/KTX2Loader.js','three/addons/utils/BufferGeometryUtils.js','three/addons/utils/SkeletonUtils.js']}})
await vite.listen()
const base='http://127.0.0.1:'+vite.httpServer.address().port+'/',free=heldByCaller()?()=>{}:await take(()=>console.log('waiting for the render lock')),browser=await start(),said=new Set()
try{
 const p=await browser.newPage({viewport:{width:W,height:H}});p.setDefaultTimeout(900000)
 p.on('pageerror',e=>console.log('PAGE',e.message))
 p.on('console',m=>{const t=m.text().slice(0,300);if(t.startsWith('drawn'))console.log(t);if(m.type()==='error'&&!said.has(t)){said.add(t);console.log(t)}})
 await p.routeWebSocket(/./,()=>{})
 await p.route('**/ride.html*',r=>r.fulfill({contentType:'text/html',body:page('<canvas></canvas>')}))
 await p.goto(base+'ride.html?graphics=gl')
 await p.evaluate(async()=>{await (await import('/tools/career/farewell-page.ts')).open(document.querySelector('canvas'))})
 const shots=[]
 for(const v of views){
  const [site,when,...more]=v.split(':'),o=Object.fromEntries(more.map(q=>q.split('='))),t0=Date.now()
  const ask={site:+site,seconds:when.split(',').map(Number),mount:+(o.m??0),k:+(o.k??2),low:'low' in o,...(o.q?{how:o.q}:{}),evening:'evening' in o,name:o.name,colour:+(o.colour??0),see:o.see&&o.see.split('/').map(q=>q.split('+').map(Number))}
  try{const got=await p.evaluate(a=>window.farewell(a),ask);console.log(JSON.stringify({side:got.side,rooms:got.rooms,seconds:got.seconds}));for(const [i,d] of got.out.entries()){const name=`${site}-${String(ask.seconds[i]).padStart(4,'0')}`;shots.push(d);writeFileSync(`${out}/${name}.jpg`,Buffer.from(d,'base64'));console.log(name,((Date.now()-t0)/1000).toFixed(1)+' s')}}
  catch(e){console.log('FAILED',v,String(e).slice(0,600))}
 }
 const n=Number(process.env.SHEET||0)
 if(n&&shots.length){const s=await browser.newPage({viewport:{width:W*Math.min(n,shots.length),height:H*Math.ceil(shots.length/n)}});await s.setContent('<body style="margin:0;display:flex;flex-wrap:wrap">'+shots.map(d=>`<img style="display:block;width:${W}px;height:${H}px" src="data:image/jpeg;base64,${d}">`).join(''));writeFileSync(out+'/sheet.jpg',await s.screenshot({type:'jpeg',quality:88}))}
}finally{await browser.close();await vite.close();await free()}
