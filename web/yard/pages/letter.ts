// The letters of the people who have one of your horses now. The name of that
// horse is the page, and what they write stands under it, one letter at a time.
import '../yard.css'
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
import {front} from './stalls'
import {frame,stand} from './yard'

let from='yard',all:Written[]=[],at=0
const date=(w:Written)=>monthOf(clamp(weekOf(w.at),3,49))+', '+words.season(seasonOf(w.at))
export function openLetters(){
 const c=app.disk.career;if(!c?.state)return
 if(app.screen!=='yard-letters')from=app.screen
 all=letters(c);at=Math.max(0,all.findIndex(l=>!l.letter[4]));page('yard-letters','letters-out');render();stand({frame:'stud'},front.horse)
}
function render(){
 const w=all[at],title=w?.name??words.list()
 if(w&&!w.letter[4]){w.letter[4]=1;persist()}
 ui.innerHTML=`<div class="cover stage panel yard post"><header><div><h1 style="--n:${title.length}">${title}</h1><p>${w?`${w.who}, ${say(w.where)}. ${date(w)}`:words.none()}</p></div></header>
 <div class="floor">${w?`<div class="wrote" role="status">${w.lines.map(l=>`<p>${l}</p>`).join('')}</div>`:''}<footer class="bar"><div class="actions">${all.length>1?all.slice(0,6).map((l,i)=>`<button class="secondary" data-act="letter-at${i}" aria-pressed="${i===at}"${i===at?' data-first':''}>${l.name}</button>`).join(''):''}</div><div class="legend"><button class="crumb" data-act="back"${all.length>1?'':' data-first'}><i>${legend.back}</i>${tr`Back`}</button></div></footer></div></div>`
 announce(w?[...w.lines,w.who].join(' '):words.none())
}
onScreen('yard-letters',{open:openLetters,frame})
onScreen('letters-out',{open(){const s=screenOf(from);if(s?.open&&from!=='yard-letters')s.open();else screenOf('yard')!.open!()}})
const waits=()=>app.disk?.career?.state?unread(app.disk.career):undefined
way({act:'yard-letters',name:()=>{const w=waits();return w?words.way(w.name):words.list()},order:5,when:()=>!!app.disk?.career?.state&&letters(app.disk.career).length>0,lit:()=>!!waits()})
on('yard-letters',openLetters)
on('letter-at*',i=>{at=i;sound('press');render();take(ui.querySelector<HTMLElement>(`[data-act=letter-at${i}]`),false)})
