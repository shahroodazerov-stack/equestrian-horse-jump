// One picture at a time on this machine. The lock is the same file that
// `flock /tmp/render.lock` uses, so both ways of taking it respect each other.
// If the caller already stands inside such a flock, there is nothing to take.
import {spawn} from 'node:child_process'
import {readdirSync,readFileSync,statSync} from 'node:fs'
export const lockFile=process.env.RENDER_LOCK||'/tmp/render.lock'
const parent=pid=>{try{return Number(readFileSync(`/proc/${pid}/stat`,'utf8').replace(/^.*\) /s,'').split(' ')[1])}catch{return 0}}
// Does this process or one that started it hold the lock?
export function heldByCaller(){
 let file
 try{file=statSync(lockFile)}catch{return false}
 for(let pid=process.pid;pid>1;pid=parent(pid)){
  let open=[]
  try{open=readdirSync(`/proc/${pid}/fd`)}catch{continue}
  for(const fd of open)try{
   const s=statSync(`/proc/${pid}/fd/${fd}`)
   if(s.ino===file.ino&&s.dev===file.dev&&/FLOCK/.test(readFileSync(`/proc/${pid}/fdinfo/${fd}`,'utf8')))return true
  }catch{}
 }
 return false
}
// Resolves with the way to give it back. It is also given back if we die.
export function take(waiting=()=>{}){
 return new Promise(done=>{
  const child=spawn('flock',[lockFile,'sh','-c','echo mine; cat >/dev/null'],{stdio:['pipe','pipe','ignore']})
  const late=setTimeout(waiting,1500)
  let settled=false
  const go=free=>{if(settled)return;settled=true;clearTimeout(late);done(free)}
  child.once('error',()=>go(()=>{})) // No flock on this machine.
  child.stdout.once('data',()=>go(()=>new Promise(r=>{child.once('exit',r);child.stdin.end()})))
  child.once('exit',()=>go(()=>{}))
  child.stdin.on('error',()=>{})
 })
}
