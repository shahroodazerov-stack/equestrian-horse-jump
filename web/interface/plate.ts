// The nameplate is the cursor. One lies on every page, on the control that a
// press would reach. Keys, controller and mouse all move the same one, so what
// has the focus and what looks chosen can never be two different things.
import {current,land,take,usable} from '../focus'
import {ui} from '../ui'
import {app} from '../app/state'
import {sound} from './sound'
type Box={left:number,top:number,right:number,bottom:number}
// In the ring and on a camera there is no brass, and before the start there is no
// page.
const bare=['boot','riding','salute','bow','away','photo']
// These documents are paper. Everything else is a flap of leather.
const papers=['guide','design','draw','standings']
// A line of the settings is one control, whatever stands in it.
const whole='.opt,.mix label'
// Photo mode lies over another page and has no screen of its own.
const page_=()=>app.photo?'photo':app.screen
let here:HTMLElement|undefined,last:Box|undefined,shown='',trail:string[]=[]
const typing=(e:Element|null)=>!!e?.matches('input:not([type=range],[type=checkbox]),textarea')
const rimmed=(e:HTMLElement)=>e.matches('.scroll,section,input[type=range],input[type=checkbox]')
const host=(e:HTMLElement)=>e.closest<HTMLElement>(whole)??e
// Where the plate itself lies. Under a picture it covers only the caption.
function lies(e:HTMLElement):Box{
 const b=e.getBoundingClientRect()
 if(!e.classList.contains('here')||e.matches('select,input'))return b
 const s=getComputedStyle(e,'::after'),n=(v:string)=>parseFloat(v)||0
 return {left:b.left+n(s.left),top:b.top+n(s.top),right:b.right-n(s.right),bottom:b.bottom-n(s.bottom)}
}
function slide(e:HTMLElement,a:Box,b:Box){
 if(app.cfg.reduced||matchMedia('(prefers-reduced-motion:reduce)').matches||!e.classList.contains('here')||e.matches('select,input'))return
 const px=(v:number)=>v.toFixed(1)+'px',at=getComputedStyle(e,'::after'),n=(v:string)=>parseFloat(v)||0
 const from={top:px(n(at.top)+a.top-b.top),right:px(n(at.right)+b.right-a.right),bottom:px(n(at.bottom)+b.bottom-a.bottom),left:px(n(at.left)+a.left-b.left),height:'auto'}
 const to={top:at.top,right:at.right,bottom:at.bottom,left:at.left,height:'auto'}
 e.animate([from,to],{duration:140,easing:'cubic-bezier(.3,.1,.2,1)',pseudoElement:'::after'})
 // The rivets of a large plate travel with it.
 if(e.matches('.riveted,[data-page=pause] .primary'))e.animate([{transform:`translate(${px(a.left-b.left)},${px((a.top+a.bottom-b.top-b.bottom)/2)})`},{transform:'none'}],{duration:140,easing:'cubic-bezier(.3,.1,.2,1)',pseudoElement:'::before'})
}
export function lay(to:HTMLElement,move=true){
 const e=host(to)
 if(e===here&&e.isConnected&&e.matches('.here,.rim'))return
 // The last line may have moved since, with a scroll or a change of the page.
 const from=here?.isConnected?lies(here):last
 here?.classList.remove('here','rim')
 here=e;e.classList.add(rimmed(e)?'rim':'here')
 const at=lies(e)
 if(move&&from){slide(e,from,at);sound('slide')}
 last=at
 // Whoever shows more about the line that has it: leaf.ts.
 ui.dispatchEvent(new CustomEvent('laid',{detail:e}))
}
// After every change of the page: tell the style sheet where we are, and see
// that the plate lies somewhere.
export function settle(){
 const page=page_(),back=trail.at(-2)===page
 if(page!==shown){
  const first=!shown,inside=first||bare.includes(shown)
  if(back)trail.pop();else trail.push(page)
  if(trail.length>20)trail=trail.slice(-10)
  shown=page;last=undefined
  ui.dataset.page=page
  // The leather of the first page hangs there since the game began to load.
  if(first||app.cfg.reduced)delete ui.dataset.enter;else ui.dataset.enter=back&&!inside?'back':'in'
  if(!bare.includes(page))sound(back?'back':papers.includes(page)?'paper':'page')
 }else delete ui.dataset.enter
 if(bare.includes(page)){here?.classList.remove('here','rim');here=undefined;return}
 if(!current())land(app.screen)
 const e=current()
 if(e)lay(e,ui.dataset.enter===undefined)
}
new MutationObserver(settle).observe(ui,{childList:true})
ui.addEventListener('focusin',e=>{if(!bare.includes(page_()))lay(e.target as HTMLElement,shown===app.screen)})
// A press beside a control must not leave the page without a cursor.
ui.addEventListener('focusout',e=>{
 const from=e.target as HTMLElement
 if(e.relatedTarget||typing(from))return
 setTimeout(()=>{
  if(!document.hasFocus()||current()||bare.includes(page_()))return
  if(from.isConnected&&from.offsetWidth)from.focus({preventScroll:true});else settle()
 })
})
// The mouse takes the plate along. Only a real movement counts: a page that
// opens under a resting mouse keeps its plate on the main button.
let mx=-1,my=-1
window.addEventListener('pointermove',e=>{
 if(e.pointerType==='touch'||e.buttons||e.screenX===mx&&e.screenY===my)return
 const first=mx<0;mx=e.screenX;my=e.screenY
 if(first||bare.includes(page_()))return
 const to=(e.target as HTMLElement).closest?.<HTMLElement>(usable),on=current()
 if(!to||!ui.contains(to)||to===on||typing(to)||typing(on??null)||to.matches('.scroll,section'))return
 // Over the words of a line with a slider the line itself is meant.
 take(to,false)
},{passive:true})
ui.addEventListener('pointerdown',e=>{if((e.target as HTMLElement).closest(usable))sound('press')})
// Enter and the button of a controller press as well, and come here without a pointer.
ui.addEventListener('click',e=>{if(!e.detail&&(e.target as HTMLElement).closest(usable))sound('press')},true)
