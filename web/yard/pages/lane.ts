// Free jumping. The page holds the numbers and passes the hand on, the horse
// does the rest. Nothing waits: the oxer is changed while the horse canters
// round, and a press sends it into the lane at once.
import './lane.css'
import {lane as words} from '../../../content/yard/lane'
import {dates} from '../../../content/season-plan'
import {on} from '../../app/actions'
import {low,persist,quality} from '../../app/apply'
import {page} from '../../app/flow'
import {toast} from '../../app/format'
import {input} from '../../app/input'
import {gaps} from '../../app/loop'
import {canDraw,discardDraw} from '../../app/preview'
import {onScreen,screenOf} from '../../app/screens'
import {app,canvas} from '../../app/state'
import {land} from '../../focus'
import {firstView} from '../../present'
import {announce,legend,ui} from '../../ui'
import type {Horse} from '../../../content/wardrobe'
import type {Build as Frame} from '../../horse/build'
import {hourOf,sets} from '../barn/hour'
import {input as handOf,type Input} from '../barn/input'
import {school,type School,type SchoolSay} from '../barn/school'
import {ears,type Ears} from '../barn/sound'
import {weekOf,type Life,type Moment} from '../life'
import {begin,doneLane,enough,finish,first,fits,guess,jumperOf,laneOf,mayLane,spreadFor,steps,total,type Kept4,type Session,type Set,type Try} from '../lane'
import type {Build,Temper} from '../loose'
import {now as today,shelfOf} from '../shelf'
import {buildAt,herdOf} from './grazing'
import {bodyIn,dressed,front,lifeIn,moodOf,stalls,store,type Stall} from './stalls'
import {way} from './ways'

const m=(cm:number)=>(cm/100).toFixed(2),day=(at:Moment)=>dates(weekOf(at),3,3)
// Whoever can be jumped: the horses in the boxes and the youngsters outside.
type One={key:string,name:string,life:Life,at:Moment,look:Horse,who:Temper,build?:Readonly<Build>,body?:Readonly<Frame>,seed:number,save:(l:Life)=>void}
const career=()=>app.disk?.career
function boxed(s:Stall,at:Moment,saved:boolean):One{const l=lifeIn(s,at),{seed,lively}=moodOf(l,at);return {key:'box'+s.horse.id+s.horse.name,name:s.horse.name,life:l,at,look:dressed(s.horse,at),who:{seed,lively},build:buildAt(l,at),body:bodyIn(s,saved),seed:s.seed,save:q=>store(s,q,at)}}
function young(id:number):One|undefined{
 const c=career(),f=c?.state&&shelfOf(c.state).young.find(q=>q.id===id);if(!c||!f)return
 const g=herdOf(c,id).find(g=>g.id===id);return g&&{key:'young'+id,name:f.name,life:f.life,at:today(c),look:g.look,who:g.who,build:g.build,body:g.body,seed:c.state!.seed,save:q=>{f.life=q}}
}
function everyone():One[]{
 const c=career(),all=stalls(c),out=all.list.filter(s=>!s.away).map(s=>boxed(s,all.at,all.saved))
 if(c?.state)for(const f of shelfOf(c.state).young)if(f.name&&mayLane(f.life,today(c))){const q=young(f.id);if(q)out.push(q)}
 return out
}
const inFront=():One|undefined=>{const all=stalls(career()),s=all.list.find(q=>q.horse===front.horse)??all.list[0];return s&&!s.away?boxed(s,all.at,all.saved):undefined}

