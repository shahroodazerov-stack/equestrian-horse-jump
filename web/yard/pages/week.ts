// The week of a horse. The horse itself stands behind it, alive. At the top right
// one number, how ready it is on Sunday, and along the lower edge the seven days
// with what is done on each. Left and right choose the day, up and down change the
// work, and the number and the line answer at once.
import '../yard.css'
import './week.css'
import {tr} from '../../../content/text'
import {against,answered,groomsWeek,shortDays} from '../../../content/yard/board'
import {on} from '../../app/actions'
import {persist} from '../../app/apply'
import {page} from '../../app/flow'
import {toast} from '../../app/format'
import {input} from '../../app/input'
import {onScreen} from '../../app/screens'
import {app} from '../../app/state'
import {current,take} from '../../focus'
import {sound} from '../../interface/sound'
import {money} from '../../show'
import {announce,legend,ui} from '../../ui'
import type {Career,Horse} from '../../career'
import {ahead,behind,choices,coming,leaveIt,news,nothingYet,remember,reply,setDay,setWeek,weeksFor,type Ahead,type Change,type News} from '../board'
import {front} from './stalls'
import {passOn,takes} from './pass'
import {way} from './ways'
import {soft,type Dot} from './marks'
import {showNext} from './next'
import {frame as barn,stand} from './yard'
import {ridesOf,type Planned} from '../rides'

type Aim='build'|'show'|'rest'
type Offer={name:string,days:readonly number[]}
let c:Career,at=0,sel=0,from='home',turned=false,horse:Horse,stands:Ahead,before:Ahead,back:()=>void,offers:Offer[]=[],turn=0,picking=false,ask:News|undefined,told='',rides:Planned[]=[]
const q=<T extends Element=HTMLElement>(s:string)=>ui.querySelector<T>('.week '+s)
const all=(s:string)=>[...ui.querySelectorAll<HTMLElement>('.week '+s)]
const plus=(n:number,digits=0)=>{const t=Math.abs(n).toFixed(digits);return Number(t)?(n>0?'+':'−')+t:''}
// Written a moment later, so that somebody who goes through ten kinds of work
// does not write ten times.
let due=0
const write=()=>{clearTimeout(due);due=window.setTimeout(()=>{due=0;persist()},350)}
addEventListener('pagehide',()=>{if(due){clearTimeout(due);due=0;persist()}})

// --- Coming and going -------------------------------------------------------------
// `who` is the horse whose sheet it is, by its number in the career.
export function openWeek(who?:number){
 const y=app.disk.career?.state;if(!y?.horses.length)return
 if(app.screen!=='yard-week')from=app.screen
 c=app.disk.career!;const i=y.horses.findIndex(h=>h.id===who);if(i>=0)at=i
 page('yard-week',from);turned=picking=false;read();render();stand({frame:'week'},horse)
}
// Another horse, or the same one after something has happened to it.
function read(){
 const list=c.state!.horses;at=Math.min(at,list.length-1);horse=list[at]
 back=remember(c,horse);before=stands=ahead(c,horse);told='';turn=0;rides=stands.locked?[]:ridesOf(horse.id)
 consider()
}
// The weeks a groom would write, the best for the next show first.
function consider(){
 const to=coming(c,horse),order:Aim[]=to&&to.weeks<2?['show','build','rest']:['build','show','rest']
 offers=order.map(aim=>{const w=weeksFor(c,horse,aim).find(w=>w.best)!;return {name:w.name,days:w.days}}).filter((o,i,l)=>l.findIndex(p=>p.name===o.name)===i)
 ask=news(c).find(n=>n.kind==='ask'&&n.who===horse.id)
}

