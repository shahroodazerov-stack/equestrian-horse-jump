// The stud book, open on the table: the mare on the left, one stallion at a
// time on the right, and between them the slip on which every breeder writes the
// same question. The book is paper, what one chooses with is the leather round it.
import './stud.css'
import {coats} from '../../../content/coats'
import {tr} from '../../../content/text'
import {reason} from '../../../content/yard/breeding'
import {prices} from '../../../content/yard/breeding'
import {books} from '../../../content/yard/stallions'
import {age,asked,chance,colour,comes,does,painted,passes,plain,proofless,qualities,rests,roads,seen,share,steps,takes,warns,type Asked} from '../../../content/yard/studbook'
import {on} from '../../app/actions'
import {persist} from '../../app/apply'
import {page} from '../../app/flow'
import {toast} from '../../app/format'
import {input} from '../../app/input'
import {onScreen} from '../../app/screens'
import {app} from '../../app/state'
import {take} from '../../focus'
import {sound} from '../../interface/sound'
import {headOf} from '../../portraits'
import {money} from '../../show'
import {announce,legend,ui} from '../../ui'
import type {Career} from '../../career'
import type {Way} from '../foal'
import type {Colour} from '../genes'
import {ageOf} from '../life'
import {nameOf,parentsOf} from '../pedigree'
import {costOf,coverMare,dueOf,find,now,papers,sheet,test,type Anyone} from '../shelf'
import {keyOf} from '../pedigree'
import {dates,expect,kin,lacks,leaves,level,mares,mayCover,month,proof,standing,type Leaf,type Sorted} from '../studbook'
import {bornWith,front} from './stalls'
import {way} from './ways'
import {pictureOf} from './likeness'

let c:Career,from='home',all:Anyone[]=[],who=0,mare:Anyone,list:Leaf[]=[],at=0,by:Sorted='needs',road:Way='natural',lent=false,key=''
const q=<T extends Element=HTMLElement>(s:string)=>ui.querySelector<T>('.stud '+s)

// --- Coming and going -------------------------------------------------------------
export function openStud(id?:number){
 c=app.disk.career!;if(!c?.state)return
 if(app.screen!=='yard-stud')from=app.screen
 all=mares(c);const i=all.findIndex(m=>m.id===id);who=i>=0?i:Math.min(who,Math.max(0,all.length-1))
 page('yard-stud',from);read();render()
}
function read(){mare=all[who];if(!mare)return;list=leaves(c,mare.id,by);const i=list.findIndex(l=>l.s.key===key);at=Math.max(0,i);settle()}
function settle(){const l=list[at];key=l.s.key;if(!l.s.ways.includes(road))road=l.s.ways[0]}

