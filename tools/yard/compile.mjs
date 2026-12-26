// The shaders that cost.mjs --keep=FILE has written down, given to Microsoft's compiler, step by step.
// What it needs is told in tools/windows/shaders.mjs, whose way this is.
//   node tools/yard/compile.mjs FILE d3dcompiler_47.dll [part of a step] [OUT]
import {execFile} from 'node:child_process'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {existsSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {promisify} from 'node:util'
const run=promisify(execFile),[file,dll,step='',to='/tmp/yard-shaders']=process.argv.slice(2),out=resolve(to)
if(!file||!dll)throw Error('node tools/yard/compile.mjs FILE d3dcompiler_47.dll [part of a step] [OUT]')
await mkdir(out,{recursive:true})
const all=JSON.parse(await readFile(file,'utf8')).filter(q=>q.step.includes(step)),known=existsSync(join(out,'times.json'))?JSON.parse(await readFile(join(out,'times.json'),'utf8')):{},jobs=new Map()
// Text that was timed before is not timed again.
for(const q of all)for(const k of ['v','f']){const id=createHash('sha1').update(q[k]).digest('hex').slice(0,12);q['id'+k]=id;if(!(id in known))jobs.set(id,[q[k],k])}
const list=[],left=[],turn=[...jobs]
await Promise.all([0,1,2,3].map(async()=>{for(let j;j=turn.pop();){
 const [id,[text,k]]=j,at=join(out,id),src=at+(k==='v'?'.vert':'.frag')
 await writeFile(src,(text.includes('#version')?text.replace(/^\s*#version 300 es/,'#version 310 es'):'#version 100\n'+text).replace(/\baverage\b/g,'average_'))
 try{await run('glslangValidator',['-G100','--aml','--amb','-o',at+'.spv',src]);await run('spirv-cross',[at+'.spv','--hlsl','--shader-model','50','--output',at+'.hlsl'])
  await writeFile(at+'.hlsl',(await readFile(at+'.hlsl','utf8')).replace(/ : register\([stubc]\d+(, space\d+)?\)/g,''));list.push(`${id} ${k==='v'?'vs':'ps'}_5_0 Z:${at}.hlsl`)
 }catch(e){left.push(id+' '+String(e.stdout||e.stderr||e).slice(0,200))}
}}))
const exe=join(out,'compile.exe');if(!existsSync(exe))await run('x86_64-w64-mingw32-gcc',['-O1','-o',exe,new URL('../windows/compile.c',import.meta.url).pathname,'-ldxguid'])
const wine=['/usr/lib/wine/wine64','/usr/bin/wine'].find(existsSync)??'wine',env={HOME:out,PATH:process.env.PATH,WINEPREFIX:join(out,'wine'),WINEDEBUG:'-all',WINEDLLOVERRIDES:'d3dcompiler_47=n,b;mscoree,mshtml='}
await run(wine,['cmd','/c','ver'],{env}).catch(()=>{})
await Promise.all([0,1,2].map(async n=>{
 const part=list.filter((_,i)=>i%3===n);if(!part.length)return
 const at=join(out,'list'+n);await writeFile(at,part.join('\n')+'\n')
 for(const l of (await run(wine,[exe,'Z:'+resolve(dll),'Z:'+at],{env,maxBuffer:1e8})).stdout.split(/\r?\n/)){const [id,ms,,how]=l.split('\t');if(ms)known[id]=how==='ok'?+ms:-1}
}))
await writeFile(join(out,'times.json'),JSON.stringify(known))
const steps=new Map()
for(const q of all){q.ms=Math.max(0,known[q.idf]??0)+Math.max(0,known[q.idv]??0);const s=steps.get(q.step)??[];s.push(q);steps.set(q.step,s)}
for(const [name,s] of steps){
 console.log(`\n${name}: ${s.length} shaders, ${(s.reduce((n,q)=>n+q.ms,0)/1000).toFixed(1)} s of one core`)
 for(const q of s.sort((a,b)=>b.ms-a.ms))console.log(`${(q.ms/1000).toFixed(2).padStart(7)}  ${q.name} | ${q.who} | ${q.key.split(',').at(-1).slice(0,50)} ${known[q.idf]===-1||known[q.idv]===-1?'FAILED':''}`)
}
for(const l of left)console.log('! not translated '+l)
