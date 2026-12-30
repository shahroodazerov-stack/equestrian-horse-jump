import {tr} from '../../content/text'
import {on} from './actions'
import {app} from './state'
let installing=false

// The worker keeps what it is asked for, checked against its digest, and says whether all of it lies there now.
const keep=(active:ServiceWorker,paths:string[])=>new Promise<void>((resolve,reject)=>{
 const pipe=new MessageChannel(),timer=setTimeout(()=>{pipe.port1.close();reject(Error())},300000)
 pipe.port1.onmessage=e=>{clearTimeout(timer);pipe.port1.close();if(e.data)resolve();else reject(Error())}
 active.postMessage({type:'cache',paths},[pipe.port2])
})
// Nobody may read "Ready" before the whole game lies on this machine. It goes over in portions, because a browser
// ends a worker that is busy with one message for some minutes. What is already kept is not fetched again.
const portion=24e6
async function keepAll(active:ServiceWorker,share:(done:number)=>void){
 const res=await fetch('./manifest.json');if(!res.ok)throw Error()
 const files=await res.json() as {id:string,bytes:number}[],all=files.reduce((n,f)=>n+f.bytes,0)
 let done=0
 for(let i=0;i<files.length;){
  const paths:string[]=[];let bytes=0
  while(i<files.length&&(!paths.length||bytes+files[i].bytes<=portion)){bytes+=files[i].bytes;paths.push('./'+files[i++].id)}
  await keep(active,paths);done+=bytes;share(done/all)
 }
}

export async function installOffline(){
 if(installing)return
 installing=true
 const report=(message:string)=>{
  app.offlineText=message
  const item=document.getElementById('pack')
  if(item)item.textContent=message
 }
 try{
  if(!('serviceWorker' in navigator))throw Error()
  report(tr`Checking files`)
  const reg=await navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'})
  const worker=reg.installing||reg.waiting||reg.active
  if(!worker)throw Error()
  if(worker.state==='installing')await new Promise<void>((resolve,reject)=>{
   const timer=setTimeout(()=>reject(),30000)
   const check=()=>{
    if(worker.state==='installing')return
    clearTimeout(timer);worker.removeEventListener('statechange',check)
    if(worker.state==='redundant')reject()
    else resolve()
   }
   worker.addEventListener('statechange',check);check()
  })
  if(worker===reg.waiting&&reg.active){report(tr`Update ready. Close all tabs of the game to use it.`);return}
  const active=(await navigator.serviceWorker.ready).active
  if(!active)throw Error()
  await keepAll(active,done=>report(tr`Saving the game, ${Math.floor(done*100)} percent`))
  report(tr`Ready to play offline.`)
 }catch{report(tr`Could not be saved for offline play. Check the connection and the free space.`)}
 finally{installing=false}
}
// What the buttons do.
on('offline',()=>installOffline())
