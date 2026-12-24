// The field. Everybody who is not in a box stands here, and on the post of the
// gate somebody has marked with a pencil how tall they were. One thing a week
// can be taught, in one of three ways, and which is right depends on who it is.
import './field.css'
import {tr} from '../../../content/text'
import {reason} from '../../../content/yard/breeding'
import {calls,done,empty,groups,last,manners,move,offers,short,sortSays,sorts,went,wrong,wrongEnds,type Manner3} from '../../../content/yard/meadow'
import {answer,on} from '../../app/actions'
import {low,persist,quality} from '../../app/apply'
import {page} from '../../app/flow'
import {toast} from '../../app/format'
import {input} from '../../app/input'
import {gaps} from '../../app/loop'
import {canDraw,discardDraw} from '../../app/preview'
import {onScreen,screenOf} from '../../app/screens'
import {app,canvas} from '../../app/state'
import {take} from '../../focus'
import {sound} from '../../interface/sound'
import {firstView} from '../../present'
import {money} from '../../show'
import {announce,legend,ui} from '../../ui'
import type {Career} from '../../career'
import {coatName,exactCoat} from '../genes'
import {ageOf} from '../life'
import {lessons} from '../../../content/yard/names'
import {sayLine} from '../pedigree'
import {buyYoung,freeName,lessonsFor,mayMove,moveIn,nameFoal,now,papers,pasture,sellYoung,shelfOf,story,type Young} from '../shelf'
import {bids,callOf,folk,lastLesson,marks,month,teachIt,type Folk} from '../meadow'
import {hourOf as hourOfDue,filly} from '../waiting'
import {nights,sex as sexSays,ways as hourWays} from '../../../content/yard/waiting'
import {out,type Grazer,type Out} from '../barn/out'
import {hourOf,outside} from '../barn/hour'
import {ears,type Ears} from '../barn/sound'
import {herdOf} from './grazing'
import {front,spent,stalls} from './stalls'
import {way} from './ways'
import {headOf} from '../../portraits'
import {likeness} from './likeness'
import './wait'
import './letter'

// The night of the birth is a page of its own. It may not be there yet.
const nightPage=Object.keys(import.meta.glob('./night.ts')).length>0
let c:Career,from='yard',all:Folk[]=[],who=0,mode:'field'|'others'|'move'|'in'='field',said='',selling=false,offer=0,moved:Young|undefined
const q=<T extends Element=HTMLElement>(s:string)=>ui.querySelector<T>('.meadow '+s)
const m=(cm:number)=>(cm/100).toFixed(2),and=(v:string[])=>v.length<2?v.join(''):tr`${v.slice(0,-1).join(', ')} and ${v.at(-1)!}`