// --- What stands on the picture ----------------------------------------------------
const waiting=(h:Horse)=>news(c).some(n=>n.kind==='ask'&&n.who===h.id)
function top(line:string,right=''){
 const list=c.state!.horses
 return `<header><div><h1 style="--n:${horse.name.length}">${horse.name}</h1><p role="status">${line}</p>${list.length>1?`<nav class="names" aria-label="${tr`Horse`}">${list.map((h,i)=>`<button data-act="week-horse${i}" aria-pressed="${i===at}"${waiting(h)?` aria-label="${tr`${h.name}, waits for an answer`}"`:''}>${h.name}</button>`).join('')}</nav>`:''}</div>${right}</header>`
}
const legends=()=>`<div class="legend"><button class="crumb" data-act="back"><i>${legend.back}</i>${tr`Back`}</button></div>`
const lineOf=()=>ask?ask.line??ask.text:stands.locked?stands.notes[0]??'':told||(showNext(c,horse)?.text??'')
// The row under the days: the week of the groom, or what the chosen day can be.
function rowOf(){
 if(ask)return ask.ask!.map((a,i)=>`<button class="secondary" data-act="week-say${a.choice}"${i?'':' data-first'}>${a.text}${a.price?` <em>${money(a.price)}</em>`:''}</button>`).join('')
 if(stands.locked)return `<button class="secondary" data-act="week-turn" data-first>${tr`Last week`}</button>`
 if(picking)return choices().map(k=>`<button class="secondary" data-act="week-kind${k.kind}" data-try="k${k.kind}" aria-pressed="${k.kind===stands.days[sel].kind}">${k.name}</button>`).join('')
 return `<button class="secondary" data-act="week-groom">${groomsWeek()}</button><button class="secondary" data-act="week-undo">${tr`Undo`}</button><button class="secondary" data-act="week-turn">${tr`Last week`}</button>`
}
function render(){
 if(turned){renderBack();return}
 const locked=stands.locked,shown=shortDays()
 ui.innerHTML=`<div class="cover stage panel yard week${locked?' locked':''}${ask?' asked':''}">${top(lineOf(),locked?'':`<section class="number sunday"><strong></strong><span></span><small>${tr`Ready on Sunday`}</small></section>`)}
 <div class="floor"><div class="chart" aria-hidden="true"></div><div class="bar days" role="group" aria-label="${tr`Seven days`}">${stands.days.map((_,i)=>`<button class="weekday secondary" data-act="week-day${i}"${locked?' disabled':i===sel&&!ask?' data-first':''}><b>${shown[i]}</b><strong></strong><small></small></button>`).join('')}</div>
 <footer class="bar"><div class="actions">${rowOf()}</div>${legends()}</footer></div></div>`
 cur=undefined;fill();listen()
 announce([horse.name,lineOf(),locked?'':tr`Ready on Sunday`+' '+stands.then.score].filter(Boolean).join('. '))
}
function rowAgain(first?:string){
 const row=q('footer .actions');if(!row)return
 row.innerHTML=rowOf();q('.floor')!.classList.toggle('picking',picking);undoes()
 if(first)take(q<HTMLElement>(`[data-act="${first}"]`)??undefined,false)
}
// A choice that would change nothing is not there.
function undoes(){const undo=q<HTMLButtonElement>('[data-act=week-undo]');if(undo)undo.hidden=same(stands,before)&&stands.own===before.own}
function fill(trial?:readonly number[]){
 const a=trial?ahead(c,horse,trial):stands,than=trial?stands:before
 all('.weekday').forEach((b,i)=>{
  // What the career has to ride on this day stands under the work, and the red of the legs goes before it.
  const d=a.days[i],real=d.does??d,ride=rides.find(r=>r.day===i)?.text??'',sore=d.legs<=-worse
  b.classList.toggle('looked',i===sel&&!stands.locked);b.classList.toggle('other',!!trial&&d.kind!==stands.days[i].kind)
  b.setAttribute('aria-label',tr`${d.day}: ${real.name}`+(ride?'. '+ride:'')+'. '+d.effort+(d.legs<=-worse?'. '+tr`Legs ${against(Math.round(d.legs))}`:''))
  b.children[1].textContent=real.name
  // A day that takes more out of the legs than a night gives back says so in red.
  b.children[2].textContent=sore?tr`Legs ${against(Math.round(d.legs))}`:ride;b.children[2].classList.toggle('ride',!sore&&!!ride)
 })
 all('footer [data-act^=week-kind]').forEach((b,k)=>b.setAttribute('aria-pressed',String(k===stands.days[sel].kind)))
 undoes();sunday(a,than);aim(a,than)
}
const worse=2
const same=(a:Ahead,b:Ahead)=>a.days.every((d,i)=>d.kind===b.days[i].kind)
function sunday(a:Ahead,than:Ahead){
 const box=q('.sunday');if(!box)return
 box.children[0].textContent=String(a.then.score);box.children[1].textContent=against(a.then.score-than.then.score)
}

