// The tack before a ride: four things, three steps each, and the picture is the thing
// itself. Opens from the page before a ride and goes back there.
import {announce,legend,ui} from '../ui'
import {on} from '../app/actions'
import {page} from '../app/flow'
import {onScreen} from '../app/screens'
import {entryName} from '../app/format'
import {app} from '../app/state'
import {tr} from '../../content/text'
import {plainTack} from '../ride/core'
import {arrows} from './aids-page'
import {closeup,ready,stage} from './closeups'
import {about,groundWords,isPlain,least,parts,setTack,tackOf,type Part} from './tack'
import './stage.css'
import './aids-page.css'
import './tack-page.css'
let at:Part='bit'
const index=(k:Part)=>tackOf(app.course)[k]-least[k]
const steps=(k:Part)=>about()[k].steps.map((s,i)=>`<i class="${i===index(k)?'now':''}">${s.name}</i>`).join('')
function told(){
 const q=about()[at].steps[index(at)]
 return `<p class="now"><b>${tr`Gives`}</b><span>${q.gives}</span></p><p class="now"><b>${tr`Costs`}</b><span>${q.costs}</span></p>`
}
const label=(k:Part)=>`${about()[k].name}: ${about()[k].steps[index(k)].name}`
const plain=()=>`<button class="secondary" data-act="tack-plain" ${isPlain(tackOf(app.course))?'hidden':''}>${tr`Standard tack`}</button>`
export function tackPage(){
 page('tack','brief');at='bit'
 const all=about()
 ui.innerHTML=`<div class="cover stage panel aidspage tackpage">${stage(at)}<header><h1>${tr`Equipment`}</h1><p>${tr`${entryName(app.course,app.horse)}, ${groundWords(app.course).toLowerCase()}`}</p></header>
 <div class="switches">${parts.map((k,i)=>`<button data-act="tack-${k}" data-step="tack-${k}" data-part="${k}" aria-label="${label(k)}"${i?'':' data-first'}><span>${all[k].name}</span><output>${steps(k)}</output></button>`).join('')}</div><aside id="aid" aria-live="polite">${told()}</aside>
 <footer class="bar"><div class="actions" id="plain">${plain()}</div><div class="legend prompts"><button class="crumb" data-act="back" tabindex="-1"><i>${legend.back}</i>${tr`Back`}</button><div class="how">${arrows()}${tr`Change`}</div></div></footer></div>`
 announce(tr`Equipment`+'. '+groundWords(app.course));closeup(at);ready(parts)
 const root=ui.querySelector<HTMLElement>('.tackpage')!,line=(e:Event)=>(e.target as HTMLElement).closest<HTMLElement>('[data-part]')
 // A press goes round, the arrows stop at the ends. The mouse takes the step it is on.
 root.addEventListener('click',e=>{const l=line(e);if(!l)return;e.stopPropagation();const n=[...l.querySelectorAll('i')].indexOf(e.target as HTMLElement);if(n>=0)put(l,n);else put(l,(index(l.dataset.part as Part)+1)%3)})
 root.addEventListener('step',e=>{const l=line(e);if(!l)return;e.stopPropagation();put(l,Math.max(0,Math.min(2,index(l.dataset.part as Part)+(e as CustomEvent).detail)))})
 root.addEventListener('focusin',e=>{const l=line(e);if(l&&l.dataset.part!==at){at=l.dataset.part as Part;show()}})
}
function show(){
 const box=document.getElementById('aid');if(box)box.innerHTML=told()
 closeup(at)
}
function put(l:HTMLElement,n:number){
 const k=l.dataset.part as Part;at=k
 setTack(app.course,{...tackOf(app.course),[k]:n+least[k]})
 l.querySelectorAll('i').forEach((e,i)=>e.classList.toggle('now',i===n));l.setAttribute('aria-label',label(k))
 document.getElementById('plain')!.innerHTML=plain();show();announce(label(k))
}
on('tack',()=>{if(app.screen==='brief')tackPage()})
on('tack-plain',()=>{setTack(app.course,plainTack);const l=ui.querySelector<HTMLElement>(`[data-part=${at}]`)!;l.focus({preventScroll:true});for(const e of ui.querySelectorAll<HTMLElement>('[data-part]'))e.querySelector('output')!.innerHTML=steps(e.dataset.part as Part);document.getElementById('plain')!.innerHTML=plain();show()})
onScreen('tack',{open:tackPage})
