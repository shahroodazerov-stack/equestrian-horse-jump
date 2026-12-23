// The week of a horse on one sheet of paper that hangs in the tack room. A line
// in ink says how ready it will be, pencil says how tired, and both run over the
// seven days towards Sunday. Every change is written at once: it is a sheet on a
// wall and not a form. The way back lies beside it.
import './week.css'
import {tr} from '../../../content/text'
import {against,aims,answered,beaten,leads,shortDays,weekdays,wrote} from '../../../content/yard/board'
import {on} from '../../app/actions'
import {persist} from '../../app/apply'
import {page} from '../../app/flow'
import {toast} from '../../app/format'
import {input} from '../../app/input'
import {onScreen} from '../../app/screens'
import {app} from '../../app/state'
import {current,take} from '../../focus'
import {sound} from '../../interface/sound'
import {trainer} from '../../interface/trainer'
import {headOf} from '../../portraits'
import {money} from '../../show'
import {announce,legend,ui} from '../../ui'
import type {Career,Horse} from '../../career'
import {now} from '../shelf'
import {ahead,behind,choices,coming,leaveIt,news,nothingNew,nothingYet,pages,ready,remember,reply,setDay,setWeek,weeksFor,type Ahead,type Change,type News} from '../board'
import {bornWith,front} from './stalls'
import {way} from './ways'
import {mark,pen,ring,soft,strokes,type Dot} from './marks'

type Aim='build'|'show'|'rest'
type Offer={aim:Aim,name:string,days:readonly number[],score:number,most:string,grows:number}
let c:Career,at=0,sel=0,from='home',turned=false,horse:Horse,stands:Ahead,before:Ahead,back:()=>void,offers:Offer[]=[],ask:News|undefined,told=''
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
 page('yard-week',from);turned=false;read();render()
}
// Another horse, or the same one after something has happened to it.
function read(){
 const list=c.state!.horses;at=Math.min(at,list.length-1);horse=list[at]
 back=remember(c,horse);before=stands=ahead(c,horse);told=''
 consider()
}
function consider(){
 const to=coming(c,horse),order:Aim[]=to&&to.weeks<2?['show','build','rest']:['build','show','rest']
 offers=order.map(aim=>{const w=weeksFor(c,horse,aim).find(w=>w.best)!;const a=ahead(c,horse,w.days);return {aim,name:w.name,days:w.days,score:a.then.score,most:a.sums.builds[0]?.[0]??'',grows:growth(a)}}).filter((o,i,l)=>l.findIndex(p=>p.name===o.name)===i)
 ask=news(c).find(n=>n.kind==='ask'&&n.who===horse.id)
}

const growth=(a:Ahead)=>a.sums.builds.reduce((n,b)=>n+b[1],0)
// Your own week beats the three if it is as good for Sunday as the best of
// them, or grows more than the one that grows most and is
// readier as well.
const found=()=>{const k=stands.days.map(d=>d.kind).join(),s=stands.then.score,most=[...offers].sort((a,b)=>b.grows-a.grows)[0];return stands.own&&!offers.some(o=>o.days.join()===k)&&(s>=Math.max(...offers.map(o=>o.score))||growth(stands)>=most.grows&&s>most.score)}

