// THE FIRST PAGE IS A PHOTOGRAPH WITH WORDS ON IT, and for that neither horse nor ground has to be there. It comes as
// soon as the script and the save have been read. The files and the view (web/scene.ts) follow behind it. Whoever
// is quick finds the lines answering to the arrows. What he presses is done once the view is there, and until then a
// sign says how far it is. Only a new player still waits, because his first page is a ride.
import {building} from '../interface/building'
import {app} from './state'
let asked:string|undefined
// Supplied by boot.ts once view/load.ts arrives, keeping Three.js and GLTF loaders out of the boot shell.
let loadProgress:()=>number=()=>0
export function setLoadProgress(fn:()=>number){loadProgress=fn}
// These need nothing but the page itself.
const light=/^(go-.*|tab-.*|pad-.*|enter|padstart|back|mute|full|quit|reload|gl)$/
export const coming=()=>!app.view&&app.screen==='home'
// Whether it has to wait. The last wish counts.
export function later(act:string){
 if(!coming()||!act||light.test(act))return false
 if(asked===undefined){const say=()=>{if(asked===undefined||app.view)return;building(loadProgress());setTimeout(say,100)};setTimeout(say)}
 asked=act;return true
}
export const early=(on:boolean)=>document.body.classList.toggle('coming',on)
// The view is there. What was asked for in the meantime?
export function wish(){const a=asked;asked=undefined;return a}
