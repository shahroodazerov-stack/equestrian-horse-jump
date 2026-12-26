// WHILE THE DRIVER BUILDS. On Windows a new shader can take the driver many seconds, and whoever
// draws with it before it is there stops the whole screen. So a new scene is drawn only when all
// its shaders are, and a wait that one notices says what it is and how far it has come.
import {tr} from '../../content/text'
import {share} from '../view/warm'
import type {WebGLRenderer} from 'three'
let sign:HTMLElement|undefined,since=0,gone=0
// Said again with every picture of the wait. The first half second passes without a word.
export function building(far:number){
 // Whoever leaves the page in the middle of it does not come back to take the sign down.
 clearTimeout(gone);gone=window.setTimeout(built,500)
 const now=performance.now();since||=now;if(now-since<500)return
 if(!sign){sign=document.createElement('div');sign.id='preparing';sign.setAttribute('role','status');document.body.append(sign)}
 const text=tr`Loading`+` ${Math.min(99,Math.floor(far*100))} %`;if(sign.textContent!==text)sign.textContent=text
}
export function built(){clearTimeout(gone);sign?.remove();sign=undefined;since=0}
// Until every shader that has been asked for is there. Only a page that has nothing else to show
// says so: in front of a photograph nobody waits. A driver that is still not ready after five
// minutes never will be, and then the picture is tried as it is.
export async function linkedAll(r:WebGLRenderer,most=300000){
 // The stage of the yard is also made without a page around it, by tests and tools.
 const {app,canvas}=await import('../app/state')
 const page=app.screen,from=performance.now();let spoke=false
 while(share(r)<1&&performance.now()-from<most){
  if(app.screen===page&&canvas.classList.contains('away')){spoke=true;building(share(r))}else if(spoke){spoke=false;built()}
  await new Promise(go=>setTimeout(go,30))
 }
 if(spoke)built()
}
