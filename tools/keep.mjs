// FINISHED WORK FOR THE GAME. Plays the build in dist/ and packs what comes out the same at every
// start into dist/kept/*.vault, where the game finds it (web/engine/kept.ts). Belongs to every build that players get:
//   npm run build && npm run keep
// It needs Chromium (npx playwright install chromium, or CHROMIUM=/path). Without it the game works all of it out at
// each start, as before. GAME names another folder than dist/.
import {createServer} from 'node:http'
import {existsSync,mkdirSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {readFile} from 'node:fs/promises'
import {extname,join} from 'node:path'
import {chromium} from 'playwright'
import {Engine} from '../web/engine/engine.ts'
import {packed} from '../web/engine/kept.ts'
const game=process.env.GAME||'dist',out=join(game,'kept'),kinds={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.wasm':'application/wasm','.webp':'image/webp','.woff2':'font/woff2'}
rmSync(out,{recursive:true,force:true});mkdirSync(out,{recursive:true})
const server=createServer(async(q,r)=>{
 try{const n=decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'),b=await readFile(join(game,n));r.writeHead(200,{'content-type':kinds[extname(n)]??'application/octet-stream','cross-origin-opener-policy':'same-origin','cross-origin-embedder-policy':'require-corp'}).end(b)}catch{r.writeHead(404).end()}
});await new Promise(go=>server.listen(0,'127.0.0.1',go))
const at=[process.env.CHROMIUM,'/opt/pw-browsers/chromium'].find(p=>p&&existsSync(p))
const browser=await chromium.launch({...at?{executablePath:at}:{},args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--use-angle=swiftshader']})
const page=await browser.newPage({viewport:{width:1280,height:720}});page.setDefaultTimeout(240000);page.on('console',m=>/warn|error/.test(m.type())&&!/GL Driver|404/.test(m.text())&&console.log('  said: '+m.text().slice(0,240)));page.on('pageerror',e=>console.log('  page: '+e.message.slice(0,200)))
const all=new Map(),times=new Map()
// Nobody looks at the picture, so nothing is drawn, and no shader is built.
await page.addInitScript(()=>{
 for(const n of ['drawArrays','drawElements','drawRangeElements','drawArraysInstanced','drawElementsInstanced'])WebGL2RenderingContext.prototype[n]=()=>{}
 const give=WebGL2RenderingContext.prototype.shaderSource;WebGL2RenderingContext.prototype.shaderSource=function(s,text){give.call(this,s,'#version 300 es\n'+(/gl_Position/.test(text)?'void main(){gl_Position=vec4(0.);}':'precision highp float;out vec4 o;void main(){o=vec4(1.);}'))}
 const ask=WebGL2RenderingContext.prototype.getParameter;WebGL2RenderingContext.prototype.getParameter=function(n){return n===37446?'ANGLE (NVIDIA GeForce RTX 3060 Direct3D11)':ask.call(this,n)}
 window.keptHere=[];window.keeping=(name,bytes,ms)=>window.keptHere.push([name,bytes.slice(),ms])
})
const e=new Engine(new WebAssembly.Module(readFileSync('public/engine.wasm'))),home=`http://127.0.0.1:${server.address().port}/`
const quiet=()=>page.waitForFunction(()=>!/Loading/.test(document.body.innerText)&&!document.getElementById('preparing'),undefined,{polling:200})
// Before the page goes: what it worked out comes over here.
const fetchAll=async()=>{
 for(const [i,[name,ms]] of (await page.evaluate(()=>window.keptHere.map(([n,,ms])=>[n,ms]))).entries()){
  if(all.has(name))continue
  const text=await page.evaluate(i=>new Promise(go=>{const r=new FileReader();r.onload=()=>go(r.result.slice(r.result.indexOf(',')+1));r.readAsDataURL(new Blob([window.keptHere[i][1]]))}),i)
  all.set(name,Buffer.from(text,'base64'));times.set(name,ms);if(process.env.SAY)console.log('  '+name)
 }
 await page.evaluate(()=>{window.keptHere.length=0})
}
const taken=new Set()
// Whatever was worked out since the last file goes into this one.
const file=async name=>{
 await fetchAll()
 const own=[...all].filter(([n])=>!taken.has(n));own.forEach(([n])=>taken.add(n));if(!own.length)return
 if(process.env.RAW)for(const [n,b] of own)writeFileSync(join(process.env.RAW,n.replaceAll(' ','-')+'.bin'),b)
 const bytes=packed(e,own);writeFileSync(join(out,name+'.vault'),bytes)
 console.log(`${name}: ${own.length} things, ${(own.reduce((n,[,b])=>n+b.length,0)/1e6).toFixed(1)} MB in ${(bytes.length/1e6).toFixed(1)}, ${(own.reduce((n,[k])=>n+times.get(k),0)/1000).toFixed(1)} s of work`)
 for(const [n,b] of own.sort((a,b)=>times.get(b[0])-times.get(a[0])))console.log(`   ${String(times.get(n)|0).padStart(5)} ms ${(b.length/1e6).toFixed(2).padStart(6)} MB  ${n}`)
}
const words=process.argv.slice(2)
try{
 // The first minute of a new player, then the first page of one who knows the game.
 await page.goto(home);await page.waitForFunction(()=>/Start riding/.test(document.body.innerText),undefined,{polling:200});await quiet();await fetchAll()
 await page.evaluate(()=>localStorage.setItem('last-stride-first','1'));await page.reload();await page.waitForSelector('.home',{state:'attached'});await quiet();await page.waitForTimeout(6000);await quiet()
 await file('start')
}finally{await browser.close();server.close()}
process.exit(0)
