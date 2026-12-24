// The stud book: one stallion after another looks at you over his door. His name,
// where he comes from, what he costs, and the three things that he would pass on
// to this mare. Left and right go on to the next box.
import '../yard.css'
import './stud.css'
import {tr} from '../../../content/text'
import {prices,reason} from '../../../content/yard/breeding'
import {forMare,useHim} from '../../../content/yard/board'
import {age,asked,colour,comes,does,qualities,roads,share,status,steps,warns,type Asked} from '../../../content/yard/studbook'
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
import type {Career} from '../../career'
import type {Way} from '../foal'
import type {Colour} from '../genes'
import {ageOf} from '../life'
import {keyOf,nameOf,parentsOf} from '../pedigree'
import {costOf,coverMare,dueOf,find,now,papers,sheet,test,type Anyone} from '../shelf'
import {carrierOf,dates,expect,kin,lacks,leaves,level,mares,mayCover,month,type Leaf,type Sorted} from '../studbook'
import {dressed,front} from './stalls'
import {guestOf} from './stallion'
import {way} from './ways'
import {frame as barn,stand} from './yard'

// `how` is the row after "Use him": which way, and whether another mare carries.
let c:Career,from='home',all:Anyone[]=[],who=0,mare:Anyone,list:Leaf[]=[],at=0,by:Sorted='needs',road:Way='natural',lent=false,key='',how=false,blood=false
const q=<T extends Element=HTMLElement>(s:string)=>ui.querySelector<T>('.stud '+s)

// --- Coming and going -------------------------------------------------------------
export function openStud(id?:number){
 c=app.disk.career!;if(!c?.state)return
 if(app.screen!=='yard-stud')from=app.screen
 all=mares(c);const i=all.findIndex(m=>m.id===id);who=i>=0?i:Math.min(who,Math.max(0,all.length-1));how=blood=false
 page('yard-stud',from);read();render();if(mare)step('right');else stand({frame:'stud'},front.horse)
}
function read(){mare=all[who];if(!mare)return;list=leaves(c,mare.id,by);const i=list.findIndex(l=>l.s.key===key);at=Math.max(0,i);settle()}
function settle(){const l=list[at];key=l.s.key;if(!l.s.ways.includes(road))road=l.s.ways[0]}
// The next box. A stallion of your own is one of the horses you know.
function step(way:'left'|'right'){
 stand({frame:'stud',guest:()=>{
  const l=list[at],s=l.s.stallion;if(s)return guestOf(s,yearsOf(l),line(l.s.key))
  const q=find(c.state!,l.s.own!,now(c))!,h=c.state!.horses.find(h=>h.id===l.s.own)
  return guestOf({key:l.s.key,name:q.name,book:'',genes:q.life.genes,shades:'',nature:q.life.nature} as never,yearsOf(l),line(l.s.key),h?dressed(h):{face:q.life.face,legs:q.life.legs} as never)
 }},undefined,way)
}
const yearsOf=(l:Leaf)=>l.s.stallion?c.season-l.s.stallion.born:ageOf(find(c.state!,l.s.own!,now(c))!.life,now(c))

