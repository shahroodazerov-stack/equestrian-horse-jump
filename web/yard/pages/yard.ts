// The page of the yard. You come in, a head comes round, and the barn is the page.
// Over it stand the name, the next thing that will happen here, and one row of
// choices along the lower edge. The week and the stud book have the same barn
// behind them: they call `stand`, and give each picture further with `frame`.
import './../yard.css'
import '../barn/still.css'
import {tr} from '../../../content/text'
import {after,live,nameThing,standingOf} from '../../../content/yard/words'
import {begin,besideLine,foundLine,hung,nameOfHung,slateOf,type Hung} from '../../../content/yard/box'
import {on} from '../../app/actions'
import {low,persist,quality} from '../../app/apply'
import {page} from '../../app/flow'
import {toast} from '../../app/format'
import {input} from '../../app/input'
import {gaps} from '../../app/loop'
import {career} from '../../app/pages/career'
import {goHome} from '../../app/pages/home'
import {stable} from '../../app/pages/stable'
import {canDraw,discardDraw} from '../../app/preview'
import {onScreen} from '../../app/screens'
import {app,canvas} from '../../app/state'
import {land,take} from '../../focus'
import {firstView} from '../../present'
import {front} from './stalls'
import {announce,legend,ui} from '../../ui'
import {input as handOf,type Input} from '../barn/input'
import {ears,type Ears} from '../barn/sound'
import {judge} from '../care'
import {habitsOf} from '../habits'
import type {Deed} from '../hands'
import {weekOf,type Life} from '../life'
import {treats} from '../care'
import {didOnce,isNew} from '../known'
import {yard,type Aim,type Frame,type Guest,type Way,type Yard} from './play'
import {nextLine} from './next'
import {waysOf} from './ways'
import {home as fromRide,warmOf,besides,bodyIn,dressed,firstLine,lifeIn,moodOf,papersIn,spent,stalls,store,type Stall,type Stalls} from './stalls'
import {rosettesName} from '../../../content/yard/rosettes'
import {hourOf} from '../barn/hour'
import {chained} from '../happens'
import {backFrom,loose,pin,rosettesOf,warmLeg} from '../won'
import {hideStill,showStill,whileNobodyWaits} from '../barn/still'

type Mode='box'|'slate'|'work'|'after'
let made:Yard|undefined,turn=0,from='home',mode:Mode='box',at=0,all:Stalls,now:Life|undefined,kind:Hung|undefined
let hands:Input|undefined,pointed:Aim|undefined,showing=false,running=false,steer:typeof input.steerCam|undefined,acts:typeof input.action|undefined,timers:number[]=[],hear:Ears|undefined,told=new Set<string>(),field:1|2=1
const stall=():Stall=>all.list[at],life=()=>now!
// The pages that have the barn behind them, and what they want of it.
const rooms=['yard','yard-week','yard-stud','yard-letters','yard-won','yard-riding'],inRoom=()=>rooms.includes(app.screen)
type Under={frame:Frame,guest?:()=>Omit<Guest,'hour'|'week'|'beside'>}
let under:Under|undefined
const later=(ms:number,f:()=>void)=>{const t=turn;timers.push(window.setTimeout(()=>{if(t===turn&&inRoom())f()},ms))}
const hush=()=>{for(const t of timers.splice(0))clearTimeout(t)}

