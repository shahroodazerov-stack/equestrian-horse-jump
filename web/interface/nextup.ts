// The next two fences, upper right, as two lines of a course plan: what stands
// there, how high and how wide, its number, and how many strides lie between them
// when they belong together. When a fence is behind you the second moves up.
import './nextup.css'
import type {Course} from '../../content/courses'
import {between,following,kindOf,nameOf,sizeOf,strides} from './ahead'
import {calm} from './strap'

export const nextHtml='<div class="nextup" id="nextup" aria-hidden="true" hidden><i class="way"></i></div>'
let shown='',rows:HTMLElement[]=[]
export function clearNext(){shown='';rows=[]}
export function nextup(c:Course,i:number,horse:number,wide:boolean,on:boolean){
 const box=document.getElementById('nextup')
 if(!box)return
 on=on&&!!c.g[i]&&c.mode!==1
 if(box.hidden===on)box.hidden=!on
 if(!on)return
 // Before the start the first two fences count, not the line of the start.
 if(!c.g[i].k&&!c.g[i].num)i=following(c,i,wide)
 const j=following(c,i,wide),is=c.id+'/'+i+'/'+j
 if(is!==shown){
  const old=rows,list=[i,j].filter(n=>n>=0)
  shown=is
  rows=list.map((n,place)=>{
   let e=old.find(q=>q.dataset.gate===String(n)&&q.isConnected)
   if(!e){
    const g=c.g[n];e=document.createElement('div');e.dataset.gate=String(n);e.className='row in'
    e.innerHTML=`${g.k?`<span>${kindOf(g)}</span><b>${sizeOf(g)}</b>`:''}<em><u>${nameOf(g)}</u></em>`
    box.append(e);void e.offsetWidth
   }
   e.className='row p'+place
   return e
  })
  for(const e of old)if(!rows.includes(e)){e.className='row gone';setTimeout(()=>e.remove(),200)}
  const n=j>=0?strides(c.g[i],c.g[j],horse):undefined,way=box.querySelector('.way')!
  way.textContent=n?between(n):'';box.classList.toggle('line',!!n);box.classList.toggle('wild',c.mode===2)
 }
 calm(box,is)
}