// --- The living field -----------------------------------------------------------------
// It is built behind the photograph, and the photograph goes when it is there. If
// it cannot be built the photograph stays, and nobody has lost anything.
let play:Out|undefined,hear:Ears|undefined,herd:Grazer[]=[],turnNow=0,running=false,showing=false,last_={w:0,h:0}
const seen=()=>all[who]?.id
async function build(){
 const models=app.view?.models(),mine=++turnNow;if(!models||!out||!all.length&&!herd.length)return
 try{
  const v=app.view,y=c.state!,rich=app.cfg.quality===3||app.cfg.quality!==1&&!v.software,set=stalls(c),hour=outside(hourOf(y.week,spent(set),y.seed))
  const made=await out(v.r,models,app.idle,{low:low(),rich,software:v.software},{herd,first:seen()??herd[0]?.id,hour,week:y.week,seed:y.seed,say:()=>{},hears:(k,loud,pan)=>{if(k==='hoof')hear?.thud(Math.min(.5,loud*.4),pan);else if(k!=='tear')hear?.play('blow',Math.min(.6,loud),pan,k==='nicker'?.8:1.05)}})
  if(mine!==turnNow){made.dispose();return}
  play=made;await made.ready().catch(()=>{});if(mine===turnNow){running=true;app.lastView=0}
 }catch(error){console.error(error)}
}
function leave(){
 turnNow++;play?.dispose();play=undefined;hear?.dispose();hear=undefined;running=showing=false
 document.body.classList.remove('in-meadow','meadow-live');canvas.classList.remove('away');app.menuDirty=true;app.lastView=0
}
let guarded=false
function guard(){if(guarded)return;guarded=true;new MutationObserver(()=>{if(app.screen!=='yard-field-page'&&document.body.classList.contains('in-meadow'))leave()}).observe(ui,{childList:true})}
// The herd has changed: somebody was sold, bought or taken in, or one is chosen
// who was not among the eight.
function gather(){
 herd=herdOf(c,seen());if(!herd.length)return
 if(play||running){turnNow++;play?.dispose();play=undefined;running=showing=false;document.body.classList.remove('meadow-live');canvas.classList.add('away')}
 void build()
}
function frame(t:number,dt:number){
 if(input.action!==mine){pass=input.action;input.action=mine}
 if(!play||!running||mode!=='field')return
 const software=app.view.software;last_.w=innerWidth;last_.h=innerHeight
 if(showing){play.tick(dt,innerWidth,innerHeight,app.cfg.reduced);hear?.bed('wind',.75);hear?.bed('chew',.5*play.state.near*Number(play.state.phase==='graze'),.94)}
 else if(!app.pendingDraw){play.tick(1e-3,innerWidth,innerHeight,app.cfg.reduced);play.draw(innerWidth,innerHeight);app.pendingDraw=firstView(app.view.r);return}
 if(!showing){if(!canDraw())return;discardDraw();showing=true;canvas.classList.remove('away');document.body.classList.add('meadow-live');app.lastView=0}
 if(t-app.lastView<(software?40:gaps[app.cfg.fps]-1.5)||!canDraw())return
 discardDraw();play.draw(innerWidth,innerHeight);app.lastView=t
 if(software)app.pendingDraw=firstView(app.view.r)
}

export function openField(){
 c=app.disk.career!;if(!c?.state)return
 if(!app.screen.startsWith('yard-field')&&app.screen!=='field-out')from=app.screen
 guard();const again=document.body.classList.contains('in-meadow')&&(play||turnNow);page('yard-field-page','field-out');quality(true);mode='field';said='';selling=false;read()
 // Who is out has to be known before the page is written: only they can be called.
 const next=herdOf(c,seen()),same=again&&next.length===herd.length&&next.every((g,i)=>g.id===herd[i].id);herd=next;render()
 document.body.classList.add('in-meadow');if(same)return
 canvas.classList.add('away');app.audio.clear();hear??=ears(app.audio,()=>app.cfg.horseMix);turnNow++;play?.dispose();play=undefined;running=showing=false;document.body.classList.remove('meadow-live')
 const mine=turnNow;if(herd.length)setTimeout(()=>{if(mine===turnNow&&app.screen==='yard-field-page')void build()},80)
}
function read(){const id=all[who]?.id,g=all[who]?.group;all=folk(c);const i=all.findIndex(f=>f.id===id&&f.group===g);who=i>=0?i:Math.max(0,all.findIndex(lit))}
const hourFor=(f:Folk)=>f.due?hourOfDue(f.due,now(c)):undefined
const lit=(f:Folk)=>f.group==='young'&&(!f.named||!mayMove(c,f.id))||!!hourFor(f),wants=(f:Folk)=>f.group==='young'&&!!lessonsFor(f.young!,now(c)).length