// --- The front of the sheet ---------------------------------------------------------
const pins='<i class="pin"></i><i class="pin"></i>'
const waiting=(h:Horse)=>news(c).some(n=>n.kind==='ask'&&n.who===h.id)
// Its photograph hangs beside the name. There is none of a horse that was bred
// here: the pictures on the shelf show the six that everybody knows.
const photo=()=>{const head=bornWith(horse,now(c))?'':headOf(horse.look);return head?`<figure class="likeness">${head}<i class="pin"></i></figure>`:''}
function top(line:string){
 const list=c.state!.horses
 return `<header>${photo()}<div><h2>${horse.name}</h2><p class="today">${line}</p></div>${list.length>1?`<div class="tabs" data-main role="group" aria-label="${tr`Horse`}">${list.map((h,i)=>`<button class="tab${i===at?' active':''}" data-act="week-horse${i}" aria-pressed="${i===at}"${waiting(h)?` aria-label="${tr`${h.name}, and the groom has a question`}"`:''}>${h.name}${waiting(h)?'<i class="pin"></i>':''}</button>`).join('')}</div>`:''}</header>`
}
const foot=(left:string)=>`<footer class="bar"><div class="actions">${left}</div><div class="legend"><span>${legend.more}</span><button class="crumb" data-act="back"${stands.locked&&!ask?' data-first':''}><i>${legend.back}</i>${tr`Back`}</button></div></footer>`
function render(){
 const line=ready(c,horse)
 if(turned){renderBack();return}
 const locked=stands.locked,fresh=news(c).filter(n=>n!==ask&&!(n.kind==='ask'&&n.who===horse.id)).slice(0,3)
 ui.innerHTML=`<div class="cover week"><section class="sheet paper${locked?' locked':''}${ask?' asked':''}${app.byHand?' byhand':''}">${pins}${top(line.today+(locked||ask?'':' '+leads(horse.name,coming(c,horse))))}
 <div class="body click"><div class="plot"><div class="chart" aria-hidden="true"></div><div class="days" role="group" aria-label="${tr`Seven days`}">${stands.days.map((_,i)=>`<button class="day" data-act="week-day${i}"${locked?' disabled':''}${i===sel&&!ask?' data-first':''}></button>`).join('')}</div>
 ${locked?'':`<div class="about" role="status"><h3></h3><p></p><p class="does"></p></div><div class="kinds" role="group" aria-label="${tr`What a day can be`}">${choices().map(k=>`<button data-act="week-kind${k.kind}" data-try="k${k.kind}">${mark(k.kind)}<span>${k.name}</span></button>`).join('')}</div>`}</div>
 <div class="end"><section class="sunday"></section>${ask?slip(ask):locked?'':`<section class="trainer"><h4></h4>${offers.map((o,i)=>`<button data-act="week-by${i}" data-try="w${i}"><b>${o.name}</b><small>${aims[o.aim](o.most)}</small><em>${o.score}</em></button>`).join('')}</section>`}</div>
 <ul class="news" aria-label="${tr`What is new`}">${fresh.length?fresh.map(n=>{const i=n.kind==='ask'?c.state!.horses.findIndex(h=>h.id===n.who):-1;return `<li>${i<0?n.text:`<button class="link" data-act="week-horse${i}">${n.text}</button>`}</li>`}).join(''):`<li>${nothingNew(c)}</li>`}</ul></div>
 ${foot(`<button class="link" data-act="week-turn">${tr`Last week`}</button>${locked?'':`<button class="link" data-act="week-undo">${tr`As it was`}</button><button class="link" data-act="week-groom">${tr`Leave it to the groom`}</button>`}`)}</section></div>`
 cur=undefined;drawn=false;fill();listen()
 announce([horse.name,ask?.text??line.today].join('. '))
}
const slip=(n:News)=>`<aside class="slip"><i class="pin"></i><p>${n.text}</p>${n.ask!.map((a,i)=>`<button data-act="week-say${a.choice}"${i?'':' data-first'}><span>${a.text}</span>${a.price?`<em>${money(a.price)}</em>`:''}</button>`).join('')}</aside>`
// What a day gives and takes, in few words under its picture, and with numbers for the one day that is looked at.
const gives=(b:[string,number][])=>b.filter(v=>v[1]>0)
function fill(trial?:readonly number[]){
 const a=trial?ahead(c,horse,trial):stands,than=trial?stands:before,all10=choices(),names=weekdays(),short=shortDays()
 q('.sheet')?.classList.toggle('trying',!!trial)
 all('.day').forEach((b,i)=>{
  const d=a.days[i],real=d.does??d,good=gives(d.builds),how=d.does?all10[real.kind].effort:d.effort,other=!!trial&&d.kind!==stands.days[i].kind
  b.className='day'+(i===sel&&!stands.locked?' looked':'')+(other?' other':'')+(b.classList.contains('here')?' here':'')
  b.setAttribute('aria-label',tr`${d.day}: ${real.name}`+'. '+how)
  b.innerHTML=`<b><span class="long">${names[i]}</span><span class="short">${short[i]}</span></b>${mark(real.kind)}<strong>${d.does?`<s>${d.name}</s> `:''}${real.name}</strong><small class="gain">${good[0]?.[0]??how}</small><small>${plus(d.legs,1)?tr`Legs ${plus(d.legs,1)}`:''}</small>`
 })
 const d=a.days[sel],about=q('.about')
 if(about){
  about.children[0].textContent=trial&&d.kind!==stands.days[sel].kind?tr`${d.day}: ${d.name}?`:tr`${d.day}: ${d.name}`
  about.children[1].textContent=d.says
  about.children[2].innerHTML=[...d.builds.slice(0,3).map(([n,by])=>[n,plus(by,2)]),[tr`Legs`,plus(d.legs,1)],[tr`Mood`,plus(d.mood,1)],[tr`Reserve`,plus(d.spring)]].filter(v=>v[1]).map(([n,v])=>`<span>${n} <b>${v}</b></span>`).join(' ')
 }
 all('.kinds button').forEach((b,k)=>b.setAttribute('aria-pressed',String(k===stands.days[sel].kind)))
 all('.trainer button').forEach((b,i)=>b.setAttribute('aria-pressed',String(offers[i].days.join()===stands.days.map(d=>d.kind).join())))
 const head=q('.trainer h4');if(head){const nod=!told&&found();head.className=nod||told?'nod':'';head.textContent=told||(nod?beaten(trainer):wrote(trainer))}
 const undo=q<HTMLButtonElement>('[data-act=week-undo]'),groom=q('[data-act=week-groom]');if(undo)undo.hidden=same(stands,before)&&stands.own===before.own;if(groom)groom.hidden=!stands.own
 sunday(a,than);aim(a,than)
}
const same=(a:Ahead,b:Ahead)=>a.days.every((d,i)=>d.kind===b.days[i].kind)
function sunday(a:Ahead,than:Ahead){
 const by=a.then.score-than.then.score,box=q('.sunday');if(!box)return
 const stat=(name:string,now:number,by:number)=>`<div><dt>${name}</dt><dd>${String(now).replace('-','−')}${plus(by)?` <small>${plus(by)}</small>`:''}</dd></div>`
 box.innerHTML=stands.locked?`<h3>${tr`Sunday evening`}</h3><blockquote>${a.notes[0]}</blockquote>`
  :`<h3>${tr`Sunday evening`}</h3><div class="score"><strong>${a.then.score}</strong><span>${against(by)}</span></div><blockquote>${a.then.says}</blockquote>
  <ul class="why">${a.then.why.slice(0,ask||a.notes.length>1?0:a.then.score<66?1:2).map(t=>`<li>${t}</li>`).join('')}</ul>${a.sums.builds.length?`<p class="does">${a.sums.builds.slice(0,2).map(([n,by])=>`<span>${n} <b>${plus(by,2)}</b></span>`).join(' ')}</p>`:''}<dl>${stat(tr`Legs`,a.has.legs,a.sums.legs)}${stat(tr`Mood`,a.has.mood,a.sums.mood)}${stat(tr`Reserve`,a.has.spring,a.sums.spring)}</dl>
  <p class="groom">${a.notes.slice(0,ask?1:2).join(' ')}</p>`
 const end=q('.end')!;end.classList.remove('tight');if(end.scrollHeight>end.clientHeight+1)end.classList.add('tight')
}

