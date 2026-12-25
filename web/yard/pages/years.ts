// The years of a horse that was born here or came as a youngster. It stands from the
// side at the rail, and its life lies along the lower edge from the first day to
// today. Whoever draws along it sees the horse grow.
import './years.css'
import {tr} from '../../../content/text'
import {ageSaid,alongIt,metres,yearsName} from '../../../content/yard/years'
import {on} from '../../app/actions'
import {low,quality} from '../../app/apply'
import {page} from '../../app/flow'
import {input} from '../../app/input'
import {gaps} from '../../app/loop'
import {canDraw,discardDraw} from '../../app/preview'
import {onScreen,screenOf} from '../../app/screens'
import {app,canvas} from '../../app/state'
import {sound as hear} from '../../interface/sound'
import {firstView} from '../../present'
import {announce,legend,ui} from '../../ui'
import {hasYears,birthdays,markAt,marksOf,spotOf,tallAt,weekAt,type Mark} from '../years'
import {years,type Years} from '../barn/years'
import {ears,type Ears} from '../barn/sound'
import {shelfOf} from '../shelf'
import {collection} from '../won'
import type {Life,Moment} from '../life'
import {plainly} from './grazing'
import {bodyIn,dressed,front,lifeIn,moodOf,stalls,type Stall} from './stalls'
import {passOn,takes} from './pass'
import {way} from './ways'

type One={id:number,name:string,life:Life,at:Moment,stall:Stall}
let who:One|undefined,from='yard',u=0,run=-1,list:Mark[]=[],now:Mark|undefined,play:Years|undefined,ear:Ears|undefined,turn=0,running=false,showing=false,said='',told=0
const mine=()=>app.screen==='yard-years',all=()=>who!.at-who!.life.born
// A horse of the stable by its number, or one of those that only live in the field.
function one(id:number):One|undefined{
 const c=app.disk?.career;if(!c?.state)return
 const set=stalls(c),s=set.list.find(q=>q.horse.id===id);if(s){const life=lifeIn(s,set.at);return {id,name:s.horse.name,life,at:set.at,stall:s}}
 const shelf=shelfOf(c.state),q=shelf.young.find(q=>q.id===id)??shelf.old.find(q=>q.id===id);if(!q)return
 return {id,name:q.name,life:q.life,at:set.at,stall:plainly(c.state.seed,set.at,q.id,q.name,q.life)}
}
export const yearsOf=(id:number)=>{const q=one(id);return !!q&&!!q.name&&hasYears(q.life,q.at)}

export function openYears(id?:number){
 const q=one(id??front.horse?.id??-1);if(!q||!hasYears(q.life,q.at))return
 guard();if(!mine())from=app.screen;leave();who=q;list=marksOf(q.life,q.at,q.name,collection(app.disk.career))
 page('yard-years','years-out');quality(true);u=0;run=app.cfg.reduced?-1:0;now=undefined;said='';render();document.body.classList.add('in-lifetime');canvas.classList.add('away')
 app.audio.clear();ear=ears(app.audio,()=>app.cfg.horseMix);const own=++turn;setTimeout(()=>{if(own===turn&&mine())void build(own)},60)
}
async function build(own:number){
 const v=app.view,models=v?.models();if(!models||!who)return
 try{
  const {stall:s,life:l,at}=who,m=moodOf(l,at),rich=app.cfg.quality===3||app.cfg.quality!==1&&!v.software
  const made=await years(v.r,models,{low:low(),rich,software:v.software},{look:dressed(s.horse,at),who:{seed:m.seed,lively:m.lively},body:bodyIn(s,true),genes:l.genes,born:l.born,all:all(),seed:s.seed})
  if(own!==turn){made.dispose();return}
  play=made;made.to(weekAt(u,all()),true);await made.ready().catch(()=>{});if(own===turn){running=true;app.lastView=0}
 }catch(error){console.error(error)}
}
function leave(){
 turn++;play?.dispose();play=undefined;ear?.dispose();ear=undefined;running=showing=false;clearTimeout(told);if(steer){if(input.steerCam===stick)input.steerCam=steer;steer=undefined}
 if(!document.body.classList.contains('in-lifetime'))return
 document.body.classList.remove('in-lifetime','lifetime-live');canvas.classList.remove('away');app.menuDirty=true;app.lastView=0
}
let guarded=false,steer:typeof input.steerCam|undefined
function guard(){if(guarded)return;guarded=true;new MutationObserver(()=>{if(!mine()&&document.body.classList.contains('in-lifetime'))leave()}).observe(ui,{childList:true})}

