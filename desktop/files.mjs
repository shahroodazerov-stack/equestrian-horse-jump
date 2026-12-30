// The game's own files, served under a private scheme. Nothing outside the
// folder of the game can be read, and nothing is listening on the network.
import {stat} from 'node:fs/promises'
import {createReadStream,existsSync,readFileSync,readdirSync,statSync} from 'node:fs'
import {Readable} from 'node:stream'
import {basename,dirname,extname,join,normalize,sep} from 'node:path'
export const scheme='stride',home=scheme+'://game/index.html'
const kinds={
 html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',
 json:'application/json',wasm:'application/wasm',webp:'image/webp',png:'image/png',jpg:'image/jpeg',
 svg:'image/svg+xml',woff2:'font/woff2',woff:'font/woff',mp3:'audio/mpeg',wav:'audio/wav',
 webm:'audio/webm',opus:'audio/opus',flac:'audio/flac',glb:'model/gltf-binary',ktx2:'image/ktx2',
 txt:'text/plain; charset=utf-8',hdr:'application/octet-stream',bin:'application/octet-stream',
 vault:'application/octet-stream',eqmp:'application/octet-stream',pieces:'application/octet-stream'
}
// Everything the page runs comes from the game itself. Pictures and clips made
// while playing are blobs. The part that unpacks the compressed pictures
// (basis_transcoder.js) writes its own small functions, hence 'unsafe-eval':
// without it every surface of the game stays black.
const policy="default-src 'self'; script-src 'self' 'wasm-unsafe-eval' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; connect-src 'self' blob: data:; worker-src 'self' blob:; object-src 'none'; base-uri 'none'; form-action 'none'"

function cleanPath(address){
 let url
 try{url=new URL(address)}catch{return}
 if(url.protocol!==scheme+':'||url.host!=='game')return
 let name
 try{name=decodeURIComponent(url.pathname)}catch{return}
 if(name.includes('\0')||name.includes('\\'))return
 return name==='/'?'/index.html':name
}

export function locate(root,address){
 const name=cleanPath(address)
 if(!name)return
 const base=normalize(root.endsWith(sep)?root:root+sep),file=normalize(join(base,name))
 return file.startsWith(base)?file:undefined
}
// Where a file may not be as large as the whole game, it comes in several (SPLIT in build.mjs).
// Whoever unpacks them has the folders beside each other, or each in a folder of its own.
export const laterParts=[{name:'Showjumper 2',holds:['trees','rider']},{name:'Showjumper 3',holds:['crowd','sound','country','footing','places','wild']}]
// All carry the same mark, so that a part of another day is never taken for the new one.
const mark=at=>{try{return readFileSync(join(at,'part.txt'),'utf8')}catch{return ''}}
// Where each of the later parts lies, or nothing where it is missing.
export function others(program){
 const own=mark(join(program,'resources/game')),bases=[program,dirname(program),dirname(dirname(program))].map(base=>{
  let all=[];try{all=readdirSync(base,{withFileTypes:true}).filter(d=>d.isDirectory()&&d.name.startsWith('Showjumper')).map(d=>join(base,d.name))}catch{}
  return [base,...all]
 }).flat()
 return laterParts.map(part=>bases.flatMap(d=>[join(d,'game'),join(d,part.name,'game')]).find(at=>own&&mark(at)===own&&part.holds.every(n=>existsSync(join(at,n)))))
}
// Nothing from elsewhere is in the page, so its threads may share memory (web/engine/engine.ts).
export const alone={'cross-origin-opener-policy':'same-origin','cross-origin-embedder-policy':'require-corp','cross-origin-resource-policy':'same-origin'}

// Pre-built O(1) lookup Map from normalized URL pathname -> {file, size} across all roots
// (single folder or SPLIT=1 multi-folder layout), eliminating sequential ENOENT probes.
const rootIndexes=new Map()

