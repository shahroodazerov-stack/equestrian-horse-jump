// The end of the first evening. In place of a next lesson he is taken home: the walk at night
// of web/yard/homecoming, whatever the place was, once. Out of its dark comes the morning, at
// the door the game began with: he has the first sun on him and what he won beside him, and he
// calls first. The page has his name, the hour, who is next, and one press goes on.
import {satinOf,yearOf} from '../yard/won'
import {gate} from '../yard/homecoming/rules'
import {voices} from '../yard/homecoming/voices'
import {stalls} from '../yard/pages/stalls'
import {say,tr} from '../../content/text'
import {stops} from '../../content/circuit'
import {lessons} from '../../content/lessons'
import {on} from '../app/actions'
import {persist} from '../app/apply'
import {page} from '../app/flow'
import {entryName} from '../app/format'
import {nextLesson} from '../app/pages/home'
import {onScreen} from '../app/screens'
import {app} from '../app/state'
import {announce,legend,ui} from '../ui'
import {fetchPlace} from './curtain'
import {door} from './door'
import {isFirstNight} from './first-class'
import {eveningOf,morningWords,nextShow} from './morning'
import type {Offer} from './offer'
import {placed} from './rosette-won'
import './stage.css'
import './morning.css'
export const morningAt='07:10'
// Nobody has walked him home yet. A jump-off that waits comes first.
export const walkWaits=()=>isFirstNight(app.course)&&!app.disk.night&&!!app.outcome&&!app.outcome.waiting
export const walkHome=():Offer=>({act:'night-home',text:tr`Take ${entryName(app.course,app.horse)} home`})
on('night-home',()=>{
 const out=app.outcome,look=app.course.circuit?.mount??app.horse,name=entryName(app.course,app.horse);if(!out){morning();return}
 const e=app.disk.night??=eveningOf(out.rows,look,name);persist()
 const at=stalls().at,box=stalls().list[look]?.horse
 const night=box&&{horse:box,guest:look,at,key:'first '+(e?.at??0),...(placed(out.place,out.rows.length)?{won:{at,place:out.place,satin:satinOf('FRA',out.place),town:'Paris',year:yearOf(1),level:1}}:{})}
 if(!night||!gate.open?.(morning,night))morning()
})
let greets=0
function morning(){
 const e=app.disk.night;page('morning');app.lessonAt=-1;app.grandPrix=undefined
 const n=nextLesson(),go:Offer=n>=0?{act:'lesson',text:n===1?tr`Lesson 2, you steer`:tr`Lesson ${n+1}, ${lessons[n].name}`}:{act:'career',text:tr`New career`}
 const words=e?morningWords(e):[]
 ui.innerHTML=`<div class="cover stage panel morning"><i class="dark" aria-hidden="true"></i><header><h1>${e?.horse??stalls().list[0].horse.name}</h1><p class="when">${morningAt}</p></header><div class="tale">${words.map(w=>`<p>${w}</p>`).join('')}</div><footer class="bar"><div class="actions"><button class="primary" data-act="${go.act}" data-first>${go.text}</button><button class="secondary" data-act="morning-show">${tr`${say(stops[nextShow].city)}, against the clock`}</button></div><div class="legend"><span>${legend.more}</span><button class="crumb" data-act="home"><i>${legend.back}</i>${tr`Main menu`}</button></div></footer></div>`
 announce([e?.horse,morningAt,...words].filter(Boolean).join('. '))
 door.barn?.open();fetchPlace(nextShow)
 // He has heard the step on the stones.
 clearTimeout(greets);const v=voices(app.audio,()=>app.cfg.horseMix),here=()=>app.screen==='morning'
 greets=window.setTimeout(()=>{if(here())v.answer(1.6,.25);setTimeout(()=>v.dispose(),4000)},app.cfg.reduced?300:1500)
}
onScreen('morning',{open:morning,frame:(now,dt)=>door.barn?.frame(now,dt)})
