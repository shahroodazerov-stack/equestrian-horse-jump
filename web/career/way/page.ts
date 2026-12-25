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
import {primary} from '../../app/format'
import {app} from '../../app/state'
import * as K from '../../career'
import {horseAt} from '../../interface/pictures'
import {sound} from '../../interface/sound'
import {announce,btn,ui} from '../../ui'
import type {Memory} from '../facts'
import type {Leaf} from '../album/choose'
import {all,keep,urlOf} from '../photos/store'
import {due,leaves,shown,ways,type Way} from './rules'
import {dated,heading,promised,told,took} from './words'
import './way.css'

type Host={life():K.Career,memory():Memory,page(name:string,back?:string):void,store():void}
type Frame={src:string,at:number,big:string,small:string,when:string,long:number}
const clean=(s:string)=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;')
const still=()=>app.cfg.reduced||matchMedia('(prefers-reduced-motion:reduce)').matches
// Milliseconds: long enough to read what stands there once, and no longer.
const read=(t:string)=>1900+Math.min(3400,t.length*42)
const ground=(d:Leaf)=>d.place?places[d.place].land?'land-'+places[d.place].land:String(places[d.place].site):'12'

export function theWay(h:Host){
 let now:{w:Way,frames:Frame[],i:number,then:()=>void}|undefined,timer=0
 const frame=(m:Memory,d:Leaf):Frame=>{
  const own=d.print&&urlOf(d.print),g=ground(d),[big,small]=told(m,d)
  return {src:own||`./venues/${g}.webp`,at:own?.5:horseAt(g),big,small,when:dated(d.at,(d.round??d.result)?.day),long:read(big+small)}
 }
 function filmOf(w:Way):Frame[]{
  const m=h.memory(),every=leaves(m,w,all(h.life()).filter(p=>urlOf(p))),own=every.filter(d=>d.print)
  // The photograph of a place shows somebody else on it. With enough of their own the others stay out.
  const l=own.length>2?every.filter((d,i)=>d.print||i===every.length-1):every,out=l.map(d=>frame(m,d)),words=promised(m,w),end=l.at(-1);if(!out.length)return out
  // What was said stands alone, before there is any picture.
  if(words)out.unshift({src:'',at:.5,big:`“${words}”`,small:tr`You to Hanneke`,when:dated(w.said!.at),long:read(words)+1400})
  // The day itself has no words but the place. They come with the last press, under the same picture.
  const day=out.at(-1)!;day.big=end?.place?places[end.place].city:'';day.small='';day.long=2600
  out.push({...day});return out
 }
 const imgOf=(f:Frame,i:number)=>!f.src?'':`<img alt="" class="${i%2?'out':''}" style="--long:${i>=now!.frames.length-2?9000:f.long+900}ms;object-position:${Math.round(f.at*100)}% 40%" src="${f.src}">`
 function show(){
  clearTimeout(timer);const q=now!,f=q.frames[q.i],last=q.i===q.frames.length-1,m=h.memory(),root=ui.querySelector<HTMLElement>('.way')
  const [weeks,sum,horses]=last?took(m,q.w):['','',''],text=last?[heading(m,q.w),weeks+'. '+sum+'.',horses]:[f.big,f.small]
  const strip=last?`<div><b>${clean(text[0])}</b><span>${clean(text[1])}</span><span>${clean(horses)}</span></div><div class="actions">${primary('c-wayon',tr`Next`)}${btn('c-wayagain',tr`Watch again`)}</div>`
   :`<div><b>${clean(f.big)}</b><span>${clean(f.small)}</span></div><time>${clean(f.when)}</time>`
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
