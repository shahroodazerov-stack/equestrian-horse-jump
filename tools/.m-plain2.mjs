// every picture that is put in blocks: drawn plain and drawn from the blocks, level by level
import {readFileSync,existsSync,statSync} from 'node:fs';import {createServer} from 'node:http';import {chromium} from 'playwright'
import {join,extname} from 'node:path'
const root='/tmp/plain2',place=process.argv[2]??'0',quality=+(process.argv[3]??3)
const type={'.html':'text/html','.js':'text/javascript','.css':'text/css','.wasm':'application/wasm','.json':'application/json','.webp':'image/webp'}
const server=createServer((q,r)=>{let p=join(root,decodeURIComponent(new URL(q.url,'http://x').pathname));if(existsSync(p)&&statSync(p).isDirectory())p+='/index.html';if(!existsSync(p)){r.writeHead(404);return r.end()}
 let b=readFileSync(p);if(/\.js$/.test(p)){b=Buffer.from(b.toString().replace(/after\w* = 3e4/,(m)=>m.replace('3e4','1e3')).replace(/function (put\S*)\((\w+), (\w+)\) \{/,(m,n,x,y)=>m+`window.compare?.(${x},${y}.levels);`))}
 r.writeHead(200,{'content-type':type[extname(p)]??'application/octet-stream','cross-origin-opener-policy':'same-origin','cross-origin-embedder-policy':'require-corp'});r.end(b)});await new Promise(g=>server.listen(0,'127.0.0.1',g))
const browser=await chromium.launch({executablePath:'/opt/pw-browsers/chromium',args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--use-angle=swiftshader']}),page=await browser.newPage({viewport:{width:640,height:360}});page.setDefaultTimeout(400000)
page.on('console',m=>/warn|error/.test(m.type())&&!/ReadPixels/.test(m.text())&&console.log(m.text().slice(0,300)));page.on('pageerror',e=>console.log('page '+e.message.slice(0,200)))
await page.addInitScript(([quality,plain])=>{
 localStorage.setItem('last-stride-first','1');localStorage.setItem('athens-04',JSON.stringify({quality,mute:true}))
 window.plainPictures=plain;window.empty=0;const P=WebGL2RenderingContext.prototype;for(const n of ['compressedTexSubImage2D','compressedTexImage2D','compressedTexSubImage3D','compressedTexImage3D']){const o=P[n];P[n]=function(...a){if(a.some(x=>ArrayBuffer.isView(x)&&!x.byteLength))window.empty++;return o.apply(this,a)}}
const ask=WebGL2RenderingContext.prototype.getParameter;WebGL2RenderingContext.prototype.getParameter=function(n){return n===37446?'ANGLE (NVIDIA GeForce RTX 3060 Direct3D11)':ask.call(this,n)}
},[quality,process.argv[4]==='plain'])
const press=async a=>{await page.evaluate(a=>{const b=document.createElement('button');b.dataset.act=a;b.hidden=true;document.getElementById('ui').append(b);b.click();b.remove()},a);await page.waitForTimeout(300)}
await page.goto(`http://127.0.0.1:${server.address().port}/`);await page.waitForSelector('body:not(.coming) .home',{state:'attached'});await page.waitForSelector('#load',{state:'detached'});await page.waitForTimeout(3000)

const t0=Date.now(),say=x=>console.log(((Date.now()-t0)/1e3).toFixed(0)+' s '+x)
const ride=async(place,name)=>{
 for(const a of ['circuit','city'+place,'lights0','enterGP'])await press(a)
 for(let i=0;i<60&&!await page.evaluate(()=>!!document.getElementById('hud')||!!document.getElementById('preparing')||/Loading/.test(document.body.innerText));i++)await press('before-ride')
 await page.waitForFunction(()=>!!document.getElementById('hud')&&/\d\.\d\d m\b|\bFaults\b/.test(document.body.innerText)&&!/Loading/.test(document.body.innerText)&&!document.getElementById('preparing'),undefined,{polling:200})
 await page.evaluate(async()=>{for(let since=performance.now();performance.now()-since<4000;await new Promise(g=>requestAnimationFrame(g)))if(document.getElementById('preparing')||/Loading/.test(document.body.innerText)||!/0\.00/.test(document.body.innerText))since=performance.now()})
 await page.screenshot({path:'/tmp/back-'+name+'.png',timeout:300000});say(name)
 await page.waitForTimeout(3000);await page.screenshot({path:'/tmp/back-'+name+'.png',timeout:300000});say(name+' later, empty '+await page.evaluate(()=>window.empty)+' heap '+await page.evaluate(()=>(performance.memory.usedJSHeapSize/1e6).toFixed(0)))
}
await ride(0,'xplain2');await page.evaluate(async()=>{await performance.measureUserAgentSpecificMemory()});await page.waitForTimeout(3000);await page.evaluate(async()=>{await performance.measureUserAgentSpecificMemory()});say('plain2 after '+await page.evaluate(()=>(performance.memory.usedJSHeapSize/1e6).toFixed(0)));await browser.close();server.close();process.exit(0)