import {tr} from '../../../content/text'
import {intro} from '../../../content/courses'
import {linked,sectors,singles} from '../../../content/field'
import {lessons} from '../../../content/lessons'
import {homeRide,skills} from '../../../content/exercises'
import {ownBody} from '../../ride/core'
import {newest} from '../../riding-core'
import {practice} from '../../competition'
import {personal} from '../../field'
import {btn,tabs,ui} from '../../ui'
import {listPage,tellLine,type Line} from '../../interface/leaf'
import {on} from '../actions'
import {page} from '../flow'
import {entryName} from '../format'
import {onScreen} from '../screens'
import {app} from '../state'
import {steps} from '../../interface/ladder-page'
import {strength} from '../../interface/level-page'
import {minutes} from '../../interface/names'
import {brief,pick} from './brief'
import {nextLesson,passed} from './home'
// Four short lists instead of one long one: the page opens on the one ridden last.
let part=0
export function training(){
 page('train')
 const n=nextLesson(),groups:[string,Line[]][]=[
  [tr`Lessons`,[{act:'first',name:tr`The first minute`},...lessons.map((c,i)=>({act:'lesson'+i,name:c.name,note:passed(c)?tr`Clear`:'',first:i===n}))]],
  [tr`Five tries`,skills.map((k,i)=>({act:'exercise'+i,name:homeRide(k,110).name}))],
  [tr`Less help`,steps()],
  [tr`Practice`,[{act:'field',name:tr`Cross-country school`},...[intro,...practice].map((c,i)=>({act:'school'+i,name:c.name})).slice(2),{act:'level',name:tr`Other riders`,note:String(strength())}]]]
 listPage({title:tr`Training`,tabs:tabs(groups.map(g=>g[0]),part,'drill',true),groups:[['',groups[part][1]]]})
}
// The school in the open: ten stretches of the long course, and at the lower edge each
// of its fences alone.
const stretch=()=>{const d=sectors[app.region],best=personal(app.disk,linked[app.region]);return `${btn('chain'+app.region,tr`Ride`,'primary')}${singles.slice(d.a-1,d.b).map((c,k)=>btn('single'+(d.a-1+k),tr`Fence ${d.a+k}`)).join('')}${btn('school5',tr`All 35`)}${best?`<span class="was">${tr`Your best ${minutes(best.result.time)}`}</span>`:''}`}
export function fieldSchool(){
 page('field','train')
 listPage({title:tr`Field school`,groups:[['',sectors.map((d,i)=>({act:'region'+i,name:d.name,on:app.region===i}))]],foot:stretch()})
}
function choose(id:number){
 app.region=id;for(const b of ui.querySelectorAll('.lines [aria-pressed]'))b.setAttribute('aria-pressed',String((b as HTMLElement).dataset.act==='region'+id))
 // The buttons stay where they are and take the names of the other stretch.
 const row=ui.querySelector('.bar .actions')!,next=document.createElement('div');next.innerHTML=stretch()
 const now=[...row.children] as HTMLElement[],then=[...next.children] as HTMLElement[]
 then.forEach((e,i)=>{const old=now[i];if(!old){row.append(e);return}old.dataset.act=e.dataset.act;old.className=e.className;old.innerHTML=e.innerHTML})
 now.slice(then.length).forEach(e=>e.remove())
 tellLine('region'+id)
}
ui.addEventListener('laid',e=>{const m=/^region(\d+)$/.exec((e as CustomEvent<HTMLElement>).detail.dataset?.act??'');if(m&&app.byHand&&app.screen==='field'&&+m[1]!==app.region)choose(+m[1])})
export function ghostControl(){
 if(!app.rehearsal||app.course.mode!==2)return ''
 const best=personal(app.disk,app.course)
 if(!best)return ''
 return `<span class="tag">${tr`Your best ride`}</span>${tabs([tr`Hide`,tr`Ride against it`],Number(app.withGhost),'ghost')}<p>${tr`${entryName(app.course,best.horse)}, ${minutes(best.result.time)}, ${best.result.score} penalties`}</p>`
}
// What the buttons do.
on('train',()=>training())
on('drill*',i=>{part=i;training()})
on('field',()=>fieldSchool())
// A press on the chosen stretch rides it.
on('region*',id=>{if(app.screen!=='field'||app.region!==id){app.region=id;if(app.screen==='field')choose(id);else fieldSchool()}else pick(linked[id],'field',true)})
on('chain*',id=>pick(linked[id],'field',true))
on('single*',id=>pick(singles[id],'field',true))
on('ghost*',id=>{app.withGhost=!!id;brief()})
on('exercise*',i=>pick(homeRide(skills[i],110,newest(0)>=ownBody),'train',true))
on('school*',id=>pick([intro,...practice][id],'train',true))
onScreen('train',{open:training})
onScreen('field',{open:fieldSchool})
