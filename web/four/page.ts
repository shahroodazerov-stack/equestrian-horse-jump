// The page of the final on four horses: four riders down, four horses across, and in between what
// each of them had. Before the first ride one chooses here, between two rides one reads here how the
// next horse has gone under the others, and at the end who has won.
import {stops} from '../../content/circuit'
import type {Course} from '../../content/courses'
import {counted,tr} from '../../content/text'
import {on} from '../app/actions'
import {confirmation,page} from '../app/flow'
import {match} from '../app/match'
import {ordinal,primary,teamFlag} from '../app/format'
import {begin} from '../app/ride/ride'
import {onScreen,screenOf} from '../app/screens'
import {app} from '../app/state'
import {giveBack} from '../interface/ladder-page'
import {strength} from '../interface/level-page'
import type {Two} from '../interface/duel-page'
import {rankOf,type Row} from '../interface/finish-words'
import {outOf,parts,rider} from '../interface/names'
import {groundOf} from '../interface/pictures'
import {gateOf} from '../interface/taken'
import {announce,btn,legend,ui} from '../ui'
import {lookOf} from '../wardrobe'
import {finalOf,fresh,heights,restored,rideOn,type Kept} from './final'
import {guests} from './horses'
import {board,horseIn,jumpOff,next,rides,ridden,standings,you,type Final,type Round} from './rules'
import {advice,filmOf,foundOf,rest,seek,stridesIn,wanted,type Seat} from './seen'
import '../interface/stage.css'
import './page.css'

const shelf='showjumper-four',draw=()=>Math.floor(Math.random()*0xffffffff)
let kept:Kept|undefined,riding:Course|undefined,nth=0,was:number|undefined
const mine=()=>kept??=restored((()=>{try{return localStorage.getItem(shelf)}catch{return null}})(),fresh(draw(),app.horse,strength()))
const keep=()=>{try{localStorage.setItem(shelf,JSON.stringify(mine()))}catch{}}
const tall=(cm:number)=>tr`${(cm/100).toFixed(2)} m`
const short=(name:string)=>parts(name).family
const mark=(r:Round)=>r.status===1?String(r.faults):outOf(r.status)??''
const over=(f:Final)=>f.mine.length>=rides&&!next(f)

