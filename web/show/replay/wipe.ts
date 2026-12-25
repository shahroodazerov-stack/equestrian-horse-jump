// From one picture to the next one cuts hard. Where the next one is something else, a replay or the prize-giving, a
// plate fills the screen for a moment: the number in white, the word on the colour of the rider. Then it
// gets small, into the place where the label of the replay stands (label.ts).
import {capitals} from '../../interface/names'
import {teamStyle} from '../../interface/team'
import './label.css'
// `colour` is that of somebody else than the one who rides.
export type Plate={no?:string,word:string,colour?:string}
// Milliseconds: the picture behind the plate changes, the plate stays, and it gets small. `shuts` is what the
// screen needs to show it before something heavy is made behind it. The third note of the harp falls where it gets small.
export const meets=40,shuts=80
const stays=390,folds=170
let since=0
const now=()=>performance.now(),plate=()=>document.getElementById('wipe')
const fits=(text:string,n:number)=>String(Math.min(1,n/Math.max(1,text.length)))
function put(canvas:HTMLElement,q:Plate){
 plate()?.remove()
 const w=document.createElement('div');w.id='wipe';w.setAttribute('aria-hidden','true');if(q.colour)w.style.cssText=teamStyle(q.colour)
 for(const [tag,text,room] of [['b',q.no??'',3.3],['span',capitals(q.word),7]] as const)if(text){const e=document.createElement(tag);e.textContent=text;e.style.setProperty('--fits',fits(text,room));w.append(e)}
 canvas.after(w);since=now();return w
}
// The plate goes where the label is, and is gone when it is there. Without a label it is gone at once.
function fold(w:HTMLElement){
 const to=document.getElementById('why')?.getBoundingClientRect(),no=document.querySelector('#why .no')
 if(!to?.width||!no||!w.animate||matchMedia('(prefers-reduced-motion:reduce)').matches){w.remove();return}
 const size=parseFloat(getComputedStyle(w).fontSize),less=parseFloat(getComputedStyle(no).fontSize)
 w.className='folds'
 w.animate([{left:'0px',top:'0px',width:innerWidth+'px',height:innerHeight+'px',fontSize:size+'px'},{left:to.left+'px',top:to.top+'px',width:to.width+'px',height:to.height+'px',fontSize:less+'px'}],{duration:folds,easing:'cubic-bezier(.4,0,.15,1)',fill:'forwards'}).finished.then(()=>w.remove(),()=>w.remove())
}
const later=(w:HTMLElement)=>setTimeout(()=>{if(w.isConnected)fold(w)},Math.max(0,since+stays-now()))
// Changes the picture, behind the plate if there is one.
export function wipe(canvas:HTMLElement,change:()=>void,q?:Plate){
 const w=q&&put(canvas,q);if(!w)plate()?.remove()
 setTimeout(change,w?meets:0);if(w)later(w)
}
// The same plate for a picture that has to be made first: it stays as long as that takes.
export function close(canvas:HTMLElement,q:Plate){put(canvas,q).className='shut'}
export const closing=()=>plate()?.className==='shut',closed=()=>closing()&&now()-since>=shuts
export function open(){const w=plate();if(w?.className==='shut'){w.className='';later(w)}}
