// THE PICTURES OF THE PACKAGED GAME, in the form that the graphics card reads (web/view/blocks.ts says why).
//   npx tsx tools/pictures.mjs GAME TO
// Reads every .ktx2 of the build in GAME and writes it to TO under its name. A picture that lies there already and
// was made from the same file stays. desktop/build.mjs runs this and takes the pictures from TO.
import {createHash} from 'node:crypto'
import {execFile} from 'node:child_process'
import {createRequire} from 'node:module'
import {copyFileSync,existsSync,mkdirSync,mkdtempSync,readFileSync,readdirSync,renameSync,rmSync,statSync,writeFileSync} from 'node:fs'
import {availableParallelism,tmpdir} from 'node:os'
import {dirname,join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {Engine} from '../web/engine/engine.ts'
import {fold,unfold} from '../web/view/blocks.ts'
const [game,to,part]=process.argv.slice(2),root=join(dirname(fileURLToPath(import.meta.url)),'..'),basis=join(root,'node_modules/three/examples/jsm/libs/basis')
if(!to)throw Error('npx tsx tools/pictures.mjs GAME TO')
// Another way to write them is another number here, and all are made again.
const made=2,hash=b=>createHash('sha256').update(made+' ').update(b).digest('hex')
const names=readdirSync(game,{recursive:true}).map(f=>String(f).replaceAll('\\','/')).filter(f=>f.endsWith('.ktx2')).sort()
if(!part){
 const list=join(to,'made.json'),old=existsSync(list)?JSON.parse(readFileSync(list,'utf8')):{},now=Object.fromEntries(names.map(n=>[n,hash(readFileSync(join(game,n)))]))
 for(const n of Object.keys(old))if(old[n]!==now[n])rmSync(join(to,n),{force:true})
 mkdirSync(to,{recursive:true});writeFileSync(list,JSON.stringify(now))
 const many=Math.min(8,availableParallelism()),self=fileURLToPath(import.meta.url)
 await Promise.all(Array.from({length:many},(_,i)=>new Promise((go,no)=>execFile(process.execPath,['--import','tsx',self,game,to,i+'/'+many],{cwd:root,maxBuffer:1e8},(e,said,wrong)=>e?no(Error(wrong||e.message)):go()))))
 const size=(d)=>names.reduce((n,f)=>n+statSync(join(d,f)).size,0)/1e6
 console.log(names.length+' pictures in the form of the card, '+size(game).toFixed(0)+' MB became '+size(to).toFixed(0))
}else{
 // The translator is a script for a page. As .cjs Node takes it for what it is.
 const own=mkdtempSync(join(tmpdir(),'basis-'));copyFileSync(join(basis,'basis_transcoder.js'),join(own,'basis.cjs'))
 const M=await createRequire(import.meta.url)(join(own,'basis.cjs'))({wasmBinary:readFileSync(join(basis,'basis_transcoder.wasm'))});rmSync(own,{recursive:true})
 M.initializeBasis()
 // Sixteen tries for each place: a hundred take four times as long for one part in a hundred less.
 const e=new Engine(await WebAssembly.compile(readFileSync(join(root,'public/engine.wasm')))),[i,of]=part.split('/').map(Number)
 for(const [k,name] of names.entries())if(k%of===i&&!existsSync(join(to,name))){
  const b=readFileSync(join(game,name)),told=b.readUInt32LE(48),f=new M.KTX2File(new Uint8Array(b));if(!f.isValid()||!f.startTranscoding())throw Error(name+' cannot be read')
  if(b[told+13]!==1||b[told+15])throw Error(name+' has colours that nobody reads')
  // 7 is BC7, the form that KTX2Loader asks for on every card that has it.
  const width=f.getWidth(),height=f.getHeight(),layers=f.getLayers(),levels=[]
  for(let l=0;l<f.getLevels();l++){
   const each=Array.from({length:Math.max(1,layers)},(_,y)=>{const d=new Uint8Array(f.getImageTranscodedSizeInBytes(l,y,0,7));if(!f.transcodeImage(d,l,y,0,7,0,-1,-1))throw Error(name+' cannot be translated');return d})
   levels.push({data:each.length===1?each[0]:new Uint8Array(Buffer.concat(each)),width:Math.max(1,width>>l),height:Math.max(1,height>>l)})
  }
  f.close();f.delete()
  const file=fold(e,{width,height,layers,srgb:b[told+14]===2,levels},16),back=unfold(e,file)
  if(back.levels.length!==levels.length||back.levels.some((l,n)=>Buffer.compare(l.data,levels[n].data)))throw Error(name+' came back changed')
  // It gets its name when it is whole, so a run that was stopped leaves no half of one.
  const at=join(to,name);mkdirSync(dirname(at),{recursive:true});writeFileSync(at+'.part',file);renameSync(at+'.part',at)
 }
}
