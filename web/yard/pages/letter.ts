// A letter, pinned to the board of the tack room beside the older ones.
import './letter.css'
import {say,tr} from '../../../content/text'
import {page as words} from '../../../content/yard/letters'
import {monthOf} from '../../../content/season-plan'
import {on} from '../../app/actions'
import {persist} from '../../app/apply'
import {page} from '../../app/flow'
import {onScreen,screenOf} from '../../app/screens'
import {app} from '../../app/state'
import {take} from '../../focus'
import {sound} from '../../interface/sound'
import {announce,legend,ui} from '../../ui'
import {clamp,seasonOf,weekOf} from '../life'
import {letters,unread,type Written} from '../letters'
import {way} from './ways'

let from='yard',all:Written[]=[],at=0
const date=(w:Written)=>monthOf(clamp(weekOf(w.at),3,49))+', '+words.season(seasonOf(w.at))
export function openLetters(){
 const c=app.disk.career;if(!c?.state)return
 if(app.screen!=='yard-letters')from=app.screen
 all=letters(c);at=Math.max(0,all.findIndex(l=>!l.letter[4]));page('yard-letters','letters-out');render()
}
// One of the hands is called like a button of the interface, which lies in a row.
// A sheet stands in lines whatever it is called.
function render(){
 const w=all[at]
 if(w&&!w.letter[4]){w.letter[4]=1;persist()}
 ui.innerHTML=`<div class="cover post"><header><h2>${words.list()}</h2></header>${w?`<div class="pinned">${all.length>1?`<nav class="older" aria-label="${words.list()}">${all.slice(0,9).map((l,i)=>`<button class="envelope" data-act="letter-at${i}" aria-pressed="${i===at}"><b>${l.name}</b><small>${date(l)}</small></button>`).join('')}</nav>`:''}
 <article class="sheet_ ${w.hand}" style="display:block"><p class="head"><span>${say(w.where)}</span><span>${date(w)}</span></p>${w.lines.map(l=>`<p>${l}</p>`).join('')}<p class="ends">${say(w.ends)}</p><p class="who">${w.who}</p></article></div>`:`<article class="sheet_ plain_"><p>${words.none()}</p></article>`}<footer><button class="crumb" data-act="back" data-first><i>${legend.back}</i>${tr`Back`}</button></footer></div>`
 announce(w?[...w.lines,w.who].join(' '):words.none())
}
onScreen('yard-letters',{open:openLetters})
onScreen('letters-out',{open(){const s=screenOf(from);if(s?.open&&from!=='yard-letters')s.open();else screenOf('yard')!.open!()}})
const waits=()=>app.disk?.career?.state?unread(app.disk.career):undefined
way({act:'yard-letters',name:()=>{const w=waits();return w?words.way(w.name):words.list()},order:5,when:()=>!!app.disk?.career?.state&&letters(app.disk.career).length>0,lit:()=>!!waits()})
on('yard-letters',()=>{sound('paper');openLetters()})
on('letter-at*',i=>{at=i;sound('paper');render();take(ui.querySelector<HTMLElement>(`[data-act=letter-at${i}]`),false)})
