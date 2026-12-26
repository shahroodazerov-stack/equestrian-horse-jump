// Remembers which tests have passed, and on which files. tools/touched.mjs notes
// what a test reads. A test is left out only if every one of these files, every
// folder it listed and every file it looked for in vain is as it was when it
// last passed, with the same Node and the same packages.
//   PASSED=<folder> node tools/tests.mjs   reads all lists in it, writes one
import {createHash} from 'node:crypto'
import {existsSync,mkdirSync,readFileSync,readdirSync,statSync,writeFileSync} from 'node:fs'
const keep=5
const digest=b=>createHash('sha1').update(b).digest('base64url').slice(0,16)
const seen=new Map
// What stands at a path now: its content, or that it is missing or a folder.
function now(path){
 let d=seen.get(path);if(d)return d
 if(path.endsWith('/**')||path.endsWith('/*')){
  const all=path.endsWith('/**'),dir=path.slice(0,all?-3:-2)
  try{d=digest(readdirSync(dir,{recursive:all}).map(String).sort().join('\n'))}catch{d='none'}
 }else{const s=statSync(path,{throwIfNoEntry:false});d=!s?'none':s.isDirectory()?'folder':digest(readFileSync(path))}
 seen.set(path,d);return d
}
// Whatever decides how a test runs, without being read by it.
const ground=digest(process.version+['package-lock.json','package.json','tsconfig.json','tools/touched.mjs','tools/quick.mjs','tools/passed.mjs'].map(now).join())
export class Passed{
 constructor(folder){
  this.folder=folder;this.known=new Map;this.fresh=[]
  if(existsSync(folder))for(const f of readdirSync(folder,{recursive:true}).map(String).filter(f=>f.endsWith('.json')).sort())try{
   const {ground:g,names,runs}=JSON.parse(readFileSync(folder+'/'+f,'utf8'));if(g!==ground)continue
   for(const [cmd,at,list] of runs){const all=this.known.get(cmd)??[];all.push({at,list:list.map(([n,d])=>[names[n],d])});this.known.set(cmd,all)}
  }catch(e){console.log('Not read: '+f+' '+e.message)}
 }
 same(cmd){return (this.known.get(cmd)??[]).some(r=>r.list.every(([p,d])=>now(p)===d))}
 add(cmd,note,began=Infinity){
  if(note.lost||!note.files.length)return
  // Somebody has worked on one of them while the test ran: nobody knows which state it has seen.
  if(note.files.some(p=>(statSync(p,{throwIfNoEntry:false})?.mtimeMs??0)>began))return
  const list=[...note.files,...note.lists].map(p=>[p,now(p)])
  const all=this.known.get(cmd)??[];all.push({at:Date.now(),list});this.known.set(cmd,all)
 }
 save(name){
  const names=[],index=new Map,runs=[]
  const id=p=>{if(!index.has(p)){index.set(p,names.length);names.push(p)}return index.get(p)}
  for(const [cmd,all] of this.known){
   const once=new Map;for(const r of all.sort((a,b)=>b.at-a.at)){const k=JSON.stringify(r.list);if(!once.has(k))once.set(k,r)}
   for(const r of [...once.values()].slice(0,keep))runs.push([cmd,r.at,r.list.map(([p,d])=>[id(p),d])])
  }
  mkdirSync(this.folder,{recursive:true});writeFileSync(`${this.folder}/${name}.json`,JSON.stringify({ground,names,runs}))
 }
}