let one:One|undefined,s:Session|undefined,set:Set|undefined,play:School|undefined,hands:Input|undefined,hear:Ears|undefined,from='yard',turn=0,running=false,showing=false,mode:'lane'|'walk'|'sheet'='lane',was=false,held=0,shown='',kept:Kept4|undefined,acts:typeof input.action|undefined,steer:typeof input.steerCam|undefined,last:Try|undefined
function open(q=inFront()){
 if(!q||!mayLane(q.life,q.at))return
 guard();if(app.screen!=='lane')from=screenOf(app.screen)?.open?app.screen:'yard'
 one=q;leaveLane();page('lane','lane-stop');quality(true);document.body.classList.add('in-lane');canvas.classList.add('away')
 kept=undefined;last=undefined;was=false;const h=jumperOf(q.life,q.at);s=begin(h);set=first(h,laneOf(q.life))
 if(doneLane(q.life,q.at)){sheet();return}
 mode='lane';app.audio.clear();hear=ears(app.audio,()=>app.cfg.horseMix);hands=handOf(canvas,()=>false);acts=input.action;input.action=press;steer=input.steerCam;input.steerCam=()=>{}
 render();const mine=++turn;setTimeout(()=>{if(mine===turn&&app.screen==='lane')void build(mine)},60)
}
async function build(mine:number){
 const models=app.view?.models(),q=one!;if(!models||!s||!set)return
 try{
  const v=app.view,rich=app.cfg.quality===3||app.cfg.quality!==1&&!v.software,week=weekOf(q.at),wet=hourOf(week,0,q.seed).wet
  const made=await school(v.r,models,{low:low(),rich,software:v.software},{look:q.look,who:q.who,build:q.build,body:q.body,hour:{at:sets(week)-1.7,wet},week,seed:q.seed,trust:q.life.trust/100,neat:s.h.neat,say:said,
   hears:(k,loud,pan)=>{if(k==='hoof')hear?.thud(Math.min(.8,loud*.55),pan);else if(k==='blow')hear?.play('blow',loud,pan);else hear?.knock(loud*(k==='rattle'?.55:1),pan,k==='rattle'?1:0)}},s,set)
  if(mine!==turn){made.dispose();return}
  play=made;await made.ready().catch(()=>{});if(mine===turn){running=true;app.lastView=0}
 }catch(error){console.error(error);if(mine===turn)toast(words.failed())}
}
function leaveLane(){
 turn++;play?.dispose();play=undefined;hands?.dispose();hands=undefined;hear?.dispose();hear=undefined;running=showing=false
 if(acts){input.action=acts;acts=undefined}if(steer){input.steerCam=steer;steer=undefined}
 document.body.classList.remove('in-lane');canvas.classList.remove('away');app.menuDirty=true;app.lastView=0
}
let guarded=false
function guard(){if(guarded)return;guarded=true;new MutationObserver(()=>{if(app.screen!=='lane'&&document.body.classList.contains('in-lane')){settle();leaveLane()}}).observe(ui,{childList:true})}

