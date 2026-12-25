// The prints of a round, as the photographer of the career takes them, without playing.
//   BASE=http://127.0.0.1:5411/ node tools/career/photo.mjs OUT "SITE[:k=3][:m=0][:rider=near][:seed=1][:only=0][:turn=0][:low][:evening]" …
// SITE as in tools/shoot/shoot.mjs without the +90, k the course of the place, m the horse.
// A dev server has to run at BASE. W and H set the size of the canvas.
import {mkdirSync,writeFileSync} from 'node:fs'
import {start,page} from '../shoot/host.mjs'
import {heldByCaller,take} from '../shoot/lock.mjs'
const [out,...views]=process.argv.slice(2),W=Number(process.env.W||960),H=Number(process.env.H||640),base=process.env.BASE||'http://127.0.0.1:5411/'
mkdirSync(out,{recursive:true})
const free=heldByCaller()?()=>{}:await take(()=>console.log('waiting for the render lock')),browser=await start(),said=new Set()
try{
 const p=await browser.newPage({viewport:{width:W,height:H}});p.setDefaultTimeout(900000)
 p.on('pageerror',e=>console.log('PAGE',e.message))
 p.on('console',m=>{const t=m.text().slice(0,900);if((m.type()==='error'||t.startsWith('WHO'))&&!said.has(t)){said.add(t);console.log(t)}})
 await p.routeWebSocket(/./,()=>{})
 await p.route('**/ride.html*',r=>r.fulfill({contentType:'text/html',body:page('<canvas></canvas>')}))
 await p.goto(base+'ride.html?graphics=gl')
 await p.evaluate(async()=>{await (await import('/tools/career/photo-page.ts')).open(document.querySelector('canvas'))})
 for(const v of views){
  const [site,...more]=v.split(':'),o=Object.fromEntries(more.map(q=>q.split('='))),t0=Date.now()
  const ask={site:+site,...(o.k?{k:+o.k}:{}),...(o.m?{mount:+o.m}:{}),...(o.rider?{rider:o.rider}:{}),...(o.seed?{seed:o.seed}:{}),...(o.only?{only:+o.only}:{}),...(o.turn?{turn:+o.turn}:{}),...(o.fast?{fast:+o.fast}:{}),...(o.v?{version:+o.v}:{}),...(o.kind?{want:{kind:o.kind}}:{}),...(process.env.FRAMES?{frames:+process.env.FRAMES}:{}),who:'who' in o,low:'low' in o,evening:'evening' in o}
  try{const got=await p.evaluate(a=>window.photos(a),ask);console.log(v,JSON.stringify(got.score),((Date.now()-t0)/1000).toFixed(1)+' s');for(const {data,...q} of got.list){const name=`${v.replace(/[:=]/g,'-')}-${q.i}`;if(data)writeFileSync(`${out}/${name}.jpg`,Buffer.from(data,'base64'));console.log(' ',name,JSON.stringify(q))}}
  catch(e){console.log('FAILED',v,String(e).slice(0,900))}
 }
}finally{await browser.close();await free()}