export function buildIndex(roots){
 const list=[roots].flat().filter(Boolean)
 const key=list.map(r=>normalize(r)).join('\0')
 const existing=rootIndexes.get(key)
 if(existing)return existing
 const map=new Map()
 for(const root of list){
  const base=normalize(root.endsWith(sep)?root:root+sep)
  try{
   for(const entry of readdirSync(base,{recursive:true,withFileTypes:true})){
    if(!entry.isFile())continue
    const full=join(entry.parentPath,entry.name)
    const rel='/'+full.slice(base.length).replaceAll('\\','/')
    if(map.has(rel))continue
    try{
     const st=statSync(full)
     map.set(rel,{file:full,size:st.size})
    }catch{}
   }
  }catch{}
 }
 // Keep cache bounded in long-lived test processes creating many temp roots.
 if(rootIndexes.size>16)rootIndexes.clear()
 rootIndexes.set(key,map)
 return map
}

// Entry HTML and manifests stay no-cache; versioned/static game assets are immutable for V8/HTTP cache reuse.
const mutableNames=new Set(['index.html','manifest.json','sw.js','part.txt'])
function cacheHeader(file){
 const ext=extname(file).slice(1).toLowerCase()
 if(ext==='html'||mutableNames.has(basename(file)))return 'no-cache'
 return 'public, max-age=31536000, immutable'
}

function streamResponse(file,size,request){
 const ext=extname(file).slice(1).toLowerCase()
 const baseHeaders={
  'content-type':kinds[ext]??'application/octet-stream',
  'accept-ranges':'bytes',
  'content-security-policy':policy,
  'x-content-type-options':'nosniff',
  'cache-control':cacheHeader(file),
  ...alone
 }
 const range=request.headers?.get?.('range')
 if(range&&size>0){
  const m=/^bytes=(\d*)-(\d*)$/.exec(range.trim())
  if(m){
   let start=m[1]===''?0:Number(m[1])
   let end=m[2]===''?size-1:Math.min(size-1,Number(m[2]))
   if(m[1]===''&&m[2]!==''){start=Math.max(0,size-Number(m[2]));end=size-1}
   if(start<=end&&start<size){
    const stream=createReadStream(file,{start,end,highWaterMark:256*1024})
    return new Response(Readable.toWeb(stream),{
     status:206,
     headers:{...baseHeaders,'content-range':`bytes ${start}-${end}/${size}`,'content-length':String(end-start+1)}
    })
   }
   return new Response('Range Not Satisfiable',{status:416,headers:{'content-range':`bytes */${size}`,...alone}})
  }
 }
 const stream=createReadStream(file,{highWaterMark:256*1024})
 return new Response(Readable.toWeb(stream),{
  status:200,
  headers:{...baseHeaders,'content-length':String(size)}
 })
}

export async function answer(roots,request){
 const list=[roots].flat().filter(Boolean)
 const rel=cleanPath(request.url)
 if(!list.length||!rel||request.method!=='GET')return new Response('Not found',{status:404})
 // Enforce path-containment invariant via locate() before O(1) index lookup.
 const safeFirst=locate(list[0],request.url)
 if(!safeFirst)return new Response('Not found',{status:404})
 // Normalize relative key matching index keys ('/' + posix path relative to root).
 const base0=normalize(list[0].endsWith(sep)?list[0]:list[0]+sep)
 const normRel='/'+safeFirst.slice(base0.length).replaceAll('\\','/')
 const index=buildIndex(list)
 const hit=index.get(normRel)
 if(hit){
  return streamResponse(hit.file,hit.size,request)
 }
 // Fallback for any file added after startup without probing all split folders blindly:
 // check only root 0 or the single matching split root by top-level directory.
 const top=normRel.slice(1).split('/')[0]
 const partIdx=laterParts.findIndex(p=>p.holds.includes(top))
 const candidateRoot=partIdx>=0&&list[partIdx+1]?list[partIdx+1]:list[0]
 const file=locate(candidateRoot,request.url)
 if(file){
  try{
   const st=await stat(file)
   if(st.isFile()){
    index.set(normRel,{file,size:st.size})
    return streamResponse(file,st.size,request)
   }
  }catch{}
 }
 return new Response('Not found',{status:404})
}