// --- What stands over the picture ------------------------------------------------------------
const signed=(n:number)=>(n>0?'+':n<0?'−':'')+Math.abs(n),cell=(n:number,t:Try)=>t.went==='stopped'?'<td></td>':`<td${n<0&&t.went!=='touched'?' class="bad"':''}>${signed(n)}</td>`
const rows=()=>s!.tries.slice(-6).map(t=>`<tr><td><b>${m(t.high)}</b></td>${t.went==='stopped'?`<td colspan="2" class="bad">${words.went.stopped()}</td>`:cell(t.front,t)+cell(t.hind,t)}<td>${t.pace.toFixed(1)}</td><td>${m(t.far)}</td></tr>`).join('')
const table=()=>s?.tries.length?`<table class="tries"><tr><th>${words.high()}</th><th>${words.front()}</th><th>${words.hind()}</th><th>${words.speed()}</th><th>${words.far()}</th></tr>${rows()}</table>`:''
const line=(k:keyof Set,name:string)=>`<tr><th>${name}</th><td><button data-act="lane-${k}-0" aria-label="${words.less(name)}">−</button></td><td><b data-set="${k}">${m(set![k])}</b></td><td><button data-act="lane-${k}-1" aria-label="${words.more(name)}">+</button></td></tr>`
const kbd=()=>input.device==='touch'?'':input.device==='pad'?'<kbd class="pad">RT</kbd>':'<kbd>Space</kbd>'
function render(){
 const old=laneOf(one!.life)
 ui.innerHTML=`<div class="lane"><section class="top"><h2>${one!.name}</h2><p>${old?words.free(m(old.best),day(old.at)):`${words.inIt()} ${words.range(...guess(one!.life,one!.at).map(m) as [string,string])}`}</p><div data-tries>${table()}</div></section><section class="over" role="status" hidden></section>
 <section class="set"><table>${line('high',words.high())}${line('wide',words.wide())}${line('far',words.far())}</table></section>
 <section class="ask"><p><b data-pace></b> ${words.speed()}</p><button data-send data-act="lane-send" data-first>${kbd()}${words.send()}</button><button data-act="lane-stop"><i>${legend.back}</i><span data-stop>${s!.tries.length?words.stop():words.back()}</span></button></section></div>`
 // The button is held, not pressed. The rest of the picture does the same.
 const b=ui.querySelector<HTMLElement>('[data-send]')!,down=(on:boolean)=>()=>{if(hands)hands.hand.down=on}
 b.addEventListener('pointerdown',e=>{b.setPointerCapture(e.pointerId);down(true)()});for(const k of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(k,down(false))
 shown='';fresh()
}
const put=(q:string,text:string)=>{const e=ui.querySelector(q);if(e&&e.textContent!==text)e.textContent=text}
function fresh(){if(!set||mode!=='lane')return;for(const k of ['high','wide','far'] as const)put(`[data-set=${k}]`,m(set[k]));const e=ui.querySelector('.lane .set');if(e)e.toggleAttribute('data-shut',!!play&&!play.open)}
// What cost the most, in three words at the most and a number.
function why(t:Try):string{
 if(t.went==='clear'||t.went==='touched')return ''
 const e=t.pace-(s!.h.pace+Math.min(1,Math.max(-.4,(t.high-115)/45))*.45),cost=[['fast',Math.max(0,e)/.9],['slow',Math.max(0,-e)/.9],['strong',t.fret*.9],['close',Math.max(0,-t.off)/.30],['far',Math.max(0,t.off)/.30]] as const,[k,n]=[...cost].sort((a,b)=>b[1]-a[1])[0]
 return n<.35?words.why.high():k==='close'||k==='far'?words.why[k](Math.round(Math.abs(t.off)*100)):words.why[k]()
}
function said(k:SchoolSay,t?:Try){
 if(!t||mode!=='lane')return
 if(k==='landed'||k==='stop'){
  last=t;const over=ui.querySelector<HTMLElement>('.lane .over')!,bad=t.went==='rail'||t.went==='through'||t.went==='stopped',reason=why(t);over.hidden=false
  over.innerHTML=(t.went==='stopped'?`<p class="bad">${words.went.stopped()}</p>`:`${t.went==='clear'?'':`<p${bad?' class="bad"':''}>${words.went[t.went]()}</p>`}<table><tr><td>${words.front()}</td><td${t.front<0&&bad?' class="bad"':''}><b>${signed(t.front)}</b></td><td>${words.cm()}</td></tr><tr><td>${words.hind()}</td><td${t.hind<0&&bad?' class="bad"':''}><b>${signed(t.hind)}</b></td><td>${words.cm()}</td></tr></table>`)+(reason?`<small>${reason}</small>`:'')
  ui.querySelector('[data-tries]')!.innerHTML=table();put('[data-stop]',words.stop());announce([words.went[t.went](),m(t.high),t.went==='stopped'?'':`${words.front()} ${t.front}, ${words.hind()} ${t.hind}`,reason].join('. '))
  if(enough(s!))stop()
 }
}
// --- The hand ---------------------------------------------------------------------------------------
function change(k:keyof Set,by:number){
 if(!set||mode!=='lane'||play&&!play.open)return
 const next=fits({...set,[k]:set[k]+by*steps[k]});if(k==='high'&&set.wide===spreadFor(set.high))next.wide=spreadFor(next.high)
 if(next.high===set.high&&next.wide===set.wide&&next.far===set.far)return
 set=next;play?.change(set);fresh()
}
function press(a:string){
 if(mode!=='lane'||app.screen!=='lane'){acts?.(a);return}
 const k=({'go-up':['high',1],'go-down':['high',-1],'go-right':['far',1],'go-left':['far',-1],'tab-next':['wide',1],'tab-prev':['wide',-1]} as Record<string,[keyof Set,number]>)[a]
 if(k){change(...k);return}
 if(a==='enter'||a==='lane-send')return
 if(a==='back'||a==='lane-stop'||a==='padstart'||a==='pause'){stop();return}
 acts?.(a)
}
// The arrows belong to the oxer as long as the horse canters. Space sends.
const keys:Record<string,string>={ArrowUp:'go-up',ArrowDown:'go-down',ArrowLeft:'go-left',ArrowRight:'go-right',KeyQ:'tab-prev',KeyE:'tab-next',KeyW:'go-up',KeyS:'go-down',KeyA:'go-left',KeyD:'go-right'}
addEventListener('keydown',e=>{if(app.screen!=='lane'||mode!=='lane'||e.ctrlKey||e.metaKey||e.altKey||!keys[e.code])return;e.preventDefault();e.stopImmediatePropagation();input.use('keys');press(keys[e.code])},true)
// --- Enough --------------------------------------------------------------------------------------------
function settle(){if(kept||!s?.tries.length||!one||!set)return;kept=finish(one.life,one.at,s,set);one.save(kept.life);persist()}
function stop(){
 if(mode!=='lane')return
 if(!s!.tries.length){out();return}
 settle();mode='walk';play?.over();sheet()
}
function sheet(){
 const l=kept?.life??one!.life,q=laneOf(l)!,mine=kept?.marks??q.marks,saw=kept?.saw??q.saw,before=kept?.was,old=kept&&kept.record?laneOf(one!.life)?.best:undefined,all=everyone(),list=all.map(o=>({o,k:o.key===one!.key?q:laneOf(o.life)})).filter(r=>r.k&&r.k.best>0).sort((a,b)=>b.k!.best-a.k!.best||b.o.life.born-a.o.life.born).slice(0,8)
 const next=all.filter(o=>o.key!==one!.key&&mayLane(o.life,o.at)&&!doneLane(o.life,o.at)),after=next[(all.findIndex(o=>o.key===one!.key)+next.length)%Math.max(1,next.length)];if(!kept)mode='sheet'
 if(acts){input.action=acts;acts=undefined}hands?.dispose();hands=undefined
 const today_=kept?.best??q.best
 ui.innerHTML=`<div class="lane"><section class="sheet"><h2>${one!.name}</h2><table><tr class="big"><td>${words.name()}</td><td>${today_?m(today_):''}</td></tr>${kept&&!kept.record?`<tr><td>${words.best()}</td><td>${words.free(m(q.best),day(q.at))}</td></tr>`:old?`<tr><td>${words.before()}</td><td>${m(old)}</td></tr>`:''}
 ${mine.map((v,i)=>`<tr><td>${words.marks[i]()}</td><td>${v.toFixed(1)}</td></tr>`).join('')}<tr><td><b>${words.total()}</b></td><td><b>${total(mine).toFixed(1)}</b></td></tr>
 <tr><td>${words.inIt()}</td><td>${before&&before.join()!==saw.join()?`<s>${words.range(m(before[0]),m(before[1]))}</s> `:''}<b>${saw[0]===saw[1]?m(saw[0]):words.range(m(saw[0]),m(saw[1]))}</b></td></tr></table>
 ${list.length?`<h3>${words.board()}</h3><table>${list.map(({o,k})=>`<tr${o.key===one!.key?' class="own"':''}><td>${o.name}</td><td>${day(k!.at)}</td><td><b>${m(k!.best)}</b></td></tr>`).join('')}</table>`:''}
 ${after?`<button data-act="lane-next" data-first>${words.next(after.name)}</button>`:''}<button data-act="lane-out"${after?'':' data-first'}><i>${legend.back}</i> ${words.back()}</button></section></div>`
 app.backPage='lane-out';following=after;announce([one!.name,today_?m(today_):'',...mine.map((v,i)=>words.marks[i]()+' '+v),words.total()+' '+total(mine)].join('. '));if(app.byHand)land('lane')
}
let following:One|undefined
function out(){settle();const to=from;leaveLane();const p=screenOf(to);if(to==='yard'||!p?.open)screenOf('yard')!.open!();else p.open()}

// --- One picture after another -----------------------------------------------------------------------------
onScreen('lane',{open:()=>open(),frame(t,dt){
 if(!play||!running)return
 const software=app.view.software;hands?.step(dt)
 if(showing){
  const down=!!hands?.hand.down;if(mode==='lane'){
   // A new press while it canters round means: now.
   if(down&&!was&&(play.state.phase==='slow'||play.state.phase==='far')){play.skip();if(play.state.phase==='far')play.skip()}
   play.send(down&&play.state.phase==='lane');held=down?held+dt:0;if(down&&(held<=dt||held%.52<dt)&&play.state.phase==='lane'&&!play.state.done)hear?.cluck(1)
   if(play.state.phase==='lane'&&!play.state.done&&last&&play.state.t>.4){last=undefined;const e=ui.querySelector<HTMLElement>('.lane .over');if(e)e.hidden=true}
   ui.querySelector('[data-send]')?.classList.toggle('held',down);const v=play.state.phase==='lane'&&!play.state.done?s!.going.v.toFixed(1):(s!.tries.at(-1)?.pace??s!.going.v).toFixed(1);if(v!==shown){shown=v;put('[data-pace]',v)}fresh()
  }
  was=down;play.tick(dt,innerWidth,innerHeight,app.cfg.reduced);hear?.bed('wind',.5)
 }else if(!app.pendingDraw){play.tick(1e-3,innerWidth,innerHeight,app.cfg.reduced);play.draw();app.pendingDraw=firstView(app.view.r);return}
 if(!showing){if(!canDraw())return;discardDraw();showing=true;canvas.classList.remove('away');app.lastView=0}
 if(t-app.lastView<(software?40:gaps[app.cfg.fps]-1.5)||!canDraw())return
 discardDraw();play.draw();app.lastView=t
 if(software)app.pendingDraw=firstView(app.view.r)
}})
onScreen('lane-stop',{open:()=>stop()})
onScreen('lane-out',{open:out})
way({act:'yard-lane',name:words.name,order:2,when:()=>{const q=inFront();return !!q&&mayLane(q.life,q.at)}})
on('yard-lane',()=>open())
on('yard-lane*',id=>open(young(id)))
on('lane-send',()=>{})
on('lane-stop',stop)
on('lane-out',out)
on('lane-next',()=>{if(following)open(following)})
for(const k of ['high','wide','far'] as const){on(`lane-${k}-0`,()=>change(k,-1));on(`lane-${k}-1`,()=>change(k,1))}
export const peekLane=()=>({play,s,set,mode,showing,running,kept,one})