// --- Coming and going ---------------------------------------------------------
export function openYard(){
 page('yard','yard-out')
 const other=!!under?.guest;settle_();under=undefined
 // Whoever is at a show is not looked for here: one stands before a horse that is at home.
 if(stall().away){const here=all.list.find(q=>!q.away);if(here)settle_(here.horse)}
 // Back from a page that had the same horse behind it one only steps up again.
 if(!other&&made&&showing&&stood===stall().horse){mode='box';pointed=undefined;made.rank(undefined);made.frame('');fresh();render();return}
 render();raise(other&&made?'left':'in')
}
// Which horse it is. Whoever has turned the sheets in the tack room comes back to
// the horse of the last one.
let stood:Stall['horse']|undefined
function settle_(who=front.horse){
 all=stalls(app.disk.career);at=Math.min(at,all.list.length-1);const last=all.list.findIndex(q=>q.horse===who);if(last>=0)at=last
 now=stall().away?undefined:lifeIn(stall(),all.at)
}
// Another page wants the barn behind it, with one of your horses or with a guest.
export function stand(q:Under,who?:Stall['horse'],way:Way='right'){
 const had=under?.guest;under=q;settle_(who)
 if(!q.guest&&!had&&made&&showing&&stood===stall().horse){mode='box';pointed=undefined;hush();made.rank(undefined);made.frame(q.frame);return}
 raise(made?way:'in')
}
const fresh=()=>{hands?.dispose();hands=handOf(canvas);made?.write(slate())}
function raise(way:Way){
 watch();quality(true)
 mode='box';pointed=undefined;hush()
 document.body.classList.add('in-yard');canvas.classList.add('away')
 // No music in the barn. What one hears here is the barn.
 app.audio.clear();hear??=ears(app.audio,()=>app.cfg.horseMix)
 hands?.dispose();hands=handOf(canvas);steer??=input.steerCam;acts??=input.action
 input.steerCam=(x,y)=>{if(mode!=='box'||!hands||app.screen!=='yard')return;const h=hands.hand;h.on=true;h.x=Math.max(-1,Math.min(1,h.x+x*.8));h.y=Math.max(-1,Math.min(1,h.y-y))}
 // The words wait for the light. If it takes too long they come alone.
 // Until then the empty box stands there, and somebody is at the hay in it.
 const models=app.view.models(),mine=++turn;if(models&&!made){document.body.classList.add('yard-dark','yard-far');later(9000,()=>{light();document.body.classList.remove('yard-far')})}
 if(made)later(200,()=>step_(way));else if(models){void showStill(...hour()).then(()=>build(mine));knock()}
}
const hour=()=>[hourOf(weekOf(all.at),spent(all),all.list[0]?.seed),weekOf(all.at)] as const
function knock(){later(140,()=>hear?.play('bolt1',1,.25));const munch=()=>{if(showing||mode!=='box')return;if(!stall().away)hear?.bed('chew',.7);{const [h,week]=hour();hear?.air('box',{...h,week},.5)};later(200,munch)};later(700,munch)}
const light=()=>document.body.classList.remove('yard-dark')
// The files of the barn come while the first page stands still.
whileNobodyWaits({home:()=>app.screen==='home'&&!!app.view,heavy:()=>app.cfg.quality!==1,hour:()=>{const all=stalls(app.disk.career);return [hourOf(weekOf(all.at),spent(all),all.list[0]?.seed),weekOf(all.at)]},texture:()=>app.view.r.capabilities.maxTextureSize,low})
async function build(mine:number){
 const models=app.view.models();if(mine!==turn||!inRoom())return
 // Without a picture the page still answers, as in the tests of the interface.
 if(!models)return
 try{
  const v=app.view,cinematic=app.cfg.quality===3||app.cfg.quality!==1&&!v.software
  const got=await yard(v.r,models,app.idle,{low:low(),rich:cinematic,software:v.software},()=>[innerWidth,innerHeight],hear)
  if(mine!==turn||!inRoom()){got.dispose();return}
  made=got;step_('in')
 }catch(error){console.error(error);light();document.body.classList.remove('yard-far');if(mine===turn)toast(tr`The picture of the yard could not be loaded.`)}
}
const guest=()=>{const s=stall(),l=now;return {look:looks(s),mood:l?moodOf(l,all.at):{manner:{} as never,seed:1,lively:.5},slate:slate(),away:!l,dirt:l?.body.dirt??0,shine:l?.body.shine??50,weight:l?.body.weight??50,body:bodyIn(s,all.saved),beside:besides(all,at,looks),week:hour()[1],hour:hour()[0],hot:warmOf(s.horse),chain:!!l&&chained(l,all.at),habit:all.saved?habitsOf(s.horse.id):undefined,...monday()}}
// What a career horse has brought home, and what of it nobody has put away yet.
const own=()=>all.saved?app.disk.career:undefined
function monday(){const s=stall(),c=own();if(!c||!now)return {};const won=rosettesOf(c,s.horse);return {won,fresh:loose(won,now,all.at,c,s.horse),back:backFrom(c.state,s.horse,now,all.at),warm:warmLeg(now,all.at)}}
// The same clothes stay the same object, so that nobody is built twice.
const worn=new WeakMap<object,{key:string,look:ReturnType<typeof dressed>}>()
function looks(s:Stall){const look=dressed(s.horse),key=JSON.stringify(look),had=worn.get(s.horse);if(had?.key===key)return had.look;worn.set(s.horse,{key,look});return look}
const slate=()=>{const s=stall(),h=s.horse;return now?slateOf(h,now,all.at,papersIn(s,all.at)):{name:h.name,about:s.away?tr`At the show in ${s.away}`:'',blood:'',rows:[],found:[],standing:standingOf(),trust:h.record?.trust??50}}
// Into the light once the first picture has really been drawn.
function step_(way:Way){
 if(!made)return
 showing=running=false;letters();canvas.classList.add('away');stood=under?.guest?undefined:stall().horse;made.frame(under?.frame??'',true);const other=under?.guest?.();made.show(other?{...other,beside:besides(all,at,looks),week:hour()[1],hour:hour()[0]}:guest(),way);const mine=turn
 made.set.ready().catch(()=>{}).then(()=>{if(mine===turn)running=true});app.lastView=0
}
function leaveYard(){
 turn++;hush();hands?.dispose();hands=undefined;made?.dispose();made=undefined;hear?.dispose();hear=undefined;kind=undefined;showing=running=false;under=undefined;stood=undefined;fromRide.line=''
 if(steer){input.steerCam=steer;steer=undefined}if(acts){input.action=acts;acts=undefined}
 hideStill(true);document.body.classList.remove('in-yard','yard-dark','yard-far');canvas.classList.remove('away');app.menuDirty=true;app.lastView=0
}
// Whatever other page comes to the front, the barn is taken down.
let watched=false
function watch(){
 if(watched)return
 watched=true
 new MutationObserver(()=>{if(!inRoom()&&document.body.classList.contains('in-yard'))leaveYard()}).observe(ui,{childList:true})
 // Whoever points at a thing marks the word in the row, and the word stands at
 // the thing for as long as he points. The row does the same for the keys.
 for(const [kind_,go] of [['pointerover',1],['focusin',1],['pointerout',0],['focusout',0]] as const)ui.addEventListener(kind_,e=>{
  if(app.screen!=='yard'||mode!=='box')return
  const e_=e.target as HTMLElement,thing=e_.closest<HTMLElement>('[data-hung]'),k=thing?.dataset.hung??e_.closest<HTMLElement>('[data-act^=yard-do-]')?.dataset.act!.slice(8);if(!k)return
  if(k!=='slate')pointed=go?k as Aim:pointed===k?undefined:pointed
  if(kind_==='focusin'&&!app.byHand)return
  const on=!!go&&(kind_!=='pointerover'||(e as PointerEvent).pointerType!=='touch');ui.querySelector(`[data-hung=${k}]`)?.classList.toggle('on',on)
  if(on&&thing&&kind_==='pointerover')take(ui.querySelector<HTMLElement>(`button[data-act=yard-do-${k}]`),false)
 })
}

