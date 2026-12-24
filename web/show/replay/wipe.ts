// Two bars cross the picture, white and red, and it changes where they meet.
// The time is counted here and not by the style sheet, so that a slow machine
// still changes the picture behind them.
import './replay.css'
export const lasts=400,meets=200
export function wipe(canvas:HTMLElement,change:()=>void){
 document.getElementById('wipe')?.remove()
 const w=document.createElement('div');w.id='wipe';w.setAttribute('aria-hidden','true');w.innerHTML='<i></i><i></i>'
 canvas.after(w)
 setTimeout(change,meets);setTimeout(()=>w.remove(),lasts+120)
}
