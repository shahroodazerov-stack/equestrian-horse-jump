// The field. Everybody who is not in a box stands here, and on the post of the
// gate somebody has marked with a pencil how tall they were. One thing a week
// can be taught, in one of three ways, and which is right depends on who it is.
import './field.css'
import {say,small,tr} from '../../../content/text'
import {reason} from '../../../content/yard/breeding'
import {calls,done,empty,groups,last,manners,move,short,sorts,went,wrong,wrongEnds,type Manner3} from '../../../content/yard/meadow'
import {answer,on} from '../../app/actions'
import {low,persist,quality} from '../../app/apply'
import {page} from '../../app/flow'
import {toast} from '../../app/format'
import {input} from '../../app/input'
import {gaps} from '../../app/loop'
import {canDraw,discardDraw} from '../../app/preview'
import {onScreen,screenOf} from '../../app/screens'
import {app,canvas} from '../../app/state'
import {dayAt} from './today'
import {take} from '../../focus'
import {sound} from '../../interface/sound'
import {firstView} from '../../present'
import {money} from '../../show'
import {announce,legend,ui} from '../../ui'
import type {Career} from '../../career'
import {coatName,exactCoat} from '../genes'
import {ageOf} from '../life'
import {lessons} from '../../../content/yard/names'
import {yearsName} from '../../../content/yard/years'
import {sayLine} from '../pedigree'
import {buyYoung,freeName,lessonsFor,mayMove,moveIn,nameFoal,now,papers,pasture,sellYoung,shelfOf,story,type Young} from '../shelf'
import {noteOn,ofIts} from '../../../content/yard/box'
import {bids,callOf,folk,lastLesson,lately,marks,month,teachIt,type Folk} from '../meadow'
import {hourOf as hourOfDue,filly} from '../waiting'
import {nights,sex as sexSays,ways as hourWays} from '../../../content/yard/waiting'
import {out,type Grazer,type Out} from '../barn/out'
import {hourOf,outside} from '../barn/hour'
import {ears,type Ears} from '../barn/sound'
import {forSale,herdOf} from './grazing'
import {front,lifeIn,spent,stalls} from './stalls'
import {passOn,takes} from './pass'
import {way} from './ways'
import {mayRideNow,rideFirst,rideHome} from './home-ride'
import {yearsOf} from './years'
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
  const made=await out(v.r,models,app.idle,{low:low(),rich,software:v.software},{herd,first:mode==='others'?-1-offer:seen()??herd[0]?.id,hour,week:y.week,seed:y.seed,say:()=>{},hears:(k,loud,pan)=>{if(k==='hoof')hear?.thud(Math.min(.5,loud*.4),pan);else if(k!=='tear')hear?.play('blow',Math.min(.6,loud),pan,k==='nicker'?.8:1.05)}})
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
 herd=mode==='others'?forSale(c,pasture(c)):herdOf(c,seen());if(!herd.length)return
 if(play||running){turnNow++;play?.dispose();play=undefined;running=showing=false;document.body.classList.remove('meadow-live');canvas.classList.add('away')}
 void build()
}
function frame(t:number,dt:number){
 takes(mine)
 // The birds are there before the picture is.
 hear?.air('field',dayAt(10.5,true),.75)
 if(!play||!running)return
 const software=app.view.software;last_.w=innerWidth;last_.h=innerHeight
 if(showing){play.tick(dt,innerWidth,innerHeight,app.cfg.reduced);hear?.bed('chew',.5*play.state.near*Number(play.state.phase==='graze'),.94)}
 else if(!app.pendingDraw){play.tick(1e-3,innerWidth,innerHeight,app.cfg.reduced);play.draw(innerWidth,innerHeight);app.pendingDraw=firstView(app.view.r);return}
 if(!showing){if(!canDraw())return;discardDraw();showing=true;canvas.classList.remove('away');document.body.classList.add('meadow-live');app.lastView=0}
 if(t-app.lastView<(software?40:gaps[app.cfg.fps]-1.5)||!canDraw())return
 discardDraw();play.draw(innerWidth,innerHeight);app.lastView=t
 if(software)app.pendingDraw=firstView(app.view.r)
}