// --- Ink and pencil --------------------------------------------------------------------
type Line={ready:number[],tired:number[]}
let drawn=false,cur:Line|undefined,goal:Line|undefined,ghost:number[]|undefined,moved=0,start:Line|undefined
function aim(a:Ahead,than:Ahead){
 goal=a.line;ghost=than.line.ready.join()===a.line.ready.join()?undefined:than.line.ready
 if(!cur||app.cfg.reduced||matchMedia('(prefers-reduced-motion:reduce)').matches){cur=goal;start=undefined;chart()}else{start=cur;moved=0}
}
// Each of the two has a scale of its own, so that a day is seen in both.
const scale={ready:[27,97],tired:[8,112]} as const
// Below what anybody would take to a show the steps get smaller.
const deep=(v:number)=>v<48?48-(48-v)*.5:v
function chart(){
 const box=q('.chart');if(!box||!cur)return
 const w=box.clientWidth,h=box.clientHeight;if(!w||!h)return
 const day=w/7,em=parseFloat(getComputedStyle(box).fontSize),k=em/15,end=13.5*k,X=(i:number)=>i===0?5:i===7?w-end-4:i*day,on=(k:keyof Line)=>(v:number)=>8+(h-14)*(1-(Math.min(scale[k][1],Math.max(scale[k][0],v))-scale[k][0])/(scale[k][1]-scale[k][0])),Y0=on('ready'),Y=(v:number)=>Y0(deep(v)),T=on('tired')
 const dots=(v:number[],y=Y)=>v.map((n,i):Dot=>[X(i),y(n)]),ink=soft(dots(cur.ready)),tired=soft(dots(cur.tired,T)),area='M'+tired.map(p=>p.map(n=>n.toFixed(1)).join(' ')).join('L')+`L${w-end-4} ${h}L5 ${h}Z`
 const show=stands.locked?undefined:coming(c,horse),last=Math.round(cur.ready[7]),first=Math.round(cur.ready[0]),yE=Y(cur.ready[7]),x1=X(7),right=Y(75)
 // The words stand where nothing runs through them. They look at where the
 // line is going, so that they move once and not with it.
 const to=soft(dots((goal??cur).ready)),edge=soft(dots((goal??cur).tired,T)),was=ghost?soft(dots(ghost)):[]
  const through=(l:Dot[],x:number,y:number,wide:number)=>l.filter(p=>p[0]>x-4&&p[0]<x+wide+4&&p[1]>y-em*.95&&p[1]<y+5).length
 const near=edge.filter((p,i)=>i>8&&p[0]<w-em*9).map(([x,y],i):[number,Dot]=>{const at:Dot=[x,Math.min(h-6,y+Math.max(20,h*.13))];return [through([...to,...was],at[0],at[1],em*4.8)+i*.05,at]}).reduce((a,b)=>b[0]<a[0]?b:a)[1]
 const crossed=(x:number,y:number,wide:number)=>through([...to,...was],x,y,wide)+through(edge,x,y,wide)*.7+(right>y-em&&right<y+3?3:0)+(y<em*2.4&&x+wide>w-em*9?9:0)+(y<em?9:0)+(Math.abs(x-near[0])<em*6&&Math.abs(y-near[1])<em*1.5?12:0)
 const room=(l:Dot[],wide:number)=>l.map((p,i):[number,Dot]=>[crossed(p[0],p[1],wide)+i*.04,p]).reduce((a,b)=>b[0]<a[0]?b:a)[1]
 const y0=Y(first),today=room([[em*.8,y0+em*1.25],[em*.8,y0-em*.7],[em*.8,y0+em*2],[em*.8,y0-em*1.4]],em*4.6),taken=today[0]+em*4.8
 const rl=room(to.filter((p,i)=>i>5&&i<56&&p[0]>taken).flatMap(([x,y]):Dot[]=>[[x,y-em*.75],[x,y+em*1.35]]),em*5)
 box.innerHTML=`<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><defs><clipPath id="weary"><path d="${area}"/></clipPath></defs>
 ${stands.locked?'':`<rect class="look" x="${sel*day}" y="0" width="${day}" height="${h}"/>`}
 <path class="rules" d="${Array.from({length:6},(_,i)=>`M${((i+1)*day).toFixed(1)} 6V${h}`).join('')}"/>
 ${stands.locked?'':`<rect class="zone" x="0" y="0" width="${w}" height="${right.toFixed(1)}"/><path class="right" d="M0 ${right.toFixed(1)}H${w}"/><text class="soft" x="${(w-end*2.6).toFixed(1)}" y="${(em*1.05).toFixed(1)}" text-anchor="end">${show?.weeks===1?tr`right for ${show.city}`:tr`right for a show`}</text>`}
 <g clip-path="url(#weary)"><path class="hatch" d="${strokes(w,h,8*k)}"/></g><path class="pencil" d="${pen(tired,1.3*k,5)}"/>
 ${ghost?`<path class="was" d="M${soft(dots(ghost)).map(p=>p.map(n=>n.toFixed(1)).join(' ')).join('L')}"/>`:''}
 <path class="ink${drawn?'':' drawing'}" d="${pen(ink.filter((p,i)=>i<9||Math.hypot((p[0]-x1)/1.12,p[1]-yE)>end*.97),2.7*k,1)}"/><path class="ink" d="${pen(Array.from({length:12},(_,i):Dot=>{const a=i*.62;return [5+2*k*Math.cos(a),Y(cur!.ready[0])+2*k*Math.sin(a)]}),2*k,3)}"/>
 <circle class="patch" cx="${x1}" cy="${yE.toFixed(1)}" r="${end}"/><path class="ink" d="${ring(x1,yE,end)}"/><text class="big" x="${x1}" y="${(yE+end*.38).toFixed(1)}" text-anchor="middle">${last}</text>
 <text class="soft" x="${today[0].toFixed(1)}" y="${today[1].toFixed(1)}">${tr`${first} today`}</text>
 <text x="${rl[0].toFixed(1)}" y="${rl[1].toFixed(1)}">${tr`how ready`}</text><text class="lead" x="${near[0].toFixed(1)}" y="${near[1].toFixed(1)}">${tr`how tired`}</text></svg>`
 drawn=true
}
const mix=(a:number[],b:number[],t:number)=>a.map((v,i)=>v+(b[i]-v)*t)
addEventListener('resize',()=>{if(app.screen==='yard-week')chart()})

