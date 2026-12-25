// Between the page and the first picture of the ride the canvas still holds what was drawn on it
// last, and that may be a horse in a yard. A page that stood over its own photograph leaves the
// photograph there until the arena has been drawn, without a word on it. A page without one that
// leads to another place shows the photograph of that place: Rome is not announced in Paris.
import type {Course} from '../../content/courses'
import {app} from '../app/state'
import {ui} from '../ui'
import {groundOf} from './pictures'
import {gateOf} from './taken'
import './curtain.css'
// The name of the photograph of the place where a course stands. Lessons and training are at home.
const placeOf=(c?:Course)=>c&&(c.circuit?String(c.circuit.site):c.land?'land-'+c.land:c.mode===1?'dressage':'../home-wide')
const picture=(name:string)=>{const box=document.createElement('div');box.innerHTML=groundOf(name,0,gateOf(name));return [...box.querySelectorAll<HTMLImageElement>('.ground')]}
// Loaded beforehand by a page that offers the way to another place.
export const fetchPlace=(site:number)=>{picture(String(site))}
const waits=()=>app.screen==='riding'&&(app.startWait||!!app.presentation)
// Called while the page still stands. What comes back is called when the ride has been made.
export function curtain(from?:Course,to?:Course,page=ui.querySelector<HTMLElement>('.cover')){
 const still=[...page?.querySelectorAll<HTMLElement>(':scope>.ground')??[]].filter(e=>getComputedStyle(e).display!=='none'),was=placeOf(from),is=placeOf(to)
 // At the first start nothing has been drawn that would be wrong, unless it goes to a show.
 if(page&&!still.length&&is&&was!==is&&(was||to?.circuit))still.push(...picture(is))
 return ()=>{
  if(!page||!still.length||!waits())return
  // A photograph that was coming closer goes on from where it is.
  for(const e of still){const at=e.getAnimations?.()[0]?.currentTime;if(typeof at==='number')e.style.animationDelay=`-${at}ms`}
  const cloth=page.cloneNode(false) as HTMLElement;cloth.classList.add('curtain');cloth.inert=true;cloth.append(...still);document.body.append(cloth)
  const gone=()=>{if(waits())requestAnimationFrame(gone);else requestAnimationFrame(()=>cloth.remove())}
  requestAnimationFrame(gone)
 }
}
