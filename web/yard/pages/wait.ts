// The hours of the eleven months. The vet and his grey picture, the question who
// sits up at night, and the morning on which there are two of them. The hand on
// the flank is a picture of the barn and has a page of its own (hand.ts).
import './wait.css'
import {tr} from '../../../content/text'
import {reason} from '../../../content/yard/breeding'
import {nightWords as form} from '../../../content/yard/night'
import {day,heart,machine,morning,nights,scan,sex,ways} from '../../../content/yard/waiting'
import {on} from '../../app/actions'
import {persist} from '../../app/apply'
import {page} from '../../app/flow'
import {toast} from '../../app/format'
import {input} from '../../app/input'
import {onScreen,screenOf} from '../../app/screens'
import {app} from '../../app/state'
import {ears,type Ears} from '../barn/sound'
import {dayAt} from './today'
import {land,take} from '../../focus'
import {sound} from '../../interface/sound'
import {money} from '../../show'
import {announce,legend,ui} from '../../ui'
import type {Career} from '../../career'
import {find,freeName,nameFoal,night,now,shelfOf,type Watch,type Young} from '../shelf'
import {keyOf,nameOf} from '../pedigree'
import {papers} from '../shelf'
import {twins} from '../foal'
import {didOnce,isNew} from '../known'
import {month} from '../meadow'
import {ask,cameraCosts,filly,one,proud,rings,saw,wait,waiting,watch,type Waiting} from '../waiting'
import {openHand} from './hand'
import {sonogram,type Sonogram} from './sonogram'
import {passOn,takes} from './pass'
import {way} from './ways'

let c:Career,from='yard',at:Waiting|undefined,picture:Sonogram|undefined,foal:Young|undefined
// Where the probe is, where it is going, and what has been found so far.
const s={x:0,to:0,t:0,drawn:-1,dwell:0,found:0,far:[false,false],led:false,done:false,since:0}
let text='',choices='',timers:number[]=[],turn=0
const later=(ms:number,f:()=>void)=>{const t=turn;timers.push(window.setTimeout(()=>{if(t===turn&&app.screen==='yard-wait')f()},ms))}
const q=<T extends Element=HTMLElement>(k:string)=>ui.querySelector<T>('.expecting '+k),name=()=>at!.mare.name

// --- Coming and going -------------------------------------------------------------
export function openWait(id?:number){
 c=app.disk.career!;if(!c?.state)return
 const all=waiting(c),w=all.find(w=>w.due.mare===id)??all[0];if(!w)return
 // Hidden behind this page the last one is taken down. The way back leads there.
 if(!['yard-wait','yard-hand'].includes(app.screen))from=app.screen
 if(w.hour==='hand'){openHand(w,from);return}
 at=w;turn++;timers.splice(0).forEach(clearTimeout);page('yard-wait','wait-out')
 if(w.hour==='watch'){render_watch();return}
 const n=rings(w.due),h=w.hour;picture=undefined;Object.assign(s,{x:h==='sex'?0:.02,to:0,t:0,drawn:-1,dwell:0,found:0,far:[false,false],led:false,done:false,since:0})
 text=h==='sex'?sex.begins():!isNew('scan')?'':scan.hint[input.device==='pad'?'pad':input.device==='touch'?'touch':app.byHand?'keys':'mouse']();choices=h==='sex'?button('wait-know',sex.yes(),'',true)+button('wait-quiet',sex.no()):button('wait-seek',scan.seek(),'',true)
 ui.innerHTML=`<div class="expecting panel stage"><div class="glass"><canvas aria-hidden="true"></canvas><p class="side"><span></span><span></span></p><p class="mm"></p><svg class="caliper" viewBox="0 0 62 70" preserveAspectRatio="xMidYMid slice" aria-hidden="true"></svg></div><header><h1>${name()}</h1></header><footer><p class="tall"><b>${day.now((now(c)-w.due.c.at)*7)}</b> ${day.of()}</p><p class="line" role="status"></p>${row('')}</footer></div>`
 picture=sonogram(q<HTMLCanvasElement>('canvas')!,h==='sex'?filly(w.due)?'filly':'colt':n===0?'empty':h==='scan'?n===2?'two':'one':n===2?'hearts':'heart',Math.abs(w.due.c.seed)+17)
 listen();say(text,choices);if(app.byHand)land('yard-wait')
}
const button=(act:string,t:string,small='',first=false)=>`<button class="primary${small?' pick':''}" data-act="${act}"${first?' data-first':''}><b>${t}</b>${small?`<small>${small}</small>`:''}</button>`
// The lower edge: what can be done, and the way back.
const row=(b:string)=>`<div class="bar"><div class="actions picks">${b}</div><div class="legend"><button class="crumb" data-act="back"><i>${legend.back}</i>${tr`Back`}</button></div></div>`
function say(t:string,b:string){
 text=t;const p=q('.line'),row=q('.picks');if(!p||!row)return
 p.textContent=t;if(row.innerHTML!==b){const held=row.contains(document.activeElement)||!!document.activeElement?.closest('.expecting footer')||!!ui.querySelector('.expecting footer .here');row.innerHTML=b;if(b&&(held||app.byHand))take(row.querySelector<HTMLElement>('[data-first]')??q<HTMLElement>('.legend button'),false)}
 choices=b;announce(t)
}