// --- What stands on the picture ---------------------------------------------------------
const el=<T extends HTMLElement>(s:string)=>ui.querySelector<T>('.lifetime '+s),pct=(n:number)=>(n*100).toFixed(2)+'%'
function render(){
 const n=all()
 ui.innerHTML=`<div class="lifetime panel stage"><header><h1>${who!.name}</h1><p class="tallness"><b></b> m</p></header><footer><p class="diaryline" role="status"></p><div class="lifeline"><i class="lived"></i>${birthdays(n).map(b=>`<span class="birthday" style="left:${pct(b.u)}">${b.year}</span>`).join('')}${list.map(m=>`<i class="lifemark" style="left:${pct(m.u)}"></i>`).join('')}<b class="agenow" tabindex="0" role="slider" data-first aria-label="${alongIt()}" aria-valuemin="0" aria-valuemax="100"></b></div><div class="bar"><div class="legend"><span class="turns"><button data-act="years-prev" tabindex="-1" aria-label="${tr`Previous`}"><kbd>←</kbd></button><button data-act="years-next" tabindex="-1" aria-label="${tr`Next`}"><kbd>→</kbd></button></span><button class="crumb" data-act="back"><i>${legend.back}</i>${tr`Back`}</button></div></div></footer></div>`
 write();el('.agenow')?.focus({preventScroll:true})
}
let wide={line:0,board:0,text:''}
function write(){
 const line=el('.lifeline'),board=el('.agenow');if(!line||!board||!who)return
 const w=weekAt(u,all()),age=ageSaid(w),tall=metres(tallAt(who.life,w))
 if(board.textContent!==age)board.textContent=age
 if(wide.text!==age||wide.line!==line.clientWidth)wide={line:line.clientWidth,board:board.offsetWidth,text:age}
 board.style.transform=`translateX(${Math.max(0,Math.min(wide.line-wide.board,u*wide.line-wide.board/2)).toFixed(1)}px)`
 const gone=el('.lived')!;gone.style.transform=`scaleX(${u.toFixed(4)})`
 const big=el('.tallness b')!;if(big.textContent!==tall)big.textContent=tall
 board.setAttribute('aria-valuenow',String(Math.round(u*100)));board.setAttribute('aria-valuetext',`${age}, ${tall} m`)
 const m=markAt(list,u);if(m===now&&said)return
 now=m;said='x';const p=el('.diaryline')!;p.replaceChildren()
 if(!m)return
 const s=document.createElement('span');s.textContent=m.line;p.append(s)
 // It stands over its mark and never beyond the edge.
 const half=s.offsetWidth/2/Math.max(1,wide.line);s.style.left=pct(Math.max(half,Math.min(1-half,m.u)));clearTimeout(told);told=window.setTimeout(()=>{if(mine()&&now===m)announce(m.line)},300)
}
const go=(to:number)=>{run=-1;u=Math.max(0,Math.min(1,to));aim=u;write()}
// Over to the next thing in its diary, as fast as one draws a finger along.
let aim=0
const slide=(to:number)=>{run=-1;aim=Math.max(0,Math.min(1,to))}
const leap=(by:1|-1)=>{const q=by>0?list.find(m=>m.u>aim+.004)?.u??1:[...list].reverse().find(m=>m.u<aim-.004)?.u??0;hear('press');slide(q)}
// It runs by itself once, from the first day to today, and waits a little wherever something is written.
const lasts=11
function on_(dt:number){
 if(run>=0){
  run+=dt;if(run<1.1)return
  const near=list.reduce((a,m)=>Math.min(a,Math.abs(m.u-u)),1),slow=.16+.84*Math.min(1,Math.max(0,near-.010)/.05)
  u=Math.min(1,u+dt/lasts*slow*1.25);aim=u;if(u>=1)run=-1;write();return
 }
 if(held)u=u+(aim-u)*(1-Math.exp(-dt*18));else if(pressed){aim=Math.max(0,Math.min(1,aim+pressed*dt*Math.min(.30,.10+.25*(performance.now()-since)/1000)));u+=(aim-u)*(1-Math.exp(-dt*14))}else u+=(aim-u)*(1-Math.exp(-dt*7))
 if(Math.abs(u-aim)<2e-4)u=aim
 if(u!==shown){shown=u;write()}
}
let shown=-1
// --- Hands ---------------------------------------------------------------------------------
let held:{x:number,u:number,line:boolean}|undefined,pressed=0,since=0
const spot=(x:number)=>{const b=el('.lifeline')!.getBoundingClientRect();return (x-b.left)/b.width}
addEventListener('pointerdown',e=>{
 if(!mine()||(e.target as HTMLElement).closest?.('button'))return
 const line=!!(e.target as HTMLElement).closest?.('.lifeline');held={x:e.clientX,u:aim,line};run=-1;if(line)aim=Math.max(0,Math.min(1,spot(e.clientX)))
})
addEventListener('pointermove',e=>{if(!held||!mine())return;aim=Math.max(0,Math.min(1,held.line?spot(e.clientX):held.u+(e.clientX-held.x)/Math.max(280,innerWidth*.72)))})
for(const k of ['pointerup','pointercancel'] as const)addEventListener(k,()=>{held=undefined})
addEventListener('wheel',e=>{if(!mine())return;const d=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;slide(aim+Math.max(-.05,Math.min(.05,d*.0004)))},{passive:true})
ui.addEventListener('keydown',e=>{
 if(!mine()||app.photo)return
 const by=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0
 if(by){run=-1;if(!pressed||pressed!==by){pressed=by;since=performance.now();aim+=by*.012;aim=Math.max(0,Math.min(1,aim))}}
 else if(e.key==='ArrowUp'||e.key==='PageUp')leap(1);else if(e.key==='ArrowDown'||e.key==='PageDown')leap(-1);else if(e.key==='Home')slide(0);else if(e.key==='End')slide(1);else return
 app.byHand=true;e.preventDefault();e.stopPropagation()
})
addEventListener('keyup',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft')pressed=0})
addEventListener('blur',()=>{pressed=0;held=undefined})
const act:typeof input.action=a=>{
 if(mine()){
  if(a==='tab-prev'||a==='tab-next'){leap(a==='tab-next'?1:-1);return}
  if(a==='go-left'||a==='go-right'){app.byHand=true;slide(aim+(a==='go-right'?.03:-.03));return}
  if(a==='go-up'||a==='go-down'){app.byHand=true;leap(a==='go-up'?1:-1);return}
  if(a==='confirm'){if(run>=0)run=-1;else if(u>=1){aim=u=0;run=.6}else run=1.1;return}
 }
 passOn(a)
}
// The stick draws along the line as far as it is pushed.
onScreen('yard-years',{open:()=>openYears(who?.id),frame(t,dt){
 takes(act);if(input.steerCam!==stick){steer=input.steerCam;input.steerCam=stick}
 // Without a picture the line still runs.
 if(!play||!running){if(run<0)on_(dt);return}
 const {software}=app.view
 if(showing){on_(dt);play.to(weekAt(u,all()));play.tick(dt);ear?.bed('wind',.7)}
 else if(!app.pendingDraw){play.to(weekAt(u,all()),true);play.tick(1e-3);play.draw(innerWidth,innerHeight);app.pendingDraw=firstView(app.view.r);return}
 if(!showing){if(!canDraw())return;discardDraw();showing=true;canvas.classList.remove('away');document.body.classList.add('lifetime-live');app.lastView=0}
 if(t-app.lastView<(software?40:gaps[app.cfg.fps]-1.5)||!canDraw())return
 discardDraw();play.draw(innerWidth,innerHeight);app.lastView=t
 if(software)app.pendingDraw=firstView(app.view.r)
}})
const stick:typeof input.steerCam=(x,y)=>{if(!mine()){steer?.(x,y);return}if(Math.abs(x)>.01)slide(aim+x*.35)}
onScreen('years-out',{open(){const s=screenOf(from);leave();if(s?.open&&from!=='yard-years')s.open();else screenOf('yard')!.open!()}})
// The horse in whose box one stands. In the field its row has the same word.
way({act:'yard-years',name:yearsName,order:3,when:()=>!!front.horse&&yearsOf(front.horse.id)})
on('yard-years',()=>openYears())
on('yard-years*',id=>openYears(id))
on('years-prev',()=>leap(-1));on('years-next',()=>leap(1))
// For the pictures and the tests.
export const peekYears=()=>({play,showing,running,list,u,run,who,set:(to:number)=>{go(to);play?.to(weekAt(to,all()),true)}})
