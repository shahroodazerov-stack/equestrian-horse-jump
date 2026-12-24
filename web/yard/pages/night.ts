// The night a foal is born. The page is a door, a lamp and a clock. It opens
// from the yard while there is a foal without a name, and later from the field
// as often as anybody likes.
import './../yard.css'
import './night.css'
import {tr} from '../../../content/text'
import {nightly,nightHint,nightWords as words} from '../../../content/yard/night'
import {six} from '../../../content/yard/stallions'
import {on} from '../../app/actions'
import {low,persist,quality} from '../../app/apply'
import {page} from '../../app/flow'
import {toast} from '../../app/format'
import {input} from '../../app/input'
import {gaps} from '../../app/loop'
import {canDraw,discardDraw} from '../../app/preview'
import {onScreen,screenOf} from '../../app/screens'
import {app,canvas} from '../../app/state'
import {land,take} from '../../focus'
import {firstView} from '../../present'
import {announce,legend,ui} from '../../ui'
import {hourOf} from '../barn/hour'
import {input as handOf,type Input} from '../barn/input'
import {moments} from '../barn/newborn'
import {night as scene,type Night,type NightSay,type Who} from '../barn/night'
import {ears,type Ears} from '../barn/sound'
import {stage,type Stage} from '../barn/stage'
import {loadThings,restThings} from '../barn/things'
import {moment,seasonOf,weekOf} from '../life'
import {keyOf} from '../pedigree'
import {find,freeName,lesson,nameFoal,night,now,shelfOf,story,type Young} from '../shelf'
import {bodyIn,dressed,lifeIn,moodOf,stalls,type Stall} from './stalls'
import {way} from './ways'

const career=()=>app.disk?.career
// Whoever has no name yet. The youngest first.
const nameless=()=>{const c=career();return c?.state?[...shelfOf(c.state).young].reverse().find(q=>!q.name&&!q.paid&&!q.miss):undefined}
let foal:Young|undefined,from='yard',set:Stage|undefined,play:Night|undefined,hands:Input|undefined,hear:Ears|undefined,turn=0,running=false,showing=false,clock=0,mode:'watch'|'name'|'after'='watch',rubbed=false,steer:typeof input.steerCam|undefined,acts:typeof input.action|undefined,timers:number[]=[],dam='',given='',first=true
const later=(ms:number,f:()=>void)=>{const t=turn;timers.push(window.setTimeout(()=>{if(t===turn&&app.screen==='night')f()},ms))}

