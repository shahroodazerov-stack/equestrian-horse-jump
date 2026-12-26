// Moving through the pages with arrow keys, a d-pad or a stick. The nearest
// control in the direction pressed takes the focus, as on a console.
import {ui} from './ui'
export const usable='button:not(:disabled),summary,input:not([hidden]),select,a[href],[tabindex="0"]'
const all=()=>Array.from(ui.querySelectorAll<HTMLElement>(usable)).filter(e=>e.offsetWidth&&e.offsetHeight&&!e.closest('[inert]')&&!e.matches('details:not([open])>:not(summary),details:not([open])>:not(summary) *'))
export const current=()=>{const e=document.activeElement as HTMLElement;return e!==ui&&ui.contains(e)&&e.offsetWidth?e:undefined}
// A slider counts as the whole line it stands on, and a link that runs over two lines as its first one:
// the box around both is as wide as the text, and what stands beside it was never reached.
const box=(e:HTMLElement)=>e.matches('a')&&e.getClientRects()[0]||(e.closest('.opt')??e).getBoundingClientRect()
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
 // The buttons along the lower edge are one row, the way back at its end belongs to it.
 const foot=flat&&from.closest('.bar'),row=foot?list.filter(e=>foot.contains(e)):list
 let best:HTMLElement|undefined,cost=Infinity
 for(const e of row){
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
 // From the names of the parts down to the line that the page is about, wherever it stands.
 const first=way==='down'&&from.closest('.tabs')&&!best?.closest('.tabs')?list.find(e=>e.matches('[data-first]')):undefined
 if(first&&box(first).top>a.bottom)best=first
 const body=ui.querySelector('.body')
 if(!flat&&!(best&&body?.contains(best))&&(body?.contains(from)||sign<0)&&scroll(body,sign))return
 // Off the end of a column, start again at the other side, as the eye sees it: the main button comes last in the text.
 if(!best&&!flat){
  const column=list.filter(e=>{const b=box(e);return b.left<a.right&&b.right>a.left}).sort((p,q)=>box(p).top-box(q).top)
  best=sign>0?column[0]:column.at(-1)
 }
 take(best)
}
export function take(e?:HTMLElement|null,scroll=true){
 if(!e)return
 e.focus({preventScroll:true})
 if(scroll)e.scrollIntoView({block:'nearest',inline:'nearest'})
}
// Where the cursor starts on a page. Coming back, it lies where it was. A page
// that opens anew starts on its main button, then on the first line of its
// content. After a ride everything starts anew.
let trail:{page:string,act:string}[]=[]
export function leave(page:string){
 if(page==='riding'||page==='boot'){trail=[];return}
 trail.push({page,act:current()?.dataset.act??''})
 if(trail.length>30)trail=trail.slice(-15)
}
export function land(page=''){
 const at=trail.map(q=>q.page).lastIndexOf(page),act=at<0?'':trail[at].act,list=all()
 if(at>=0)trail.length=at
 const spot=act&&list.find(e=>e.dataset.act===act)||ui.querySelector<HTMLElement>('[data-first]')||list.find(e=>e.classList.contains('primary'))||list.find(e=>e.dataset.act==='play')
  ||list.find(e=>e.dataset.act!=='back'&&!e.closest('.tabs,.zones,.mounts')&&!e.matches('input[type=text],.scroll,summary'))||list.find(e=>e.dataset.act!=='back')||list[0]
 take(spot)
}
export function tab(step:number){
 const row=ui.querySelector('.tabs[data-main]')??ui.querySelector('.tabs,.zones'),all=row?Array.from(row.querySelectorAll<HTMLElement>('button')):[]
 // The row at the lower edge also names what Enter and Escape do, and those are no pages to
 // turn to: one turn back from the first page would ride off.
 const turns=all.filter(e=>e.hasAttribute('aria-pressed')),items=turns.length>1?turns:all
 const i=items.findIndex(e=>e.classList.contains('active')||e.getAttribute('aria-pressed')==='true')
 if(!items.length)return
 items[(i+step+items.length)%items.length].click()
}