export function openField(){
 c=app.disk.career!;if(!c?.state)return
 // From the years and from a ride one only comes back here. The way out is where it was.
 if(!/^(yard-field|field-out|yard-years|years-out|riding|pause)/.test(app.screen))from=app.screen
 guard();const again=document.body.classList.contains('in-meadow')&&(play||turnNow);page('yard-field-page','field-out');quality(true);mode='field';said='';selling=false;read()
 // Who is out has to be known before the page is written: only they can be called.
 const next=herdOf(c,seen()),same=again&&next.length===herd.length&&next.every((g,i)=>g.id===herd[i].id);herd=next;render()
 document.body.classList.add('in-meadow');if(same)return
 canvas.classList.add('away');app.audio.clear();hear??=ears(app.audio,()=>app.cfg.horseMix);turnNow++;play?.dispose();play=undefined;running=showing=false;document.body.classList.remove('meadow-live')
 const mine=turnNow;if(herd.length)setTimeout(()=>{if(mine===turnNow&&app.screen==='yard-field-page')void build()},80)
}
// Your riding horses that are out by day stand there, too, and one knows them by name.
function everyone():Folk[]{
 const at=now(c),list=folk(c),out=stalls(c).list.filter(s=>!s.away&&!list.some(f=>f.id===s.horse.id)).map(s=>({s,l:lifeIn(s,at)})).filter(q=>q.l.field>0)
 const own=out.map(({s,l}):Folk=>({id:s.horse.id,group:'own',name:s.horse.name,named:true,life:l,about:ofIts(s.horse,l,at),line:noteOn(l,at)||lately(l,s.horse.name,at,s.horse.id)}))
 return [...list.filter(f=>f.group!=='old'),...own,...list.filter(f=>f.group==='old')]
}
function read(){const id=all[who]?.id,g=all[who]?.group;all=everyone();const i=all.findIndex(f=>f.id===id&&f.group===g);who=i>=0?i:Math.max(0,all.findIndex(lit))}
const hourFor=(f:Folk)=>f.due?hourOfDue(f.due,now(c)):undefined
const lit=(f:Folk)=>f.group==='young'&&(!f.named||!mayMove(c,f.id))||!!hourFor(f),wants=(f:Folk)=>f.group==='young'&&!!lessonsFor(f.young!,now(c)).length