// --- What is written over the picture ----------------------------------------
// A place in the picture. The word at it comes when somebody points there.
const place_=(k:Hung)=>`<span class="hung"${now?` data-act="yard-do-${k}"`:''} data-hung="${k}" aria-hidden="true"><span><b>${nameOfHung(k)}</b><small>${now?besideLine(k,now,all.at,stall().horse.name):''}</small></span></span>`
const escape_=()=>`<div class="legend"><button class="crumb" data-act="back"><i>${legend.back}</i>${tr`Back`}</button></div>`
// The row at the lower edge: what waits for you first, then the three things one
// does with the hands, then the ways that lead on.
function row(){
 const ways=waysOf(all.saved),first=ways.filter(w=>w.first),rest=ways.filter(w=>!w.first),deeds=now?hung.map(k=>({act:'yard-do-'+k,name:nameOfHung(k)})):[],big=[...first.map(w=>({act:w.act,name:w.name()})),...deeds],of=(late:boolean)=>rest.filter(w=>w.order>=90===late).map(w=>({act:w.act,name:w.name()})),more=[...of(false),{act:'yard-dress',name:tr`Tack`},...of(true)],lead=big.shift()??more.shift()!
 return `<footer class="bar"><div class="actions${big.length+more.length>9?' ample':''}"><button class="primary${lead.name.length>9?' long':''}" data-act="${lead.act}" data-first>${lead.name}</button>${big.map(w=>`<button class="secondary" data-act="${w.act}">${w.name}</button>`).join('')}<div class="less">${more.map(w=>`<button class="secondary" data-act="${w.act}">${w.name}</button>`).join('')}</div></div>${escape_()}</footer>`
}
// Rosettes hang on the post, and one can go up to them.
const rosetted=()=>{const c=own(),h=stall().horse;return !!c&&!!now&&rosettesOf(c,h).length>0}
function render(){
 const s=stall(),n=s.horse.name,q=slate(),line=now?(fromRide.horse===s.horse?fromRide.line:'')||firstLine(all,at)||nextLine(own(),s.horse)||(all.saved?'':tr`No career: nothing here is saved.`):q.about
 ui.innerHTML=`<div class="cover stage panel yard box"><header><div><h1 style="--n:${n.length}">${n}</h1><p role="status">${line}</p></div>${all.list.length>1?`<nav class="names" aria-label="${tr`Boxes`}">${all.list.map((q,i)=>`<button data-act="yard-box${i}" aria-pressed="${i===at}">${q.horse.name}</button>`).join('')}</nav>`:''}</header>
 <div class="things">${hung.map(place_).join('')}<button class="hung board" data-act="yard-slate" data-hung="slate"><span><b>${tr`Slate`}</b></span></button>${now&&monday().fresh?`<button class="hung" data-act="yard-pin" data-hung="won"><span><b>${tr`Hang up the rosette`}</b></span></button>`:''}${rosetted()?`<button class="hung" data-act="yard-won" data-hung="post" tabindex="-1"><span><b>${rosettesName()}</b></span></button>`:''}</div>${row()}</div>`
 announce([n,line].filter(Boolean).join('. '));letters();place()
}
function readSlate(){
 const q=slate();mode='slate';app.backPage='yard-box';made?.read(true)
 ui.innerHTML=`<div class="cover stage panel yard slate"><section class="written" aria-label="${tr`Slate`}"><h2>${q.name}</h2><p>${q.about}</p><p>${q.blood}</p><dl>${q.rows.map(([k,v,n])=>`<div><dt>${k}</dt><dd>${v}${n?` <span>${n}</span>`:''}</dd></div>`).join('')}${q.found.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl><p>${q.standing} <span>${q.trust}</span></p></section><footer class="bar">${escape_()}</footer></div>`
 announce([q.name,q.about,q.blood,...q.rows.map(r=>r.join(' ')),...q.found.map(r=>r.join(' ')),q.standing+' '+q.trust].join('. '));if(app.byHand)land('yard')
}
const tools:[string,()=>string][]=[['dandy',()=>tr`Dandy brush`],['body',()=>tr`Body brush`],['hand',()=>tr`Hand`],['pick',()=>tr`Hoof pick`]]
let tool='dandy',treat=''
function workButtons(){
 if(kind==='groom')return tools.map(([id,name],i)=>`<button class="secondary" data-act="yard-tool${i}" aria-pressed="${tool===id}">${name()}</button>`).join('')+`<button class="secondary" data-act="yard-side">${tr`Other side`}</button>`
 if(kind==='feed')return treats.map((id,i)=>`<button class="secondary" data-act="yard-treat${i}" aria-pressed="${treat===id}">${upper(nameThing(id))}</button>`).join('')
 return ([[1,tr`By day`],[2,tr`Day and night`]] as const).map(([n,name])=>`<button class="secondary" data-act="yard-field${n}" aria-pressed="${field===n}">${name}</button>`).join('')
}
const upper=(t:string)=>t.charAt(0).toUpperCase()+t.slice(1)
function renderWork(){
 ui.innerHTML=`<div class="cover stage panel yard work"><footer class="bar"><p class="said" role="status"></p><div class="actions tools" role="group" aria-label="${nameOfHung(kind!)}">${workButtons()}</div><div class="legend"><button class="crumb" data-act="back"><i>${legend.back}</i>${tr`Done`}</button></div></footer></div>`
}
const relight=()=>{const row=ui.querySelector('.tools');if(row)row.innerHTML=workButtons()}
// One line at a time, small and low, gone after a few seconds.
let quiet=0
function speak(text:string,ms=4600){const p=ui.querySelector<HTMLElement>('.said');if(!p||!text)return;clearTimeout(quiet);p.textContent=text;p.classList.add('on');quiet=window.setTimeout(()=>p.classList.remove('on'),ms)}

