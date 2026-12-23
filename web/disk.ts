// The desktop build keeps every save a second time as a file in the player's
// folder, where Steam Cloud and the player can reach it. The file wins over
// the browser store, because it may come from another computer.
import {checked,type Disk} from './vault'
const local={settings:'athens-04',awards:'last-stride-awards'}
export async function recall(){
 for(const [key,name] of Object.entries(local)){
  const text=await window.desktop?.load(key)
  if(text)localStorage.setItem(name,text)
 }
}
export async function rides():Promise<Disk|undefined>{
 const text=await window.desktop?.load('progress')
 if(text)try{return checked(JSON.parse(text))}catch(error){console.warn('The save file belongs to another version',error)}
}
let waiting=0
export function mirror(key:'progress'|'settings',value:unknown){
 if(!window.desktop)return
 const send=()=>{void window.desktop!.store(key,JSON.stringify(value)).catch(e=>console.warn(e))}
 // A slider sends a change for every step. Write the one it rests on.
 if(key==='progress')send()
 else{clearTimeout(waiting);waiting=window.setTimeout(send,400)}
}