// --- Changing it --------------------------------------------------------------------------
function changed(){stands=ahead(c,horse);write();sound('press');fill();announce(tr`${stands.days[sel].day}: ${stands.days[sel].name}`+'. '+stands.then.says)}
function put(i:number,kind:number){
 if(stands.locked)return
 setDay(c,horse,i,kind)
 // Back where it began means that nobody has written anything.
 if(ahead(c,horse).days.every((d,k)=>d.kind===before.days[k].kind))back()
 changed()
}
function look(i:number){sel=i;fill();chart()}
const kinds=()=>choices().length
// Arrows on a day: left and right go through the days, up and down through the
// ten kinds. Beyond Sunday and in front of Monday the page goes on as usual.
function steer(way:string):boolean{
 q('.sheet')?.classList.add('byhand')
 const e=current(),i=Number(e?.dataset.act?.match(/^week-day(\d)$/)?.[1]??-1);if(i<0||turned)return false
 app.byHand=true
 if(way==='up'||way==='down'){sel=i;put(i,(stands.days[i].kind+(way==='down'?1:-1)+kinds())%kinds());return true}
 const to=all('.day')[i+(way==='right'?1:-1)];if(!to)return false
 take(to);look(i+(way==='right'?1:-1));return true
}
ui.addEventListener('keydown',e=>{if(app.screen==='yard-week'&&!app.photo&&e.key.startsWith('Arrow')&&steer(e.key.slice(5).toLowerCase())){e.preventDefault();e.stopPropagation()}})
let pass:typeof input.action|undefined
const mine:typeof input.action=a=>{if(app.screen==='yard-week'&&(a.startsWith('go-')&&steer(a.slice(3))))return;if(app.screen==='yard-week'&&a==='pad-y'){pass!('week-turn');return}pass!(a)}
// What lies under the mouse or the cursor is tried in pencil, and stands there
// in ink once it is pressed.
let tried=''
function attempt(e:HTMLElement|null|undefined){
 const t=e?.dataset.try??'';if(t===tried)return
 tried=t;if(!t){fill();return}
 const n=Number(t.slice(1));fill(t[0]==='w'?offers[n].days:stands.days.map((d,i)=>i===sel?n:d.kind))
}
function listen(){
 tried=''
 const sheet=q('.sheet')!,of=(e:Event)=>(e.target as HTMLElement).closest<HTMLElement>('[data-try]')
 sheet.addEventListener('pointerover',e=>{if(e.pointerType!=='touch')attempt(of(e))})
 sheet.addEventListener('pointerleave',()=>attempt(undefined))
 sheet.addEventListener('focusin',e=>{if(app.byHand)attempt(of(e))})
}