// --- The deed -----------------------------------------------------------------
// How a thing is done is said until it has been done. What goes wrong is said again.
const howTo=new Set(['leg','foot','treat','undo'])
function dip(f:()=>void){canvas.classList.add('away');later(made?260:0,f)}
function start(k:Hung){
 if(!now||mode!=='box')return
 kind=k;mode='work';told=new Set();tool='dandy';treat='';field=now.field===2?2:1;pointed=undefined;app.backPage='yard-done';hush()
 renderWork();hands?.dispose();hands=handOf(canvas,true)
 // The stick is the hand now, and the big button presses.
 input.action=a=>{if(mode!=='work'){acts!(a);return}if(a==='back'||a==='padstart'||a==='pause')acts!('back');else if(a==='tab-prev'||a==='tab-next')swap(a==='tab-next'?1:-1);else if(a==='pad-y')acts!('yard-side');else if(a==='pad-x')swap(1)}
 dip(()=>{
  const n=stall().horse.name;showing=running=false
  const ready=()=>{if(!made)return;const mine=turn;made.set.ready().catch(()=>{}).then(()=>{if(mine===turn)running=true});app.lastView=0
   later(700,()=>{const by=input.device==='pad'?'pad':input.device==='touch'?'touch':app.byHand?'keys':'mouse';if(isNew(k))speak(begin[k][by](),7000)})}
  void made?.begin(k,key=>{const line=live[k][key];if(line&&!told.has(key)&&(isNew(k)||!howTo.has(key))){told.add(key);speak(line(n))}}).then(ready,e=>{console.error(e);back_()})
 })
}
function swap(by:number){
 if(kind==='groom'){const i=tools.findIndex(q=>q[0]===tool);choose((i+by+tools.length)%tools.length)}
 else if(kind==='feed'){const i=treats.indexOf(treat);offer((i+by+treats.length+1)%(treats.length+1))}
 else setField(field===1?2:1)
}
const scene=()=>made?.work?.scene as unknown as Record<string,(...a:unknown[])=>void>|undefined
function choose(i:number){tool=tools[i][0];scene()?.take(tool);relight()}
function offer(i:number){const id=treats[i];treat=treat===id||!id?'':id;scene()?.offer(treat||undefined);relight()}
function setField(n:number){field=n===2?2:1;relight()}
// It can be over at any moment. What was done counts, and what was only begun
// is no reason for a page of words.
function finish(){
 if(mode!=='work'||!kind)return
 mode='after';app.backPage='yard-box';const deed=made?.stop();input.action=acts!
 ui.innerHTML='<div class="cover stage panel yard after"></div>'
 if(!deed){back_();return}
 if(deed.did==='lead')deed.field=made!.work&&(made!.work.scene as {free?:boolean}).free?field:now!.field as 0|1|2
 didOnce(kind);settleDeed(deed)
}
function settleDeed(deed:Deed){
 const s=stall(),n=s.horse.name,was=now!,o=judge(was,deed,all.at)
 store(s,o.life,all.at);now=lifeIn(s,all.at);if(all.saved)persist()
 const lines=o.said.filter(q=>q[0]!=='treat'||!o.found.length).slice(0,3).map(([k,...more])=>after[k]?.(n,...more)).filter(Boolean).map(t=>`<p>${t}</p>`)
 for(const k of o.found)lines.push(`<p class="found">${foundLine(k,o.life,n)}</p>`)
 const q=slate(),by=o.trust;lines.push(`<p class="stands">${q.standing} ${q.trust}${by?` <span>${by>0?'+':'−'}${Math.abs(by).toFixed(1)}</span>`:''}</p>`)
 // The horse first, then the words.
 later(2000,()=>{
  if(mode!=='after')return
  ui.innerHTML=`<div class="cover stage panel yard after"><div class="lines" role="status">${lines.map((l,i)=>l.replace('<p','<p style="--n:'+i+'"')).join('')}</div><footer class="bar">${escape_()}</footer></div>`
  announce(lines.map(l=>l.replace(/<[^>]+>/g,'')).join(' '));if(app.byHand)land('yard')
 })
}
function back_(){
 const was=mode==='after'||mode==='work';hush();mode='box';kind=undefined;app.backPage='yard-out';hands?.dispose();hands=handOf(canvas);if(acts)input.action=acts
 if(!was){made?.read(false);render();if(app.byHand)land('yard');return}
 dip(()=>{render();step_('back');if(app.byHand)land('yard')})
}
function walkTo(i:number){
 if(mode!=='box'||i===at||!all.list[i])return
 const way=i>at?'right':'left';at=i;now=stall().away?undefined:lifeIn(stall(),all.at);pointed=undefined
 hush();render();dip(()=>step_(way))
 ui.querySelector<HTMLElement>(`[data-act=yard-box${i}]`)?.focus({preventScroll:true})
}

