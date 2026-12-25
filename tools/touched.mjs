// Loaded before a test by tools/tests.mjs (node --import). Notes every file of
// the repository that the test reads, imports, lists or looks for, and writes
// the list when the test ends well. The next run only repeats the test if one
// of them has changed. A test that starts another program or a worker can't be
// followed and is never left out.
import fs from 'node:fs'
import cp from 'node:child_process'
import {createRequire,registerHooks,syncBuiltinESMExports} from 'node:module'
import {resolve,sep} from 'node:path'
import {fileURLToPath} from 'node:url'
import {isMainThread} from 'node:worker_threads'
const out=process.env.TOUCHED,home=process.cwd()+sep,write=fs.writeFileSync
// The loader of tsx is a worker of its own. What it reads, the main thread asks for.
if(out&&isMainThread){
 const files=new Set,lists=new Set
 let lost=''
 const note=(set,p)=>{
  try{
   if(p instanceof URL||typeof p==='string'&&p.startsWith('file:'))p=fileURLToPath(p)
   if(typeof p!=='string')return
   p=resolve(p)
   if((p+sep).startsWith(home)&&!p.startsWith(home+'node_modules'))set.add(p.slice(home.length).replaceAll('\\','/').split('?')[0])
  }catch{}
 }
 const wrap=(on,name,set)=>{const was=on[name];if(was)on[name]=Object.assign(function(p,...rest){note(set,p);return was.call(this,p,...rest)},was)}
 for(const n of ['readFileSync','readFile','openSync','open','existsSync','exists','statSync','stat','lstatSync','lstat','accessSync','access','createReadStream','realpathSync','copyFileSync','copyFile'])wrap(fs,n,files)
 for(const n of ['readFile','open','stat','lstat','access','copyFile'])wrap(fs.promises,n,files)
 const list=(on,name)=>{const was=on[name];on[name]=function(p,o,...rest){if(o?.recursive){lost||='lists a folder with all below it, not followed: '+p;if(name==='readdirSync'){lost='';note(lists,p+'/**')}}else note(lists,p+'/*');return was.call(this,p,o,...rest)}}
 list(fs,'readdirSync');list(fs,'readdir');list(fs.promises,'readdir')
 for(const n of ['globSync','glob','opendirSync','opendir'])if(fs[n]){const was=fs[n];fs[n]=function(...a){lost||=n;return was.apply(this,a)}}
 for(const n of ['spawn','spawnSync','exec','execSync','execFile','execFileSync','fork']){const was=cp[n];cp[n]=function(...a){lost||='starts '+a[0];return was.apply(this,a)}}
 const threads=createRequire(import.meta.url)('node:worker_threads'),Worker=threads.Worker
 threads.Worker=class extends Worker{constructor(...a){lost||='starts a worker';super(...a)}}
 syncBuiltinESMExports()
 registerHooks({
  resolve(name,context,next){
   const r=next(name,context)
   if(r.url?.startsWith('file:'))note(files,r.url.split(/[?#]/)[0])
   return r
  }
 })
 note(files,process.argv[1])
 process.on('exit',code=>{if(!code)write(out,JSON.stringify({lost,files:[...files].sort(),lists:[...lists].sort()}))})
}
