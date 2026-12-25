// Free jumping. The page holds the numbers and passes the hand on, the horse
// does the rest. Nothing waits: the oxer is changed while the horse canters
// round, and a press sends it into the lane at once.
import './lane.css'
import {lane as words} from '../../../content/yard/lane'
import {dates,places} from '../../../content/season-plan'
import {on} from '../../app/actions'
import {low,persist,quality} from '../../app/apply'
import {page} from '../../app/flow'
import {toast} from '../../app/format'
import {input} from '../../app/input'
import {gaps} from '../../app/loop'
import {canDraw,discardDraw} from '../../app/preview'
import {onScreen,screenOf} from '../../app/screens'
import {app,canvas} from '../../app/state'
import {dayAt} from './today'
import {land,take} from '../../focus'
import {firstView} from '../../present'
import {announce,legend,ui} from '../../ui'
import type {Horse} from '../../../content/wardrobe'
import type {Build as Frame} from '../../horse/build'
import {hourOf,sets} from '../barn/hour'
import {input as handOf,type Input} from '../barn/input'
import {school,type School,type SchoolSay} from '../barn/school'
import {ears,type Ears} from '../barn/sound'
import {weekOf,type Life,type Moment} from '../life'
import {begin,best,doneLane,enough,finish,first,fits,guess,jumperOf,laneOf,mayLane,spreadFor,steps,total,wants,type Kept4,type Session,type Set,type Try} from '../lane'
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
const signed=(n:number)=>(n>0?'+':n<0?'−':'')+Math.abs(n)
// The last jumps, small: the height, and red where it did not stay up.
const failed=(t:Try)=>t.went==='rail'||t.went==='through'||t.went==='stopped'
const jumps=()=>s!.tries.slice(-6).map(t=>`<b${failed(t)?' class="bad"':''}>${m(t.high)}</b>`).join('')
// The best heights of the yard, and the next one above yours. Only what has been jumped.
type Mark={o:One,best:number,at:Moment}
const board=():Mark[]=>everyone().flatMap(o=>{const k=o.key===one?.key?kept?laneOf(kept.life):laneOf(one.life):laneOf(o.life);return k&&k.best>0?[{o,best:k.best,at:k.at}]:[]}).sort((a,b)=>b.best-a.best||b.o.life.born-a.o.life.born)
let marks_:Mark[]=[]
function above():string{
 const old=laneOf(one!.life)?.best??0,mine=Math.max(old,s?best(s):0),next=marks_.filter(q=>q.o.key!==one!.key&&q.best>mine).at(-1)
 if(next)return mine?words.above(m(next.best),next.o.name,next.best-mine):`${m(next.best)} ${next.o.name}`
 // Nobody in the yard is higher. Then it is the height that it has jumped clear with you, and after that what it looks good for.
 const rode=one!.key.startsWith('box')?(career()?.state?.log??[]).filter(r=>r.o===one!.name&&!r.f&&r.n>0&&!['ride','combined','phases'].includes(r.k)&&!places[r.p]?.land&&r.h>mine).sort((a,b)=>b.h-a.h)[0]:undefined
 if(rode)return mine?words.above(m(rode.h),words.ridden(places[rode.p]?.city??''),rode.h-mine):`${m(rode.h)} ${words.ridden(places[rode.p]?.city??'')}`
 const goal=mine?guess(one!.life,one!.at).find(v=>v>mine):undefined;if(goal)return words.above(m(goal),words.goal(),goal-mine)
 return mine?words.free(m(mine),day(mine>old?one!.at:laneOf(one!.life)!.at)):`${words.inIt()} ${words.range(...guess(one!.life,one!.at).map(m) as [string,string])}`
}
const step=(k:keyof Set,name:string)=>`<span class="step"><button data-act="lane-${k}-0" aria-label="${words.less(name)}">−</button><span>${name} <b data-set="${k}">${m(set![k])}</b></span><button data-act="lane-${k}-1" aria-label="${words.more(name)}">+</button></span>`
const kbd=()=>input.device==='touch'?'':input.device==='pad'?'<kbd class="pad">RT</kbd>':'<kbd>Space</kbd>'
function render(){
 marks_=board()
 ui.innerHTML=`<div class="lane panel stage"><header><h1>${one!.name}</h1><p data-above>${above()}</p></header><section class="over" role="status" hidden></section>
 <footer><p class="jumps" data-tries>${jumps()}</p><p class="high"><b data-set="high">${m(set!.high)}</b><span class="step"><button data-act="lane-high-0" aria-label="${words.less(words.high())}">−</button><button data-act="lane-high-1" aria-label="${words.more(words.high())}">+</button></span></p>
 <div class="bar"><div class="actions"><button class="primary" data-send data-act="lane-send" data-first>${words.send()}</button>${step('wide',words.wide())}${step('far',words.far())}</div><p class="pace"><b data-pace></b> ${words.speed()}</p><div class="legend"><span>${kbd()&&`<span>${kbd()}${words.hold()}</span>`}</span><button class="crumb" data-act="lane-stop"><i>${legend.back}</i><span data-stop>${s!.tries.length?words.stop():words.back()}</span></button></div></div></footer></div>`
 // The button is held, not pressed. The rest of the picture does the same.
 const b=ui.querySelector<HTMLElement>('[data-send]')!,down=(on:boolean)=>()=>{if(hands)hands.hand.down=on}
 b.addEventListener('pointerdown',e=>{b.setPointerCapture(e.pointerId);down(true)()});for(const k of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(k,down(false))
 shown='';fresh()
}
const put=(q:string,text:string)=>{const e=ui.querySelector(q);if(e&&e.textContent!==text)e.textContent=text}
function fresh(){if(!set||mode!=='lane')return;for(const k of ['high','wide','far'] as const)put(`[data-set=${k}]`,m(set[k]));const shut=!!play&&!play.open;ui.querySelector('.lane')?.toggleAttribute('data-shut',shut)
 // The board belongs on the one thing that can be done while it is in the lane.
 if(shut){const b=ui.querySelector<HTMLElement>('[data-send]');if(b&&document.activeElement!==b)take(b,false)}
}
// What the hand did wrong, in three words at the most and a number. Whoever
// sends too long also comes too close. Then the hand is named, not the metres,
// or one would move the oxer for it.
function why(t:Try):string{
 if(t.went==='clear'||t.went==='touched')return ''
 const e=t.pace-wants(s!.h,t),off=Math.round(Math.abs(t.off)*100)
 return t.fret>.5?words.why.strong():e>.4?words.why.fast():e<-.4?words.why.slow():off>=10?t.off<0?words.why.close(off):words.why.far(off):words.why.high()
}
function said(k:SchoolSay,t?:Try){
 if(!t||mode!=='lane')return
 if(k==='landed'||k==='stop'){
  last=t;const over=ui.querySelector<HTMLElement>('.lane .over')!,bad=failed(t),reason=why(t);over.hidden=false
  over.innerHTML=`<p class="went${bad?' bad':''}">${words.went[t.went]()}</p>${t.went==='stopped'?'':`<p>${words.front()} <b${t.front<0&&bad?' class="bad"':''}>${signed(t.front)}</b> ${words.hind()} <b${t.hind<0&&bad?' class="bad"':''}>${signed(t.hind)}</b> ${words.cm()}</p>`}${reason?`<p>${reason}</p>`:''}`
  ui.querySelector('[data-tries]')!.innerHTML=jumps();put('[data-above]',above());put('[data-stop]',words.stop());announce([words.went[t.went](),m(t.high),t.went==='stopped'?'':`${words.front()} ${t.front}, ${words.hind()} ${t.hind}`,reason].join('. '))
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
// The height of today, very large, four marks in one line, and the yard's heights with your own on the board.
function sheet(){
 const l=kept?.life??one!.life,q=laneOf(l)!,mine=kept?.marks??q.marks,saw=kept?.saw??q.saw,old=kept&&kept.record?laneOf(one!.life)?.best:undefined,all=everyone();marks_=board()
 const next=all.filter(o=>o.key!==one!.key&&mayLane(o.life,o.at)&&!doneLane(o.life,o.at)),after=next[(all.findIndex(o=>o.key===one!.key)+next.length)%Math.max(1,next.length)];if(!kept)mode='sheet'
 if(acts){input.action=acts;acts=undefined}hands?.dispose();hands=undefined
 const today_=kept?.best??q.best,at=marks_.findIndex(r=>r.o.key===one!.key),from_=Math.max(0,Math.min(at-2,marks_.length-5)),near=marks_.slice(from_,from_+5)
 const line=kept&&!kept.record?words.free(m(q.best),day(q.at)):old?`${words.before()} ${m(old)}`:`${words.inIt()} ${saw[0]===saw[1]?m(saw[0]):words.range(m(saw[0]),m(saw[1]))}`
 ui.innerHTML=`<div class="lane panel stage result"><header><h1>${one!.name}</h1><p>${line}</p></header><footer><p class="high"><b>${today_?m(today_):words.went.stopped()}</b></p><p class="marks">${mine.map((v,i)=>`<span>${words.marks[i]()} <b>${v.toFixed(1)}</b></span>`).join('')}</p>
 ${near.length>1?`<ol class="heights">${near.map((r,i)=>`<li${r.o.key===one!.key?' class="own"':''}><span>${from_+i+1}</span><span>${r.o.name}</span><b>${m(r.best)}</b></li>`).join('')}</ol>`:''}
 <div class="bar"><div class="actions">${after?`<button class="primary" data-act="lane-next" data-first>${words.next(after.name)}</button><button class="secondary" data-act="lane-out">${words.back()}</button>`:`<button class="primary" data-act="lane-out" data-first>${words.back()}</button>`}</div></div></footer></div>`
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
  was=down;play.tick(dt,innerWidth,innerHeight,app.cfg.reduced);hear?.air('school',dayAt(16.6),.5)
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