// --- One picture after another ------------------------------------------------
// Where the letters over the horse end. Held upright the other names stand there too.
function letters(){
 const tall=innerWidth<innerHeight*.95,h=ui.querySelector<HTMLElement>(tall?'.box header':'.box h1');if(!h||!made)return
 const r=h.getBoundingClientRect();made.below((r.bottom-(tall?0:.13*parseFloat(getComputedStyle(h).fontSize)))/innerHeight)
}
// The buttons lie on the things that they stand for.
function place(){
 if(!made||mode!=='box')return
 // Where the row at the foot begins, less the height of a label of two lines.
 const row=ui.querySelector('footer')?.getBoundingClientRect(),foot=row&&row.height?(row.top-56)/innerHeight:.9
 for(const k of [...hung,'slate','won','post'] as const){
  const e=ui.querySelector<HTMLElement>(`[data-hung=${k}]`),p=k==='slate'?made.slate():k==='won'?made.loose():k==='post'?made.post():made.spot(k);if(e&&k==='post')e.hidden=!p;if(!e||!p)continue
  const w=Math.max(p.w,.03),top=p.y-Math.max(p.h,.05)/2,h=Math.max(.05,Math.min(Math.max(p.h,.05),foot-top)),out=p.x-w/2>.97||top>.95||p.x+w/2<.02
  e.classList.toggle('off',out);if(out)continue
  e.style.cssText=`left:${(100*(p.x-w/2)).toFixed(2)}%;top:${(100*top).toFixed(2)}%;width:${(100*w).toFixed(2)}%;height:${(100*h).toFixed(2)}%`
  e.classList.toggle('flip',p.x>.80);e.classList.toggle('flop',p.x<.22)
 }
}
// One picture further, for the page of the box and for those that have it behind them.
export function frame(t:number,dt:number){
 if(!made||!running)return
 const w=mode==='work'&&hands
 if(w)hands!.step(dt)
 // The first picture is drawn in the dark. Only when it is there does the
 // clock of the horse begin.
 const here=app.screen==='yard'
 if(showing||mode==='after')made.step(dt,here&&hands?hands.hand:{x:0,y:0,on:false,down:false},app.cfg.reduced,here?pointed:undefined)
 const s=made.work?.scene as {state?:{phase?:string}}|undefined;if(mode==='work'&&(s?.state?.phase==='gone'||s?.state?.phase==='done'&&(made.work!.over||false)))finish()
 const software=app.view.software
 if(!showing){
  if(!app.pendingDraw){made.draw();app.pendingDraw=firstView(app.view.r);return}
  if(!canDraw())return
  discardDraw();showing=true;canvas.classList.remove('away');light();hideStill();app.lastView=0;if(app.screen==='yard')later(900,()=>{for(const f of onceShown)f()})
 }
 if(t-app.lastView<(software?40:gaps[app.cfg.fps]-1.5)||!canDraw())return
 discardDraw();made.draw();app.lastView=t;if(here)place();document.body.classList.toggle('yard-far',mode==='box'&&!made.near)
 if(software)app.pendingDraw=firstView(app.view.r)
}
onScreen('yard',{open:openYard,frame})
onScreen('yard-out',{open(){leaveYard();if(from==='career')career.open();else goHome()}})
onScreen('yard-box',{open:back_})
onScreen('yard-done',{open:finish})
on('yard',()=>{from=app.screen==='career'?'career':'home';openYard()})
on('yard-do-*',(_,a)=>start(a.slice(8) as Hung))
on('yard-slate',readSlate)
// One press and it hangs. The button has done its work, the picture does the rest.
on('yard-pin',()=>{
 if(mode!=='box'||!now||!made)return
 const s=stall();store(s,pin(now,all.at),all.at);now=lifeIn(s,all.at);if(all.saved)persist()
 made.pin();pointed=undefined;ui.querySelector('[data-hung=won]')?.remove();if(app.byHand)land('yard')
})
on('yard-box*',walkTo)
on('yard-tool*',choose)
on('yard-treat*',offer)
on('yard-field*',setField)
on('yard-side',()=>scene()?.cross?.())
on('yard-dress',()=>{const look=stall().horse.look;leaveYard();app.mount=look;app.stableFrom='yard';stable()})
addEventListener('resize',()=>{if(inRoom()){letters();made?.resized();app.lastView=0}})

// Called a moment after the box has come into the light.
export const onceShown:(()=>void)[]=[]
// For the tests: what stands where at the moment.
export const peek=()=>({made,hear,mode,life:now,hand:hands?.hand,showing,running,at,all})
