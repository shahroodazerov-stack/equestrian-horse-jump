// THE RING OF THE NEXT RIDE IS BUILT IN THE MENU. While the first page still shows the
// photograph of the barn nothing moves, so nobody sees a part of the work go by, and every
// button answers between two of them. The barn comes alive when the ring stands
// (interface/barn-front.ts waits for `ringReady`). Whoever goes to another page that needs
// the canvas stops it, and it goes on with the next visit to the menu.
import type {Course} from '../../content/courses'
import {trial} from '../career/photos/desk'
import {rehearse} from '../interface/before-scene'
import {arrived,travel} from '../travel'
import {spare} from '../yard/barn/still'
import {app} from './state'
const pages=['home','settings','aids','controls','level','comp','circuit','train','field','archive','career','found','today']
let going:Promise<void>|undefined
export const ringReady=()=>going??Promise.resolve()
export function makeReady(next:()=>{c:Course,horse:number}|undefined){
 // The processor alone would take a minute for it. And the photographer of the last round
 // still needs its ring.
 if(going||app.view.software||trial.left)return
 const here=()=>pages.includes(app.screen)
 const work=async()=>{
  const n=next();if(!n)return
  // The files of a far place come first, but the barn does not wait for a slow line.
  if(!arrived(n.c)){if(spare())return;await Promise.race([travel(n.c).catch(()=>{}),new Promise(go=>setTimeout(go,4000))]);if(!arrived(n.c)||!here())return}
  await rehearse(n.c,n.horse,here)
 }
 going=work().catch(e=>console.error(e)).finally(()=>{going=undefined})
}