// --- The line ---------------------------------------------------------------------------
let cur:number[]|undefined,goal:number[]|undefined,ghost:number[]|undefined,moved=0,start:number[]|undefined
function aim(a:Ahead,than:Ahead){
 goal=a.line.ready;ghost=than.line.ready.join()===goal.join()?undefined:than.line.ready
 if(!cur||app.cfg.reduced||matchMedia('(prefers-reduced-motion:reduce)').matches){cur=goal;start=undefined;chart()}else{start=cur;moved=0}
}
// How ready it is on each evening, over the middle of that day. It is drawn as
// steep as the space allows: three points should be seen.
function chart(){
 const box=q('.chart');if(!box||!cur||stands.locked)return
 const w=box.clientWidth,h=box.clientHeight;if(!w||!h)return
 const lows=before.line.ready,low=Math.min(...lows)-9,high=Math.max(...lows)+17,X=(i:number)=>i?(i-.5)*w/7:0,Y=(v:number)=>6+(h-12)*(1-(Math.min(high,Math.max(low,v))-low)/(high-low)),path=(v:number[])=>'M'+soft(v.map((n,i):Dot=>[X(i),Y(n)])).map(p=>p.map(n=>n.toFixed(1)).join(' ')).join('L')
 box.innerHTML=`<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${ghost?`<path class="was" d="${path(ghost)}"/>`:''}<path d="${path(cur)}"/>${cur.slice(1).map((v,i)=>`<circle cx="${X(i+1).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="${i===6?6:i===sel?4.5:2.6}"/>`).join('')}</svg>`
}
const mix=(a:number[],b:number[],t:number)=>a.map((v,i)=>v+(b[i]-v)*t)
addEventListener('resize',()=>{if(app.screen==='yard-week')chart()})

// --- Changing it --------------------------------------------------------------------------
function changed(){stands=ahead(c,horse);write();sound('press');fill();const p=q('header p');if(p)p.textContent=lineOf();announce(tr`${stands.days[sel].day}: ${stands.days[sel].name}`+'. '+stands.then.says)}
function put(i:number,kind:number){
 if(stands.locked)return
 setDay(c,horse,i,kind);turn=0;told=''
 // Back where it began means that nobody has written anything.
 if(ahead(c,horse).days.every((d,k)=>d.kind===before.days[k].kind))back()
 changed()
}
function look(i:number){sel=i;fill();chart()}
function pick(on:boolean){picking=on;rowAgain(on?'week-kind'+stands.days[sel].kind:undefined)}
const kinds=()=>choices().length
// Arrows on a day: left and right go through the days, up and down through the
// ten kinds. Beyond Sunday the way goes on to the row below, and from there up
// to the day one was at.
function steer(way:string):boolean{
 if(turned||stands.locked)return false
 const e=current(),i=Number(e?.dataset.act?.match(/^week-day(\d)$/)?.[1]??-1)
 if(i<0){
  if(!e?.closest('footer')||way==='down')return false
  app.byHand=true
  if(way==='up'){if(picking)pick(false);take(all('.weekday')[sel],false);return true}
  // Along the row, and from its end to its beginning.
  const row=all('footer button').filter(b=>b.offsetWidth);take(row[(row.indexOf(e)+(way==='right'?1:-1)+row.length)%row.length],false);return true
 }
 app.byHand=true
 if(way==='up'||way==='down'){sel=i;if(picking)pick(false);put(i,(stands.days[i].kind+(way==='down'?1:-1)+kinds())%kinds());return true}
 const n=i+(way==='right'?1:-1),to=all('.weekday')[n];if(!to){take(way==='right'?q<HTMLElement>('footer button'):q<HTMLElement>('.names button')??q<HTMLElement>('footer .crumb'),false);return true}
 take(to,false);look(n);return true
}
ui.addEventListener('keydown',e=>{if(app.screen==='yard-week'&&!app.photo&&e.key.startsWith('Arrow')&&steer(e.key.slice(5).toLowerCase())){e.preventDefault();e.stopPropagation()}})
const mine:typeof input.action=a=>{if(app.screen==='yard-week'&&(a.startsWith('go-')&&steer(a.slice(3))))return;if(app.screen==='yard-week'&&a==='pad-y'){passOn('week-turn');return}passOn(a)}
// What lies under the mouse or the cursor is tried in pencil, and stands there
// in ink once it is pressed.
let tried='',rolled=0
function attempt(e:HTMLElement|null|undefined){
 const t=e?.dataset.try??'';if(t===tried)return
 tried=t;if(!t){fill();return}
 const n=Number(t.slice(1));fill(t[0]==='w'?offers[n].days:stands.days.map((d,i)=>i===sel?n:d.kind))
}
function listen(){
 tried=''
 const sheet=ui.querySelector<HTMLElement>('.week')!,of=(e:Event)=>(e.target as HTMLElement).closest<HTMLElement>('[data-try]')
 sheet.addEventListener('pointerover',e=>{if(e.pointerType!=='touch')attempt(of(e))})
 sheet.addEventListener('pointerout',e=>{if(e.pointerType!=='touch'&&!(e.relatedTarget as HTMLElement|null)?.closest?.('[data-try]'))attempt(undefined)})
 sheet.addEventListener('focusin',e=>{if(app.byHand)attempt(of(e))})
 // The wheel over a day goes through what it can be.
 sheet.addEventListener('wheel',e=>{const i=all('.weekday').indexOf((e.target as HTMLElement).closest<HTMLElement>('.weekday')!);if(i<0||stands.locked||e.timeStamp-rolled<130||Math.abs(e.deltaY)<2)return;rolled=e.timeStamp;sel=i;if(picking)pick(false);put(i,(stands.days[i].kind+(e.deltaY>0?1:-1)+kinds())%kinds())},{passive:true})
}