// --- What stands on the picture ----------------------------------------------------
const m=(cm:number)=>(cm/100).toFixed(2)+' m'
const line=(k:string)=>{const own=papers(c.state!,c.season),[s,d]=parentsOf(k,own),a=nameOf(s,own),b=nameOf(d,own);return a?b?tr`by ${a} out of ${b}`:tr`by ${a}`:tr`papers lost`}
// What she lacks comes first, and one thing that she has and he would spoil.
function passesOn(leaf:Leaf){
 const {lacks:less,has}=lacks(mare.life),b=leaf.g.by,spoils=has.filter(k=>b[k]<-.4).slice(0,1),more=(['technique','strength','courage',...asked] as Asked[]).filter(k=>!less.includes(k)&&!spoils.includes(k))
 return [...[...less,...more].slice(0,3-spoils.length),...spoils].map(k=>{const n=level(b[k]);return `<li${n>2?' class="down"':n===2?' class="same"':''}><b>${qualities[k]()}</b><span>${does[n]()}</span></li>`}).join('')
}
// What she has already, a relative on both sides, a gene that kills: one line.
function warning(leaf:Leaf):string{
 const near=kin(c,mare.id,leaf.s)[0]
 return leaf.o.risk.wffs||leaf.o.risk.frame?warns.both():leaf.o.ask?warns.untested(leaf.s.name):near&&leaf.o.risk.f>.03?warns.kin(near.name,near.sire,near.dam):leaf.why??''
}
function whyNot(no:string){
 const due=dueOf(c.state!,mare.id);if(!due)return no?reason(no,mare.name):''
 const d=dates(due.c.at),sire=nameOf(due.c.sire,papers(c.state!,c.season));return (due.seen?tr`In foal by ${sire}`:tr`Covered by ${sire}`)+'. '+(due.seen?steps.foal(month(d.foal)):steps.scan(month(d.scan)))
}
const pairs=()=>`<nav class="names" aria-label="${tr`Mare`}">${all.map((q,i)=>`<button data-act="stud-mare${i}" aria-pressed="${i===who}">${all.length>1?q.name:forMare(q.name)}</button>`).join('')}</nav>`
function match(leaf:Leaf){
 const e=expect(c,mare.id,leaf),warn=warning(leaf)
 return `<section class="passes">${all.length>1?pairs():`<h2>${forMare(mare.name)}</h2>`}<ul>${passesOn(leaf)}</ul><p>${comes.range(e.low,e.high)}</p>${warn?`<p class="warn">${warn}</p>`:''}</section>`
}
// Three generations, his on the left and hers beside them, and what the
// laboratory knows. A name that stands on both sides is underlined.
function pedigree(leaf:Leaf){
 const own=papers(c.state!,c.season),both=kin(c,mare.id,leaf.s).map(k=>k.name),name=(k:string)=>{const n=nameOf(k,own);return n?both.includes(n)?`<u>${n}</u>`:n:''}
 const tree=(who:string,k:string)=>`<div class="tree"><h2>${who}</h2>${parentsOf(k,own).map(p=>name(p)&&`<p><b>${name(p)}</b> ${parentsOf(p,own).map(name).filter(Boolean).join(', ')}</p>`).join('')}</div>`
 const odds='odds' in leaf.o?Object.entries(leaf.o.odds as Partial<Record<Colour,number>>).filter(v=>v[1]>.03).sort((a,b)=>b[1]-a[1]).slice(0,4):[],l=leaf.s.stallion,tested=leaf.s.own?sheet(c.state!,leaf.s.own,now(c)):undefined
 return `<section class="passes blood">${tree(leaf.s.name,leaf.s.key)}${tree(mare.name,keyOf(mare.id))}<p>${l?carrierOf(l.genes+' '+l.shades):tested?carrierOf(find(c.state!,leaf.s.own!,now(c))!.life.genes):status.open()}${odds.length?'. '+odds.map(([k,p])=>`${colour(k)} ${share(p)}`).join(', '):''}</p></section>`
}
const sorts:[Sorted,()=>string][]=[['needs',()=>tr`Best match`],['jump',()=>tr`Jump`],['fee',()=>tr`Fee`]]
const word=(act:string,name:string,more='')=>`<button class="secondary" data-act="${act}"${more}>${name}</button>`
function rowOf(leaf:Leaf,no:string){
 if(how)return `<button class="primary" data-act="stud-cover" data-first>${tr`Cover`}</button>${leaf.s.ways.map(w=>word('stud-road-'+w,roads[w](),` aria-pressed="${road===w}"`)).join('')}${word('stud-lent',tr`Embryo transfer`,` aria-pressed="${lent}"`)}`
 return `${no?`<button class="primary" data-act="stud-next" data-first>${tr`Next`}</button>`:`<button class="primary" data-act="stud-use" data-first>${useHim()}</button>`}${sorts.map(([k,name],i)=>word('stud-sort'+i,name(),` aria-pressed="${by===k}"`)).join('')}${sheet(c.state!,mare.id,now(c))?'':word('stud-test',tr`Test colour`+` ${money(prices.lab)}`)}${word('stud-blood',tr`Pedigree`,` aria-pressed="${blood}"`)}`
}
const back=()=>`<div class="legend"><span class="turns"${how?' hidden':''}><button data-act="stud-prev" tabindex="-1" aria-label="${tr`Previous`}"><kbd>←</kbd></button><button data-act="stud-next" tabindex="-1" aria-label="${tr`Next`}"><kbd>→</kbd></button></span><button class="crumb" data-act="back"><i>${legend.back}</i>${tr`Back`}</button></div>`
function empty(){
 ui.innerHTML=`<div class="cover stage panel yard stud"><header><div><h1>${tr`Stud book`}</h1><p>${tr`A mare has to be four or older.`}</p></div></header><footer class="bar"><div class="legend"><button class="crumb" data-act="back" data-first><i>${legend.back}</i>${tr`Back`}</button></div></footer></div>`
}
function render(){
 app.backPage=how?'stud-front':from
 if(!mare){empty();return}
 const leaf=list[at],s=leaf.s.stallion,no=mayCover(c,mare.id),price=how?costOf(c,mare.id,leaf.s,road,lent):leaf.s.fee,poor=how&&c.cash<price,size=s?.size??find(c.state!,leaf.s.own!,now(c))!.life.size,stop=poor?reason('money',mare.name):whyNot(no)
 ui.innerHTML=`<div class="cover stage panel yard stud"><header><div><h1 style="--n:${leaf.s.name.length}">${leaf.s.name}</h1><p>${line(leaf.s.key)}, ${age(yearsOf(leaf))}, ${m(size)}</p></div><section class="number"><strong>${price?money(price):tr`No fee`}</strong><small>${tr`${at+1} of ${list.length}`}</small></section></header>
 <div class="floor">${blood?pedigree(leaf):match(leaf)}${stop?`<p class="whynot">${stop}</p>`:''}<footer class="bar"><div class="actions">${rowOf(leaf,no)}</div>${back()}</footer></div></div>`
 announce([leaf.s.name,line(leaf.s.key),price?money(price):tr`No fee`,tr`${at+1} of ${list.length}`].join(', '))
}

