// Builds the game with a still picture in place of the 3D scene, serves it and
// goes through tests/pages.mjs in parts, several at a time. About a minute.
//   CHROME=/path/to/chrome node tools/pages.mjs [parts]
import {spawn,spawnSync} from 'node:child_process'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
const TARGET=mkdtempSync(tmpdir()+'/still-'),port=process.env.PORT||'4179',vite='node_modules/vite/bin/vite.js'
let failed=[]
const built=spawnSync('node',[vite,'build','--config','tests/still.config.mjs'],{env:{...process.env,TARGET},encoding:'utf8'})
if(built.status!==0){console.log(built.stdout+built.stderr);process.exit(1)}
const server=spawn('node',[vite,'preview','--outDir',TARGET,'--port',port,'--strictPort','--host','127.0.0.1'],{stdio:'ignore'})
try{
 const DEV=`http://127.0.0.1:${port}/`
 for(let i=0;;i++){try{if((await fetch(DEV)).ok)break}catch{}if(i>60)throw Error('The server does not answer');await new Promise(r=>setTimeout(r,250))}
 const parts=process.argv.length>2?process.argv.slice(2):['lesson','first','many','1280','pad','1920','844','390','keys']
 const one=ONLY=>new Promise(done=>{
  const child=spawn('node',['tests/pages.mjs'],{env:{...process.env,DEV,ONLY,ROUNDS:process.env.ROUNDS||'12'}})
  let out='';child.stdout.on('data',d=>out+=d);child.stderr.on('data',d=>out+=d)
  child.on('close',code=>{if(code)failed.push(ONLY);console.log((code?'FAILED ':'ok ')+ONLY+'\n'+out.trim());done()})
 })
 await Promise.all([0,1,2,3].map(async()=>{while(parts.length)await one(parts.shift())}))
}finally{server.kill();rmSync(TARGET,{recursive:true,force:true})}
if(failed.length){console.log('Failed: '+failed.join(', '));process.exit(1)}