// --- The post of the gate -------------------------------------------------------------
// From 80 cm to 1.80 m, as it is. Marks that lie on each other move apart.
function post(l:Folk['life']){
 const list=marks(l,now(c)),y=(cm:number)=>100*(180-cm)/100;let last=999
 return `<div class="post" aria-label="${list.map(k=>k.what+' '+m(k.cm)).join(', ')}">${list.map(k=>({...k,y:y(k.cm)})).reverse().reduce((out:string[],k)=>{const text=out.length?Math.max(k.y,last+5.4):k.y;last=text;out.push(`<i style="top:${k.y.toFixed(1)}%"></i><span style="top:${text.toFixed(1)}%"><b>${m(k.cm)}</b> ${k.what}</span>`);return out},[]).join('')}</div>`
}
const knows=(l:Folk['life'])=>l.diary.filter(e=>e[1]==='learned').map(e=>lessons.find(k=>k.id===e[2])?.name.toLowerCase()??'').filter(Boolean)
// A mare and an old horse have a photograph. One that was bought grown has its own.
const photo=(l:Folk['life'])=>l.own?likeness(l,now(c)):`<figure class="print">${headOf(l.frame)}</figure>`
// --- The paper in your hand --------------------------------------------------------------
function card(f:Folk){
 const y=c.state!,at=now(c),l=f.life
 if(f.group==='due'){const d=f.due!;return `<article class="card paper known">${photo(l)}<div class="text"><h3>${f.name}</h3><p class="line">${tr`In foal by ${f.about}`}</p><p>${f.line} ${tr`Covered in ${month(d.c.at)}.`}</p>${d.lent?`<p>${tr`Carried by a recipient mare.`}</p>`:''}${d.sex?`<p>${sexSays.known(filly(d))}</p>`:''}${d.by?`<p>${nights.told[d.by]()}</p>`:''}${hourFor(f)?`<button class="primary" data-act="yard-wait${f.id}" data-first>${hourWays[hourFor(f)!](f.name)}</button>`:''}</div></article>`}
 if(f.group==='old')return `<article class="card paper known">${photo(l)}<div class="text"><h3>${f.name}</h3><p class="line">${f.about}</p>${f.line?`<p>${f.line}</p>`:''}${l.sex===0&&ageOf(l,at)<=22?`<button class="link" data-act="yard-stud${f.id}">${tr`Stud book`}</button>`:''}</div></article>`
 const y_=f.young!,open=lessonsFor(y_,at)[0],no=mayMove(c,f.id),four=ageOf(l,at)>=4,lines=story(y,y_,c.season,at),was=lastLesson(l),taught=l.diary.some(e=>e[0]===at&&['learned','balked','backed'].includes(e[1]))
 const lesson=open?`<section class="lesson"><h4>${open.name}</h4><p>${sortSays[sorts[open.id]??'skin']()}</p>${was?`<p class="was">${last[was.way][was.went](lessons.find(k=>k.id===was.what)?.name??was.what)}</p>`:''}<div class="ways">${(Object.keys(manners) as Manner3[]).map((k,i)=>`<button data-act="field-teach${i}"${i?'':' data-first'}><b>${manners[k]()}</b></button>`).join('')}</div></section>`:taught&&!said?`<p class="soft">${done()}</p>`:''
 return `<article class="card paper"><div class="text"><h3>${f.name}</h3><p class="line">${f.about}, ${sayLine(l.sire,l.dam,papers(y,c.season))}</p>
 ${said||f.line?`<p>${said||f.line}</p>`:''}${!said&&lines[2]?`<p class="soft story">${open||ageOf(l,at)<1?lines[2]:lines.at(-1)}</p>`:''}
 ${!f.named&&y_.miss?`<button class="primary" data-act="yard-morning" data-first>${tr`To the foal`}</button>`:!f.named&&nightPage?`<button class="primary" data-act="yard-night" data-first>${tr`Birth night`}</button>`:!f.named?`<button class="link" data-act="field-name">${tr`Name`}</button>`:''}
 ${four&&!no?`<button class="primary" data-act="field-move" data-first>${move.door()}</button>`:lesson}
 <p class="small">${four&&no&&no!=='early'?`<span>${reason(no,f.name)}</span>`:''}${f.named&&nightPage&&l.dam.startsWith('own')&&!y_.paid&&!y_.miss?`<button class="link" data-act="yard-night${f.id}">${tr`Birth night`}</button>`:''}${selling?`<button class="link" data-act="field-sold">${tr`Sell ${f.name} for ${money(bids(c,y_))}`}</button><button class="link" data-act="field-keep">${tr`Keep`}</button>`:`<button class="link" data-act="field-sell">${tr`Sell, ${money(bids(c,y_))}`}</button>`}</p></div></article>`
}
const sheet=(body:string,foot:string)=>{ui.innerHTML=`<div class="cover meadow${mode==='others'?' others':''}" style="--look:${all.length>1?who/(all.length-1):.4}"><header><h2>${mode==='others'?groups.others():tr`Field`}</h2></header>${body}<footer>${foot}<button class="crumb" data-act="${mode==='others'?'yard-field-page':'back'}"><i>${legend.back}</i>${tr`Back`}</button></footer></div>`}
function render(){
 if(mode==='move'||mode==='in'){renderMove();return}
 if(mode==='others'){renderOthers();return}
 const other=`<button class="plain" data-act="field-others">${groups.others()}</button>`
 if(!all.length){sheet(`<div class="pickets"><article class="card paper alone"><div class="text"><p>${empty()}</p></div></article></div>`,other.replace('<button','<button data-first'));return}
 let last=''
 const list=all.map((f,i)=>{const head=f.group===last?'':`<h4>${groups[f.group]()}</h4>`;last=f.group;return `${head}<button data-act="field-who${i}" aria-pressed="${i===who}"${i===who&&!lit(f)&&!wants(f)?' data-first':''}><b>${f.name}</b><small>${f.group==='due'?tr`by ${f.about}`:f.about}</small>${lit(f)||wants(f)?`<i class="pin${lit(f)?' lit':''}"></i>`:''}</button>`}).join('')
 sheet(`<div class="pickets">${all[who].young?post(all[who].life):'<i class="gap"></i>'}<div class="open_">${herd.some(g=>g.id===all[who].id)?`<button class="plain callme" data-act="field-call">${calls.hand()}</button>`:''}</div>${card(all[who])}</div><nav class="herd leather" aria-label="${tr`Field`}">${list}</nav>`,other)
 announce([all[who].name,said||all[who].line].filter(Boolean).join('. '))
}
// --- On the back: what stands in the fields of other people ----------------------------------
function renderOthers(){
 const list=pasture(c),at=now(c);offer=Math.min(offer,Math.max(0,list.length-1));const o=list[offer]
 sheet(`<div class="pickets"><nav class="herd leather" aria-label="${groups.others()}">${list.map((o,i)=>`<button data-act="field-offer${i}" aria-pressed="${i===offer}"><b>${o.name}</b><small>${about_(o.life)}</small><em>${money(o.price)}</em></button>`).join('')||`<p>${tr`None left.`}</p>`}</nav>
 ${o?`<article class="card paper"><div class="text"><h3>${o.name}</h3><p class="line">${about_(o.life)}, ${sayLine(o.life.sire,o.life.dam,papers(c.state!,c.season))}</p><p>${coatOf_(o.life)}.</p><p>${story(c.state!,{id:0,name:o.name,life:o.life,since:at,paid:0},c.season,at).at(-1)}</p>${c.cash<o.price?`<p class="soft">${short(money(o.price-c.cash))}</p>`:`<button class="primary" data-act="field-buy" data-first>${tr`Buy`} <em>${money(o.price)}</em></button>`}<p class="soft">${offers()}</p></div>${post(o.life)}</article>`:''}</div>`,'')
}
const about_=(l:Folk['life'])=>{const n=ageOf(l,now(c)),her=l.sex===0;return n<1?her?tr`filly foal`:tr`colt foal`:n===1?her?tr`yearling filly`:tr`yearling colt`:her?tr`filly, ${n}`:tr`colt, ${n}`}
const coatOf_=(l:Folk['life'])=>coatName(exactCoat(l.genes,(now(c)-l.born)/52))
// --- One of them comes in ------------------------------------------------------------------------
function renderMove(){
 const f=moved!,l=f.life,at=now(c),list=marks(l,at),lines=story(c.state!,f,c.season,at),name=f.name||callOf(c,f),been=mode==='in'
 ui.innerHTML=`<div class="cover meadow moving"><section class="sheet_ paper"><h2>${move.title(name)}</h2><div class="two"><div><h4>${move.then()}</h4><p>${lines[0]??''}</p><p>${lines[1]??''}</p></div>${post(l)}<div><div class="now"><div><h4>${move.today()}</h4><p class="big">${coatOf_(l)}. ${move.grew(m(list[0].cm),m(list.at(-1)!.cm))}</p>${knows(l).length?`<p>${move.knows(and(knows(l).slice(-5)))}</p>`:''}</div>${likeness(l,at)}</div><p>${lines.at(-1)??''}</p><p>${move.next()}</p>
 ${been?`<button class="primary" data-act="field-box" data-first>${move.to()}</button>`:`<button class="primary" data-act="field-door" data-first>${move.door()}</button>`}</div></div></section><footer><button class="crumb" data-act="yard-field-page"><i>${legend.back}</i>${tr`Back`}</button></footer></div>`
 announce(move.title(name))
}