// --- What stands on the picture -------------------------------------------------------------
// The one you look at: its name, one line, and for a young one how tall it is.
// Everything that can be done with it is one row along the lower edge.
const knows=(l:Folk['life'])=>l.diary.filter(e=>e[1]==='learned').map(e=>small(say(lessons.find(k=>k.id===e[2])?.name??''))).filter(Boolean)
const main=(act:string,name:string,first=false)=>`<button class="primary" data-act="${act}"${first?' data-first':''}>${name}</button>`,less=(act:string,name:string)=>`<button class="secondary" data-act="${act}">${name}</button>`
type Page={about:string,tall?:number,from?:number,line?:string,row:string}
function pageOf(f:Folk):Page{
 const at=now(c),l=f.life,call=herd.some(g=>g.id===f.id)?less('field-call',calls.hand()):''
 if(f.group==='due'){
  const d=f.due!,hour=hourFor(f),told=[d.lent?tr`Carried by a recipient mare.`:'',d.sex?sexSays.known(filly(d)):'',d.by?nights.told[d.by]():''].filter(Boolean)
  return {about:tr`In foal by ${f.about}, covered in ${month(d.c.at)}`,line:[f.line,...told].filter(Boolean).join(' '),row:(hour?main('yard-wait'+f.id,hourWays[hour](f.name),true):'')+call}
 }
 if(f.group==='own'){const h=c.state!.horses.find(q=>q.id===f.id);return {about:f.about,line:f.line,row:(h&&mayRideNow(h)?main('field-saddle',tr`Ride`,true):'')+call}}
 if(f.group==='old')return {about:f.about,line:f.line,row:call+(l.sex===0&&ageOf(l,at)<=22?less('yard-stud'+f.id,tr`Stud book`):'')}
 const y=f.young!,open=lessonsFor(y,at)[0],no=mayMove(c,f.id),four=ageOf(l,at)>=4,was=lastLesson(l),taught=l.diary.some(e=>e[0]===at&&['learned','balked','backed'].includes(e[1])),list=marks(l,at),sum=money(bids(c,y))
 // First what cannot wait, then the lesson of the week.
 const first=!f.named&&y.miss?main('yard-morning',tr`To the foal`,true):!f.named&&nightPage?main('yard-night',tr`Birth night`,true):four&&!no?main('field-move',move.door(),true):''
 const up=!first&&open?.id==='back'&&!!f.named,teach=up?main('field-ride',tr`First ride`,true):!first&&open?(Object.keys(manners) as Manner3[]).map((k,i)=>main('field-teach'+i,manners[k](),!i)).join(''):''
 const line=said||(up?f.line:teach?[say(open.name),was?last[was.way][was.went](say(lessons.find(k=>k.id===was.what)?.name??was.what)):''].filter(Boolean).join('. '):four&&no&&no!=='early'?reason(no,f.name):taught?l.diary.some(e=>e[0]===at&&e[1]==='backed')?tr`First rider up.`:done():f.line)
 const rest=selling?less('field-sold',tr`Sell ${f.name} for ${sum}`)+less('field-keep',tr`Keep`):(f.named?'':less('field-name',tr`Name`))+(teach?'':call)+(f.named&&nightPage&&l.dam.startsWith('own')&&!y.paid&&!y.miss?less('yard-night'+f.id,tr`Birth night`):'')+(yearsOf(f.id)?less('yard-years'+f.id,yearsName()):'')+less('field-sell',tr`Sell, ${sum}`)
 return {about:`${f.about}, ${sayLine(l.sire,l.dam,papers(c.state!,c.season))}`,tall:list.at(-1)?.cm,from:list[0]?.cm,line,row:first+teach+rest}
}
const names=(list:string[])=>list.length<2?'':`<nav class="names" aria-label="${tr`Field`}">${list.join('')}</nav>`
function stand(name:string,p:Page,nav:string,back='back',kind=''){
 ui.innerHTML=`<div class="meadow panel stage ${kind}"><header><h1>${name}</h1><p>${p.about.charAt(0).toUpperCase()+p.about.slice(1)}</p></header>${nav}<footer>${p.tall?`<p class="tall"><b>${m(p.tall)}</b> m${p.from&&p.from<p.tall?` <span>${born_(p.from)}</span>`:''}</p>`:''}${p.line?`<p class="line" role="status">${p.line}</p>`:''}<div class="bar"><div class="actions">${p.row}</div><div class="legend"><button class="crumb" data-act="${back}"><i>${legend.back}</i>${tr`Back`}</button></div></div></footer></div>`
}
const born_=(cm:number)=>tr`${m(cm)} at birth`
function render(){
 if(mode==='move'||mode==='in'){renderMove();return}
 if(mode==='others'){renderOthers();return}
 const other=less('field-others',groups.others())
 if(!all.length){stand(tr`Field`,{about:empty(),row:main('field-others',groups.others(),true)},'');return}
 const f=all[who],p=pageOf(f)
 stand(f.name,{...p,row:p.row+other},names(all.map((q,i)=>`<button data-act="field-who${i}" aria-pressed="${i===who}">${lit(q)||wants(q)?`<i class="${lit(q)?'lit':''}"></i>`:''}${q.name}</button>`)))
 announce([f.name,said||p.line||p.about].filter(Boolean).join('. '))
}
// --- What stands in the fields of other people. They are there to be looked at. ---------------
function renderOthers(){
 const list=pasture(c),at=now(c);offer=Math.min(offer,Math.max(0,list.length-1));const o=list[offer]
 if(!o){stand(groups.others(),{about:tr`None left.`,row:''},'','yard-field-page','others');return}
 const tall=marks(o.life,at).at(-1)?.cm,dear=c.cash<o.price
 stand(o.name,{about:`${about_(o.life)}, ${small(coatOf_(o.life))}, ${sayLine(o.life.sire,o.life.dam,papers(c.state!,c.season))}`,tall,line:dear?short(money(o.price-c.cash)):story(c.state!,{id:0,name:o.name,life:o.life,since:at,paid:0},c.season,at).at(-1),row:(dear?'':main('field-buy',`${tr`Buy`} ${money(o.price)}`,true))+less('yard-field-page',tr`Field`)},
  names(list.map((o,i)=>`<button data-act="field-offer${i}" aria-pressed="${i===offer}">${o.name} <b>${money(o.price)}</b></button>`)),'yard-field-page','others')
 announce([o.name,money(o.price)].join('. '))
}
const about_=(l:Folk['life'])=>{const n=ageOf(l,now(c)),her=l.sex===0;return n<1?her?tr`filly foal`:tr`colt foal`:n===1?her?tr`yearling filly`:tr`yearling colt`:her?tr`filly, ${n}`:tr`colt, ${n}`}
const coatOf_=(l:Folk['life'])=>coatName(exactCoat(l.genes,(now(c)-l.born)/52))
// --- One of them comes in ------------------------------------------------------------------------
function renderMove(){
 const f=moved!,l=f.life,list=marks(l,now(c)),name=f.name||callOf(c,f)
 stand(name,{about:`${coatOf_(l)}, ${sayLine(l.sire,l.dam,papers(c.state!,c.season))}`,tall:list.at(-1)!.cm,from:list[0].cm,line:knows(l).length?move.knows(and(knows(l).slice(-5))):move.next(),row:mode==='in'?main('field-box',move.to(),true):main('field-door',move.door(),true)},'','yard-field-page')
 announce(move.title(name))
}