// --- The back of the sheet: the week that was ------------------------------------------------
function renderBack(){
 const b=behind(c,horse),grew=(v:Change,_=0,l:Change[]=[])=>`<div><dt>${v.name}</dt><dd>${v.now}</dd><dd class="${v.by>0?'up':v.by<0&&!(l.length===4&&l[3]===v)?'down':''}">${plus(v.by,Math.abs(v.by)<1?2:1)}</dd></div>`
 const diary=pages(c,horse,12).filter(d=>!b?.lines.includes(d.text)).slice(0,9),others=news(c).filter(n=>n.kind!=='ask'&&n.who!==horse.id).slice(0,b?5:8),written=`<h3>${tr`What is written about ${horse.name}`}</h3>${diary.map(d=>`<p>${d.text}</p>`).join('')}`
 ui.innerHTML=`<div class="cover week"><section class="sheet paper turned">${pins}${top(b?b.says:nothingYet(horse))}
 <div class="body click"><div class="plot">${b?`<div class="days">${b.days.map((d,i)=>`<div class="day did"><b><span class="long">${d.day}</span><span class="short">${shortDays()[i]}</span></b>${mark(d.kind)}<strong>${d.asked?`<s>${d.asked}</s> `:''}${d.name}</strong></div>`).join('')}</div>${b.lines.map(t=>`<p>${t}</p>`).join('')}
 <section class="grew"><h3>${tr`What came of it`}</h3><dl>${[...b.skills].sort((a,b)=>b.by-a.by).map(grew).join('')}</dl><dl>${b.body.map(grew).join('')}</dl></section>`:''}${others.length?`<section class="yardnews"><h3>${tr`In the yard`}</h3>${others.map(n=>`<p>${n.text}</p>`).join('')}</section>`:''}</div>
 <div class="end diary">${written}</div></div>
 ${foot(`<button class="link" data-act="week-turn" data-first>${tr`This week`}</button>`)}</section></div>`
 announce(b?b.says:nothingYet(horse))
}

