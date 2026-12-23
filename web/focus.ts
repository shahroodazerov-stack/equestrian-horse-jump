// Moving through the pages with arrow keys, a d-pad or a stick. The nearest
// control in the direction pressed takes the focus, as on a console.
import {ui} from './ui'
const usable='button:not(:disabled),summary,input:not([hidden]),select,a[href],[tabindex="0"]'
const all=()=>Array.from(ui.querySelectorAll<HTMLElement>(usable)).filter(e=>e.offsetWidth&&e.offsetHeight&&!e.closest('[inert]')&&!e.matches('details:not([open])>:not(summary),details:not([open])>:not(summary) *'))
const current=()=>{const e=document.activeElement as HTMLElement;return ui.contains(e)?e:undefined}
// A slider counts as the whole line it stands on.
const box=(e:HTMLElement)=>(e.closest('.opt')??e).getBoundingClientRect()
type Way='up'|'down'|'left'|'right'
// Left and right change a slider, a list or a switch in place.
function adjust(e:HTMLElement,way:Way){
 if(way==='up'||way==='down')return false
 const step=way==='right'?1:-1
 if(e instanceof HTMLInputElement&&e.type==='range'){
  // One step a press. The long lines of a replay go by fortieths.
  const by=e.id==='seek'||e.id==='walk'?(Number(e.max)-Number(e.min))/40:Number(e.step)||1
  e.value=String(Number(e.value)+step*by);e.dispatchEvent(new Event('input',{bubbles:true}));return true
 }
 if(e instanceof HTMLSelectElement){
  const n=Math.max(0,Math.min(e.options.length-1,e.selectedIndex+step))
  if(n!==e.selectedIndex){e.selectedIndex=n;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}
  return true
 }
 if(e.dataset.step){e.dispatchEvent(new CustomEvent('step',{bubbles:true,detail:step}));return true}
 return false
}
// A long table or text scrolls before the focus moves on.
function scroll(e:Element|null|undefined,sign:number){
 if(!e||e.scrollHeight<=e.clientHeight+2||(sign>0?e.scrollTop+e.clientHeight>=e.scrollHeight-2:e.scrollTop<=1))return false
 e.scrollBy({top:sign*Math.max(60,e.clientHeight*.3)});return true
}
export function move(way:Way){
 const from=current(),list=all()
 if(!list.length)return
 if(!from){land();return}
 if(adjust(from,way))return
 const a=box(from),flat=way==='left'||way==='right',sign=way==='right'||way==='down'?1:-1
 if(!flat&&from.matches('.scroll')&&scroll(from,sign))return
 let best:HTMLElement|undefined,cost=Infinity
 for(const e of list){
  if(e===from||from.contains(e)||e.contains(from))continue
  const b=box(e)
  const ahead=flat?sign>0?b.left-a.right:a.left-b.right:sign>0?b.top-a.bottom:a.top-b.bottom
  const lead=flat?sign*(b.left+b.width/2-a.left-a.width/2):sign*(b.top+b.height/2-a.top-a.height/2)
  if(lead<=2||ahead<-Math.min(flat?a.width:a.height,flat?b.width:b.height)*.5)continue
  // Overlapping lanes come first. Otherwise the sideways gap counts double.
  const gap=flat?Math.max(0,b.top-a.bottom,a.top-b.bottom):Math.max(0,b.left-a.right,a.left-b.right)
  const skew=flat?Math.abs(b.top-a.top):Math.abs(b.left-a.left)
  const c=Math.max(0,ahead)+gap*2.4+skew*(gap?.3:.12)
  if(c<cost){cost=c;best=e}
 }
 const body=ui.querySelector('.body')
 if(!flat&&!(best&&body?.contains(best))&&(body?.contains(from)||sign<0)&&scroll(body,sign))return
 // Off the end of a column, start again at the other side.
 if(!best&&!flat){
  const column=list.filter(e=>{const b=box(e);return b.left<a.right&&b.right>a.left})
  best=sign>0?column[0]:column.at(-1)
 }
 take(best)
}
export function take(e?:HTMLElement|null){
 if(!e)return
 e.focus({preventScroll:true});e.scrollIntoView({block:'nearest',inline:'nearest'})
}
// Where the cursor starts on a page: where it was the last time, then the
// chosen item, then the main button.
const places=new Map<string,string>()
export function leave(page:string){
 const e=current()
 if(e?.dataset.act)places.set(page,e.dataset.act)
}
export function land(page=''){
 const act=places.get(page),list=all()
 const spot=act&&list.find(e=>e.dataset.act===act)||ui.querySelector<HTMLElement>('[data-first]')||list.find(e=>e.classList.contains('primary'))||list.find(e=>e.dataset.act!=='back')||list[0]
 take(spot)
}
export function tab(step:number){
 const row=ui.querySelector('.tabs[data-main]')??ui.querySelector('.tabs,.zones'),items=row?Array.from(row.querySelectorAll<HTMLElement>('button')):[]
 const i=items.findIndex(e=>e.classList.contains('active')||e.getAttribute('aria-pressed')==='true')
 if(!items.length)return
 items[(i+step+items.length)%items.length].click()
}