// --- What is printed ----------------------------------------------------------------
const m=(cm:number)=>(cm/100).toFixed(2)+' m',low=(s:string)=>s.toLowerCase(),and=(v:string[])=>v.length<2?v.join(''):tr`${v.slice(0,-1).join(', ')} and ${v.at(-1)!}`
const hex=(k:Colour)=>{const [r,g,b]=coats[painted[k]].coat.map(v=>Math.round(255*Math.pow(Math.min(1,v*1.35),1/2.2)));return `rgb(${r},${g},${b})`}
const mane=(k:Colour)=>{const [r,g,b]=coats[painted[k]].dark.map(v=>Math.round(255*Math.pow(Math.min(1,v*1.2),1/2.2)));return `rgb(${r},${g},${b})`}
// Three generations as a printer sets them. A name that stands on the other
// side as well is underlined, so that one sees it before it is said.
function tree(k:string,both:string[]){
 const own=papers(c.state!,c.season),name=(k:string)=>{const n=nameOf(k,own);return n?both.includes(n)?`<u>${n}</u>`:n:'–'},[s,d]=parentsOf(k,own),[ss,sd]=parentsOf(s,own),[ds,dd]=parentsOf(d,own)
 return `<div class="tree"><div><b>${name(s)}</b><i>${name(ss)}<br>${name(sd)}</i></div><div><b>${name(d)}</b><i>${name(ds)}<br>${name(dd)}</i></div></div>`
}
const line=(k:string)=>{const own=papers(c.state!,c.season),[s,d]=parentsOf(k,own),a=nameOf(s,own),b=nameOf(d,own),g=nameOf(parentsOf(d,own)[0],own);return a?b?g?tr`by ${a} out of ${b}, by ${g}`:tr`by ${a} out of ${b}`:tr`by ${a}`:tr`papers lost`}
function marePage(both:string[]){
 const l=mare.life,z=standing(l),{lacks:less,has}=lacks(l),tested=sheet(c.state!,mare.id,now(c)),h=c.state!.horses.find(h=>h.id===mare.id),head=h&&!bornWith(h,now(c))?headOf(h.look):pictureOf(l.genes,l.face,ageOf(l,now(c)))
 const words=(k:Asked)=>seen[k][z[k]<0?0:1]()
 return `<article class="leaf mare paper">${head?`<figure class="print">${head}</figure>`:''}<h3>${mare.name}</h3><p class="line">${age(ageOf(l,now(c)))}, ${m(l.size)}<br>${line(keyOf(mare.id))}</p>
 ${has.length?`<h4>${tr`What she has`}</h4><p class="traits">${has.map(k=>`<b>${qualities[k]()}:</b> ${words(k)}`).join('<br>')}</p>`:''}<h4>${tr`What she lacks`}</h4><p class="traits">${less.map(k=>`<b>${qualities[k]()}:</b> ${words(k)}`).join('<br>')}</p>
 ${parentsOf(keyOf(mare.id),papers(c.state!,c.season)).some(k=>k)?tree(keyOf(mare.id),both):''}
 <div class="lab">${tested?`<h4>${tr`From the laboratory`}</h4><p class="letters">${tested.filter(t=>!/^N\/N$/.test(t.result)).map(t=>`<span>${t.name} <b>${t.result}</b></span>`).join(' ')}</p>`:`<p>${tr`Nobody has tested her. Thirty hairs tell which colours she carries, and two genes that nobody should overlook.`}</p><button class="link" data-act="stud-test">${tr`Send hairs to the laboratory`} <em>${money(prices.lab)}</em></button>`}</div></article>`
}
function stallionPage(leaf:Leaf,both:string[]){
 const s=leaf.s.stallion,own=leaf.s.own?find(c.state!,leaf.s.own,now(c))!:undefined,l=own?.life,sure=proof(leaf.g.sure),b=leaf.g.by,up=[...asked].filter(k=>b[k]>.5).sort((x,y)=>b[y]-b[x]).slice(0,3).map(k=>low(qualities[k]())),down=[...asked].filter(k=>b[k]<-.5).sort((x,y)=>b[x]-b[y]).slice(0,2).map(k=>low(qualities[k]())),old=s?c.season-s.born:ageOf(l!,now(c))
 const picture=s&&!/^y\d/.test(s.key)?`<img alt="" src="./stable/stud-${s.key}.webp">`:pictureOf(l?.genes??s!.genes+' '+s!.shades,l?.face??'none',old)||`<span>${own?tr`He stands in your own yard.`:tr`Licensed this year or not long ago. There is no photograph of him yet.`}</span>`
 return `<article class="leaf sire paper"><figure class="print large">${picture}</figure><div class="who"><h3>${leaf.s.name}</h3><p class="line">${line(leaf.s.key)}</p><p class="line">${s?books[s.book].name:tr`Your own`}, ${age(old)}, ${m(s?.size??l!.size)}</p>${s?`<blockquote>${s.known}</blockquote><p class="but">${s.fault}</p>`:''}</div>
 <div class="passes"><p>${up.length?passes(and(up)):plain()}${down.length?' '+takes(and(down)):''}</p><small>${rests[sure]()}</small></div>
 ${tree(leaf.s.key,both)}
 <p class="folio"><b>${leaf.s.fee?money(leaf.s.fee):tr`No fee`}</b><span>${leaf.s.fee?tr`for this season, as often as it takes`:''}</span><i>${tr`${at+1} of ${list.length}`}</i></p></article>`
}
// Ink, a stroke for each thing: up, level, down.
const stroke=(n:number)=>`<svg class="stroke" viewBox="0 0 24 24" aria-hidden="true"><path d="${['M4 20C9 15 14 9 19 4M12 4.500c2.500-.3 5-.5 7-.5-.2 2.200-.6 4.500-1 7','M4 17C9 14 14 11 19 8M13 7c2-.1 4 .3 6 1-1 1.500-2 3-3.300 4.500','M4 12.500c5-.7 10-.6 16-.3','M4 8c5 3 10 6 15 9M19 11.500c.2 2 .2 4 0 5.500-2 .1-4-.2-6-.6','M4 4c5 5 10 11 15 16M19 13c.3 2.500.3 5 0 7-2.300.1-4.500-.2-7-.8'][n]}"/></svg>`
function slip(leaf:Leaf,no:string){
 const l=mare.life,{lacks:less,has}=lacks(l),b=leaf.g.by,tier=proof(leaf.g.sure),voice=tier<2?0:tier-1,due=dueOf(c.state!,mare.id)
 if(due)return covered(due.c.at,nameOf(due.c.sire,papers(c.state!,c.season)),!!due.lent,!!due.seen)
 // What she has and he would spoil is said too.
 const spoils=has.filter(k=>b[k]<-.4).slice(0,1),more=(['technique','strength','courage'] as Asked[]).filter(k=>!less.includes(k)&&!spoils.includes(k)).slice(0,Math.max(0,3-less.length-spoils.length)),rows=[...less,...more,...spoils].map(k=>`<li>${stroke(level(b[k]))}<b>${qualities[k]()}</b><span>${does[voice][level(b[k])]()}</span></li>`).join('')
 const e=expect(c,mare.id,leaf),one=e.beyond>0?Math.round(1/e.beyond):0,odds='odds' in leaf.o?Object.entries(leaf.o.odds as Partial<Record<Colour,number>>).filter(v=>v[1]>.03).sort((a,b)=>b[1]-a[1]).slice(0,4):[]
 const near=kin(c,mare.id,leaf.s),warn=[...near.filter(()=>leaf.o.risk.f>.03).map(k=>warns.kin(k.name,k.sire,k.dam)),...(leaf.o.risk.f>.0625?[leaf.o.risk.cost.says]:[]),...(leaf.o.risk.wffs||leaf.o.risk.frame?[warns.both()]:leaf.o.ask?[warns.untested(leaf.s.name)]:[])]
 return `<aside class="slip paper">${leaf.why?`<p class="why">${leaf.why}</p>`:''}<h4>${tr`What does he give her?`}</h4><ul class="gives">${rows}</ul>
 <h4>${tr`What may come out?`}</h4><p>${comes.range(e.low,e.high)} ${one&&one<41?comes.high(one):comes.none()}</p>
 ${odds.length?`<ul class="colours">${odds.map(([k,p])=>`<li><i style="background:linear-gradient(105deg,${hex(k as Colour)} 72%,${mane(k as Colour)} 73%)"></i>${colour(k)}<small>${share(p)}</small></li>`).join('')}</ul>`:`<p class="soft">${proofless()}</p>`}
 ${warn.map(w=>`<p class="warn">${w}</p>`).join('')}
 <div class="how">${no?`<p class="soft">${reason(no,mare.name)}</p>`:`<p class="soft">${chance(Math.round(leaf.o.chance*10))}</p>`}</div></aside>`
}
function covered(when:number,sire:string,lent:boolean,sure:boolean){
 const d=dates(when),year=Math.floor(d.foal/52)
 return `<aside class="slip paper months"><h4>${sure?tr`${mare.name} is in foal by ${sire}`:tr`${mare.name} has been to ${sire}`}</h4><ol>${sure?'':`<li>${steps.scan(month(d.scan))}</li>`}<li>${lent?steps.goes(month(d.stays)):steps.stays(month(d.stays))}</li><li>${steps.foal(month(d.foal))}</li><li>${steps.rides(year+3)}</li></ol><p class="soft">${tr`If it does not take, she comes into season again in three weeks, and the fee is paid already.`}</p></aside>`
}
function empty(){
 ui.innerHTML=`<div class="cover stud"><section class="opened leather"><header><h2 class="foil">${tr`Stud book`}</h2></header><div class="pages none"><article class="leaf paper"><h3>${tr`You have no mare.`}</h3><p>${tr`A stallion can wait. Buy a mare of four or more, or keep a filly, and this book begins to mean something.`}</p></article></div><footer><button class="crumb" data-act="back" data-first><i>${legend.back}</i>${tr`Back`}</button></footer></section></div>`
}
const sorts:[Sorted,()=>string][]=[['needs',()=>tr`For what she lacks`],['jump',()=>tr`For the jump`],['fee',()=>tr`By fee`]]
function render(){
 if(!mare){empty();return}
 const leaf=list[at],no=mayCover(c,mare.id),both=kin(c,mare.id,leaf.s).map(k=>k.name),price=costOf(c,mare.id,leaf.s,road,lent),due=dueOf(c.state!,mare.id),poor=c.cash<price
 ui.innerHTML=`<div class="cover stud"><section class="opened leather"><header><h2 class="foil">${tr`Stud book`}</h2>${all.length>1?`<div class="picks" role="group" aria-label="${tr`Mare`}">${all.map((q,i)=>`<button data-act="stud-mare${i}" aria-pressed="${i===who}">${q.name}</button>`).join('')}</div>`:''}<div class="picks" role="group" aria-label="${tr`Order`}">${sorts.map(([k,name],i)=>`<button data-act="stud-sort${i}" aria-pressed="${by===k}">${name()}</button>`).join('')}</div></header>
 <div class="pages">${marePage(both)}${slip(leaf,no)}${stallionPage(leaf,both)}</div>
 <footer><button class="turn" data-act="stud-prev" aria-label="${tr`Page back`}">‹</button><button class="turn" data-act="stud-next" aria-label="${tr`Next page`}"${due||no?' data-first':''}>›</button>
 ${due||no?'':`<div class="picks roads" role="group" aria-label="${tr`How`}">${leaf.s.ways.map(w=>`<button data-act="stud-road-${w}" aria-pressed="${road===w}">${roads[w]()}</button>`).join('')}<button data-act="stud-lent" aria-pressed="${lent}">${tr`Another mare carries it`}</button></div><button class="primary" data-act="stud-cover" data-first${poor?' disabled':''}><b>${tr`Cover her`}</b> <em>${money(price)}</em></button>`}
 <button class="crumb" data-act="back"><i>${legend.back}</i>${tr`Back`}</button></footer></section></div>`
 announce(tr`${leaf.s.name}, ${at+1} of ${list.length}`)
}

