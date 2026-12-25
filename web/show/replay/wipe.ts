// Six rails in the paint of the show close over the picture, and it changes behind them.
// The time is counted here and not by the style sheet, so that a slow machine
// still changes the picture behind them.
import './replay.css'
export const lasts=780,meets=390
const rails=6,fence=Array.from({length:rails},(_,n)=>`<i style="--n:${n};--o:${rails-1-n}"></i>`).join('')
// The same rails, for a picture that has to be made first. They close, stay as long as
// it takes, and fall. A plank before them says what comes.
export const shuts=360
let shut=0
export function close(canvas:HTMLElement,title:string,over=''){
 document.getElementById('wipe')?.remove()
 const w=document.createElement('div');w.id='wipe';w.className='shut';w.setAttribute('aria-hidden','true');w.innerHTML=fence+'<b><small></small><span></span></b>';w.querySelector('small')!.textContent=over;w.querySelector('span')!.textContent=title
 canvas.after(w);shut=performance.now()
}
export const closing=()=>!!document.querySelector('#wipe.shut'),closed=()=>closing()&&performance.now()-shut>=shuts
export function open(){
 const w=document.getElementById('wipe');if(!w||w.className!=='shut')return
 w.className='open';setTimeout(()=>w.remove(),shuts+120)
}
export function wipe(canvas:HTMLElement,change:()=>void){
 document.getElementById('wipe')?.remove()
 const w=document.createElement('div');w.id='wipe';w.setAttribute('aria-hidden','true');w.innerHTML=fence
 canvas.after(w)
 setTimeout(change,meets);setTimeout(()=>w.remove(),lasts+120)
}