// --- Who is in there ------------------------------------------------------------
function mother(q:Young):{name:string,who:Who,trust:number}{
 const c=career()!,y=c.state!,at=now(c),all=stalls(c),own=all.list.find(s=>keyOf(s.horse.id)===q.life.dam)
 const from_=(s:Stall,name:string)=>{const l=lifeIn(s,at),m=moodOf(l,at);return {name,who:{look:dressed(s.horse,at),who:{seed:m.seed,lively:m.lively*.6},body:bodyIn(s,true)},trust:l.trust/100}}
 if(own&&!q.lent)return from_(own,own.horse.name)
 const old=q.lent?undefined:shelfOf(y).old.find(o=>keyOf(o.id)===q.life.dam)
 if(old){const l=old.life;return from_({seed:y.seed,horse:{id:old.id,name:old.name,look:l.frame%6,sex:0,age:seasonOf(at)-seasonOf(l.born),grade:120,scope:130,rides:0,clear:0,fit:60,record:{...{},life:l}} as unknown as Stall['horse']},old.name)}
 // Another mare has carried it, or its own is gone from the yard.
 const k=Math.abs(q.life.seed)%six.length;return {name:tr`the mare`,who:{look:dressed({id:0,name:six[k].name,look:k,sex:0,age:11,grade:120,scope:130,rides:0,clear:0,fit:60},at),who:{seed:5+k,lively:.3}},trust:.6}
}
function child(q:Young):Who{
 const at=q.life.born,h={id:q.id,name:q.name,look:q.life.frame%6,sex:q.life.sex,age:0,grade:0,scope:0,rides:0,clear:0,fit:0,record:{life:q.life}} as unknown as Stall['horse']
 return {look:dressed(h,at),who:{seed:Math.abs(q.life.seed)%991,lively:.45+q.life.nature[4]/250}}
}
// The clock runs as the night did. Between two tries lie minutes, not seconds.
function minutes(t:number,q:Young){
 const {stood,drank}=night(q),points:[number,number][]=[[0,Math.min(6,stood*.2)],[moments.tries[0],stood*.32],[moments.tries[1],stood*.50],[moments.tries[2],stood*.68],[moments.tries[3],stood*.84],[moments.stands,stood],[moments.walks,stood+(drank-stood)*.25],[moments.drinks,drank],[moments.drinks+30,drank+6]]
 const k=points.findIndex(p=>p[0]>t);if(k<1)return points[k<0?points.length-1:0][1]
 const [a,b]=[points[k-1],points[k]];return a[1]+(b[1]-a[1])*(t-a[0])/(b[0]-a[0])
}
const watch=()=>{const n=night(foal!),m=Math.floor(n.hour*60+n.minute+minutes(play?.state.t??0,foal!))%1440;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')}

// --- Coming and going -------------------------------------------------------------
function open(id?:number){
 const c=career(),q=id===undefined?nameless():c?.state&&shelfOf(c.state).young.find(q=>q.id===id);if(!c||!q)return
 guard();if(app.screen!=='night')from=screenOf(app.screen)?.open?app.screen:'yard'
 foal=q;leaveNight();page('night','night-out');quality(true)
 const mine=++turn;mode='watch';rubbed=false;clock=0;given=q.name;first=!q.name;document.body.classList.add('in-night','night-dark');canvas.classList.add('away')
 const m=mother(q);dam=m.name
 app.audio.clear();hear=ears(app.audio,()=>app.cfg.horseMix);hands=handOf(canvas,()=>!!hands?.hand.down);steer??=input.steerCam;acts??=input.action;input.steerCam=()=>{}
 input.action=a=>{if(mode==='watch'&&a==='confirm'){return}acts!(a)}
 render();speak(words.first(),20000)
 // The yard, if we come from there, is taken down before this is built.
 later(60,()=>void build(mine,m))
}
async function build(mine:number,m:ReturnType<typeof mother>){
 const models=app.view?.models();if(!models){later(900,ask);return}
 try{
  const v=app.view,q=foal!,cinematic=app.cfg.quality===3||app.cfg.quality!==1&&!v.software,[s]=await Promise.all([stage(v.r,models,app.idle,{low:low(),rich:cinematic,software:v.software}),loadThings()])
  if(mine!==turn){s.dispose();return}
  set=s;const c=career()!,h=night(q).hour,wet=hourOf(weekOf(q.life.born),0,c.state!.seed).wet
  play=scene(s,models.light??models.full,{mare:m.who,foal:child(q),trust:m.trust,wet,day:h>=7&&h<19?1:0,few:low(),say:said,hears:k=>{
   if(k==='thump')hear?.thud(1,-.05);else if(k==='shake')hear?.play('blow',.45,-.1,1.35);else hear?.play('blow',.40,.25,.80)
  }})
  await s.ready().catch(()=>{});if(mine===turn)running=true;app.lastView=0
 }catch(error){console.error(error);if(mine===turn){document.body.classList.remove('night-dark');toast(words.failed());ask()}}
}
function leaveNight(){
 turn++;for(const t of timers.splice(0))clearTimeout(t)
 play?.dispose();play=undefined;if(set){set.dispose();set=undefined;restThings()}hands?.dispose();hands=undefined;hear?.dispose();hear=undefined;running=showing=false
 if(steer){input.steerCam=steer;steer=undefined}if(acts){input.action=acts;acts=undefined}
 document.body.classList.remove('in-night','night-dark');canvas.classList.remove('away');app.menuDirty=true;app.lastView=0
}
let guarded=false
function guard(){if(guarded)return;guarded=true;new MutationObserver(()=>{if(app.screen!=='night'&&document.body.classList.contains('in-night')){settle();leaveNight()}}).observe(ui,{childList:true})}

// --- What stands over the picture ----------------------------------------------------
let quiet=0,line=''
function speak(text:string,ms=6200){const p=ui.querySelector<HTMLElement>('.night .said');if(!p||!text)return;clearTimeout(quiet);line=text;p.textContent=text;p.classList.add('on');quiet=window.setTimeout(()=>p.classList.remove('on'),ms);announce(text)}
const said=(k:NightSay)=>{const n=night(foal!);speak(nightly[k]({mare:dam,filly:foal!.life.sex===0,stood:n.stood,drank:n.drank}),k==='allows'||k==='stands'?9000:6200)}
function render(){
 ui.innerHTML=`<div class="yard night"><p class="watch">${watch()}</p><p class="said" role="status"></p><footer><div class="ways"><button class="plain" data-act="night-on" data-first>${words.on()}</button><button class="crumb" data-act="back"><i>${legend.back}</i>${tr`Back`}</button></div></footer></div>`
}
// The name. One press is enough.
function ask(){
 if(mode!=='watch')return
 if(foal!.name){finish();return}
 mode='name';hands?.dispose();hands=undefined;if(acts)input.action=acts
 const c=career()!,y=c.state!,tells=story(y,foal!,c.season,now(c));given=freeName(y,foal!.id)
 ui.innerHTML=`<div class="yard night"><p class="watch">${watch()}</p><form><p>${tells[1]??''}</p><h2>${words.asks(foal!.life.sex===0)}</h2><input id="foalname" maxlength="30" autocomplete="off" spellcheck="false" aria-label="${words.name()}" value="${given}"><div><button type="button" class="primary" data-act="night-name" data-first><b>${words.yes()}</b></button><button type="button" class="plain" data-act="back">${words.later()}</button></div></form></div>`
 ui.querySelector('form')!.addEventListener('submit',e=>{e.preventDefault();name()})
 // Up and down lead out of the field, left and right stay with the letters.
 ui.querySelector('#foalname')!.addEventListener('keydown',e=>{if(['ArrowDown','ArrowUp'].includes((e as KeyboardEvent).key)){e.preventDefault();e.stopPropagation();take(ui.querySelector<HTMLElement>('[data-act=night-name]'))}})
 announce(words.asks(foal!.life.sex===0)+' '+given);if(app.byHand)land('night')
}
// What the straw was good for goes with the foal, whether it has a name or not.
// Only on the night itself: a memory teaches it nothing.
function settle():number{
 const c=career();if(!first||rubbed||!play||!foal||!c?.state)return 0
 const {dry,quiet}=play.kind;if(dry<.35)return 0
 rubbed=true;const was=foal.life.trust,went=lesson(c,foal.id,'touch',.50+.40*dry+(quiet?.08:0));if('no' in went)return 0
 persist();return foal.life.trust-was
}
let named=0
function name(){
 if(mode!=='name')return
 const c=career()!,typed=ui.querySelector<HTMLInputElement>('#foalname')?.value.trim()||given
 if(!nameFoal(c,foal!.id,typed)){ui.querySelector<HTMLInputElement>('#foalname')?.focus();return}
 named=settle();persist();finish()
}
function finish(){
 mode='after';hands?.dispose();hands=undefined;if(acts)input.action=acts
 const c=career()!,n=foal!.name,lines=[words.named(n),...(named>0?[words.trust(n,named)]:[]),story(c.state!,foal!,c.season,now(c))[0]].filter(Boolean);named=0
 ui.innerHTML=`<div class="yard night after"><p class="watch">${watch()}</p><div class="lines" role="status">${lines.map((l,i)=>`<p style="--n:${i}">${l}</p>`).join('')}</div><footer><div class="ways"><button class="crumb" data-act="back" data-first><i>${legend.back}</i>${words.done()}</button></div></footer></div>`
 announce(lines.join(' '));if(app.byHand)land('night')
}
// On to the next thing worth seeing.
function goOn(){
 if(mode!=='watch')return
 if(!play){ask();return}
 const t=play.state.t,next=[moments.tries[1],moments.tries[4]+1.2,moments.finds-5].find(m=>m>t+1);if(next===undefined){ask();return}
 canvas.classList.add('away');later(420,()=>{play?.to(next);if(hands)play?.step(1/30,hands.hand,innerWidth,innerHeight,app.cfg.reduced);canvas.classList.remove('away');app.lastView=0})
}

// --- One picture after another ----------------------------------------------------------
let shownAt=''
onScreen('night',{open:()=>open(foal?.id),frame(t,dt){
 if(!play||!set||!running)return
 const software=app.view.software,still={x:0,y:0,on:false,down:false};hands?.step(dt)
 if(showing){
  play.step(dt,mode==='watch'&&hands?hands.hand:still,innerWidth,innerHeight,app.cfg.reduced);clock+=dt
  if(clock>5&&clock-dt<=5&&play.state.t<9&&mode==='watch'){const by=input.device==='pad'?'pad':input.device==='touch'?'touch':app.byHand?'keys':'mouse';later(3400,()=>speak(nightHint[by](),7500))}
  listen();if(play.over&&mode==='watch')ask()
  const w=watch();if(w!==shownAt){shownAt=w;const e=ui.querySelector('.watch');if(e)e.textContent=w}
 }else if(!app.pendingDraw){play.step(1e-3,still,innerWidth,innerHeight,app.cfg.reduced);play.draw(innerWidth,innerHeight,true);app.pendingDraw=firstView(app.view.r);return}
 if(!showing){if(!canDraw())return;discardDraw();showing=true;canvas.classList.remove('away');document.body.classList.remove('night-dark');later(900,()=>speak('',0));app.lastView=0}
 if(t-app.lastView<(software?40:gaps[app.cfg.fps]-1.5)||!canDraw())return
 discardDraw();play.draw(innerWidth,innerHeight);app.lastView=t
 if(software)app.pendingDraw=firstView(app.view.r)
}})
function listen(){
 if(!hear||!play)return
 const s=play.state;hear.bed('wind',.45);hear.bed('rain',play.wet*.8);hear.bed('body',play.rubbing?.5:0,.8);hear.bed('chew',s.t>moments.drinks?.30:0,1.25)
}
onScreen('night-out',{open(){settle();const back=from;leaveNight();const s=screenOf(back);if(back==='yard'||!s?.open)screenOf('yard')!.open!();else s.open()}})
way({act:'yard-night',name:()=>{const q=nameless();return q?words.way(mother(q).name):''},order:0,when:()=>!!nameless(),lit:()=>true})
on('yard-night',()=>open())
// With the number of a foal behind it, to be there once more.
on('yard-night*',id=>open(id))
on('night-on',goOn)
on('night-name',name)
addEventListener('resize',()=>{if(app.screen==='night')app.lastView=0})
export const peekNight=()=>({play,mode,showing,running,foal,line,hear,moment,find})
