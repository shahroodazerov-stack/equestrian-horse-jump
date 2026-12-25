// The next two fences, upper right: what stands there, how high, and its number
// on a board as it stands at the fence. A combination is one fence with several
// numbers in a row, the one that is ridden next on white. When a fence is behind
// you the second line moves up.
import './nextup.css'
import type {Course} from '../../content/courses'
import {following,kindOf,nameOf,partsOf,signOf,tallOf} from './ahead'

export const nextHtml='<div class="nextup" id="nextup" aria-hidden="true" hidden></div>'
let shown='',rows:HTMLElement[]=[]
export function clearNext(){shown='';rows=[]}
export function nextup(c:Course,i:number,wide:boolean,on:boolean){
 const box=document.getElementById('nextup')
 if(!box)return
 on=on&&!!c.g[i]&&c.mode!==1
 if(box.hidden===on)box.hidden=!on
 if(!on)return
 // Before the start the first two fences count, not the line of the start.
 if(!c.g[i].k&&!c.g[i].num)i=following(c,i,wide)
 // The fence after this one, not the next part of the same.
 let j=following(c,i,wide);while(j>=0&&c.g[j].k&&c.g[j].num===c.g[i].num)j=following(c,j,wide)
 const is=c.id+'/'+i+'/'+j
 if(is===shown)return
 shown=is
 const old=rows
 rows=[i,j].filter(n=>n>=0).map((n,place)=>{
  const g=c.g[n],key=String(g.k?g.num:'end');let e=old.find(q=>q.dataset.fence===key&&q.isConnected)
  if(!e){e=document.createElement('div');e.dataset.fence=key;e.className='row in';box.append(e)}
  const parts=g.k?partsOf(c,n,wide):[]
  const html=`<span>${g.k?signOf(g)?signOf(g)+tallOf(g)+' m':[kindOf(g),tallOf(g)].filter(Boolean).join(', '):nameOf(g)}</span>`+parts.map(k=>`<b class="${place?'':k===n?'now':k<n?'done':''}">${nameOf(c.g[k])}</b>`).join('')
  if(e.innerHTML!==html)e.innerHTML=html
  void e.offsetWidth;e.className='row p'+place
  return e
 })
 for(const e of old)if(!rows.includes(e)){e.className='row gone';setTimeout(()=>e.remove(),200)}
}
