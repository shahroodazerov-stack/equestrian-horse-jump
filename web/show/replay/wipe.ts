// Two bars cross the picture, white and red, and it changes where they meet.
// The time is counted here and not by the style sheet, so that a slow machine
// still changes the picture behind them.
import './replay.css'
export const lasts=780,meets=390
// The same two bars, for a picture that has to be made first. They close, stay as long as
// it takes, and open again. The white one is on top and says what comes.
export const shuts=360
let shut=0
export function close(canvas:HTMLElement,title:string,over=''){
 document.getElementById('wipe')?.remove()
 const w=document.createElement('div');w.id='wipe';w.className='shut';w.setAttribute('aria-hidden','true');w.innerHTML='<i></i><i></i><b><small></small><span></span></b>';w.querySelector('small')!.textContent=over;w.querySelector('span')!.textContent=title
 canvas.after(w);shut=performance.now()
}
export const closing=()=>!!document.querySelector('#wipe.shut'),closed=()=>closing()&&performance.now()-shut>=shuts
export function open(){
 const w=document.getElementById('wipe');if(!w||w.className!=='shut')return
 w.className='open';setTimeout(()=>w.remove(),shuts+120)
}
export function wipe(canvas:HTMLElement,change:()=>void){
 document.getElementById('wipe')?.remove()
 const w=document.createElement('div');w.id='wipe';w.setAttribute('aria-hidden','true');w.innerHTML='<i></i><i></i>'
 canvas.after(w)
 setTimeout(change,meets);setTimeout(()=>w.remove(),lasts+120)
}
