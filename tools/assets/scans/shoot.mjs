// Pictures of scanned plants (CC0 and CC BY, named in list.json) for the cells of the leaf sheet.
//   node tools/assets/scans/shoot.mjs FOLDER OUT look NAME ...      what a model looks like from six sides
//   node tools/assets/scans/shoot.mjs FOLDER OUT [CELL ...]         every cell of list.json, or those named
// FOLDER holds the unpacked glTF of each model (FOLDER/sf/NAME); it lies outside the repository. Then paste.py lays them on the sheet.
import {createServer} from 'node:http'
import {existsSync,mkdirSync,readFileSync,readdirSync,writeFileSync} from 'node:fs'
import {dirname,extname,join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {createRequire} from 'node:module'
const here=dirname(fileURLToPath(import.meta.url)),root=resolve(here,'../../..'),[src,out,...rest]=process.argv.slice(2);mkdirSync(out,{recursive:true})
const kinds={'.js':'text/javascript','.html':'text/html','.json':'application/json','.gltf':'application/json','.png':'image/png','.jpeg':'image/jpeg','.jpg':'image/jpeg'}
const file=n=>{for(const d of ['sf','ph']){const f=join(src,d,n);if(existsSync(f)){const g=readdirSync(f).find(x=>x.endsWith('.gltf'));if(g)return d+'/'+n+'/'+g}}throw Error('There is no '+n+' in '+src)}
const server=createServer((q,a)=>{const u=decodeURIComponent(q.url.split('?')[0]),f=u==='/'?join(here,'page.html'):u.startsWith('/three/')?join(root,'node_modules/three',u.slice(7)):u.startsWith('/m/')?join(src,u.slice(3)):'';if(f.includes('..')||!existsSync(f)){a.writeHead(404);a.end();return}a.writeHead(200,{'content-type':kinds[extname(f)]??'application/octet-stream'});a.end(readFileSync(f))}).listen(0,'127.0.0.1')
await new Promise(r=>server.on('listening',r))
const {chromium}=createRequire(import.meta.url)('playwright'),b=await chromium.launch(process.env.CHROME||existsSync('/opt/pw-browsers/chromium')?{executablePath:process.env.CHROME||'/opt/pw-browsers/chromium'}:{}),p=await b.newPage();p.on('pageerror',e=>console.log('!',String(e).slice(0,300)));p.on('console',m=>m.type()==='error'&&console.log('!',m.text().slice(0,200)))
await p.goto(`http://127.0.0.1:${server.address().port}/`);await p.waitForFunction(()=>document.title==='ready')
const take=async (name,q)=>{const t=Date.now(),d=await p.evaluate(q=>window.shoot(q),{...q,from:file(q.from)});writeFileSync(join(out,name+'.png'),Buffer.from(d.col,'base64'));if(d.nor)writeFileSync(join(out,name+'-n.png'),Buffer.from(d.nor,'base64'));console.log(name,(Date.now()-t)/1000|0,'s',d.box.map(v=>v.map(x=>+x.toFixed(3)).join(' ')).join(' to '))}
try{
 if(rest[0]==='look')for(const n of rest.slice(1))for(const [i,look] of [[0,0,1],[1,0,0],[0,0,-1],[-1,0,0],[0,1,0],[0,-1,0]].entries())await take(n+'-'+i,{from:n,look,S:256})
 else{const list=JSON.parse(readFileSync(join(here,'list.json'),'utf8'));for(const q of list)if(!rest.length||rest.some(r=>q.cell===r||q.cell.startsWith(r+'.')))await take(q.cell,{S:256,lamps:24,...q})}
}finally{await b.close();server.close()}