// --- The week that was -----------------------------------------------------------------------
function renderBack(){
 const b=behind(c,horse),changes=b?[...b.skills,...b.body].filter(v=>Math.abs(v.by)>=.05).sort((a,b)=>Math.abs(b.by)-Math.abs(a.by)).slice(0,6):[],shown=shortDays(),row=(v:Change)=>`<div${v.by<0?' class="down"':''}><dt>${v.name}</dt><dd>${v.now}</dd><dd>${plus(v.by,Math.abs(v.by)<1?1:0)}</dd></div>`
 ui.innerHTML=`<div class="cover stage panel yard week turned">${top(b?b.says:nothingYet(horse))}
 <div class="floor">${changes.length?`<dl class="grew" aria-label="${tr`Change`}">${changes.map(row).join('')}</dl>`:''}${b?`<div class="bar days">${b.days.map((d,i)=>`<div class="weekday secondary"><b>${shown[i]}</b><strong>${d.name}</strong><small></small></div>`).join('')}</div>`:''}
 <footer class="bar"><div class="actions"><button class="secondary" data-act="week-turn" data-first>${tr`This week`}</button></div>${legends()}</footer></div></div>`
 announce([b?b.says:nothingYet(horse),...changes.map(v=>`${v.name} ${v.now}, ${plus(v.by,1)}`),...(b?.lines??[])].join('. '))
}

// --- What the buttons do ------------------------------------------------------------------------
const again=(act:string)=>take(q<HTMLElement>(`[data-act="${act}"]`)??q<HTMLElement>('[data-first]'),false)
onScreen('yard-week',{open:()=>openWeek(horse?.id),frame(clock,dt){
 barn(clock,dt)
 takes(mine)
 if(!start||!goal)return
 moved=Math.min(1,moved+dt/.26);const t=1-(1-moved)**3;cur=mix(start,goal,t);if(moved===1){cur=goal;start=undefined}chart()
}})
onScreen('week-front',{open(){turned=false;app.backPage=from;render();again('week-turn')}})
// From the yard it is the sheet of the horse one stands before.
way({act:'yard-week',name:()=>tr`Week`,order:1})
on('yard-week',()=>openWeek(app.screen==='yard'?front.horse?.id:undefined))
// With the number of a horse behind it, for pages that show several: yard-week3.
on('yard-week*',id=>openWeek(id))
on('week-horse*',i=>{if(i===at)return;const by=i>at?'right':'left';at=i;picking=false;read();front.horse=horse;render();stand({frame:'week'},horse,by);again('week-horse'+i)})
on('week-day*',i=>{const open=picking&&sel===i;look(i);pick(!open);if(open)again('week-day'+i)})
on('week-kind*',k=>{put(sel,k);tried='';pick(false);take(all('.weekday')[sel],false)})
on('week-undo',()=>{back();turn=0;told='';changed();again('week-day'+sel)})
// First his own week for this horse, then those that he would write as well.
on('week-groom',()=>{
 const own=stands.own&&!turn
 if(own){leaveIt(c,horse,horse.plan);told=''}else{const o=offers[(Math.max(1,turn)-1)%offers.length];setWeek(c,horse,o.days);told=o.name}
 turn=own?1:Math.max(1,turn)+1;changed();again('week-groom')
})
on('week-say*',choice=>{
 if(!ask)return
 if(reply(c,horse,ask.key,choice as 0|1|2)){toast(tr`Not enough money.`);return}
 persist();read();told=answered[choice](horse.name);render();again('week-day'+sel)
})
on('week-turn',()=>{turned=!turned;picking=false;app.backPage=turned?'week-front':from;sound('paper');render();again('week-turn')})
