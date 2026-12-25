// The way there as a film of the player's own photographs: what was said that day, the first
// start, the days that counted, one that went wrong, and the day it came true. A press goes
// to the next picture, and it stops on the last one, with what it took in numbers.
//
//   const way=theWay({life,memory,page,store})
//   way.due(then)        true if something has come true and nobody has shown it yet
//   way.again(id,then)   the same film from the list on the calendar
//   way.act(a)           true if the button was one of its own
import {tr} from '../../../content/text'
import {places} from '../../../content/season-plan'
import {people} from '../../../content/story/people'
import {primary} from '../../app/format'
import {app} from '../../app/state'
import * as K from '../../career'
import {horseAt} from '../../interface/pictures'
import {sound} from '../../interface/sound'
import {seenAt} from '../../interface/taken'
import {announce,btn,ui} from '../../ui'
import type {Memory} from '../facts'
import type {Leaf} from '../album/choose'
import {rounds} from '../memory'
import {value} from '../photos/moments'
import {all,keep,urlOf} from '../photos/store'
import {due,leaves,shown,voices,ways,type Way} from './rules'
import {dated,heading,instead,promised,told,took} from './words'
import './way.css'

type Host={life():K.Career,memory():Memory,page(name:string,back?:string):void,store():void}
type Frame={src:string,at:number,big:string,small:string,when:string,long:number,said?:string,who?:string}
const clean=(s:string)=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;')
const still=()=>app.cfg.reduced||matchMedia('(prefers-reduced-motion:reduce)').matches
// Milliseconds: long enough to read what stands there once, and no longer.
const read=(t:string)=>1900+Math.min(3400,t.length*42)
const ground=(d:Leaf)=>d.place?places[d.place].land?'land-'+places[d.place].land:String(places[d.place].site):'12'

