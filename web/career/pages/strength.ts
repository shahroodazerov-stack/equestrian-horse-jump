// How strong the others are: one number, the word for it, and what you will see
// of it in the ring. The career may propose another number and says why. It
// never changes one by itself.
import {tr} from '../../../content/text'
import {tongue} from '../../../content/season-weekend'
import {real,strongest,weakest,wordAt,words} from '../../../content/strength'
import type {Advice} from '../level'
import {btn} from '../../ui'

const share=(n:number)=>(100*(n-weakest)/(strongest-weakest)).toFixed(1)+'%'
const about=(n:number)=>wordAt(n).about[tongue()]
export function dial(n:number,note=''):string{
 const w=wordAt(n)
 return `<div class="strength"><p class="line"><output for="level">${n}</output><b>${w[tongue()]}</b></p>
 <input id="level" type="range" min="${weakest}" max="${strongest}" step="1" value="${n}" style="--v:${share(n)}" aria-label="${tr`Strength of the other riders`}" aria-valuetext="${n}, ${w[tongue()]}">
 <div class="rungs" aria-hidden="true">${words.map(q=>`<i style="left:${share(q.at)}"${q.at===real?' class="real"':''}>${q.at}</i>`).join('')}</div>
 <p class="about">${about(n)}</p>${note?`<p class="muted">${note}</p>`:''}</div>`
}
// The knob moves under the finger, so the words change in place.
export function turned(e:HTMLInputElement):number{
 const n=+e.value,w=wordAt(n),box=e.closest('.strength')!;e.style.setProperty('--v',share(n));e.setAttribute('aria-valuetext',`${n}, ${w[tongue()]}`)
 box.querySelector('output')!.textContent=String(n);box.querySelector('.line b')!.textContent=w[tongue()];box.querySelector('.about')!.textContent=about(n);return n
}
export const advised=(a:Advice|undefined)=>a?`<div class="advised"><p>${a.why} ${a.to>a.from?tr`The others could be stronger.`:tr`The others could be weaker.`}</p><div class="inline">${btn('c-level'+a.to,tr`From ${a.from} to ${a.to}`,'secondary')}${btn('c-later',tr`Leave it at ${a.from}`,'link')}</div></div>`:''
