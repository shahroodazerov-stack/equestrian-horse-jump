// Pictures of the arrival at a show, as the game plays it, without playing to it.
//   node tools/career/arrival.mjs OUT "SITE:DOES:SIDE:TURN:SECOND,SECOND…[:fence=N][:m=N][:k=N][:low][:evening][:wall=read|yours][:first]" …
// SITE as in tools/shoot/shoot.mjs, DOES walks looks blows fence, which
// takes the first fence that he can be ridden up to. W and H set the size, and
// SHEET=n puts the pictures of all views on one sheet with n in a row.
// The server keeps what it packs in /tmp: a second checkout may share this node_modules.
import {mkdirSync,realpathSync,writeFileSync} from 'node:fs'
import {basename} from 'node:path'
import {createServer} from 'vite'
import {root,start,page} from '../shoot/host.mjs'
import {heldByCaller,take} from '../shoot/lock.mjs'
const [out,...views]=process.argv.slice(2),W=Number(process.env.W||640),H=Number(process.env.H||360),cuts=JSON.parse(process.env.CUTS||'[["place",3.4],["ring",4.2],["head",3.8]]').map(([kind,seconds])=>({kind,seconds}))
mkdirSync(out,{recursive:true})
const vite=await createServer({root,logLevel:'error',cacheDir:'/tmp/vite-arrival-'+basename(root)+(process.env.PORT||''),server:{host:'127.0.0.1',port:+(process.env.PORT||5230),hmr:false,watch:null,fs:{allow:[root,realpathSync(root+'/node_modules')]}},optimizeDeps:{include:['three','three/addons/loaders/GLTFLoader.js','three/addons/loaders/KTX2Loader.js','three/addons/utils/BufferGeometryUtils.js','three/addons/utils/SkeletonUtils.js']}})
await vite.listen()
const base='http://127.0.0.1:'+vite.httpServer.address().port+'/',free=heldByCaller()?()=>{}:await take(()=>console.log('waiting for the render lock')),browser=await start(),said=new Set()
try{
 const p=await browser.newPage({viewport:{width:W,height:H}});p.setDefaultTimeout(900000)
 p.on('pageerror',e=>console.log('PAGE',e.message))
 p.on('console',m=>{const t=m.text().slice(0,300);if(m.type()==='error'&&!said.has(t)){said.add(t);console.log(t)}})
 await p.routeWebSocket(/./,()=>{})
 await p.route('**/ride.html*',r=>r.fulfill({contentType:'text/html',body:page('<canvas></canvas>')}))
 await p.goto(base+'ride.html?graphics=gl')
 await p.evaluate(async()=>{await (await import('/tools/career/arrival-page.ts')).open(document.querySelector('canvas'))})
 const shots=[]
 for(const v of views){
  const [site,does,side,turn,when,...more]=v.split(':'),o=Object.fromEntries(more.map(q=>q.split('='))),t0=Date.now()
  const ask={site:+site,seconds:when.split(',').map(Number),mount:+(o.m??0),k:+(o.k??2),low:'low' in o,evening:'evening' in o,first:'first' in o,...(o.wall?{wall:o.wall}:{}),scene:{does,side:+side,turn:+turn,cuts,...(o.fence?{fence:+o.fence}:{})}}
  try{for(const [i,d] of (await p.evaluate(a=>window.arrival(a),ask)).entries()){const name=`${site}-${does}-${side}-${turn}-${ask.seconds[i]}${o.wall?'-'+o.wall:''}`;shots.push(d);writeFileSync(`${out}/${name}.jpg`,Buffer.from(d,'base64'));console.log(name,((Date.now()-t0)/1000).toFixed(1)+' s')}}
  catch(e){console.log('FAILED',v,String(e).slice(0,600))}
 }
 const n=Number(process.env.SHEET||0)
 if(n&&shots.length){const s=await browser.newPage({viewport:{width:W*Math.min(n,shots.length),height:H*Math.ceil(shots.length/n)}});await s.setContent('<body style="margin:0;display:flex;flex-wrap:wrap">'+shots.map(d=>`<img style="display:block;width:${W}px;height:${H}px" src="data:image/jpeg;base64,${d}">`).join(''));writeFileSync(out+'/sheet.jpg',await s.screenshot({type:'jpeg',quality:88}))}
}finally{await browser.close();await vite.close();await free()}