// --- The probe --------------------------------------------------------------------------
function listen(){
 const g=q('.glass')!,move=(e:PointerEvent)=>{if(s.done||at?.hour==='sex')return;const b=g.getBoundingClientRect();s.led=false;s.to=Math.max(-1,Math.min(1,((e.clientX-b.left)/b.width*2-1)*1.1))}
 g.addEventListener('pointermove',move);g.addEventListener('pointerdown',move)
}
const nudge=(by:number)=>{if(s.done||at?.hour==='sex'||at?.hour==='watch')return false;s.led=false;s.to=Math.max(-1,Math.min(1,s.to+by));return true}
// While left and right belong to the probe, up and down go along the row.
const along=(by:number)=>{if(s.done||!at||at.hour==='sex'||at.hour==='watch')return false;const list=[...ui.querySelectorAll<HTMLElement>('.expecting footer button')],i=list.indexOf(document.activeElement as HTMLElement);take(list[(i+by+list.length)%list.length]);return true}
ui.addEventListener('keydown',e=>{if(app.screen!=='yard-wait'||(e.target as HTMLElement).matches('input'))return;if((e.key==='ArrowUp'||e.key==='ArrowDown')&&along(e.key==='ArrowDown'?1:-1)){e.preventDefault();e.stopPropagation();app.byHand=true;return}if((e.key==='ArrowLeft'||e.key==='ArrowRight')&&at&&nudge(e.key==='ArrowRight'?.09:-.09)){e.preventDefault();e.stopPropagation();app.byHand=true}})
const mine:typeof input.action=a=>{if(app.screen==='yard-wait'&&at&&((a==='go-left'||a==='go-right')&&nudge(a==='go-right'?.09:-.09)||(a==='go-up'||a==='go-down')&&along(a==='go-down'?1:-1)))return;passOn(a)}
// The mare stands in the aisle for this, and the barn goes on round her. From a page with music the music stays.
let hear:Ears|undefined,watched=false
function around(){
 if(app.audio.songs?.playing)return
 if(!watched){watched=true;new MutationObserver(()=>{if(hear&&app.screen!=='yard-wait'){hear.dispose(.2);hear=undefined}}).observe(ui,{childList:true})}
 hear??=ears(app.audio,()=>app.cfg.horseMix);hear.air('box',dayAt(at?.hour==='watch'?21.6:9.8),.4)
}
function frame(_t:number,dt:number){
 takes(mine)
 around()
 if(!at||!picture)return
 s.t+=dt;s.since+=dt;const spots=picture.spots,goal=spots[s.found]
 // The hand of the vet is slow and sure. Yours may be quicker, the picture is not.
 if(s.led&&!s.done){if(goal)s.to=goal.at;else if(!spots.length)s.to=s.far[0]?1:-1}
 const go=(s.to-s.x)*(1-Math.exp(-dt*4.5)),most=dt*(s.led?.62:1.5);s.x+=Math.max(-most,Math.min(most,go))
 if(s.x<-.78)s.far[0]=true;if(s.x>.78)s.far[1]=true
 if(!s.done&&at.hour!=='sex'){
  if(goal){const near=Math.abs(s.x-goal.at)*46<2.6;s.dwell=near?s.dwell+dt:0;if(s.dwell>.75&&s.since>1.2)there()}
  else if(!spots.length&&s.far[0]&&s.far[1])there()
 }
 if(s.t-s.drawn>.075){s.drawn=s.t;picture.draw(s.x,s.t,2.5,app.cfg.reduced);const [l,r]=ui.querySelectorAll('.expecting .side span');if(l){l.textContent=s.x<-.12?machine.left():'';r.textContent=s.x>.12?machine.right():''}}
}
// The picture covers the page, so a point of it is looked for from the middle.
function pin(o:{x:number,y:number,size:number}){const m=q('.mm')!,b=q('.glass')!.getBoundingClientRect(),k=Math.max(b.width/62,b.height/70);m.style.left=Math.min(b.width/2+(o.x+o.size/2-31)*k+14,b.width-110)+'px';m.style.top=b.height/2+(o.y-35)*k-18+'px'}
// Two crosses and a dotted line, as the machine sets them.
function measure(){
 const o=picture!.spots[s.found],r=o.size/2,ring=q<SVGElement>('.caliper')!;ring.innerHTML=`<path d="M${o.x-r-1.2} ${o.y}h2.4M${o.x-r} ${o.y-1.2}v2.4M${o.x+r-1.2} ${o.y}h2.4M${o.x+r} ${o.y-1.2}v2.4"/><path class="dots" d="M${o.x-r+1.6} ${o.y}H${o.x+r-1.6}"/>`;q('.mm')!.textContent=machine.size(o.size);pin(o)
}
// Two rings lie on two sides and are never in one picture. So the first one is
// kept in a corner, as the machine does when somebody presses "freeze".
function kept(){
 const now=q<HTMLCanvasElement>('.glass canvas');if(!now)return
 const old=document.createElement('canvas');old.className='kept';old.width=now.width;old.height=now.height;old.getContext('2d')!.drawImage(now,0,0);old.setAttribute('aria-hidden','true');q('.caliper')!.after(old)
}
function there(){
 const {due,hour}=at!,spots=picture!.spots;s.dwell=s.since=0
 if(!spots.length){s.done=true;saw(c,due,'scan');persist();say(scan.none(),button('wait-on',scan.on(),'',true));return}
 measure();sound('press');s.found++;if(!s.led)didOnce('scan')
 const o=spots[s.found-1]
 if(s.found<spots.length)kept()
 if(hour==='scan'){
  if(s.found<spots.length){say(scan.there(o.size),choices);later(2600,()=>{ui.querySelector('.expecting .caliper')!.innerHTML='';q('.mm')!.textContent='';if(!s.led)say(scan.other(),choices)});return}
  s.done=true
  if(spots.length===2){say(scan.two(),button('wait-one',scan.pinch(),scan.odds(Math.round(twins.early*100)),true)+button('wait-both',scan.leave(),scan.leaves(Math.round(twins.alone*100))));return}
  saw(c,due,'scan');persist();say(scan.one(o.size,month(due.c.at+48)),button('wait-on',scan.on(),'',true));return
 }
 if(s.found<spots.length){q('.caliper')!.innerHTML='';say(heart.there(),choices);return}
 s.done=true;q('.caliper')!.innerHTML='';q('.mm')!.textContent=machine.rate(150)
 if(spots.length===2){say(scan.late(),button('wait-one',scan.pinch(),scan.odds(Math.round(twins.late*100)),true));return}
 const gone=due.two;saw(c,due,'heart');persist();say(gone?heart.gone():heart.there(),button('wait-on',scan.on(),'',true))
}

