// The game's own files, served under a private scheme. Nothing outside the
// folder of the game can be read, and nothing is listening on the network.
import {readFile} from 'node:fs/promises'
import {extname,join,normalize,sep} from 'node:path'
export const scheme='stride',home=scheme+'://game/index.html'
const kinds={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',json:'application/json',wasm:'application/wasm',webp:'image/webp',png:'image/png',jpg:'image/jpeg',svg:'image/svg+xml',woff2:'font/woff2',woff:'font/woff',mp3:'audio/mpeg',wav:'audio/wav',txt:'text/plain; charset=utf-8',hdr:'application/octet-stream',bin:'application/octet-stream'}
// Everything the page runs comes from the game itself. Pictures and clips made
// while playing are blobs.
const policy="default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; connect-src 'self' blob: data:; worker-src 'self' blob:; object-src 'none'; base-uri 'none'; form-action 'none'"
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
export async function answer(root,request){
 const file=locate(root,request.url)
 if(!file||request.method!=='GET')return new Response('Not found',{status:404})
 try{
  const body=await readFile(file)
  return new Response(body,{headers:{'content-type':kinds[extname(file).slice(1)]??'application/octet-stream','content-length':String(body.length),'content-security-policy':policy,'x-content-type-options':'nosniff','cache-control':'no-cache'}})
 }catch{return new Response('Not found',{status:404})}
}
