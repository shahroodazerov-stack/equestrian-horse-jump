import {counted,say,tr} from '../../../content/text'
import {liveCore} from '../../riding-core'
import {Session,advance,create,disciplines,order,placeOf,programs,stagesOf} from '../../competition'
import {clip} from '../../mesh'
import {Run} from '../../run'
import {announce,btn,legend,tabs,ui} from '../../ui'
import {five} from '../../interface/after'
import {rankOf,type Row,type Standing} from '../../interface/finish-words'
import {listPage,pictureOf,stands,type Line} from '../../interface/leaf'
import {groundOf} from '../../interface/pictures'
import {ribbon} from '../../interface/ribbon'
import {on} from '../actions'
import {persist,prepareRide,quality} from '../apply'
import {action,confirmation,page} from '../flow'
import {entrant,entryName,ordinal,table,teamFlag,titleOf} from '../format'
import {parts,rider} from '../../interface/names'
import {onScreen} from '../screens'
import {landOf} from '../../show/ring/announcer'
import {honour} from '../../show/salute'
import {app,endings} from '../state'
import {pick} from './brief'
import {resumable} from './home'
export function selectProgram(){
 page('comp');const d=disciplines[app.disc],q=app.disk.session,name=q&&programs.find(p=>p.id===q.id)!.name
 const own:Line[]=!q?[]:q.ended?[{act:'standings',name:tr`Final standings`,note:name}]:[{act:'resume',name:tr`Continue`,note:[say(name!),resumable()].filter(Boolean).join(', ')}]
 listPage({title:tr`Championships`,tabs:tabs(disciplines.map(d=>d.title),app.disc,'disc',true),groups:[['',[...own,...d.programs.map(i=>({act:'program'+i,name:programs[i].name}))]],[tr`Single round`,d.courses.map((c,i)=>({act:'quick'+i,name:c.name}))]]})
}
export function standings(q:Session){
 const ranked=order(q),p=ranked.find(a=>a.player)!,place=placeOf(q,ranked,p)
 return `<div><p>${p.out?tr`Not advancing`:tr`${ordinal(place)} of ${ranked.filter(a=>!a.out).length}`}${q.reason&&q.reason!=='Championship complete'?`. ${say(q.reason)}.`:''}</p>${p.results.length?'<div class="stages">'+p.results.map((value,i)=>'<div><span class="tiny">'+stagesOf(q)[i].name+'</span><strong>'+(value.status===1?value.score.toFixed(2)+(q.id==='dress'?'%':''):endings[value.status])+'</strong></div>').join('')+'</div>':''}${table([tr`Place`,tr`Rider`,tr`Team`,tr`Total`],ranked.map((a,i)=>`<tr class="${a.player?'me':''}"><td>${a.out?'':placeOf(q,ranked,a)}</td><td>${teamFlag(a.team)}${rider(a.name)}</td><td>${a.team}</td><td>${a.total.toFixed(2)}${q.id==='dress'?'%':''}</td></tr>`),tr`Individual standings`)}${(q.teams.length?`<p><b>${q.id==='event'&&q.stage>=3||q.ended?tr`Teams`:tr`Teams, provisional`}</b> ${tr`Three counting scores per nation. Your team’s omitted scores are from ${q.teams.find(t=>t.team===p.team)?.drop.join(', ')||tr`no riders`}.`}</p>${table([tr`Place`,tr`Team`,tr`Total`,tr`Counting riders`],q.teams.map((t,i)=>`<tr class="${t.team===p.team?'me':''}"><td>${t.total>=99999?'':1+q.teams.findIndex(a=>Math.abs(a.total-t.total)<.001)}</td><td>${teamFlag(t.team)}${t.team}</td><td>${t.total>=99999?tr`Incomplete`:t.total.toFixed(2)}</td><td>${t.names.join(', ')}</td></tr>`),tr`Team standings`)}`:'')}</div>`
}
const legendOf=(act:string,name:string)=>`<div class="legend"><span>${legend.more}</span><button class="crumb" data-act="${act}"><i>${legend.back}</i>${name}</button></div>`
export function drawList(){
 const q=app.round!,program=programs.find(p=>p.id===q.id)!
 page('draw','brief')
 const riders=q.field.filter(row=>!row.out),current=riders.findIndex(row=>row.player)+1,scores=q.stage>0
 ui.innerHTML=`<div class="cover stage panel after listed word arrive">${groundOf(pictureOf(app.course),.7)}<div class="body"><p class="where">${say(program.name)}, ${titleOf(app.course)}</p><div class="top"><h1 class="large">${tr`Start list`}</h1><div class="sum"><span>${tr`You start ${ordinal(current)} of ${riders.length}.`}</span></div></div>
 <div class="full">${table(['',tr`Rider`,tr`Team`,tr`No.`,...(scores?[tr`Total`]:[])],riders.map((r,i)=>`<tr class="${r.player?'me':''}"><td>${i+1}</td><td>${teamFlag(r.team)}${rider(r.name)}</td><td>${r.team}</td><td>${r.bib}</td>${scores?`<td>${r.total.toFixed(2)}</td>`:''}</tr>`),tr`Starting order`)}</div></div>
 <footer class="bar"><div class="actions">${btn('start',tr`Ride`,'primary')}${btn('withdraw',tr`Withdraw`)}</div>${legendOf('back',tr`Back`)}</footer></div>`
 announce(tr`Start list`)
 toMine()
}
// Your own line in the middle of the list, not nine riders you don't look for.
function toMine(){
 const list=ui.querySelector<HTMLElement>('.full'),me=list?.querySelector<HTMLElement>('.me')
 if(list&&me)list.scrollTop+=me.getBoundingClientRect().top-list.getBoundingClientRect().top-list.clientHeight*.45
}
let whole=false
export function classification(){
 const q=app.disk.session!,program=programs.find(p=>p.id===q.id)!,done=q.reason==='Championship complete',place=done?finalRank(q):0,all=order(q),me=all.find(r=>r.player)!,own=entrant(q,q.horse).team
 page('standings','comp')
 const [big,small]=place&&place<Infinity?rankOf(place):[me.out?tr`Out`:tr`Withdrawn`,''],mark=(v:number)=>v.toFixed(2)+(q.id==='dress'?'%':'')
 // The team championship is won by nations, everything else by riders.
 const at:Standing=q.id==='team'?{open:false,points:true,rows:q.teams.map((t):Row=>({place:t.total>=99999?0:1+q.teams.findIndex(a=>Math.abs(a.total-t.total)<.001),team:t.team,name:t.team,horse:t.names.map(n=>parts(n).family).join(', '),...(t.total>=99999?{}:{clock:mark(t.total),faults:+t.total.toFixed(2)}),you:t.team===own}))}
  :{open:false,points:true,rows:all.map((r):Row=>({place:r.out?0:placeOf(q,all,r),team:r.team,name:r.name,horse:r.player?entryName(app.course,q.horse):'',...(r.out?{status:r.results.at(-1)?.status}:{faults:+r.total.toFixed(2)}),you:r.player}))}
 const stages=me.results.map((v,i)=>`<div><dt>${say(stagesOf(q)[i].name)}</dt><dd>${v.status===1?mark(v.score):say(endings[v.status])}</dd></div>`).join('')
 ui.innerHTML=`<div class="cover stage panel after ${place&&place<Infinity?'rank':'word'} final arrive">${groundOf(stands[programs.indexOf(program)]??'0',.7)}<div class="body"><p class="where">${say(program.name)}</p>${whole?`<div class="top"><h1 class="large">${tr`Standings`}</h1></div><div class="full">${standings(q)}</div>`:`<div class="top"><h1 class="large">${big}${small?`<sup>${small}</sup>`:''}${place<4&&place>0?ribbon(place):''}</h1><div class="sum">${me.out?'':`<strong>${mark(me.total)}</strong>`}<span>${done?tr`After ${counted(me.results.length,'round')}`:say(q.reason)}</span></div></div>
 ${stages?`<dl class="numbers">${stages}</dl>`:''}${five(at).replace('class="five"','class="five sums placed"')}`}</div>
 <footer class="bar"><div class="actions">${done?btn('salute',tr`Closing salute`,'primary'):btn('comp',tr`Championships`,'primary')}${btn('all-lines',whole?tr`Result`:tr`All standings`)}${done?btn('comp',tr`Championships`):''}</div>${legendOf('home',tr`Main menu`)}</footer></div>`
 if(whole)toMine()
 announce(say(program.name)+'. '+big+small)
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
 const venue=stagesOf(q).at(-1)!
 const still=new Run(liveCore(venue.mode),venue,q.horse,1)
 app.ceremony=still.s.slice()
 app.ceremony[1]=venue.mode===1?0:5;app.ceremony[2]=venue.mode===1?30:-21;app.ceremony[3]=-.23
 quality();prepareRide(venue,q.horse);app.view.reset()
 app.view.land.board('FINAL',rank===Infinity?'–':String(rank),p.team+'   '+p.name,tr`CHAMPIONSHIP`)
 const [big,small]=rank===Infinity?[name,'']:rankOf(rank)
 ui.innerHTML=`<div class="cover stage panel over after ${rank===Infinity?'word':'rank'} arrive"><div class="body"><p class="where">${say(program.name)}</p><div class="top"><h1 class="large">${big}${small?`<sup>${small}</sup>`:''}${rank<=3?ribbon(rank):''}</h1><div class="sum"><strong>${rider(p.name)}</strong><span>${entryName(app.course,q.horse)}</span></div></div></div><footer class="bar"><div class="actions">${btn('comp',tr`Championships`,'primary')}</div>${legendOf('back',tr`Standings`)}</footer></div>`
 announce(tr`${name}. ${p.name}, ${entryName(app.course,app.horse)}`)
 app.ceremonyStart=performance.now();app.lastView=0
 honour(rank,q.id==='team',{country:landOf(p.team),rider:p.name,horse:entryName(venue,q.horse)},()=>app.screen==='salute')
}
// What the buttons do.
on('draw',()=>drawList())
on('standings',()=>{whole=false;classification()})
on('all-lines',()=>{whole=!whole;classification()})
on('salute',()=>salute())
on('withdraw',()=>confirmation('withdraw',tr`Withdraw?`,tr`This ends the championship.`,'withdrawn',tr`Withdraw`,'draw'))
on('withdrawn',()=>{
if(!app.round)return
 advance(app.round,{score:0,time:0,status:7},app.round.fatigue)
 app.disk.session=app.round;persist();classification()
})
on('comp',()=>selectProgram())
on('disc*',id=>{app.disc=id;selectProgram()})
on('quick*',id=>pick(disciplines[app.screen==='brief'?0:app.disc].courses[id],app.screen==='brief'?'home':'comp'))
on('program*',id=>{
 if(app.disk.session&&!app.disk.session.ended)confirmation('replace',tr`Start again?`,tr`This replaces the saved championship after its first round.`,'new'+id,tr`Start`,'comp')
 else action('new'+id)
})
on('new*',id=>pick(programs[id].stages[0],'comp',false,create(programs[id].id,app.horse,undefined,entrant(undefined,app.horse))))
on('resume',()=>{
if(!app.disk.session)return
 let q=structuredClone(app.disk.session)
 if(!q.ended)pick(stagesOf(q)[q.stage],'home',false,q)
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