const again=(act:string)=>take(q<HTMLElement>(`[data-act="${act}"]`)??q<HTMLElement>('[data-first]'),false)
const show=(i:number)=>{who=i;said='';selling=false;const id=all[i].id;if(herd.length&&!herd.some(g=>g.id===id))gather();else play?.look(id);render();again('field-who'+i)}
const mine:typeof input.action=a=>{if(app.screen==='yard-field-page'&&mode==='field'&&all.length&&(a==='tab-next'||a==='tab-prev')){show((who+(a==='tab-next'?1:-1)+all.length)%all.length);return}passOn(a)}
onScreen('yard-field-page',{open:openField,frame})
onScreen('field-out',{open(){const s=screenOf(from);leave();if(s?.open&&from!=='yard-field-page')s.open();else screenOf('yard')!.open!()}})
on('field-call',()=>play?.call())
way({act:'yard-field-page',name:()=>tr`Field`,order:2,lit:()=>{const y=app.disk.career?.state;return !!y&&shelfOf(y).young.some(f=>f.name&&!mayMove(app.disk.career!,f.id))}})
on('yard-field-page',openField)
on('field-who*',show)
on('field-others',()=>{mode='others';offer=0;app.backPage='yard-field-page';sound('paper');render();gather();again('field-buy')})
on('field-offer*',i=>{offer=i;sound('press');render();play?.look(-1-i);again('field-offer'+i)})
on('field-buy',()=>{const no=buyYoung(c,offer);if(no){toast(reason(no));return}persist();const id=shelfOf(c.state!).young.at(-1)!.id;all=everyone();who=Math.max(0,all.findIndex(f=>f.id===id&&f.group==='young'));mode='field';app.backPage='field-out';sound('paper');render();gather();again('')})
on('field-saddle',()=>{front.horse=c.state!.horses.find(h=>h.id===all[who]?.id);rideHome()})
on('field-ride',()=>{const f=all[who]?.young;if(f)rideFirst(f)})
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
