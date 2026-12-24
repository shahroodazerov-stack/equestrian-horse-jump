// A browser with the game's drawing code in it. shoot.mjs opens one for a
// single call, keep.mjs holds on to one.
import {chromium} from 'playwright'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {dirname,resolve} from 'node:path'
import {availableParallelism} from 'node:os'
export const root=resolve(dirname(fileURLToPath(import.meta.url)),'../..')
// Serve the files of this checkout. No watcher: whoever keeps it open looks at
// the files before each use.
export async function serve(say,port=5190){
 const {createServer,createLogger}=await import('vite'),log=createLogger('error')
 let before,when=0
 log.error=text=>{
  const plain=text.replace(/\x1b\[\d+m/g,'').replace(/^.*?error: /i,'').split(/\n\s+at /)[0].trim().slice(0,900)
  if(plain===before&&Date.now()-when<5000)return
  before=plain;when=Date.now();say('error '+plain,true)
 }
 const vite=await createServer({root,logLevel:'error',customLogger:log,cacheDir:root+'/node_modules/.vite-shoot',
  server:{host:'127.0.0.1',port,hmr:false,watch:null},optimizeDeps:{include:['three','three/addons/loaders/GLTFLoader.js','three/addons/loaders/KTX2Loader.js','three/addons/utils/BufferGeometryUtils.js','three/addons/utils/SkeletonUtils.js']}})
 await vite.listen()
 return {vite,base:'http://127.0.0.1:'+vite.httpServer.address().port+'/'}
}
const fonts=['600','700'].map(w=>`<link rel="stylesheet" href="/node_modules/@fontsource/barlow-condensed/latin-${w}.css">`).join('')+`<link rel="stylesheet" href="/node_modules/@fontsource-variable/archivo/wdth.css"><style>@font-face{font-family:Besley;src:url(/web/interface/material/besley.woff2) format('woff2');font-weight:400 900}</style>`
export const page=body=>'<!doctype html><link rel="icon" href="data:,">'+fonts+'<body style="margin:0"><main id="ui" hidden></main><div id="live" hidden></div>'+body
export const start=()=>{
 const gpu=process.env.GPU==='1'
 const flags=gpu?['--enable-unsafe-webgpu','--use-vulkan=swiftshader','--enable-features=Vulkan','--disable-features=VulkanFromANGLE']:[]
 // The software renderer of these machines draws with one thread unless it is
 // asked, here for all of them. THREADS=1 leaves the others to somebody else.
 const threads=process.env.THREADS||String(availableParallelism())
 return chromium.launch({env:{...process.env,SWIFTSHADER_THREADS:threads,SWIFTSHADER_SUSTAINED_THREADS:threads},executablePath:process.env.CHROME||'/opt/pw-browsers/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--use-angle=swiftshader',...flags]})
}
// Say what went wrong in the page. A shader that does not compile only shows here.
export function listen(p,say){
 const said=new Map()
 p.on('pageerror',e=>say('PAGE '+e.message,true))
 p.on('console',m=>{
  const text=m.text(),kind=m.type()
  if(/GL Driver Message/.test(text)||kind!=='error'&&kind!=='warning')return
  // The same line once, not once for every draw.
  const plain=text.replace(/^\[\.WebGL-\w+\] ?/,'').slice(0,900)
  if(Date.now()-(said.get(plain)??0)<20000){said.set(plain,Date.now());return}
  said.set(plain,Date.now());say(kind+' '+plain,kind==='error')
 })
}
// The plain page: one canvas, and the game beside it.
export async function plainPage(browser,base,size,say){
 const p=await browser.newPage({viewport:size})
 p.setDefaultTimeout(600000)
 if(process.env.TRACE)await p.addInitScript(()=>{const e=console.error;console.error=(...a)=>e(a.map(String).join(' '),new Error().stack.split('\n').slice(2,9).join(' | '))})
 listen(p,say)
 await p.route('**/ride.html*',r=>r.fulfill({contentType:'text/html',body:page('<canvas></canvas>')}))
 await p.goto(base+'ride.html?graphics='+(process.env.GPU==='1'?'gpu':'gl'))
 await p.evaluate(async()=>{await (await import('/tools/shoot/page.ts')).open(document.querySelector('canvas'))})
 return p
}
// The page that stays: canvas and shaders outside, the game in a frame.
export async function keptPage(browser,base,size,say){
 const p=await browser.newPage({viewport:size})
 p.setDefaultTimeout(600000)
 listen(p,say)
 await p.routeWebSocket(/./,()=>{})
 await p.route('**/kept.html*',r=>r.fulfill({contentType:'text/html',body:page('<canvas></canvas><iframe style="position:fixed;inset:0;width:100vw;height:100vh;border:0"></iframe><script>'+readFileSync(root+'/tools/shoot/keeper.js','utf8')+'</script>')}))
 await p.route('**/ride.html*',r=>r.fulfill({contentType:'text/html',body:page('')}))
 await p.goto(base+'kept.html')
 let n=0
 return {page:p,
  async load(){
   await p.evaluate(()=>window.keeper.clear())
   const frame=p.frames().find(f=>f!==p.mainFrame())
   await frame.goto(base+'ride.html?graphics=gl&n='+ ++n)
   await frame.evaluate(async()=>{await (await import('/tools/shoot/page.ts')).open(parent.keeper.canvas)})
   return frame
  }}
}
