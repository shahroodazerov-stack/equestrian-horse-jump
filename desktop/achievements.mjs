// Where achievements go. The game only names them. Without Steam they are kept
// in the save folder and shown nowhere else. With Steam they are passed on,
// including those earned while it was not running.
//
// A provider is {name,unlock(id)}. Another shop needs one more function here.
import {readFile} from 'node:fs/promises'
import {join} from 'node:path'
async function steam(folder){
 // The number of the app comes from the build, never from the page.
 let id=Number(process.env.STRIDE_STEAM_APP)
 if(!id)try{id=Number((await readFile(join(folder,'steam-app.txt'),'utf8')).trim())}catch{}
 if(!Number.isInteger(id)||id<=0)return
 try{
  const {default:works}=await import('steamworks.js'),client=works.init(id)
  return {name:'steam',unlock:award=>client.achievement.activate(award.toUpperCase()),overlay:()=>works.electronEnableSteamOverlay()}
 }catch(error){console.warn('Steam is not available: '+error.message)}
}
const quiet={name:'local',unlock:()=>true}
export async function achievements(folder,store){
 const provider=await steam(folder)??quiet
 let have=[]
 try{have=JSON.parse(await store.read('awards')??'[]')}catch{}
 if(!Array.isArray(have))have=[]
 const pass=id=>{try{provider.unlock(id)}catch(error){console.warn('Achievement '+id+': '+error.message)}}
 have.forEach(pass)
 return {
  provider,
  unlock(id){
   if(typeof id!=='string'||!/^[a-z0-9]{2,24}$/.test(id))return
   if(!have.includes(id)){have.push(id);void store.write('awards',JSON.stringify(have)).catch(()=>{})}
   pass(id)
  }
 }
}
