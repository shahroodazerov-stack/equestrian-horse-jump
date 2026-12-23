// The fast way to take a picture. Same words as shoot.mjs, see there.
//   node tools/shoot/quick.mjs OUT_DIR "0:0:0:near=3,9" ...
//   node tools/shoot/quick.mjs --stop
import {spawn} from 'node:child_process'
import {connect} from 'node:net'
import {closeSync,mkdirSync,openSync,rmSync,statSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {root} from './host.mjs'
import {socket} from './keep.mjs'
import {parse,switches} from './views.mjs'
import {heldByCaller} from './lock.mjs'
const [out='shots',...views]=process.argv.slice(2)
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const reach=()=>new Promise(r=>{const c=connect(socket,()=>r(c));c.on('error',()=>r(undefined))})
async function call(){
 const door=socket+'.start'
 for(let i=0;i<300;i++){
  const c=await reach();if(c)return c
  // One of those who find it closed opens it.
  let first=false
  try{mkdirSync(door);first=true}catch{try{if(Date.now()-statSync(door).mtimeMs>45000)rmSync(door,{recursive:true})}catch{}}
  if(first){
   const log=openSync(socket.replace('.sock','.log'),'a')
   spawn(process.execPath,[join(root,'tools/shoot/keep.mjs')],{detached:true,stdio:['ignore',log,log],cwd:root}).unref();closeSync(log)
   for(let j=0;j<150;j++){await wait(100);const c=await reach();if(c){rmSync(door,{recursive:true,force:true});return c}}
   rmSync(door,{recursive:true,force:true})
  }
  await wait(200)
 }
 throw Error('The browser did not start. See '+socket.replace('.sock','.log'))
}
const ask=async job=>{
 const c=await call();let text='',end
 c.write(JSON.stringify(job)+'\n')
 for await(const d of c){
  text+=d;let i
  while((i=text.indexOf('\n'))>=0){const m=JSON.parse(text.slice(0,i));text=text.slice(i+1);if(m.log)console.log(m.log);else end=m}
 }
 return end??{lost:true}
}
if(out==='--stop'){const c=await reach();if(c){c.write('{"stop":true}\n');for await(const d of c);}process.exit(0)}
for(const v of views)parse(v)
const job={out:resolve(out),views,way:switches(),ask:process.env.ASK,locked:heldByCaller()}
let end=await ask(job)
// It has made way for a newer version of itself.
if(end.gone)end=await ask(job)
if(end.lost)console.log('FAILED: the browser went away. See '+socket.replace('.sock','.log'))
process.exit(end.lost||end.wrong?1:0)
