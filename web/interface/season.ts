// The pages of the career, as one drawing: a picture from edge to edge, in the first
// line the page and the four beside it, and in the corner what is in the account. What
// a page is about stands on the ground of the ring, as large as it goes. career-pages.ts
// says what stands there and what a press does.
import {tr} from '../../content/text'
import {announce,legend,ui} from '../ui'
import {groundOf,horseAt} from './pictures'
import './stage.css'
import './place.css'
import './leaf.css'
import './after.css'
import './season.css'
// A name and the number that belongs to it. The number may hold a flag.
export type Num=[name:string,value:string,kind?:string]
export const numbers=(list:(Num|undefined|'')[])=>{const l=list.filter((q):q is Num=>!!q);return l.length?`<dl class="numbers">${l.map(([k,v,c])=>`<div${c?` class="${c}"`:''}><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`:''}
export const names=[tr`Week`,tr`Calendar`,tr`Horses`,tr`Rankings`,tr`Record`]
// The five pages of the career in one row, always in the same order. A page inside one of them, such
// as a show in the calendar, has its own title below the row.
const own=(at:number,title:string)=>title===names[at]||!at&&title.startsWith(names[0])
const heading=(title:string)=>`<h1 style="--len:${Math.max(8,title.length)}">${title}</h1>`
const chapters=(at:number,title:string)=>`<nav class="chapters tabs" data-main aria-label="${tr`Career`}">${names.map((name,i)=>{const on=i===at,tab=`<button class="tab${on?' active':''}" data-act="c-tab${i}" aria-pressed="${on}">${on&&own(at,title)?title:name}</button>`;return on&&own(at,title)?`<h1>${tab}</h1>`:tab}).join('')}</nav>`
export type Sheet={
 // town: the name of a place on the ground. list: lines at the left. leaf: a table or a horse.
 kind:string,picture:string,title:string
 // The player's own picture of that place, if there is one: see taken.ts.
 own?:string
 // The page in the first line, or none: then the title stands alone.
 tab?:number,purse?:Num[]
 // A line under the title, and tabs of the page itself.
 under?:string
 body:string,actions:string,back:string
 // How far the letters reach, as a share of the width: the horse stands right of it.
 reach?:number
 // A horse at its door in place of an arena, see door.ts.
 door?:string
 // What left and right do on this page.
 hint?:string}
export function sheet(q:Sheet){
 const town=q.kind.startsWith('town'),x=horseAt(q.picture)
 ui.innerHTML=`<div class="cover stage panel campaign ${q.kind}">${q.door??(town?`<img class="ground" alt="" style="--hx:${x};--ox:${x<.5?0:60}%" src="./venues/${q.picture}.webp">`:groundOf(q.picture,q.reach??0,q.own))}<header>${q.tab===undefined?heading(q.title):chapters(q.tab,q.title)}${q.purse?.length?`<dl class="account">${q.purse.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`:''}</header>${q.tab!==undefined&&!own(q.tab,q.title)?heading(q.title):''}${q.under??''}<div class="body">${q.body}</div>
 <footer class="bar"><div class="actions">${q.actions}</div><div class="legend"><span>${legend.more}</span>${q.hint?`<div class="how"><kbd>←</kbd><kbd>→</kbd>${q.hint}</div>`:''}<button class="crumb" data-act="back"><i>${legend.back}</i>${q.back}</button></div></footer></div>`
 announce(q.title)
}
// The name of a place, across the picture.
export const town=(name:string,under:string)=>`<p class="town" style="--len:${Math.max(4.6,name.length)}">${name}</p><p class="at">${under}</p>`
// Another picture behind the same page, cut as soon as it has come.
let turn=0
export function turnTo(name:string,reach=0){
 const root=ui.querySelector<HTMLElement>('.campaign'),src=`./venues/${name}.webp`;if(!root||root.querySelector('.ground')?.getAttribute('src')===src)return
 const mine=++turn,next=new Image();next.onload=()=>{if(mine!==turn||!root.isConnected)return;root.querySelectorAll('.ground').forEach(e=>e.remove());root.insertAdjacentHTML('afterbegin',groundOf(name,reach))};next.src=src
}
// The days of a show in short, as they stand on a running order.
export const short=[tr`Wed`,tr`Thu`,tr`Fri`,tr`Sat`,tr`Sun`]
// A list shows whole lines: the one it is about in the middle, and none cut at an edge.
// Long names are set narrower, in two steps, before a figure would be cut at the side.
export function whole_(box:HTMLElement|null,me?:Element|null){
 if(!box)return
 box.classList.remove('tight','tighter');for(const step of ['tight','tighter'])if(box.scrollWidth>box.clientWidth+1)box.classList.add(step)
 box.style.maxHeight='';const rows=[...box.querySelectorAll('tbody tr,li')],high=box.clientHeight;if(!rows.length||box.scrollHeight<=high+1)return
 const from=box.getBoundingClientRect().top-box.scrollTop,tops=rows.map(q=>q.getBoundingClientRect().top-from),end=box.scrollHeight,foot=(i:number)=>tops[i+1]??end
 let a=Math.max(0,me?rows.indexOf(me):0),b=a
 for(let more=true;more;){more=false;if(a&&foot(b)-tops[a-1]<=high){a--;more=true}if(b<rows.length-1&&foot(b+1)-tops[a]<=high){b++;more=true}}
 box.style.maxHeight=foot(b)-tops[a]+'px';box.scrollTop=tops[a]
}
addEventListener('resize',()=>whole_(ui.querySelector('.campaign .full'),ui.querySelector('.campaign .full .me')))