const again=(act:string)=>take(q<HTMLElement>(`[data-act="${act}"]`)??q<HTMLElement>('[data-first]'),false)
const show=(i:number)=>{who=i;said='';selling=false;const id=all[i].id;if(herd.length&&!herd.some(g=>g.id===id))gather();else play?.look(id);render();again('field-who'+i)}
let pass:typeof input.action|undefined
const mine:typeof input.action=a=>{if(app.screen==='yard-field-page'&&mode==='field'&&all.length&&(a==='tab-next'||a==='tab-prev')){show((who+(a==='tab-next'?1:-1)+all.length)%all.length);return}pass!(a)}
onScreen('yard-field-page',{open:openField,frame})
onScreen('field-out',{open(){const s=screenOf(from);leave();if(s?.open&&from!=='yard-field-page')s.open();else screenOf('yard')!.open!()}})
on('field-call',()=>play?.call())
way({act:'yard-field-page',name:()=>tr`Field`,order:2,lit:()=>{const y=app.disk.career?.state;return !!y&&shelfOf(y).young.some(f=>f.name&&!mayMove(app.disk.career!,f.id))}})
on('yard-field-page',openField)
on('field-who*',show)
on('field-others',()=>{mode='others';app.backPage='yard-field-page';sound('paper');render();again('field-offer0')})
on('field-offer*',i=>{offer=i;sound('press');render();again('field-offer'+i)})
on('field-buy',()=>{const no=buyYoung(c,offer);if(no){toast(reason(no));return}persist();const id=shelfOf(c.state!).young.at(-1)!.id;all=folk(c);who=Math.max(0,all.findIndex(f=>f.id===id&&f.group==='young'));mode='field';app.backPage='field-out';sound('paper');render();gather();again('field-who'+who)})
on('field-teach*',i=>{
 const f=all[who];if(!f?.young)return
 const open=lessonsFor(f.young,now(c))[0];if(!open)return
 const r=teachIt(c,f.young,open.id,(Object.keys(manners) as Manner3[])[i]);if('no' in r){toast(reason(r.no,f.name));return}
 persist();sound('press');const lines=r.went==='badly'?undefined:went[r.went];read();said=lines?lines(f.name):wrong[(Object.keys(manners) as Manner3[])[i]][sorts[open.id]??'skin'](f.name)+' '+wrongEnds();render();again('field-who'+who)
})
on('field-name',()=>{const f=all[who];if(!f.young)return;nameFoal(c,f.id,freeName(c.state!,f.id));persist();read();render();again('field-who'+who)})
on('field-sell',()=>{selling=true;render();again('field-keep')})
on('field-keep',()=>{selling=false;render();again('field-who'+who)})
on('field-sold',()=>{const f=all[who],no=sellYoung(c,f.id);if(no){toast(reason(no,f.name));selling=false;render();return}persist();who=0;read();said='';selling=false;render();gather();again('field-who0')})
on('field-move',()=>{const f=all[who]?.young;if(!f||mayMove(c,f.id))return;moved=f;mode='move';app.backPage='yard-field-page';sound('paper');render();again('field-door')})
on('field-door',()=>{if(!moved)return;const id=moved.id,no=moveIn(c,id);if(no){toast(reason(no,moved.name));return}persist();mode='in';sound('paper');render();again('field-box')})
on('field-box',()=>{front.horse=c.state!.horses.find(h=>h.id===moved!.id);answer('yard')})
// For the pictures and the tests.
export const peekField=()=>({play,herd,running,showing,mode,all,who})