// --- Walking along the boxes ------------------------------------------------------------
const again=(act:string)=>take(q<HTMLElement>(`[data-act="${act}"]`)??q<HTMLElement>('[data-first]'),false)
function turn(n:number){
 if(!mare||how)return
 const held=current()?.dataset.act??'';at=(at+n+list.length)%list.length;settle();sound('slide');render();step(n>0?'right':'left')
 again(held)
}
// Left and right go to the next stallion as long as the board lies on the main
// word. Down goes on to the others in the row, and there they go along the row.
function steer(way:string):boolean{
 if(!mare||how)return false
 const main=current()?.matches('.primary')??true
 if(main&&(way==='left'||way==='right')){app.byHand=true;turn(way==='right'?1:-1);return true}
 if(main&&way==='down'){app.byHand=true;take(q<HTMLElement>('.actions .secondary'),false);return true}
 return false
}
ui.addEventListener('keydown',e=>{if(app.screen==='yard-stud'&&!app.photo&&e.key.startsWith('Arrow')&&steer(e.key.slice(5).toLowerCase())){e.preventDefault();e.stopPropagation()}})
// A finger that is drawn over the picture.
let held:{x:number,y:number}|undefined
addEventListener('pointerdown',e=>{held=app.screen==='yard-stud'&&!(e.target as HTMLElement).closest?.('button')?{x:e.clientX,y:e.clientY}:undefined})
addEventListener('pointerup',e=>{if(!held||app.screen!=='yard-stud')return;const x=e.clientX-held.x,y=e.clientY-held.y;held=undefined;if(Math.abs(x)>44&&Math.abs(x)>1.6*Math.abs(y))turn(x<0?1:-1)})
let pass:typeof input.action|undefined
const mine:typeof input.action=a=>{
 if(app.screen==='yard-stud'&&mare){if(a==='tab-prev'||a==='tab-next'){turn(a==='tab-next'?1:-1);return}if(a.startsWith('go-')&&steer(a.slice(3)))return}
 pass!(a)
}
onScreen('yard-stud',{open:()=>openStud(mare?.id),frame(t,dt){barn(t,dt);if(input.action!==mine){pass=input.action;input.action=mine}}})
onScreen('stud-front',{open(){how=lent=false;render();again('stud-use')}})
way({act:'yard-stud',name:()=>tr`Stud book`,order:3})
on('yard-stud',()=>openStud(app.screen==='yard'?front.horse?.id:undefined))
on('yard-stud*',id=>openStud(id))
on('stud-prev',()=>turn(-1));on('stud-next',()=>turn(1))
on('stud-mare*',i=>{who=i;const had=key;read();sound('press');render();if(key!==had)step('right');again('stud-mare'+i)})
on('stud-sort*',i=>{by=sorts[i][0];const had=key;key='';read();sound('press');render();if(key!==had)step('right');again('stud-sort'+i)})
on('stud-road-*',(_,a)=>{road=a.slice(10) as Way;sound('press');render();again(a)})
on('stud-lent',()=>{lent=!lent;sound('press');render();again('stud-lent')})
on('stud-blood',()=>{blood=!blood;sound('press');render();again('stud-blood')})
on('stud-use',()=>{how=true;sound('press');render();again('stud-cover')})
on('stud-test',()=>{const no=test(c,mare.id);if(no){toast(reason(no,mare.name));return}persist();sound('press');list=leaves(c,mare.id,by);at=Math.max(0,list.findIndex(l=>l.s.key===key));blood=true;render();again('stud-blood')})
on('stud-cover',()=>{const no=coverMare(c,mare.id,key,road,lent);if(no==='money')return
 if(no){toast(reason(no,mare.name));return}
 persist();how=lent=false;all=mares(c);mare=all[who];sound('press');render();again('back')})
