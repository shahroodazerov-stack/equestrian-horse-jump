// Takes the still pictures of the empty box that stand there while the barn is
// being fetched: day, evening and lamp light, wide and tall. They have to be
// taken again whenever the box, the row across the way, the light of the hours
// or `first` in web/yard/pages/play.ts has changed. Needs the server.
//   flock /tmp/render.lock node tools/shoot/yard-still.mjs OUT-DIR [wide|tall]
// The barn of the first page lies over the canvas and is taken away first.
// Writes PNG. tools/assets/yard/stills.py turns them into public/stable/still-*.webp.
import {chromium} from 'playwright'
const [out,only]=process.argv.slice(2),base=process.env.BASE||'http://127.0.0.1:5183/',k=Number(process.env.K||1)
const sizes={wide:[2240,960],tall:[896,960]},hours={day:[12.6,12],evening:[18.3,12],lamp:[21.6,12]}
const browser=await chromium.launch({executablePath:process.env.CHROME||'/opt/pw-browsers/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--use-angle=swiftshader']})
try{for(const [shape,[W,H]] of Object.entries(sizes)){
 if(only&&only!==shape)continue
 const p=await browser.newPage({viewport:{width:Math.round(W*k),height:Math.round(H*k)}});p.setDefaultTimeout(900000);p.on('pageerror',e=>console.log('PAGE',e.message));await p.routeWebSocket(/./,()=>{})
 await p.addInitScript(()=>{localStorage.setItem('athens-04',JSON.stringify({quality:3}));const real=requestAnimationFrame.bind(window);let held=false;window.requestAnimationFrame=f=>held?0:real(f);window.hold=()=>{held=true}})
 await p.goto(base);await p.waitForSelector('body:not(.coming) .home')
 for(const [name,[at,week]] of Object.entries(hours)){
  // The first page lies over the canvas with a photograph of its own, so all but the canvas goes.
  await p.evaluate(async([at,week])=>{
   hold();const own=f=>performance.getEntriesByType('resource').map(e=>e.name).find(u=>u.split('?')[0].endsWith(f))??f,{app}=await import(own('/web/app/state.ts')),{yard}=await import(own('/web/yard/pages/play.ts'));if(!window.alone_){window.alone_=document.createElement('style');alone_.textContent='body>*:not(#arena){display:none!important}#arena{display:block!important;opacity:1!important;transform:none!important;visibility:visible!important;filter:none!important}';document.head.append(alone_)}
   const v=app.view;window.y??=await yard(v.r,v.models(),app.idle,{low:false,rich:true,software:v.software},()=>[innerWidth,innerHeight]);const y=window.y
   y.show({look:{leather:'oak'},mood:{manner:{},seed:1,lively:.5},slate:{name:'',about:'',blood:'',rows:[],found:[],standing:'',trust:''},away:true,dirt:0,shine:50,weight:50,beside:[],week,hour:{at,wet:0}},'in')
   await y.set.ready();y.empty();const {firstView}=await import(own('/web/present.ts'));for(let i=0;i<8;i++){y.draw();const w=firstView(v.r);while(w.poll()==='pending')await new Promise(r=>setTimeout(r,8));w.dispose()}
  },[at,week])
  await p.waitForTimeout(300);await p.screenshot({path:`${out}/${shape}-${name}.png`});console.log(shape,name)
 }
 await p.close()
}}finally{await browser.close()}