function heads(f:Final,to?:number){
 const all=guests(),me=you(f)
 return f.four.map((q,h)=>`<th scope="col"${h===to?' class="to"':''}><b>${q.horse.name}</b><small>${h===me?tr`Your own horse.`:all[q.horse.name]?.says??''}</small></th>`).join('')
}
// The number of a rival, and as soon as his ride has been found it opens it.
const idOf=({k,round}:Seat)=>k*8+round
function seat(at:Seat,text:string,q=mine()){
 const f=finalOf(q),there=at.k!==you(f)&&foundOf(q,at)
 return `<span data-seat="${idOf(at)}">${there?`<button class="see" data-act="four-see${idOf(at)}" aria-label="${tr`Watch ${f.four[at.k].name} on ${horseAt(f,at)}`}">${text}</button>`:text}</span>`
}
const horseAt=(f:Final,{k,round}:Seat)=>f.four[round===rides?jumpOff(f)!.horse:horseIn(round,k)].horse.name
// One more has been found. The page stays as it is, and only that number changes.
function light(at:Seat){
 if(app.screen!=='four')return
 const cell=ui.querySelector(`[data-seat="${idOf(at)}"]`);if(cell&&!cell.querySelector('button'))cell.outerHTML=seat(at,cell.innerHTML)
 const f=finalOf(mine()),hint=ui.querySelector('.fourpage .hint'),says=ui.querySelector('.fourpage .says')
 if(hint)hint.textContent=hinted();if(says)says.textContent=told(f)
}
const hinted=()=>wanted(finalOf(mine())).some(at=>foundOf(mine(),at))?tr`Choose the number of a rival to watch that round.`:''
const told=(f:Final)=>[says(f),advice(mine(),f)].filter(Boolean).join(' ')
function table(f:Final){
 const at=next(f),rows=board(f),me=you(f),sums=standings(f),j=jumpOff(f)
 const line=(k:number)=>{
  const q=f.four[k],s=sums.find(t=>t.k===k)!,cell=(h:number)=>{
   const i=[0,1,2,3].findIndex(n=>horseIn(n,k)===h),r=rows[k][i],now=k===me&&at?.round===i
   return `<td class="${[now?'now':'',r&&!r.faults&&r.status===1?'clear':''].filter(Boolean).join(' ')}">${r?seat({k,round:i},mark(r)):now?tr`Next`:''}</td>`
  }
  return `<tr class="${k===me?'me':''}"><th scope="row">${teamFlag(q.team)}<span>${rider(q.name)}</span></th>${[0,1,2,3].map(cell).join('')}<td class="sum">${rows[k].length?s.faults:''}</td>${j?`<td class="off">${j.riders.includes(k)?(r=>r?seat({k,round:rides},`${mark(r)}<small>${r.status===1?r.time.toFixed(2):''}</small>`):tr`To go`)(j.rounds[j.riders.indexOf(k)]):''}</td>`:''}</tr>`
 }
 return `<div class="scroll" tabindex="0" role="region" aria-label="${tr`Four horses`}"><table class="swap"><thead><tr><td></td>${heads(f,at?.horse)}<th scope="col" class="sum">${tr`Total`}</th>${j?`<th scope="col" class="off">${tr`Jump-off`}<small>${f.four[j.horse].horse.name}</small></th>`:''}</tr></thead><tbody>${[0,1,2,3].map(line).join('')}</tbody></table></div>`
}
// How the next horse has gone under the others: that is all one knows of it.
function known(f:Final,horse:number){
 const list=ridden(f,horse).filter(q=>q.k!==you(f));if(!list.length)return ''
 return tr`Under the others so far: ${list.map(q=>`${short(f.four[q.k].name)} ${mark(q.r)}`).join(', ')}.`
}
function level(f:Final){
 const j=jumpOff(f)!,me=you(f),others=j.riders.filter(k=>k!==me).map(k=>short(f.four[k].name)).join(', ')
 return j.riders.length===rides?tr`All four are level. One more round against the clock, on ${f.four[j.horse].horse.name}.`:tr`Level with ${others}. One more round against the clock, on ${f.four[j.horse].horse.name}, who belongs to neither of you.`
}
function says(f:Final){
 const at=next(f),me=you(f)
 if(!at)return ''
 if(at.round===rides)return level(f)
 const h=f.four[at.horse]
 return at.horse===me?tr`Everybody begins on their own horse. Then you ride those of the others, and they ride yours. The faults of the four rounds are added.`:[tr`${h.horse.name} is the horse of ${h.name}.`,known(f,at.horse)].filter(Boolean).join(' ')
}
const ground=(site:number)=>groundOf(String(site),0,gateOf(String(site)))
export function fourPage(){
 page('four','comp');const q=mine(),f=finalOf(q),begun=q.mine.length>0,at=next(f),done=over(f),me=standings(f).find(t=>t.k===you(f))!,[big,small]=rankOf(me.place)
 const ride=at?primary('four-ride',at.round===rides?tr`Jump-off`:tr`Ride ${f.four[at.horse].horse.name}`):''
 const row=done?primary('four-new',tr`New final`):begun?ride+btn('four-stop',tr`New final`,'secondary'):ride+btn('four-horse',f.four[you(f)].horse.name,'secondary')+btn('four-place',stops[q.site].city,'secondary')+btn('four-tall',tall(q.tall),'secondary')+btn('four-draw',tr`Other riders`,'secondary')
 ui.innerHTML=`<div class="cover stage panel fourpage">${ground(q.site)}<header><h1>${done?`${big}<sup>${small}</sup>`:tr`Four horses`}</h1><p>${done?me.faults?tr`Four horses, ${counted(+me.faults.toFixed(2),'fault')} in all.`:tr`Four horses, no faults.`:tr`The last four ride each other’s horses.`}</p></header>
 <div class="body">${table(f)}${at?`<p class="says">${told(f)}</p>`:''}<p class="hint">${hinted()}</p></div>
 <footer class="bar"><div class="actions">${row}</div><div class="legend"><span>${legend.more}</span><button class="crumb" data-act="back"><i>${legend.back}</i>${tr`Championships`}</button></div></footer></div>`
 announce([done?ordinal(me.place):tr`Four horses`,told(f)].filter(Boolean).join('. '));seek(q,f,light)
}
const change=(part:Partial<Kept>)=>{if(mine().mine.length)return;Object.assign(mine(),part);keep();const act=(document.activeElement as HTMLElement|null)?.dataset.act;fourPage();if(act)ui.querySelector<HTMLElement>(`[data-act="${act}"]`)?.focus()}
const after=<T,>(list:readonly T[],at:T)=>list[(list.indexOf(at)+1)%list.length]
const anew=()=>{const {mount,site,tall}=mine();kept={...fresh(draw(),mount,strength()),site,tall};keep();fourPage()}
on('four',()=>fourPage())
on('four-see*',id=>{
 const q=mine(),at={k:id>>3,round:id&7},f=finalOf(q),got=foundOf(q,at);if(!got)return
 void import('../career/watch/play').then(({show})=>show(filmOf(q,f,at),got,()=>{fourPage();ui.querySelector<HTMLElement>(`[data-act="four-see${id}"]`)?.focus()}))
})
on('four-horse',()=>change({mount:(mine().mount+1)%6}))
on('four-place',()=>change({site:(mine().site+1)%stops.length}))
on('four-tall',()=>change({tall:after(heights,mine().tall)}))
on('four-draw',()=>change({seed:draw()}))
on('four-new',anew)
on('four-stop',()=>confirmation('four-stop',tr`New final?`,tr`This ends the one that you have begun.`,'four-new',tr`New final`,'four'))
on('four-ride',()=>{
 const q=mine(),f=finalOf(q),at=next(f);if(!at){fourPage();return}
 if(!q.mine.length)q.level=strength()
 rest();keep();giveBack();was??=app.horse;riding=rideOn(q,f,at.horse);nth=at.round
 Object.assign(app,{lessonAt:-1,round:undefined,grandPrix:undefined,duel:undefined,clock:undefined,rehearsal:false,course:riding,horse:riding.circuit!.mount%3,rideStart:0,wide:false,planned:undefined,withGhost:false,briefFrom:'home',outcome:undefined})
 begin()
})