// The barn by lamp or by day, taller for a page that is.
const ground=(of:'lamp'|'day')=>`<img class="ground" alt="" src="./stable/still-${of}${innerWidth<innerHeight?'-tall':''}.webp">`

// --- Who sits up -------------------------------------------------------------------------------
function render_watch(){
 picture=undefined;const n=name(),price=cameraCosts(c),l=at!.mare.life,by=(k:Watch,t:string,small:string,first=false)=>button('wait-by-'+k,t,small,first)
 ui.innerHTML=`<div class="expecting panel stage">${ground('lamp')}<header><h1>${n}</h1><p>${nights.signs()}</p></header><footer><p class="tall"><b>${day.now((now(c)-at!.due.c.at)*7)}</b> ${day.of()}</p><p class="line">${at!.due.lent?'':proud(l)?nights.proud():nights.dear()}</p>${row(by('you',nights.you(),nights.youSays(),true)+by('camera',nights.camera(),nights.cameraSays(price?money(price):''))+by('alone',nights.alone(),nights.nobody()))}</footer></div>`
 announce(nights.title(n)+'. '+nights.signs());if(app.byHand)land('yard-wait')
}

// --- The morning -----------------------------------------------------------------------------------
const orphaned=()=>{const y=app.disk?.career?.state;return y?shelfOf(y).young.find(q=>!q.name&&q.miss):undefined}
const damOf=(f:Young)=>{const y=app.disk.career!.state!,id=[...y.horses,...shelfOf(y).old].find(h=>keyOf(h.id)===f.life.dam)?.id;return f.lent||id===undefined?tr`the mare`:find(y,id,now(app.disk.career!))?.name??nameOf(f.life.dam,papers(y,app.disk.career!.season))}
function openMorning(){
 c=app.disk.career!;foal=orphaned();if(!foal)return
 if(app.screen!=='yard-morning')from=app.screen
 at=undefined;picture=undefined;turn++;page('yard-morning','wait-out')
 const f=foal,found=morning.found[f.miss??1](damOf(f)),{hour,minute}=night(f),given=freeName(c.state!,f.id)
 ui.innerHTML=`<div class="expecting panel stage">${ground('day')}<header><h1>${form.born(f.life.sex===0,`${String(hour).padStart(2,'0')}:${String(minute).padStart(2,'0')}`)}</h1><p class="found">${found}</p></header><footer><input id="foalname" maxlength="30" autocomplete="off" spellcheck="false" aria-label="${form.name()}" value="${given}"><div class="bar"><div class="actions picks"><button class="primary" data-act="wait-name" data-first>${form.yes()}</button><button class="secondary" data-act="back">${form.later()}</button></div></div></footer></div>`
 q('#foalname')!.addEventListener('keydown',e=>{const k=(e as KeyboardEvent).key;if(k==='ArrowDown'||k==='ArrowUp'){e.preventDefault();e.stopPropagation();take(q<HTMLElement>('[data-act=wait-name]'))}else if(k==='Enter'){e.preventDefault();named()}})
 announce(found);if(app.byHand)land('yard-morning')
}
function named(){
 const typed=q<HTMLInputElement>('#foalname')?.value.trim();if(!foal||!nameFoal(c,foal.id,typed||freeName(c.state!,foal.id))){q('#foalname')?.focus();return}
 persist();sound('paper');close()
}

