// Between the page and the first picture of the ride the canvas still holds what was drawn on it
// last, and that may be a horse in a yard. A page that stood over its own photograph leaves the
// photograph there until the arena has been drawn, without a word on it.
import {app} from '../app/state'
import {ui} from '../ui'
import './curtain.css'
const waits=()=>app.screen==='riding'&&(app.startWait||!!app.presentation)
// Called while the page still stands. What comes back is called when the ride has been made.
export function curtain(page=ui.querySelector<HTMLElement>('.cover')){
 const still=[...page?.querySelectorAll<HTMLElement>(':scope>.ground')??[]].filter(e=>getComputedStyle(e).display!=='none')
 return ()=>{
  if(!page||!still.length||!waits())return
  const cloth=page.cloneNode(false) as HTMLElement;cloth.classList.add('curtain');cloth.inert=true;cloth.append(...still);document.body.append(cloth)
  const gone=()=>{if(waits())requestAnimationFrame(gone);else requestAnimationFrame(()=>cloth.remove())}
  requestAnimationFrame(gone)
 }
}
