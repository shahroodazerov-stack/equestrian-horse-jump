// The next two fences, upper right. What stands there, how high and how wide,
// and how many strides lie between them when they belong together. The little
// drawing is the fence from the side, to scale: a pole for a vertical, two for
// an oxer. When a fence is behind you the second moves up into the first place.
import './nextup.css'
import type {Course,Gate} from '../../content/courses'
import {between,following,kindOf,nameOf,sizeOf,strides} from './ahead'
import {calm} from './strap'

// One line weight, 15 units to the metre, ground at 27, middle at 22. The front
// rail of an oxer lies a hand lower than the back rail.
function drawing(g:Gate){
 const m=15,w=g.l*m,x=22-w/2,z=22+w/2,y=27-Math.max(.2,g.h)*m,line=(d:string)=>`<path d="${d}"/>`
 const pole=(at:number,top:number)=>line(`M${at.toFixed(1)} 27V${top.toFixed(1)}`)+[0,.36,.72].map(k=>`<circle cx="${at.toFixed(1)}" cy="${(top+(27-top)*k).toFixed(1)}" r="1.7"/>`).join('')
 const ground=(a:number,b:number)=>`<path class="g" d="M${a.toFixed(1)} 28H${b.toFixed(1)}"/>`
 let body=''
 if(g.k===1)body=(w?pole(x,y+1.4)+pole(z,y):pole(22,y))+ground(x-8,z+8)
 else if(g.k===2||g.k===6){const n=Math.min(34,w);// Nothing stands up here, so the ground lies level with the words.
  body='<g transform="translate(0 -9)">'+ground(1,22-n/2)+line(`M${(22-n/2).toFixed(1)} 28q${(n/2).toFixed(1)} 11 ${n.toFixed(1)} 0`)+ground(22+n/2,43)+'</g>'}
 else if(g.k===4)body=line(`M12 28V${y.toFixed(1)}H42`)+ground(2,12)
 else if(g.k===5)body=line(`M15 28V${(y+6).toFixed(1)}H29V28`)+[17,20.6,24,27].map(q=>line(`M${q} ${(y+6).toFixed(1)}V${(y-1).toFixed(1)}`)).join('')+ground(7,37)
 else body=line(`M15 28V${y.toFixed(1)}H29V28`)+ground(7,37)
 return `<svg viewBox="0 0 44 34">${body}</svg>`
}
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
    e.innerHTML=`${g.k?`<span>${kindOf(g)}</span><b>${sizeOf(g)}</b>${drawing(g)}`:''}<em>${nameOf(g)}</em>`
    box.append(e);void e.offsetWidth
   }
   e.className='row p'+place
   return e
  })
  for(const e of old)if(!rows.includes(e)){e.className='row gone';setTimeout(()=>e.remove(),320)}
  const n=j>=0?strides(c.g[i],c.g[j],horse):undefined,way=box.querySelector('.way')!
  way.textContent=n?between(n):'';box.classList.toggle('line',!!n)
 }
 calm(box,is)
}
