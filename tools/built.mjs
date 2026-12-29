// Which sources each compiled engine was built from. A merge joins the sources of two people and
// keeps the compiled file of one of them: the game then runs an engine that nobody can read.
//   node tools/built.mjs ride36 world    notes them, and the compile scripts do it by themselves
//   node tools/built.mjs                 says what has to be built again
// The notes lie in sim/built.json. A finished riding is held by tests/old-rides.ts instead.
import {createHash} from 'node:crypto'
import {existsSync,readFileSync,readdirSync,writeFileSync} from 'node:fs'
import {dirname,join,relative} from 'node:path'
import {fileURLToPath} from 'node:url'
const root=join(dirname(fileURLToPath(import.meta.url)),'..'),notes=join(root,'sim/built.json')
export const engines={
 ride31:['sim/ride31.cpp','tools/compile-ride31.sh'],
 ride36:['sim/ride36.cpp','tools/compile-ride36.sh'],
 ride37:['sim/ride37.cpp','tools/compile-ride37.sh'],
 ride38:['sim/ride38.cpp','tools/compile-ride38.sh'],
 world:['sim/world/world.cpp','tools/compile-world.sh'],
 engine:['engine/','tools/compile-engine.sh']
}
// Of engine/ everything counts that can end in the game. Tests and tools do not.
const inEngine=(at='engine')=>readdirSync(join(root,at),{withFileTypes:true}).flatMap(f=>f.isDirectory()?/^(out|tests|bench|tools)$/.test(f.name)?[]:inEngine(at+'/'+f.name):/\.(h|inl|cpp|cmake)$|^CMakeLists\.txt$/.test(f.name)?[at+'/'+f.name]:[])
// What a riding with the engine's fences is linked with, as in tools/compile-doors.sh.
export const doors=['sim/world/doors.cpp',...['core/src/scalar','core/src/hash',...['course','fence','world','solver','closest','manifold','hollow','shape','tree','still'].map(f=>'physics/src/'+f)].map(f=>`engine/${f}.cpp`)]
// And from riding 37 on with the horse of the engine, as in tools/compile-saves.sh.
export const saves=['sim/world/saves.cpp',...['core/src/math',...['anatomy','body','fall','gait','leap','moves','reach','rider','rig','saves','spread','treads','tree'].map(f=>'horse/src/'+f),...['bed','hoof','soil','sole'].map(f=>'physics/src/'+f)].map(f=>`engine/${f}.cpp`)]
// The file and everything that it includes from the repository, each one once.
export function sourcesOf(file,all=new Set()){
 if(all.has(file))return all
 all.add(file)
 for(const [,name] of readFileSync(join(root,file),'utf8').matchAll(/^\s*#\s*include\s+"([^"]+)"/gm)){
  const found=[join(dirname(file),name),join('sim',name),join('engine',name)].find(q=>existsSync(join(root,q)))
  if(!found)throw Error(`${file} includes ${name}, which is not there`)
  sourcesOf(found,all)
 }
 return all
}
const sum=bytes=>createHash('sha256').update(bytes).digest('hex').slice(0,16)
// The engine is built twice, for one core and for several.
const outOf=name=>name==='engine'?['engine.wasm','engine-threads.wasm','engine-threads.js']:[name+'.wasm']
export function stateOf(name){
 const [source,script]=engines[name],h=createHash('sha256')
 for(const file of [...new Set([...source==='engine/'?inEngine():sourcesOf(source),.../^ride3[678]$/.test(name)?['tools/compile-doors.sh',...doors.flatMap(f=>[...sourcesOf(f)])]:[],...name==='ride37'||name==='ride38'?['tools/compile-saves.sh',...saves.flatMap(f=>[...sourcesOf(f)])]:[],script])].sort())h.update(file+'\0').update(readFileSync(join(root,file))).update('\0')
 return {from:h.digest('hex').slice(0,16),wasm:sum(Buffer.concat(outOf(name).map(f=>readFileSync(join(root,'public',f)))))}
}
export function stale(){
 const noted=JSON.parse(readFileSync(notes,'utf8'))
 return Object.keys(engines).flatMap(name=>{
  const now=stateOf(name),was=noted[name]
  return !was||was.from!==now.from?[`${name}: the sources have changed since it was built`]:was.wasm!==now.wasm?[`${name}: public/${name}.wasm is not the one that was built from these sources`]:[]
 }).map(text=>`${text}. Run bash tools/compile-${text.split(':')[0]}.sh`)
}
if(process.argv[1]&&relative(process.argv[1],fileURLToPath(import.meta.url))===''){
 const names=process.argv.slice(2)
 if(names.length){
  const all=existsSync(notes)?JSON.parse(readFileSync(notes,'utf8')):{}
  for(const n of names){if(!engines[n])throw Error('No engine '+n);all[n]=stateOf(n)}
  writeFileSync(notes,JSON.stringify(Object.fromEntries(Object.keys(engines).filter(n=>all[n]).map(n=>[n,all[n]])),null,1)+'\n')
 }else{
  const all=stale();console.log(all.join('\n')||'Every engine is built from the sources beside it');process.exitCode=all.length?1:0
 }
}
