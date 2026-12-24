// The rosettes of a career from close by. The camera goes up to the post beside
// the door and then along the rails, one after the other. The place is the page,
// and under it stands what a list of results says about it.
import '../yard.css'
import './rosettes.css'
import {tr} from '../../../content/text'
import {classed,inWeek,ofAll,placed,ridden,rosettesName,seasonName} from '../../../content/yard/rosettes'
import {on} from '../../app/actions'
import {page} from '../../app/flow'
import {input} from '../../app/input'
import {onScreen,screenOf} from '../../app/screens'
import {app} from '../../app/state'
import {sound} from '../../interface/sound'
import {announce,legend,ui} from '../../ui'
import {collection,honoured,type Kept} from '../won'
import {front} from './stalls'
import {way} from './ways'
import {frame as barn,peek,stand} from './yard'

let all:Kept[]=[],at=0,went=false,from='yard',told=0
const mine=()=>app.screen==='yard-won',rack=()=>went?peek().made?.rack:undefined
export function openRosettes(){
 const c=app.disk.career;all=collection(c);if(!all.length)return
 if(!mine())from=app.screen
 // The newest of the horse in whose box one stands, or the newest of all.
 const last=all.map(r=>r.horse).lastIndexOf(front.horse?.name??'');at=last<0?all.length-1:last;went=false
 page('yard-won','rosettes-out');render();stand({frame:''},front.horse)
}
const head=()=>{const r=all[at],n=placed(r.place),many=new Set(all.map(q=>q.horse)).size>1;return `<div><h1 style="--n:${n.length}">${n}</h1><p>${classed(r.town,r.kind,r.tall)}</p><p class="ran">${ridden(r.faults,r.time)}</p><p>${many?r.horse+', ':''}${inWeek(r.season,r.week)}</p></div><p class="count">${ofAll(at+1,all.length)}</p>`}
const seasons=()=>[...new Set(all.map(r=>r.season))]
const row=()=>seasons().map(s=>`<button class="${s===all[at].season?'primary':'secondary'}" data-act="won-season${s}"${s===all[at].season?' data-first aria-current="true"':''}>${seasonName(s)}</button>`).join('')
function render(){
 ui.innerHTML=`<div class="cover stage panel yard satin"><header>${head()}</header><footer class="bar"><div class="actions">${row()}</div><div class="legend"><span class="turns"><button data-act="won-prev" tabindex="-1" aria-label="${tr`Previous`}"><kbd>←</kbd></button><button data-act="won-next" tabindex="-1" aria-label="${tr`Next`}"><kbd>→</kbd></button></span><button class="crumb" data-act="back"><i>${legend.back}</i>${tr`Back`}</button></div></footer></div>`
 speak()
}
// Said only when one stays, not for each that is passed.
function speak(){clearTimeout(told);told=window.setTimeout(()=>{if(!mine())return;const r=all[at];announce([placed(r.place),classed(r.town,r.kind,r.tall),ridden(r.faults,r.time),r.horse,inWeek(r.season,r.week)].join(', '))},350)}
// Only the letters change. The board stays under the hand when the season does.
function show(i:number){
 if(i===at||!all[i])return
 const was=all[at].season,had=ui.contains(document.activeElement)&&(document.activeElement as HTMLElement).dataset.act?.startsWith('won-season');at=i;ui.querySelector('.satin header')!.innerHTML=head()
 if(all[at].season!==was){const e=ui.querySelector('.satin .actions')!;e.innerHTML=row();const b=e.querySelector<HTMLElement>('.primary')!;b.scrollIntoView({block:'nearest',inline:'nearest'});if(had)b.focus({preventScroll:true})}
 speak()
}
function go(i:number){const n=Math.max(0,Math.min(all.length-1,i));show(n);rack()?.go(n)}
function leap(by:number){const list=seasons(),s=list[Math.max(0,Math.min(list.length-1,list.indexOf(all[at].season)+by))];toSeason(s)}
const toSeason=(s:number)=>{const i=all.findIndex(r=>r.season===s);if(i>=0){sound('press');go(i)}}
function steer(to:string):boolean{
 if(to==='left'||to==='right'){app.byHand=true;go(at+(to==='right'?1:-1));return true}
 if(to==='up'||to==='down'){const w=rack();app.byHand=true;if(w)go(w.beside(to));return true}
 return false
}
ui.addEventListener('keydown',e=>{
 if(!mine()||app.photo)return
 if(e.key.startsWith('Arrow')&&steer(e.key.slice(5).toLowerCase())||e.key==='Home'&&(go(0),true)||e.key==='End'&&(go(all.length-1),true)){e.preventDefault();e.stopPropagation()}
})
// A finger draws the wall along. A press on another one goes to it.
let held:{x:number,y:number,sx:number,sy:number,far:number,v:number,t:number}|undefined
const metre=()=>(innerWidth<innerHeight*.95?.773:.573)/innerHeight
addEventListener('pointerdown',e=>{held=mine()&&!(e.target as HTMLElement).closest?.('button')?{x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,far:0,v:0,t:performance.now()}:undefined})
addEventListener('pointermove',e=>{
 if(!held||!mine())return
 const w=rack(),dx=e.clientX-held.x,dy=e.clientY-held.y,now=performance.now();held.far=Math.max(held.far,Math.hypot(e.clientX-held.sx,e.clientY-held.sy));if(!w||held.far<6)return
 held.v+=(dx*metre()/Math.max(.004,(now-held.t)/1000)-held.v)*.5;held.x=e.clientX;held.y=e.clientY;held.t=now;w.drag(dx*metre(),dy*metre())
})
const let_=(e:PointerEvent)=>{
 const h=held,w=rack();held=undefined;if(!h||!w||!mine())return
 if(h.far<6){const i=w.under((e.clientX-innerWidth/2)*metre(),-(e.clientY-innerHeight/2)*metre(),innerWidth<innerHeight*.95);if(e.type==='pointerup')go(i);return}
 w.let(performance.now()-h.t>90?0:h.v)
}
addEventListener('pointerup',let_);addEventListener('pointercancel',let_)
let turned=0
addEventListener('wheel',e=>{if(!mine())return;const now=performance.now(),d=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;if(now-turned<70||Math.abs(d)<4)return;turned=now;go(at+(d>0?1:-1))},{passive:true})
let pass:typeof input.action|undefined
const act:typeof input.action=a=>{
 if(mine()){if(a==='tab-prev'||a==='tab-next'){leap(a==='tab-next'?1:-1);return}if(a.startsWith('go-')&&steer(a.slice(3)))return}
 pass!(a)
}
onScreen('yard-won',{open:openRosettes,frame(t,dt){
 const {made,showing}=peek();if(!went&&made&&showing){went=true;made.rank(all,at)}
 barn(t,dt);if(input.action!==act){pass=input.action;input.action=act}
 // Drawn along by a finger, the letters follow the wall.
 const w=rack();if(w&&w.at!==at)show(w.at)
}})
onScreen('rosettes-out',{open(){went=false;const s=screenOf(from);if(s?.open&&from!=='yard-won')s.open();else screenOf('yard')!.open!()}})
way({act:'yard-won',name:rosettesName,order:4,when:()=>!!app.disk?.career?.state?.log.some(honoured)})
on('yard-won',openRosettes)
on('won-prev',()=>go(at-1));on('won-next',()=>go(at+1))
on('won-season*',s=>toSeason(s))
