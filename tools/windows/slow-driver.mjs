// DOES ANYTHING DRAW BEFORE ITS SHADERS ARE READY? A driver on Linux has every shader at once, so
// nobody sees it there; on Windows such a picture stops the screen until the driver is done. Here
// each shader pretends to need some seconds, and everything that draws with one before is named.
//   node tools/windows/slow-driver.mjs GAME [stop...]     stops: ride lesson yard stable (all of them)
// The two halves of the packed game are one with a comma: 'Showjumper/resources/game,Showjumper 2/game'.
//   SECONDS=4 ...                                         how long a shader takes
// A short shader, such as that of a blur, is only counted: Windows has it in a few hundredths of a second.
// Nothing is really drawn. The game takes the computer for one with a real card.
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {extname,join} from 'node:path'
import {chromium} from 'playwright'
const [game,...asked]=process.argv.slice(2),stops=asked.length?asked:['ride','lesson','yard','stable'],slow=+(process.env.SECONDS??4)*1000
if(!game)throw Error('node tools/windows/slow-driver.mjs GAME')
const kinds={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.wasm':'application/wasm','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2'}
const server=createServer(async(q,r)=>{
 const name=decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html')
 try{if(name.includes('..'))throw 0;let body;for(const part of game.split(','))body??=await readFile(join(part,name)).catch(()=>undefined);if(!body)throw 0;r.writeHead(200,{'content-type':kinds[extname(name)]??'application/octet-stream'}).end(body)}catch{r.writeHead(404).end()}
})
await new Promise(go=>server.listen(0,'127.0.0.1',go))
function driver(slow){
 Error.stackTraceLimit=40
 const G=WebGL2RenderingContext.prototype,at=new WeakMap(),name=new WeakMap(),text=new WeakMap();let used
 const early=window.early=[],own=n=>G[n],source=own('shaderSource'),attach=own('attachShader'),link=own('linkProgram'),use=own('useProgram'),ask=own('getProgramParameter')
 const blame=(p,what)=>{const left=at.get(p)+slow-performance.now();if(left>0){at.set(p,0);early.push({what,shader:name.get(p).what,long:name.get(p).long,left:Math.round(left),who:new Error().stack.split('\n').slice(3,24).map(l=>/at (?:Object\.|\w+\.)?([\w$.]+) /.exec(l)?.[1]).filter(f=>f&&!/^(new|onFirstUse|getUniforms|setProgram|renderBufferDirect|renderObjects?|renderScene|_renderScene)$/.test(f)).join(' < ')})}}
 G.shaderSource=function(s,t){text.set(s,{what:/#define SHADER_NAME (\w+)/.exec(t)?.[1]??'?',long:t.replace(/#if[\s\S]*?#endif|\/\/.*/g,'').length});source.call(this,s,t)}
 G.attachShader=function(p,s){const a=text.get(s),b=name.get(p);name.set(p,b&&b.long>a.long?b:a);attach.call(this,p,s)}
 G.linkProgram=function(p){at.set(p,performance.now());link.call(this,p)}
 G.useProgram=function(p){used=p;use.call(this,p)}
 G.getProgramParameter=function(p,n){if(n===0x91B1)return performance.now()-at.get(p)>slow;if(n===this.LINK_STATUS||n===this.ACTIVE_UNIFORMS)blame(p,'asks');return ask.call(this,p,n)}
 for(const n of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced','drawRangeElements'])G[n]=()=>{if(used)blame(used,'draws')}
 const get=own('getParameter');G.getParameter=function(n){return n===37446?'ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Direct3D11 vs_5_0 ps_5_0, D3D11)':n===37445?'Google Inc. (NVIDIA)':n===7937?'WebKit WebGL':get.call(this,n)}
 const extension=own('getExtension');G.getExtension=function(n){return n==='KHR_parallel_shader_compile'?{COMPLETION_STATUS_KHR:0x91B1}:extension.call(this,n)}
}
const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader']});let bad=0
try{
 const page=await browser.newPage({viewport:{width:1280,height:720}});page.on('pageerror',e=>{bad++;console.log('PAGE '+e.message.slice(0,300))})
 await page.addInitScript(driver,slow);await page.goto(`http://127.0.0.1:${server.address().port}/`);await page.waitForSelector('#first',{timeout:90000})
 const words=()=>page.evaluate(()=>[document.body.className,document.getElementById('preparing')?.textContent??'',document.getElementById('ui').innerText.replace(/\s+/g,' ').slice(0,90)].join(' | '))
 const tell=async stop=>{const all=await page.evaluate(()=>window.early.splice(0)),l=all.filter(q=>q.long>12000),short=all.length-l.length;bad+=l.length;console.log(`${l.length?'EARLY ':'ok    '}${stop}${short?`, and ${short} short ones`:''}  ${await words()}`);for(const q of l.slice(0,12))console.log(`   ${q.what} with ${q.shader} (${(q.long/1000).toFixed(0)} kB) ${q.left} ms too soon: ${q.who}`)}
 // Until the wait is over: neither a sign nor a line that says Loading.
 const settle=async(most=60)=>{const said=new Set();for(let i=0,calm=0;i<most*4&&calm<12;i++){const w=/(Loading[^|]{0,6}%)/.exec(await words());if(w)said.add(w[1]);calm=w||!(await page.evaluate(()=>window.early!==undefined))?0:calm+1;await page.waitForTimeout(250)}if(said.size)console.log(`      said Loading, ${said.size} numbers`)}
 const press=async act=>{await page.evaluate(a=>{const b=document.createElement('button');b.dataset.act=a;b.hidden=true;document.getElementById('ui').append(b);b.click();b.remove()},act)}
 await settle();await tell('first page')
 if(stops.includes('ride')){await page.keyboard.press('KeyW');await settle();await page.keyboard.down('KeyW');await page.waitForTimeout(3000);await page.keyboard.up('KeyW');await tell('ride')}
 await page.keyboard.press('Escape');await page.waitForTimeout(300);await press('home');await settle();await tell('menu')
 for(const [stop,act] of [['lesson','lesson3'],['yard','yard'],['stable','circuit stable']])if(stops.includes(stop)){for(const a of act.split(' ')){await press(a);await page.waitForTimeout(700)}await settle();await tell(stop);await press('home');await page.waitForTimeout(400)}
}finally{await browser.close();server.close()}
console.log(bad?bad+' pictures come before their shaders':'Nothing is drawn before its shaders are ready');process.exitCode=bad?1:0
