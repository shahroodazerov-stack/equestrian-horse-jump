import {tr} from '../../content/text'
import {on} from './actions'
import {app} from './state'
let installing=false

// Ask the active service worker to cache a venue's assets concurrently in the background.
export async function cacheVenueAssets(paths:readonly string[]):Promise<boolean>{
 if(!paths.length||typeof navigator==='undefined'||!('serviceWorker' in navigator))return false
 try{
  const reg=await navigator.serviceWorker.getRegistration('./')
  const active=reg?.active
  if(!active)return false
  return await new Promise<boolean>(resolve=>{
   const pipe=new MessageChannel(),timer=setTimeout(()=>{pipe.port1.close();resolve(false)},60000)
   pipe.port1.onmessage=e=>{clearTimeout(timer);pipe.port1.close();resolve(!!e.data)}
   active.postMessage({type:'cache',paths:[...paths]},[pipe.port2])
  })
 }catch{return false}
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
  await new Promise<void>((resolve,reject)=>{
   const pipe=new MessageChannel(),timer=setTimeout(()=>{pipe.port1.close();reject()},35000)
   pipe.port1.onmessage=e=>{clearTimeout(timer);pipe.port1.close();if(e.data)resolve();else reject()}
   active.postMessage('verify',[pipe.port2])
  })
  report(tr`Ready to play offline.`)
 }catch{report(tr`Could not be saved for offline play. Check the connection and the free space.`)}
 finally{installing=false}
}
// What the buttons do.
on('offline',()=>installOffline())