export function theWay(h:Host){
 let now:{w:Way,frames:Frame[],i:number,then:()=>void}|undefined,timer=0
 // `bare`: without a picture of its own it stands in the dark, as what was said does.
 const frame=(m:Memory,d:Leaf,said='',who='',bare=false):Frame=>{
  const own=d.print&&urlOf(d.print),g=ground(d),[big,small]=told(m,d)
  return {src:own||(bare?'':`./venues/${g}.webp`),at:own?.5:horseAt(g),big,small,said,who,when:dated(d.at,(d.round??d.result)?.day),long:read(big+small+said)}
 }
 // Both of them after it: the picture from the prize-giving of that day. It is overwritten when he
 // comes there again with the same horse, and then it is another day.
 const after=(m:Memory,w:Way)=>{
  const q=w.h===undefined?undefined:m.horses[w.h];if(!q||!w.place||rounds(m,{h:w.h}).some(r=>r.place===w.place&&r.at>w.to))return
  return seenAt('pair',String(places[w.place].land?'land-'+places[w.place].land:places[w.place].site),q.name)
 }
 function filmOf(w:Way):Frame[]{
  const m=h.memory(),every=leaves(m,w,all(h.life()).filter(p=>urlOf(p))),own=every.filter(d=>d.print),enough=own.length>2
  // The photograph of a place shows somebody else on it. With enough of their own the others stay out.
  // What went wrong is told all the same, in words alone.
  const dark=(d:Leaf)=>enough&&!d.print&&['cost','out','fell'].includes(d.key),l=enough?every.filter((d,i)=>d.print||dark(d)||i===every.length-1):every,heard=voices(m,l),out=l.map(d=>{const v=heard.get(d);return frame(m,d,v?`“${v.say}”`:'',v?people[v.who].name.split(' ')[0]:'',dark(d))}),words=promised(m,w),end=l.at(-1);if(!out.length)return out
  // Another horse did it than the one that was promised: that is said, before the day itself.
  const not=instead(m,w)
  if(not){
   const best=all(h.life()).filter(p=>p.h===not.h&&urlOf(p)&&!every.some(d=>d.print===p)&&!['rail','stop','fall'].includes(p.shot.kind)).sort((a,b)=>value(b.shot,b.pos)-value(a.shot,a.pos))[0]
   out.splice(-1,0,{src:best?urlOf(best):'',at:.5,big:not.big,small:not.small,when:dated(not.at),long:read(not.big+not.small)+900})
  }
  // What was said stands alone, before there is any picture.
  if(words)out.unshift({src:'',at:.5,big:`“${words}”`,small:tr`You to Hanneke`,when:dated(w.said!.at),long:read(words)+1400})
  // The day itself has no words but the place. They come with the last press, under the same picture.
  const day=out.at(-1)!;day.big=end?.place?places[end.place].city:'';day.small=day.said='';day.long=2600
  out.push({...day,src:after(m,w)??day.src});return out
 }
 const imgOf=(f:Frame,i:number)=>!f.src?'':`<img alt="" class="${i%2?'out':''}" style="--long:${i>=now!.frames.length-2?9000:f.long+900}ms;object-position:${Math.round(f.at*100)}% 30%" src="${f.src}">`
 function show(){
  clearTimeout(timer);const q=now!,f=q.frames[q.i],last=q.i===q.frames.length-1,m=h.memory(),root=ui.querySelector<HTMLElement>('.way')
  const [weeks,sum,horses]=last?took(m,q.w):['','',''],text=last?[heading(m,q.w),weeks+'. '+sum+'.',horses]:[f.big,f.small,f.said??'']
  const strip=last?`<div><b>${clean(text[0])}</b><span>${clean(text[1])}</span><span>${clean(horses)}</span></div><div class="actions">${primary('c-wayon',tr`Next`)}${btn('c-wayagain',tr`Watch again`)}</div>`
   :`<div><b>${clean(f.big)}</b><span>${clean(f.small)}</span>${f.said?`<q>${clean(f.said)}<i>${clean(f.who??'')}</i></q>`:''}</div><time>${clean(f.when)}</time>`
  const film=root?.querySelector<HTMLElement>('.film')
  const kind='way'+(f.src?'':' words')+(last?' end':'')
  // The last picture stays where it is, and only what stands under it changes.
  if(root&&film){root.className=kind;if(q.frames[q.i-1]?.src!==f.src)film.innerHTML=imgOf(f,q.i);root.querySelector('.strip')!.innerHTML=strip;if(last)root.querySelector('.all')?.remove()}
  else ui.innerHTML=`<div class="${kind}"><div class="film">${imgOf(f,q.i)}</div><div class="strip">${strip}</div>${last?'':btn('c-wayon',tr`Next`,'all')}</div>`
  sound('paper');announce([f.when,...text].filter(Boolean).join('. '))
  if(last)ui.querySelector<HTMLElement>('.way .primary')?.focus({preventScroll:true})
  // Whoever wants no movement turns the pictures by hand.
  else{const next=q.frames[q.i+1].src;if(next)new Image().src=next;if(!still())timer=window.setTimeout(()=>{if(now===q&&ui.querySelector('.way')){q.i++;show()}},f.long)}
 }
 function open(w:Way,then:()=>void):boolean{
  const frames=filmOf(w);if(frames.length<4)return false
  now={w,frames,i:0,then};h.page('career','c-wayoff');ui.innerHTML='';show();return true
 }
 function leave(){const q=now;now=undefined;clearTimeout(timer);q?.then()}
 return {
  due(then:()=>void):boolean{
   const y=h.life().state!,m=h.memory(),w=due(y,m,K.now(h.life()));if(!w)return false
   // The picture of the day stays in the drawer, whatever else is taken out on Monday.
   const p=leaves(m,w,all(h.life()).filter(p=>urlOf(p))).at(-1)?.print;if(p&&!p.kept)keep(p.id,{held:1})
   shown(y,m);h.store();return open(w,then)
  },
  again(id:string,then:()=>void):boolean{const w=ways(h.memory()).find(q=>q.id===id);return !!w&&open(w,then)},
  act(a:string):boolean{
   if(!now||!a.startsWith('c-way'))return false
   if(!ui.querySelector('.way')){now=undefined;clearTimeout(timer);return false}
   if(a==='c-wayon'){if(now.i<now.frames.length-1){now.i++;show()}else leave()}
   else if(a==='c-wayagain'){now.i=0;ui.innerHTML='';show()}
   else leave()
   return true
  }
 }
}
