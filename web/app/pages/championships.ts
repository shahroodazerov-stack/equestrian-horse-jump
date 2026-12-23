import {say,tr} from '../../../content/text'
import {liveCore} from '../../riding-core'
import {Session,advance,create,disciplines,order,placeOf,programs} from '../../competition'
import {clip} from '../../mesh'
import {Run} from '../../run'
import {announce,btn,choice,panel,row,tabs,ui} from '../../ui'
import {on} from '../actions'
import {persist,prepareRide,quality} from '../apply'
import {action,confirmation,page} from '../flow'
import {detail,entrant,entryName,ordinal,primary,table,teamFlag} from '../format'
import {onScreen} from '../screens'
import {app,endings} from '../state'
import {pick} from './brief'
import {resumable} from './home'
export function selectProgram(){
 page('comp');const d=disciplines[app.disc],q=app.disk.session
 panel(tr`Championships`,'',`${tabs(disciplines.map(d=>d.title),app.disc,'disc',true)}<div class="grid"><div><span class="tag">${tr`Full competition`}</span>${q&&!q.ended?choice('resume',tr`Continue · ${programs.find(p=>p.id===q.id)!.name}`,resumable()):q?.ended?choice('standings','Final standings',programs.find(p=>p.id===q.id)!.name):''}${d.programs.map(i=>choice('program'+i,programs[i].name,programs[i].desc)).join('')}</div><div><span class="tag">${tr`Single round`}</span>${d.courses.map((c,i)=>row('quick'+i,c.name,detail(c))).join('')}</div></div>`,'',true)
}
export function standings(q:Session){
 const ranked=order(q),p=ranked.find(a=>a.player)!,place=placeOf(q,ranked,p)
 return `<div><span class="tag">${tr`Individual · ${p.out?tr`Not advancing`:tr`${place} of ${ranked.filter(a=>!a.out).length}`}`}</span><p>${say(q.reason)}</p>${p.results.length?'<div class="stages">'+p.results.map((value,i)=>'<div><span class="tiny">'+programs.find(a=>a.id===q.id)!.stages[i].name+'</span><strong>'+(value.status===1?value.score.toFixed(2)+(q.id==='dress'?'%':''):endings[value.status])+'</strong></div>').join('')+'</div>':''}${table([tr`Place`,tr`Rider`,tr`Team`,tr`Total`],ranked.map((a,i)=>`<tr class="${a.player?'me':''}"><td>${a.out?'—':placeOf(q,ranked,a)}</td><td>${teamFlag(a.team)}${a.name}</td><td>${a.team}</td><td>${a.total.toFixed(2)}${q.id==='dress'?'%':''}</td></tr>`),tr`Individual standings`)}${(q.teams.length?`<span class="tag">${tr`Teams · ${q.id==='event'&&q.stage>=3||q.ended?'Final':tr`Provisional`}`}</span><p>${tr`Three counting scores per nation. Your team’s omitted scores are from ${q.teams.find(t=>t.team===p.team)?.drop.join(', ')||tr`no riders`}.`}</p>${table([tr`Place`,tr`Team`,tr`Total`,tr`Counting riders`],q.teams.map((t,i)=>`<tr class="${t.team===p.team?'me':''}"><td>${t.total>=99999?'—':1+q.teams.findIndex(a=>Math.abs(a.total-t.total)<.001)}</td><td>${teamFlag(t.team)}${t.team}</td><td>${t.total>=99999?tr`Incomplete`:t.total.toFixed(2)}</td><td>${t.names.join(' · ')}</td></tr>`),tr`Team standings`)}`:'')}</div>`
}
export function drawList(){
 const q=app.round!
 page('draw','brief')
 const riders=q.field.filter(row=>!row.out)
 const current=riders.findIndex(row=>row.player)+1
 panel('Start list',programs.find(p=>p.id===q.id)!.name,
  `<div class="grid"><section><h3>${app.course.name}</h3><p>${tr`You start ${ordinal(current)} of ${riders.length}.`}</p>${table(['',tr`Rider`,tr`Team`,tr`No.`],riders.map((r,i)=>`<tr class="${r.player?'me':''}"><td>${i+1}</td><td>${teamFlag(r.team)}${r.name}</td><td>${r.team}</td><td>${r.bib}</td></tr>`),tr`Starting order`)}</section>${(q.stage?standings(q):`<section><h3>${tr`Team ${entrant(q,q.horse).team}`}</h3>${table([tr`No.`,tr`Rider`],riders.filter(r=>r.team===entrant(q,q.horse).team).map(r=>`<tr class="${r.player?'me':''}"><td>${r.bib}</td><td>${r.name}</td></tr>`),tr`Your team`)}</section>`)}</div>`,
  primary('start',tr`Ride`)+btn('withdraw',tr`Withdraw`),true)
 // Your own line in the middle of the list, not nine riders you don't look for.
 const list=ui.querySelector<HTMLElement>('.scroll'),me=list?.querySelector<HTMLElement>('.me')
 if(list&&me)list.scrollTop=me.offsetTop-list.clientHeight*.5
}
export function classification(){
 const q=app.disk.session!
 page('standings','comp')
 panel('Final standings',programs.find(p=>p.id===q.id)!.name,standings(q),
  (q.reason==='Championship complete'?primary('salute',tr`Closing salute`):'')+btn('comp',tr`Competition`)+btn('home',tr`Main menu`),true)
}
// The final place: of the team in the team championship, else of the rider. An
// incomplete team has none.
export function finalRank(q:Session){
 if(q.id==='team'){
  const team=q.teams.find(t=>t.team===entrant(q,q.horse).team)
  return !team||team.total>=99999?Infinity:1+q.teams.findIndex(t=>Math.abs(t.total-team.total)<.001)
 }
 const rows=order(q);return placeOf(q,rows,rows.find(r=>r.player)!)
}
export function salute(){
 const q=app.disk.session!,p=entrant(q,q.horse),program=programs.find(k=>k.id===q.id)!
 const rank=finalRank(q),name=rank===Infinity?tr`Incomplete`:(['',tr`Gold`,tr`Silver`,tr`Bronze`][rank]||tr`Place ${rank}`)
 page('salute','standings')
 const venue=program.stages.at(-1)!
 const still=new Run(liveCore(venue.mode),venue,q.horse,1)
 app.ceremony=still.s.slice()
 app.ceremony[1]=venue.mode===1?0:5;app.ceremony[2]=venue.mode===1?30:-21;app.ceremony[3]=-.23
 quality();prepareRide(venue,q.horse);app.view.reset()
 app.view.land.board('FINAL',rank===Infinity?'–':String(rank),p.team+'   '+p.name,tr`CHAMPIONSHIP`)
 ui.innerHTML=`<div class="ceremony"><div><span class="tiny">${program.name} · ${p.team}</span><h3>${name} &nbsp; / &nbsp; ${p.name} &amp; ${entryName(app.course,app.horse)}</h3></div>${btn('back',tr`Standings`,'primary','right')}</div>`
 announce(tr`${name} · ${p.name} and ${entryName(app.course,app.horse)}`)
 app.ceremonyStart=performance.now();app.lastView=0
 app.audio.closing(rank)
}
// What the buttons do.
on('draw',()=>drawList())
on('standings',()=>classification())
on('salute',()=>salute())
on('withdraw',()=>confirmation('withdraw',tr`Withdraw?`,tr`The championship ends here. Your scores so far stay on the sheet.`,'withdrawn',tr`Withdraw`,'draw'))
on('withdrawn',()=>{
if(!app.round)return
 advance(app.round,{score:0,time:0,status:7},app.round.fatigue)
 app.disk.session=app.round;persist();classification()
})
on('comp',()=>selectProgram())
on('disc*',id=>{app.disc=id;selectProgram()})
on('quick*',id=>pick(disciplines[app.screen==='brief'?0:app.disc].courses[id],app.screen==='brief'?'home':'comp'))
on('program*',id=>{
 if(app.disk.session&&!app.disk.session.ended)confirmation('replace',tr`Start again?`,tr`The first round you finish replaces the championship you have saved.`,'new'+id,tr`Start`,'comp')
 else action('new'+id)
})
on('new*',id=>pick(programs[id].stages[0],'comp',false,create(programs[id].id,app.horse,undefined,entrant(undefined,app.horse))))
on('resume',()=>{
if(!app.disk.session)return
 let q=structuredClone(app.disk.session)
 if(!q.ended)pick(programs.find(p=>p.id===q.id)!.stages[q.stage],'home',false,q)
})
onScreen('comp',{open:selectProgram})
onScreen('draw',{open:drawList})
onScreen('standings',{open:classification})
onScreen('salute',{frame(now,dt){
 const t=(now-app.ceremonyStart)*.001
 if(!app.lastView||now-app.lastView>(app.view.software?145:32)){
  const bow=clip((t-.5)*1.4)*clip((3.75-t)*1.45)
  app.ceremony[16]=app.cfg.reduced?0:Math.sin(t*2.1)*.006
  app.view.draw(app.ceremony,dt,t,5,true,6.1,47,app.cfg.reduced?0:bow)
  app.lastView=now
 }
}})
