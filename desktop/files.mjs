// The game's own files, served under a private scheme. Nothing outside the
// folder of the game can be read, and nothing is listening on the network.
import {readFile} from 'node:fs/promises'
import {existsSync,readFileSync,readdirSync} from 'node:fs'
import {dirname,extname,join,normalize,sep} from 'node:path'
export const scheme='stride',home=scheme+'://game/index.html'
const kinds={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',json:'application/json',wasm:'application/wasm',webp:'image/webp',png:'image/png',jpg:'image/jpeg',svg:'image/svg+xml',woff2:'font/woff2',woff:'font/woff',mp3:'audio/mpeg',wav:'audio/wav',txt:'text/plain; charset=utf-8',hdr:'application/octet-stream',bin:'application/octet-stream'}
// Everything the page runs comes from the game itself. Pictures and clips made
// while playing are blobs. The part that unpacks the compressed pictures
// (basis_transcoder.js) writes its own small functions, hence 'unsafe-eval':
// without it every surface of the game stays black.
const policy="default-src 'self'; script-src 'self' 'wasm-unsafe-eval' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; connect-src 'self' blob: data:; worker-src 'self' blob:; object-src 'none'; base-uri 'none'; form-action 'none'"
export function locate(root,address){
 let url
 try{url=new URL(address)}catch{return}
 if(url.protocol!==scheme+':'||url.host!=='game')return
 let name
 try{name=decodeURIComponent(url.pathname)}catch{return}
 if(name.includes('\0')||name.includes('\\'))return
 const base=normalize(root.endsWith(sep)?root:root+sep),file=normalize(join(base,name==='/'?'index.html':name))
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
export async function answer(roots,request){
 const files=[roots].flat().map(root=>locate(root,request.url))
 if(!files[0]||request.method!=='GET')return new Response('Not found',{status:404})
 for(const file of files)try{
  const body=await readFile(file)
  return new Response(body,{headers:{'content-type':kinds[extname(file).slice(1)]??'application/octet-stream','content-length':String(body.length),'content-security-policy':policy,'x-content-type-options':'nosniff','cache-control':'no-cache',...alone}})
 }catch{}
 return new Response('Not found',{status:404})
}
