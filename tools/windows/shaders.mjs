// HOW LONG WINDOWS TAKES FOR THE SHADERS OF THE FIRST MINUTE. On Windows a browser hands every
// shader to Microsoft's compiler, which can take half a minute for one that Linux builds at once,
// and until then no picture comes. No test on Linux sees that. This starts the built game with a new
// save, writes down every shader it asks for, translates it and gives it to that very compiler in Wine.
//   node tools/windows/shaders.mjs GAME d3dcompiler_47.dll [OUT]
//   MOST=20 ...       fails if one shader takes more seconds than this (20 if nothing is said)
// GAME is a built game (dist), the DLL lies in every package for Windows. Needs wine, glslang-tools,
// spirv-cross and gcc-mingw-w64-x86-64. The translation is not the one of ANGLE, so the times
// compare shaders with each other; they are not those of a player. Let nothing else run beside it.
import {execFile} from 'node:child_process'
import {createServer} from 'node:http'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {existsSync} from 'node:fs'
import {extname,join,resolve} from 'node:path'
import {promisify} from 'node:util'
import {chromium} from 'playwright'
const run=promisify(execFile),[game,dll,to='/tmp/windows-shaders']=process.argv.slice(2),out=resolve(to),most=+(process.env.MOST??20)*1000
if(!game||!dll)throw Error('node tools/windows/shaders.mjs GAME d3dcompiler_47.dll [OUT]')
await mkdir(out,{recursive:true})
const kinds={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.wasm':'application/wasm','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2'}
const server=createServer(async(q,r)=>{
 const name=decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html')
 try{if(name.includes('..'))throw 0;const body=await readFile(join(game,name));r.writeHead(200,{'content-type':kinds[extname(name)]??'application/octet-stream'}).end(body)}catch{r.writeHead(404).end()}
})
await new Promise(go=>server.listen(0,'127.0.0.1',go))
// The game takes this for a real card. Nothing is drawn, so it goes quickly.
function listen(){
 const G=WebGL2RenderingContext.prototype,text=new WeakMap(),parts=new WeakMap(),all=window.shaders=[]
 const before=(name,f)=>{const own=G[name];G[name]=function(...a){f.apply(this,a);return own.apply(this,a)}}
 before('shaderSource',(s,t)=>text.set(s,t));before('attachShader',(p,s)=>parts.set(p,[...parts.get(p)??[],s]))
 before('linkProgram',p=>{const [vertex,fragment]=parts.get(p).map(s=>text.get(s));all.push({vertex,fragment})})
 for(const name of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced','drawRangeElements'])G[name]=()=>{}
 const ask=G.getParameter;G.getParameter=function(n){return n===37446?'ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Direct3D11 vs_5_0 ps_5_0, D3D11)':n===37445?'Google Inc. (NVIDIA)':n===7937?'WebKit WebGL':ask.call(this,n)}
}
const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--enable-unsafe-swiftshader']});let all
try{
 const page=await browser.newPage({viewport:{width:1280,height:720}});await page.addInitScript(listen)
 await page.goto(`http://127.0.0.1:${server.address().port}/`);await page.waitForSelector('#first',{timeout:90000})
 // Until no new one has come for five seconds.
 const settle=async()=>{for(let n=-1,since=0;since<5;){const now=await page.evaluate(()=>window.shaders.length);since=now===n&&now?since+1:0;n=now;await page.waitForTimeout(1000)}}
 await settle();await page.keyboard.press('KeyW');await settle();all=await page.evaluate(()=>window.shaders)
}finally{await browser.close();server.close()}
const seen=new Map();all.forEach((q,i)=>{for(const k of ['vertex','fragment'])if(!seen.has(q[k]))seen.set(q[k],{k,name:String(i).padStart(3,'0')+'-'+k+'-'+(/#define SHADER_NAME (\w+)/.exec(q[k])?.[1]??'raw')})})
const jobs=[...seen],list=[],left=[]
async function translate([text,{k,name}]){
 const at=join(out,name),file=at+(k==='vertex'?'.vert':'.frag')
 // `average` is a word of this translator.
 await writeFile(file,(text.includes('#version')?text.replace(/^\s*#version 300 es/,'#version 310 es'):'#version 100\n'+text).replace(/\baverage\b/g,'average_'))
 try{
  await run('glslangValidator',['-G100','--aml','--amb','-o',at+'.spv',file]);await run('spirv-cross',[at+'.spv','--hlsl','--shader-model','50','--output',at+'.hlsl'])
  await writeFile(at+'.hlsl',(await readFile(at+'.hlsl','utf8')).replace(/ : register\([stubc]\d+(, space\d+)?\)/g,''));list.push(`${name} ${k==='vertex'?'vs':'ps'}_5_0 Z:${at}.hlsl`)
 }catch{left.push(name)}
}
await Promise.all([0,1,2,3].map(async()=>{while(jobs.length)await translate(jobs.pop())}))
const exe=join(out,'compile.exe');await run('x86_64-w64-mingw32-gcc',['-O1','-o',exe,new URL('compile.c',import.meta.url).pathname,'-ldxguid'])
const wine=['/usr/lib/wine/wine64','/usr/bin/wine'].find(existsSync)??'wine',env={HOME:out,PATH:process.env.PATH,WINEPREFIX:join(out,'wine'),WINEDEBUG:'fixme-all',WINEDLLOVERRIDES:'d3dcompiler_47=n,b;mscoree,mshtml='}
await run(wine,['cmd','/c','ver'],{env}).catch(()=>{})
const rows=(await Promise.all([0,1,2].map(async n=>{
 const part=join(out,'list'+n);await writeFile(part,list.filter((_,i)=>i%3===n).join('\n')+'\n')
 return (await run(wine,[exe,'Z:'+resolve(dll),'Z:'+part],{env,maxBuffer:1e8})).stdout
}))).join('').split(/\r?\n/).filter(Boolean).map(l=>l.split('\t')).map(([name,ms,bytes,how])=>({name,ms:+ms,bytes:+bytes,how})).sort((a,b)=>b.ms-a.ms)
await writeFile(join(out,'times.json'),JSON.stringify(rows,null,1))
for(const q of rows.slice(0,15))console.log((q.ms/1000).toFixed(1).padStart(6)+' s  '+q.name+(q.how==='ok'?'':'  '+q.how))
console.log(`${rows.length} shaders, ${(rows.reduce((n,q)=>n+q.ms,0)/1000).toFixed(0)} s of one core${left.length?'. Not translated: '+left.join(', '):''}`)
if(rows.some(q=>q.how!=='ok'||q.ms>most)){console.log(`A shader fails or takes longer than ${most/1000} s`);process.exitCode=1}
