// How long a player waits: from the press on the first page to the barn, and
// from the press to the horse. The game runs at its own pace here, nothing is
// held. Needs the server.
//   flock /tmp/render.lock node tools/shoot/yard-time.mjs [seconds to stand on the first page, 0.3]
// Q (quality), W, H, BASE, SAVEDATA=1 as on a phone connection.
import {chromium} from 'playwright'
const rest=Number(process.argv[2]||.3),base=process.env.BASE||'http://127.0.0.1:5183/',W=Number(process.env.W||1280),H=Number(process.env.H||720)
const browser=await chromium.launch({executablePath:process.env.CHROME||'/opt/pw-browsers/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--use-angle=swiftshader']})
try{
 const p=await (await browser.newContext({viewport:{width:W,height:H}})).newPage();p.setDefaultTimeout(100000);p.on('pageerror',e=>console.log('PAGE',e.message))
 await p.routeWebSocket(/./,()=>{})
 await p.addInitScript(([q,save])=>{localStorage.setItem('athens-04',JSON.stringify({quality:q}));if(save)Object.defineProperty(navigator,'connection',{value:{saveData:true,effectiveType:'3g'}})},[Number(process.env.Q||1),!!process.env.SAVEDATA])
 await p.goto(base);await p.waitForSelector('.home');await p.waitForTimeout(rest*1000)
 for(const visit of ['first','second']){
  const files=await p.evaluate(()=>performance.getEntriesByType('resource').filter(e=>/\/stable\//.test(e.name)).map(e=>e.name.split('/').pop()+' '+Math.round(e.responseEnd)))
  console.log(visit,JSON.stringify(await p.evaluate(()=>new Promise(done=>{
   const t0=performance.now(),out={};let b=document.querySelector('[data-act=stable]');if(!b){b=document.createElement('button');b.dataset.act='stable';document.querySelector('.home nav').append(b)}
   b.click();out.click=Math.round(performance.now()-t0)
   const look=()=>{const t=Math.round(performance.now()-t0),s=document.getElementById('yard-still'),has=s&&s.complete!==false&&+getComputedStyle(s).opacity>.5&&!s.hidden;
    if(!out.barn&&(has||!document.body.classList.contains('yard-dark')))out.barn=t
    if(!document.body.classList.contains('yard-dark')&&document.body.classList.contains('in-yard')){out.horse=t;done(out);return}
    if(t>90000){out.late=true;done(out);return}setTimeout(look,8)};look()
  }))),rest?'already loaded: '+files.join(', '):'')
  await p.waitForTimeout(400);await p.evaluate(()=>document.querySelector('[data-act=back]').click());await p.waitForSelector('.home');await p.waitForTimeout(500)
 }
}finally{await browser.close()}
