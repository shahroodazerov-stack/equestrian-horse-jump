// The page for two riders on one computer, and what the ride and the result ask about them.
import {stops} from '../../content/circuit'
import type {Course} from '../../content/courses'
import {tr} from '../../content/text'
import {on} from '../app/actions'
import {page} from '../app/flow'
import {dueling,primary,tall as tallOf} from '../app/format'
import {match} from '../app/match'
import {begin as begins} from '../app/ride/ride'
import {onScreen,screenOf} from '../app/screens'
import {app} from '../app/state'
import {input} from '../app/input'
import {raceOf,startRace} from '../race/page'
import {nextPlace} from '../race/rules'
import {heights as laneHeights} from '../../content/parallel'
import {bring,type Guest} from '../career/home/guest'
import {ranked,type Line} from '../show'
import {announce,btn,legend,ui} from '../ui'
import type {Ride} from '../vault'
import {plainName} from '../../content/wardrobe'
import {headOf} from '../portraits'
import {lookOf} from '../wardrobe'
import {presetAids,sets,type Preset} from './aids'
import {begin,champion,choices,enough,heights,next,other,put,restored,saddle,winner,type Setup,type Who} from './duel'
import type {Row,Standing} from './finish-words'
import {lend} from './ladder-page'
import {rider} from './names'
import type {Offer} from './offer'
import {groundOf} from './pictures'
import {gateOf} from './taken'
import './stage.css'
import './after.css'
import './duel-page.css'
const shelf='showjumper-two',names=():Record<Preset,string>=>({guided:tr`Guided`,novice:tr`Novice`,club:tr`Club`,expert:tr`Expert`})
let setup:Setup|undefined
const chosen=()=>setup??=restored((()=>{try{return localStorage.getItem(shelf)}catch{return null}})(),[tr`Rider 1`,tr`Rider 2`])
const keep=()=>{try{localStorage.setItem(shelf,JSON.stringify(chosen()))}catch{}}
const horse=(i:number)=>lookOf(i).horse.name
const tall=(cm:number)=>tr`${(cm/100).toFixed(2)} m`
// Each line one rider: his name, his horse, and how much help he gets. A stronger rider takes less.
const line=(i:Who)=>{const q=chosen().sides[i];return `<div class="side"><span class="face">${headOf(q.horse)}</span><input id="two${i}" aria-label="${tr`Rider ${i+1}`}" maxlength="14" autocomplete="off" spellcheck="false" value="${q.name.replaceAll('"','&quot;')}">${btn('duel-horse'+i,horse(q.horse),'secondary')}${btn('duel-help'+i,names()[q.help],'secondary')}</div>`}
// Side by side unless they want to take turns. A screen that is touched has no room for four hands.
const turns=()=>!!chosen().turns||input.device==='touch'
const where=()=>turns()?chosen():raceOf(chosen())
const ways=()=>turns()?tr`In turns`:tr`Side by side`
const rule=()=>turns()?tr`In turns over one jump-off, first to three rounds. The horse of the first rides beside the second.`:tr`At the same time on two lanes. First home wins, a fallen rail costs 4 seconds. First to three.`
const chips=()=>{const q=where();return primary('duel-ride',tr`Ride`)+(input.device==='touch'?'':btn('duel-way',ways(),'secondary'))+btn('duel-place',stops[q.site].city,'secondary')+btn('duel-tall',tall(q.tall),'secondary')}
const ground=(site:number)=>groundOf(String(site),0,gateOf(String(site)))
export function duelPage(){
 page('duel');const q=where()
 ui.innerHTML=`<div class="cover stage panel duelpage">${ground(q.site)}<header><h1>${tr`Two riders`}</h1><p>${rule()}</p></header>
 <div class="sides">${line(0)}${line(1)}</div>
 <footer class="bar"><div class="actions">${chips()}</div><div class="legend"><span>${legend.more}</span><button class="crumb" data-act="back"><i>${legend.back}</i>${tr`Main menu`}</button></div></footer></div>`
 ui.querySelectorAll<HTMLInputElement>('.sides input').forEach((e,i)=>e.addEventListener('input',()=>{const n=plainName(e.value);chosen().sides[i as Who].name=n||tr`Rider ${i+1}`;keep()}))
 announce(tr`Two riders`)
}
// Another value behind the same button, without a new page.
const turned=(act:string,text:string)=>{keep();const b=ui.querySelector<HTMLElement>(`[data-act="${act}"]`);if(b)b.textContent=text;announce(text)}
const after_=<T,>(list:readonly T[],at:T)=>list[(list.indexOf(at)+1)%list.length]
on('duel',()=>duelPage())
on('duel-horse*',i=>{const all=chosen().sides,q=all[i as Who];do q.horse=(q.horse+1)%3;while(!turns()&&q.horse===all[+i?0:1].horse);turned('duel-horse'+i,horse(q.horse));const f=ui.querySelectorAll('.side .face')[i];if(f)f.innerHTML=headOf(q.horse)})
on('duel-help*',i=>{const q=chosen().sides[i as Who];q.help=after_(sets,q.help);turned('duel-help'+i,names()[q.help])})
on('duel-place',()=>{const q=where();q.site=turns()?(q.site+1)%stops.length:nextPlace(q.site);if(!turns())chosen().race=q;turned('duel-place',stops[q.site].city);const g=ui.querySelector('.duelpage>.ground');if(g){ui.querySelectorAll('.duelpage>.ground').forEach(e=>e!==g&&e.remove());g.outerHTML=ground(q.site)}})
on('duel-way',()=>{const q=chosen();q.turns=!q.turns;keep();duelPage();ui.querySelector<HTMLElement>('[data-act="duel-way"]')?.focus();announce(ways())})
on('duel-tall',()=>{const q=where();q.tall=after_(turns()?heights:laneHeights,q.tall);if(!turns())chosen().race=q;turned('duel-tall',tall(q.tall))})
// --- The rides ---
function ride(first:boolean){
 const d=app.duel!,q=d.setup.sides[saddle(d)]
 Object.assign(app,{lessonAt:-1,round:undefined,grandPrix:undefined,rehearsal:false,course:d.course,horse:q.horse,rideStart:0,wide:false,planned:undefined,withGhost:false,briefFrom:'home',outcome:undefined})
 lend(presetAids[q.help],dueling);begins(!first)
 // The card says who has to go now and what there is to beat.
 const card=document.getElementById('card');if(card)card.hidden=false
}
on('duel-ride',()=>{if(!turns()){startRace(structuredClone(chosen()));return}app.duel=begin(structuredClone(chosen()));ride(true)})
// Who has won the match goes first in the next one too, and it begins where this one did.
on('duel-again',()=>{if(app.duel){app.duel=begin(structuredClone(chosen()),champion(app.duel));ride(true)}})
on('duel-next',()=>{if(app.duel){next(app.duel);ride(false)}})
// The choice of the one who has lost. Another city is shown to them as at the first ride.
on('duel-next*',i=>{const d=app.duel,q=d&&choices(d)[+i];if(!d||!q)return;const away=q.site!==d.setup.site;next(d,q);ride(away)})
// The one who has ridden comes as a guest of the one who rides: his horse, his time, the gap at each fence.
bring((c:Course):Guest|undefined=>{
 const d=app.duel;if(!d||c!==d.course||d.turn===0)return
 const who:Who=saddle(d)?0:1,r=d.done[who],q=d.setup.sides[who];if(!r||r.result.status!==1)return
 const same=q.horse===app.horse,mine=lookOf(app.horse),his=lookOf(q.horse)
 return {course:c,time:r.result.time,faults:r.result.score,short:rider(q.name),ride:r,who:{place:1,name:q.name,team:his.rider.team,horse:his.horse.name,...(same?{}:{pair:q.horse})},taken:same?[mine.horse.coat,mine.rider.jacket,mine.horse.pad]:[]}
})
const his=()=>{const d=app.duel!,l=lookOf(d.setup.sides[saddle(d)?0:1].horse);return other(d,l.rider.team,l.horse.name)}
// The field of this class: the other one, once he has been round.
const against=():Line[]=>{const l=app.duel&&his();return l?[l]:[]}
// What the page after the ride says in place of a class.
// `rank` instead of a name: a place, as large as after a class. `held`: the board that this very
// ride is held against, where the page shows the best one.
export type Two={big?:string,rank?:number,sum:string,gain:string,at?:Standing,held?:Standing,note:string,row:[Offer,...Offer[]]}
function twoWords():Two{
 const d=app.duel!,[a,b]=d.setup.sides.map(q=>q.name),me=saddle(d),won=winner(d),[most,least]=[Math.max(...d.wins),Math.min(...d.wins)]
 // How the match stands. Before the second round there is nothing to tell but the rule.
 const score=!most?tr`First to three rounds wins the match.`:least===enough-1?tr`Level at ${most}. The next round decides.`:most===least?tr`Level at ${most}. First to three.`:tr`${d.wins[0]>d.wins[1]?a:b} leads ${most} to ${least}. First to three.`,all=champion(d)
 if(won===undefined)return {sum:'',gain:'',note:score,row:[{act:'duel-next',text:tr`${d.setup.sides[me?0:1].name} rides`}]}
 const [x,y]=won===1?[d.done[1]!,d.done[0]!]:[d.done[0]!,d.done[1]!],r=x.result,s=y.result
 const by=won<0?'':s.status!==1?tr`the only one home`:s.score!==r.score?tr`by ${+(s.score-r.score).toFixed(2)} faults`:tr`by ${(s.time-r.time).toFixed(2)} s`
 const best=won<0?'':d.setup.sides[won as Who].name,l=his()!,look=lookOf(app.horse),own:Line={name:d.setup.sides[me].name,team:look.rider.team,horse:look.horse.name,faults:app.lastResult.result.score,time:app.lastResult.result.time,you:true,...(app.lastResult.result.status===1?{}:{out:true})}
 const rows=ranked([l,own]).map((q,i):Row=>({place:q.out?0:won<0?1:i+1,team:q.team,name:q.name,horse:q.horse,faults:q.out?undefined:q.faults,time:q.out?undefined:q.time,off:false,you:q.you,...(q.out&&!q.you?{status:d.done[me?0:1]!.result.status}:{})}))
 if(all!==undefined)return {big:best,sum:tr`wins ${most} to ${least}`,gain:by,at:{waiting:false,open:false,rows},note:tr`${best} goes first in the next match.`,row:[{act:'duel-again',text:tr`New match`},{act:'duel',text:tr`Change riders`}]}
 const change:Offer={act:'duel',text:tr`Change riders`}
 if(won<0)return {big:tr`Level`,sum:'',gain:score,at:{waiting:false,open:false,rows},note:tr`The same course once more.`,row:[{act:'duel-next',text:tr`Next round`},change]}
 // Four words fit beside each other on every screen, and the two choices are what the page is for.
 const [far,...near]=choices(d).map((q,i):Offer=>({act:'duel-next'+i,text:tr`${stops[q.site].city}, ${tall(q.tall)}`}))
 return {big:best,sum:by,gain:score,at:{waiting:false,open:false,rows},note:tr`${d.setup.sides[won?0:1].name} chooses the next round. ${best} goes first.`,row:[far,...near.length?near:[change]]}
}
match({
 course:()=>app.duel?.course,title:()=>tr`Jump-off ${tallOf(app.duel!.course)} m`,
 rider(){const s=app.duel!.setup.sides[saddle(app.duel!)],{rider}=lookOf(s.horse);return {name:s.name,team:rider.team,bib:rider.number}},
 others:against,ridden:r=>put(app.duel!,r),words:twoWords,start:()=>({pos:app.duel!.turn+1,of:2}),drop(){app.duel=undefined}
})
onScreen('duel',{open:duelPage,frame:(t,dt)=>screenOf('home')?.frame?.(t,dt)})
