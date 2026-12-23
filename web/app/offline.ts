import {tr} from '../../content/text'
import {on} from './actions'
import {app} from './state'
let installing=false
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
  report(tr`Checking game files for offline play…`)
  const reg=await navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'})
  const worker=reg.installing||reg.waiting||reg.active
  if(!worker)throw Error()
  if(worker.state==='installing')await new Promise<void>((resolve,reject)=>{
   const timer=setTimeout(()=>reject(),90000)
   const check=()=>{
    if(worker.state==='installing')return
    clearTimeout(timer);worker.removeEventListener('statechange',check)
    if(worker.state==='redundant')reject()
    else resolve()
   }
   worker.addEventListener('statechange',check);check()
  })
  if(worker===reg.waiting&&reg.active){report(tr`Update ready. Close all game tabs to activate it.`);return}
  const active=(await navigator.serviceWorker.ready).active
  if(!active)throw Error()
  await new Promise<void>((resolve,reject)=>{
   const pipe=new MessageChannel(),timer=setTimeout(()=>{pipe.port1.close();reject()},35000)
   pipe.port1.onmessage=e=>{clearTimeout(timer);pipe.port1.close();if(e.data)resolve();else reject()}
   active.postMessage('verify',[pipe.port2])
  })
  report(tr`Offline game files verified. Reopen this address to play.`)
 }catch{report(tr`Offline check failed. Reconnect and try again on HTTPS or localhost with free storage.`)}
 finally{installing=false}
}
// What the buttons do.
on('offline',()=>installOffline())