// --- Turning pages --------------------------------------------------------------------
const again=(act:string)=>take(q<HTMLElement>(`[data-act="${act}"]`)??q<HTMLElement>('[data-first]'),false)
function turn(n:number,act?:string){
 if(!mare)return
 const held=act??(document.activeElement as HTMLElement|null)?.dataset?.act??''
 at=(at+n+list.length)%list.length;settle();sound('paper');render();q('.sire')?.classList.add(n>0?'on':'over');q('.slip')?.classList.add('laid');if(held)again(held)
}
ui.addEventListener('keydown',e=>{if(app.screen!=='yard-stud'||app.photo||!mare)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();e.stopPropagation();app.byHand=true;turn(e.key==='ArrowRight'?1:-1)}})
let pass:typeof input.action|undefined
const mine:typeof input.action=a=>{
 if(app.screen==='yard-stud'&&mare){if(a==='go-left'||a==='tab-prev'){turn(-1);return}if(a==='go-right'||a==='tab-next'){turn(1);return}}
 pass!(a)
}
onScreen('yard-stud',{open:()=>openStud(mare?.id),frame(){if(input.action!==mine){pass=input.action;input.action=mine}}})
way({act:'yard-stud',name:()=>tr`Stud book`,order:3})
on('yard-stud',()=>openStud(app.screen==='yard'?front.horse?.id:undefined))
on('yard-stud*',id=>openStud(id))
on('stud-prev',()=>turn(-1,'stud-prev'));on('stud-next',()=>turn(1,'stud-next'))
on('stud-mare*',i=>{who=i;read();sound('paper');render();again('stud-mare'+i)})
on('stud-sort*',i=>{by=sorts[i][0];key='';read();sound('paper');render();again('stud-sort'+i)})
on('stud-road-*',(_,a)=>{road=a.slice(10) as Way;sound('press');render();again(a)})
on('stud-lent',()=>{lent=!lent;sound('press');render();again('stud-lent')})
on('stud-test',()=>{const no=test(c,mare.id);if(no){toast(reason(no,mare.name));return}persist();sound('paper');const k=key;list=leaves(c,mare.id,by);at=Math.max(0,list.findIndex(l=>l.s.key===k));render();again('stud-next')})
on('stud-cover',()=>{const no=coverMare(c,mare.id,key,road,lent);if(no){toast(reason(no,mare.name));return}persist();lent=false;all=mares(c);mare=all[who];sound('paper');render();q('.slip')?.classList.add('laid');again('back')})