// --- What the ride and the page after it ask ---
// Before the last horse: who is in front, and by how much.
function stakes(f:Final,horse:number){
 const list=standings(f,true),own=list.find(t=>t.k===you(f))!,best=list.find(t=>t.k!==own.k)!,name=f.four[best.k].name,d=+(own.faults-best.faults).toFixed(2)
 return {fact:d<0?tr`You lead by ${counted(-d,'fault')}.`:d?tr`${counted(d,'fault')} behind ${name}.`:tr`Level with ${name} in the lead.`,also:known(f,horse)}
}
// Somebody else has just ridden your horse, over the same fences.
function onYours(f:Final){
 const me=you(f),n=f.mine.length-1;if(n<1||n>=rides)return ''
 const q=ridden(f,me).find(t=>t.round===n);if(!q)return ''
 const who=f.four[q.k].name,horse=f.four[me].horse.name
 return q.r.status!==1?tr`${who} did not get round on ${horse}, your horse.`:q.r.faults?tr`${who} had ${counted(q.r.faults,'fault')} on ${horse}, your horse.`:tr`${who} was clear on ${horse}, your horse.`
}
const timeOf=(r:Round)=>r.status===1?`${r.faults?r.faults+' / ':''}${r.time.toFixed(2)}`:outOf(r.status)??''
function words():Two{
 const q=mine(),f=finalOf(q);seek(q,f,light)
 const n=q.mine.length,last=q.mine[n-1],me=you(f),at=next(f),list=standings(f,true),own=list.find(t=>t.k===me)!
 const rows=list.map((t):Row=>({place:t.place,team:f.four[t.k].team,name:f.four[t.k].name,horse:f.four[t.k].horse.name,faults:t.faults,you:t.k===me}))
 const sum=last.status===1?last.faults?counted(+last.faults.toFixed(2),'fault'):tr`No faults`:tr`Counts as ${counted(20,'fault')}`,all:Two['row'][number]={act:'four',text:tr`All four horses`}
 const place={big:ordinal(own.place),rank:own.place,sum,at:{open:!!at,points:true,rows}}
 if(at?.round===rides)return {...place,big:tr`Level`,rank:undefined,gain:tr`after four horses`,note:level(f),row:[{act:'four-ride',text:tr`Jump-off`},all]}
 if(at){const h=f.four[at.horse];return {...place,gain:n===1?tr`after one of four`:n===2?tr`after two of four`:tr`after three of four`,note:[onYours(f),tr`Next: ${h.horse.name}, the horse of ${h.name}.`,guests()[h.horse.name]?.says??''].filter(Boolean).join(' '),row:[{act:'four-ride',text:tr`Ride ${h.horse.name}`},all]}}
 const j=jumpOff(f),first=f.four[list[0].k]
 return {...place,gain:n>rides?tr`in the jump-off`:tr`after four horses`,note:[j?'':onYours(f),n>rides?tr`Jump-off: ${j!.riders.map((k,i)=>`${short(f.four[k].name)} ${timeOf(j!.rounds[i]!)}`).join(', ')}.`:'',own.place===1?tr`You have won the final on four horses.`:j&&!j.riders.includes(me)?tr`${first.name} won the jump-off.`:tr`${first.name} has won.`].filter(Boolean).join(' '),row:[{act:'four-new',text:tr`New final`},all]}
}
match({
 course:()=>riding,words,
 // The number belongs to the ride, also when it is seen again in the replay.
 title:()=>nth>=rides?tr`Four horses, jump-off`:tr`Four horses, round ${nth+1}`,
 decides(){const f=finalOf(mine()),at=next(f);return at?.round===rides-1?stakes(f,at.horse):undefined},
 rider(){const {rider}=lookOf(mine().mount);return {name:rider.name,team:rider.team,bib:rider.number}},
 rule(){const f=finalOf(mine()),at=next(f);return !at?'':at.round===rides?tr`Fewest faults, then the clock.`:known(f,at.horse)||tr`The faults of four rounds are added.`},
 // In the jump-off there is a time to beat. Before it a round says nothing about who leads.
 others(){const f=finalOf(mine()),j=f.mine.length>=rides?jumpOff(f):undefined;return j?j.riders.flatMap((k,i)=>{const r=j.rounds[i];return !r||k===you(f)?[]:[{name:f.four[k].name,team:f.four[k].team,horse:f.four[j.horse].horse.name,faults:r.faults,time:r.time,...(r.status===1?{}:{out:true})}]}):[]},
 ridden(r){mine().mine.push({faults:r.result.score,time:Math.round(r.result.time*100)/100,status:r.result.status,strides:stridesIn(r)});keep()},
 drop(){riding=undefined;if(was!==undefined)app.horse=was;was=undefined}
})
onScreen('four',{open:fourPage,frame:(t,dt)=>screenOf('home')?.frame?.(t,dt)})