// --- What the presses do ------------------------------------------------------------------------------
const close=()=>{turn++;timers.splice(0).forEach(clearTimeout);at=undefined;picture=undefined;const go=screenOf(from);if(go?.open&&from!=='yard-wait')go.open();else screenOf('yard')!.open!()}
onScreen('yard-wait',{open:()=>at?openWait(at.due.mare):close(),frame})
onScreen('yard-morning',{open:openMorning})
onScreen('wait-out',{open:close})
way({act:'yard-wait',name:()=>{const w=waiting(app.disk.career!)[0];return ways[w.hour](w.mare.name)},order:1,when:()=>!!app.disk?.career?.state&&waiting(app.disk.career).length>0,lit:()=>true})
way({act:'yard-morning',name:()=>morning.way(damOf(orphaned()!)),order:0,when:()=>!!orphaned(),lit:()=>true})
on('yard-wait',()=>openWait())
on('yard-wait*',id=>openWait(id))
on('yard-morning',openMorning)
on('wait-seek',()=>{s.led=true;if(!s.found)say(text,choices)})
on('wait-on',close)
on('wait-one',()=>{q('.kept')?.remove();const left=one(c,at!.due);persist();const gone=q('.caliper');if(gone)gone.innerHTML='';q('.mm')!.textContent='';if(picture){const [a]=picture.spots;picture.spots.splice(0);if(left)picture.spots.push(a);s.to=a.at}say(left?scan.pinched():scan.lost(),button('wait-on',scan.on(),'',true))})
on('wait-both',()=>{q('.kept')?.remove();wait(c,at!.due);persist();say(scan.waited(),button('wait-on',scan.on(),'',true))})
const told=(know:boolean)=>{ask(at!.due,know);persist();if(know){const [x,y]=picture!.sign;q<SVGElement>('.caliper')!.innerHTML=`<path class="pen" d="M${x-3.4} ${y+.6}c-.6-3.4 3.200-4.600 5-3.300 2.600 1.900 1.300 6.200-1.800 6.300-2.200.1-3.600-1.600-3-4.200"/>`}say(know?filly(at!.due)?sex.filly():sex.colt():sex.kept(),button('wait-on',scan.on(),'',true))}
on('wait-know',()=>told(true));on('wait-quiet',()=>told(false))
on('wait-by-*',(_,a)=>{const by=a.slice(8) as Watch,no=watch(c,at!.due,by);if(no){toast(reason(no));return}persist();sound('press');close()})
on('wait-name',named)
// For the pictures: what the probe sees.
export const peekWait=()=>({s,at,picture,openWait})