// --- What the buttons do ------------------------------------------------------------------------
const again=(act:string)=>take(q<HTMLElement>(`[data-act="${act}"]`)??q<HTMLElement>('[data-first]'),false)
onScreen('yard-week',{open:()=>openWeek(horse?.id),frame(_,dt){
 if(input.action!==mine){pass=input.action;input.action=mine}
 if(!start||!goal)return
 moved=Math.min(1,moved+dt/.26);const t=1-(1-moved)**3;cur={ready:mix(start.ready,goal.ready,t),tired:mix(start.tired,goal.tired,t)};if(moved===1){cur=goal;start=undefined}chart()
}})
onScreen('week-front',{open(){turned=false;app.backPage=from;render();again('week-turn')}})
// From the yard it is the sheet of the horse one stands before.
way({act:'yard-week',name:()=>tr`The week`,order:1})
on('yard-week',()=>openWeek(app.screen==='yard'?front.horse?.id:undefined))
// With the number of a horse behind it, for pages that show several: yard-week3.
on('yard-week*',id=>openWeek(id))
on('week-horse*',i=>{if(i===at)return;at=i;read();front.horse=horse;render();again('week-horse'+i)})
on('week-day*',i=>{const same_=sel===i;look(i);if(app.byHand&&same_)take(q<HTMLElement>(`[data-act=week-kind${stands.days[i].kind}]`))})
on('week-kind*',k=>{put(sel,k);tried='k'+k;if(app.byHand)take(all('.day')[sel])})
on('week-by*',i=>{setWeek(c,horse,offers[i].days);tried='w'+i;changed()})
on('week-undo',()=>{back();changed();again('week-day'+sel)})
on('week-groom',()=>{leaveIt(c,horse,horse.plan);changed();again('week-day'+sel)})
on('week-say*',choice=>{
 if(!ask)return
 if(reply(c,horse,ask.key,choice as 0|1|2)){toast(tr`There is not enough money for that.`);return}
 persist();read();told=answered[choice](horse.name);render();again('week-day'+sel)
})
on('week-turn',()=>{turned=!turned;app.backPage=turned?'week-front':from;sound('paper');render();again('week-turn')})
