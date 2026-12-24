// The close pictures of the pages about riding, tack and controls: the hand on the rein, the boot
// at the girth, the bit in the mouth. The game drew them itself, tools/interface/closeups.mjs.
// A still stands there at once. Where there is a film of a few strides it goes over it as
// soon as it can play. With reduced motion and on the lightest picture the still remains.
import {app} from '../app/state'
import {low} from '../app/apply'
import {ui} from '../ui'
import './closeups.css'
// Where the subject is, as a share of the width: a narrow window is cut around it.
const at:Record<string,number>={set:.66,line0:.6,line1:.66,eye:.68,leg:.72,hands:.62,seat0:.64,seat1:.64,turn:.6,marks0:.6,marks1:.66,bit:.66,leathers:.68,spurs:.62,studs:.62,reins:.72,legleft:.62,lead:.66,gaits:.7,gate:.76,camera:.8,above:.62}
const films=new Set<string>([])
const calm=()=>app.cfg.reduced||matchMedia('(prefers-reduced-motion:reduce)').matches
const src=(name:string)=>`./closeups/${name}.webp`
let now='',turn=0
const kept=new Map<string,HTMLImageElement>()
const image=(name:string)=>{let i=kept.get(name);if(!i){i=new Image();i.src=src(name);kept.set(name,i)}return i}
export const stage=(name:string)=>{now='';return `<div class="closeups" aria-hidden="true"><img alt="" style="--hx:${at[name]??.6}" src="${src(name)}"></div>`}
// Another picture is a cut: the new one comes a hand's breadth from the side it is on and stands.
export function closeup(name:string){
 if(name===now)return
 const first=!now,mine=++turn,pic=image(name);now=name
 const put=()=>{
  const box=ui.querySelector('.closeups');if(mine!==turn||!box)return
  let i=box.querySelector('img')!
  if(!first){const next=i.cloneNode() as HTMLImageElement;next.src=pic.src;next.style.setProperty('--hx',String(at[name]??.6));box.replaceChildren(next);i=next
   if(!calm())i.animate([{transform:'translateX(1.6%) scale(1.04)'},{transform:'none'}],{duration:170,easing:'cubic-bezier(.2,.8,.3,1)'})}
  if(films.has(name)&&!calm()&&!low())reel(box,name)
 }
 if(pic.complete)put();else pic.onload=put
}
function reel(box:Element,name:string){
 const v=document.createElement('video');v.muted=v.loop=v.playsInline=true;v.tabIndex=-1;v.style.setProperty('--hx',String(at[name]??.6));v.src=`./closeups/${name}.webm`
 v.addEventListener('playing',()=>v.classList.add('on'),{once:true});box.append(v);void v.play().catch(()=>v.remove())
}
export const ready=(names:string[])=>{for(const n of names)image(n)}
