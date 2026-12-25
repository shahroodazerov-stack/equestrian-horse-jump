// The question a career begins with, and the one that comes when the first answer has come
// true: what is this for? She asks it from one half of the window, and the other holds three pictures, each with the words one
// says to the trainer and one sentence for somebody who has never heard of the place, the
// height or the man. What is chosen fills the window, and she answers.
//
//   const wish=theWish({life,memory,page,asked,answer})
//   wish.asks(then)   true if she has just asked it, and `then` comes after the answer
//   wish.act(a)       true if the button was one of its own
//
// The words between quotation marks are those of the scene (content/story/en/hanneke.ts).
import {tr} from '../../../content/text'
import {people} from '../../../content/story/people'
import type {Line} from '../../../content/story/text'
import {primary} from '../../app/format'
import type * as K from '../../career'
import {lastSeen} from '../../interface/taken'
import {sound} from '../../interface/sound'
import {announce,ui} from '../../ui'
import type {Memory} from '../facts'
import {all,urlOf} from '../photos/store'
import {value} from '../photos/moments'
import {cards,type Card} from './cards'
import './wish.css'

export type Asked={scene:string,lines:Line[],answers:{say:string,reply:Line[]}[]}
type Host={life():K.Career,memory():Memory,page(name:string,back?:string):void,
 // The scene that was drawn last, as long as nobody has answered it, and the answer to it.
 asked():Asked|undefined,answer(n:number):void}
const clean=(s:string)=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;'),text=(l:Line)=>typeof l==='string'?l:l.see
// His own horse, if anybody has taken a picture of it yet.
function own(c:K.Career,h:K.Horse):string|undefined{
 const p=all(c).filter(p=>p.h===h.id&&urlOf(p)&&!['rail','stop','fall'].includes(p.shot.kind)).sort((a,b)=>value(b.shot,b.pos)-value(a.shot,a.pos))[0]
 return (p&&urlOf(p))??lastSeen([h.name])
}
export function theWish(h:Host){
 let now:{then:()=>void,q:Asked,list:Card[],said?:number}|undefined
 function show(){
  const w=now!,said=w.said,n=said===undefined?'':w.q.answers[said].reply.map(text).join(' ')
  h.page('career',said===undefined?'home':'c-wishon')
  ui.innerHTML=`<div class="wish${said===undefined?'':' said'}"><header><img alt="" src="./people/hanneke-${said===undefined?'rest':'warm'}.webp"><div><h1>${clean(said===undefined?w.q.lines.map(text).join(' '):n)}</h1><p>${people.hanneke.name}, ${tr`your trainer`}</p></div></header>
  <div class="three">${w.list.map((k,i)=>said!==undefined&&said!==i?'':`<button data-act="${said===undefined?'c-wish'+i:'c-wishon'}"${i||said!==undefined?'':' data-first'}${said===undefined?'':' tabindex="-1"'}><img alt="" src="${k.src}" style="object-position:${k.x}% 30%"><span><b>${clean(w.q.answers[i].say)}</b><i>${clean(k.tell)}</i></span></button>`).join('')}</div>${said===undefined?'':`<footer>${primary('c-wishon',tr`Next`)}</footer>`}</div>`
  announce(said===undefined?w.q.lines.map(text).join(' '):n)
  ui.querySelector<HTMLElement>(said===undefined?'.wish [data-first]':'.wish .primary')?.focus({preventScroll:true})
 }
 return {
  asks(then:()=>void):boolean{
   const q=h.asked();if(!q||q.scene!=='dream'&&q.scene!=='dreamnext')return false
   const list=cards(h.life(),h.memory(),q.scene,own);if(q.answers.length!==list.length)return false
   now={then,q,list};show();return true
  },
  act(a:string):boolean{
   if(!now||!a.startsWith('c-wish'))return false
   if(!ui.querySelector('.wish')){now=undefined;return false}
   if(a==='c-wishon'){const {then}=now;now=undefined;then()}
   else{const n=Number(a.slice(6));if(now.said===undefined&&now.q.answers[n]){now.said=n;h.answer(n);sound('page');show()}}
   return true
  }
 }
}
