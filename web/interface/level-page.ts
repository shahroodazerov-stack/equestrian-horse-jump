// The number on the page: offered once after the first course, with what was
// seen, and always to be found under Training.
import {coursesAt,stops,visit} from '../../content/circuit'
import {lessons} from '../../content/lessons'
import {tr} from '../../content/text'
import {on} from '../app/actions'
import {settings} from '../app/apply'
import {action,page} from '../app/flow'
import {ordinal} from '../app/format'
import {results} from '../app/pages/results'
import {onScreen} from '../app/screens'
import {app} from '../app/state'
import {par} from '../show'
import {btn,panel,ui} from '../ui'
import type {Ride} from '../vault'
import type {Account} from './account'
import {isFirstNight} from './first-class'
import {firstOffer} from './first-class-page'
import {aidsOf,presetAids,presetOf,setAids,type Preset} from './aids'
import {because,helpsAfter,least,marks,most,placeAt,propose,real,seen,step,whole,word} from './level'
import './level.css'
// It travels with the settings and is not there until somebody has chosen.
const kept=()=>app.cfg as {level?:number}
export const chosen=()=>kept().level!==undefined
export const strength=()=>kept().level??real
const classes=()=>[1,3,5].map(site=>visit(coursesAt(site)[0],site,0,stops[site].sand))
const helps=():Record<Preset,string>=>({guided:tr`Guided`,novice:tr`Novice`,club:tr`Club`,expert:tr`Expert`})
// The level that goes with the round, and the helps where they should be others than he rode with.
let ready:{level:number,aids?:Preset}|undefined
const scale=(n:number)=>`<div class="scale" style="--at:${(n/most*100).toFixed(1)}%" aria-hidden="true"><i></i>${marks.map(m=>`<u style="left:${(m/most*100).toFixed(1)}%"${m<=n?' class="on"':''}></u>`).join('')}</div>`
// What stands on the report of the first course. After a clear last lesson it
// is her sentence and the way on; after anything else it is a line below hers.
export function levelOffer(a:Account,ride:Ride,lesson:number):{said?:string,text:string,act?:string,button?:string}|undefined{
 const c=ride.c,first=lesson>=0?lesson===lessons.length-1:!!c.circuit&&!isFirstNight(c)&&app.disk.rides.filter(r=>r.c.circuit&&!isFirstNight(r.c)).length<2
 ready=undefined;if(!first||chosen()||c.mode||ride.result.status!==1)return
 const q=seen(a,ride,c.g.filter(g=>g.k).length,c.len,par(c,app.horse)),on=lesson>=0&&a.clear,{level,aids}=propose(q);ready={level,aids:helpsAfter(aids,presetOf(aidsOf(app.cfg)),a.clear)}
 const help=ready.aids?tr`Help: ${helps()[ready.aids]}.`+' ':''
 const text=`<div class="levelled"><strong>${ready.level}</strong><div>${tr`Other riders: ${word(ready.level)}`}${scale(ready.level)}<small>${on?'':because(q,false)+' '}${help}</small><p>${on?'':btn('level-take',tr`Set it`,'link')}${btn('level',tr`Choose another`,'link')}</p></div></div>`
 return on?{said:because(q),text,act:'level-take',button:firstOffer()?tr`First class: London, 1.10 m`:tr`Enter`}:{text}
}
on('level-take',()=>{
 if(ready){kept().level=ready.level;if(ready.aids)setAids(app.cfg,presetAids[ready.aids]);settings()}
 // From a clear course on to the first class, from any other one back to its sheet.
 if(document.querySelector('.primary[data-act=level-take]'))action(firstOffer()?'first-class':'circuit');else results()
})
let from='train'
const effect=(n:number)=>{
 const clear=placeAt(n,0,classes()),rail=ordinal(placeAt(n,4,classes()))
 return tr`Grand Prix, 21 starters: clear is about ${ordinal(Math.max(1,clear))}, one rail about ${rail}.`
}
export function level(){
 if(app.screen!=='level')from=app.screen==='results'?'results':'train'
 page('level',from)
 const n=chosen()||!ready?strength():ready.level
 panel(tr`Other riders`,'',`<div class="levels"><p class="big"><strong id="level-n">${n}</strong><b id="level-word">${word(n)}</b></p><input type="range" id="level-set" min="${least}" max="${most}" step="${step}" value="${n}" aria-label="${tr`How strong the other riders are`}"><div class="ticks" aria-hidden="true">${marks.map(m=>`<span style="left:${(m/most*100).toFixed(1)}%"><b>${m}</b>${word(m).split(',')[0]}</span>`).join('')}</div>
 <p id="level-does">${effect(n)}</p><p>${tr`The career has its own setting.`}</p></div>`)
 const bar=ui.querySelector<HTMLInputElement>('#level-set')!,show=()=>bar.style.setProperty('--v',(+bar.value/most*100)+'%')
 show();bar.oninput=()=>{
  const v=whole(+bar.value);kept().level=v;settings();show()
  document.getElementById('level-n')!.textContent=String(v);document.getElementById('level-word')!.textContent=word(v);document.getElementById('level-does')!.textContent=effect(v)
 }
}
on('level',()=>level())
onScreen('level',{open:level})
