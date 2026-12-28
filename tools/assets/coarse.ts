// WHICH PICTURES THE CARD'S OWN BLOCKS CANNOT HOLD CLOSELY ENOUGH (web/view/squeeze-there.ts says what is enough).
//   npx tsx tools/assets/coarse.ts
// A place that is being built had each of them pressed on another core, up to a second and a half, only to throw it away.
// Writes web/view/coarse.json: file and the first digits of its hash, so that a test notices a picture that was made anew.
import {execFile} from 'node:child_process'
import {createHash} from 'node:crypto'
import {existsSync,readFileSync,readdirSync,writeFileSync} from 'node:fs'
import {availableParallelism} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {promisify} from 'node:util'
import sharp from 'sharp'
import {Engine,setEngine} from '../../web/engine/engine'
import {squeezeAll} from '../../web/view/squeeze-there'
const root=join(import.meta.dirname,'../..')
// The folders whose pictures web/land.ts, web/estate.ts, web/arena/vista.ts and web/photo-sky.ts announce with `coming`.
const folders=['land','places','sky','sky/fine']
export const mark=(name:string)=>createHash('sha256').update(readFileSync(join(root,'public',name))).digest('hex').slice(0,12)
// The rows go as a card gets them: the lowest first, or the other way round for the ground of a place.
export async function tooCoarse(name:string){
 const {data,info:{width:w,height:h}}=await sharp(join(root,'public',name)).ensureAlpha().raw().toBuffer({resolveWithObject:true})
 if(w%4||h%4||w*h<256*256)return false
 const down=name.startsWith('places/'),rows=(y:number,n:number)=>down?data.subarray(4*w*y,4*w*(y+n)):Buffer.concat(Array.from({length:n},(_,i)=>data.subarray(4*w*(h-1-y-i),4*w*(h-y-i))))
 return !squeezeAll(rows,w,h,false,false)
}
export const wake=async()=>setEngine(new Engine(await WebAssembly.compile(readFileSync(join(root,'public/engine.wasm')))))
const self=fileURLToPath(import.meta.url)
if(process.argv[1]===self){
 const names=folders.filter(d=>existsSync(join(root,'public',d))).flatMap(d=>readdirSync(join(root,'public',d)).filter(f=>f.endsWith('.webp')).map(f=>d+'/'+f)).sort(),[i,of]=(process.argv[2]??'').split('/').map(Number)
 if(of){
  await wake();const out:string[]=[];for(const [k,n] of names.entries())if(k%of===i&&await tooCoarse(n))out.push(n)
  console.log(JSON.stringify(out))
 }else{
  const many=Math.max(1,availableParallelism()-1),parts=await Promise.all(Array.from({length:many},(_,i)=>promisify(execFile)(process.execPath,['--import','tsx',self,i+'/'+many],{cwd:root})))
  const all=parts.flatMap(p=>JSON.parse(p.stdout) as string[]).sort()
  writeFileSync(join(root,'web/view/coarse.json'),JSON.stringify(Object.fromEntries(all.map(n=>[n,mark(n)])),null,1)+'\n');console.log(all.length+' of '+names.length+' stay as they are')
 }
}
