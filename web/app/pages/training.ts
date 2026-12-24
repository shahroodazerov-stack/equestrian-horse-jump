import {say,tr} from '../../../content/text'
import {Course,intro} from '../../../content/courses'
import {linked,sectors,singles} from '../../../content/field'
import {lessons} from '../../../content/lessons'
import {homeRide,skills} from '../../../content/exercises'
import {practice} from '../../competition'
import {personal} from '../../field'
import {btn,choice,el,panel,row,tabs,ui} from '../../ui'
import {on} from '../actions'
import {page} from '../flow'
import {detail,entryName,time} from '../format'
import {onScreen} from '../screens'
import {app} from '../state'
import {word} from '../../interface/level'
import {strength} from '../../interface/level-page'
import {brief,pick} from './brief'
import {nextLesson,passed} from './home'
export function training(){
 page('train')
 const n=nextLesson()
 panel(tr`Training`,'',`<div class="grid"><div><span class="tag">${tr`Riding lessons`}</span>${choice('first',tr`The first minute`,tr`Take up the reins, walk on, look around`)}${lessons.map((c,i)=>choice('lesson'+i,c.name,c.question,false,passed(c)?tr`Clear`:i===n?tr`Next`:'')).join('')}</div>
 <div><span class="tag">${tr`Five tries with the trainer`}</span>${skills.map((k,i)=>{const c=homeRide(k,110);return choice('exercise'+i,c.name,c.question)}).join('')}</div><div><span class="tag">${tr`Practice`}</span>${choice('level',tr`Other riders`,tr`${strength()}, ${word(strength())}`)}${choice('field','Cross-country school',tr`35 fences in ten sectors`)}${[intro,...practice].map((c,i)=>i<2?'':choice('school'+i,c.name,detail(c))).join('')}</div></div>`,'',true)
}
export function fieldSchool(){
 page('field','train')
 const section=sectors[app.region],part=linked[app.region]
 const card=singleCard(part,'chain'+app.region,tr`Fences ${section.a}–${section.b}`)
 const all=sectors.map((d,i)=>choice('region'+i,d.name,tr`Fences ${d.a}–${d.b} · ${Math.round(linked[i].len)} m`,app.region===i)).join('')
 const list=singles.slice(section.a-1,section.b).map((c,k)=>singleCard(c,'single'+(section.a-1+k))).join('')
 panel('Cross-country school','',`<div class="fieldschool"><div><select id="regionpick" aria-label="${tr`Practice sector`}">${sectors.map((q,i)=>'<option value="'+i+'" '+(i===app.region?'selected':'')+'>'+q.a+'–'+q.b+' · '+say(q.name)+'</option>').join('')}</select><div class="sectorlist">${all}</div></div><div>${card}<p>${say(section.cue)}</p><span class="tag">${tr`One fence at a time`}</span>${list}</div></div>`,btn('school5',tr`Ride all 35`),true)
 const b=ui.querySelector<HTMLElement>('[data-act="region'+app.region+'"]')!
 if(b.offsetHeight){b.scrollIntoView({block:'nearest',inline:'center'});b.focus({preventScroll:true})}
 else el('regionpick').focus({preventScroll:true})
 function singleCard(c:Course,id:string,name=c.name){
  const best=personal(app.disk,c)
  return row(id,name,Math.round(c.len)+' m'+(c.g.some(g=>g.alt)?` · ${tr`two lines`}`:'')+(best?` · ${tr`Best ${time(best.result.time)} · ${best.result.score} pen.`}`:''))
 }
}
export function ghostControl(){
 if(!app.rehearsal||app.course.mode!==2)return ''
 const best=personal(app.disk,app.course)
 if(!best)return ''
 return `<span class="tag">${tr`Your best ride`}</span>${tabs([tr`Hide`,tr`Ride against it`],Number(app.withGhost),'ghost')}<p>${tr`${entryName(app.course,best.horse)} · ${time(best.result.time)} · ${best.result.score} penalties`}</p>`
}
// What the buttons do.
on('train',()=>training())
on('field',()=>fieldSchool())
on('region*',id=>{app.region=id;fieldSchool()})
on('chain*',id=>pick(linked[id],'field',true))
on('single*',id=>pick(singles[id],'field',true))
on('ghost*',id=>{app.withGhost=!!id;brief()})
on('exercise*',i=>pick(homeRide(skills[i],110),'train',true))
on('school*',id=>pick([intro,...practice][id],'train',true))
onScreen('train',{open:training})
onScreen('field',{open:fieldSchool})
