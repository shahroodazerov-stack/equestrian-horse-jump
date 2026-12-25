// The cities against the clock, one line each. The picture and the words belong to the line on
// which the board stands, and the main button rides there. A second press on a line rides too.
// Whoever has only ridden one of them never gets here from the main menu: there one press rides.
import {stops} from '../../content/circuit'
import {placeAt} from '../../content/season-plan'
import {counted,say,spelt,tr} from '../../content/text'
import {on} from '../app/actions'
import {lookedAt} from '../app/coming'
import {page} from '../app/flow'
import {ordinal,teamFlag} from '../app/format'
import {barn} from '../app/pages/home'
import {onScreen} from '../app/screens'
import {app} from '../app/state'
import {take} from '../focus'
import {announce,legend,ui} from '../ui'
import {bestOf,board,clockCourse,fencesOf,lastPlace,nextTo,placeIn,places,total} from './clock'
import {rideIn} from './clock-page'
import {airOf,horseAt,isWide} from './pictures'
import {rider} from './names'
import './stage.css'
import './place.css'
import './cities.css'
let at=0
const siteOf=()=>places[at].site
// Under it stands what the course asks for: where the way inside lies, which is what the time hangs on.
// What was ridden there, and who is next. Before the first round that is the last name.
function standing(site:number){
 const c=clockCourse(app.horse,site),b=bestOf(app.disk,c.id),rows=board(c),time=b&&total(b)
 return {c,rows,time,place:time===undefined?0:placeIn(rows,time),next:nextTo(rows,time)}
}
function told(){
 const {c,rows,time,place,next}=standing(siteOf()),stop=stops[siteOf()]
 const mine=time===undefined?tr`First to beat: ${rider(next!.name)}, ${next!.time.toFixed(2)} s`:next?tr`${rider(next.name)} is ${(time-next.time).toFixed(2)} s ahead`:tr`Nobody was ever quicker here`
 return `<aside class="told"><p class="at">${teamFlag(placeAt(siteOf()).flag)}<b>${stop.name}</b><span>${counted(fencesOf(c),'fence')}</span></p><p class="best">${time===undefined?'':`<b>${tr`${time.toFixed(2)} s, ${ordinal(place)} of ${rows.length+1}`}</b> `}${mine}</p><p class="way">${say(c.question)}</p></aside>`
}
const lines=()=>`<div class="body lines">${places.map(({site},i)=>{const {time,place}=standing(site);return `<button data-act="town${i}" aria-pressed="${i===at}">${spelt(stops[site].city)}${time===undefined?'':`<small>${ordinal(place)}</small>`}</button>`}).join('')}</div>`
const foot=()=>`<footer class="bar"><div class="actions"><button class="primary" data-act="town-ride">${tr`Ride`}</button></div><div class="legend"><span>${legend.more}</span><button class="crumb" data-act="back"><i>${legend.back}</i>${tr`Main menu`}</button></div></footer>`
const stand=()=>{const pic=String(siteOf()),x=horseAt(pic);return `--hx:${x};--ox:${x<.5?0:60}%${isWide(pic)?';--zoom:1':''}`}
export function cities(){
 page('cities')
 at=Math.max(0,places.findIndex(p=>p.site===lastPlace(app.disk)))
 const won=places.filter(p=>standing(p.site).place===1).length
 ui.innerHTML=`<div class="cover stage panel lined clocktour arrive"><img class="ground" alt=""><header><h1>${tr`Against the clock`}</h1>${won?`<p>${tr`First in ${won} of ${places.length}`}</p>`:''}</header></div>`
 show();take(ui.querySelector<HTMLElement>('.primary'))
}
function show(here=''){
 const root=ui.querySelector<HTMLElement>('.panel')!,ground=root.querySelector<HTMLImageElement>('.ground')!
 for(const e of [...root.children])if(e!==ground&&e.tagName!=='HEADER')e.remove()
 root.insertAdjacentHTML('beforeend',lines()+told()+foot())
 ground.src=`./venues/${siteOf()}.webp`;ground.style.cssText=stand()
 root.classList.remove('rainy','floodlit','late');const air=airOf(clockCourse(app.horse,siteOf()));if(air)root.classList.add(air)
 if(here)take(ui.querySelector<HTMLElement>(`[data-act="${here}"]`))
 announce(spelt(stops[siteOf()].city))
 lookedAt(()=>({c:clockCourse(app.horse,siteOf()),horse:app.horse}),()=>barn().rest())
 for(const by of [1,places.length-1])new Image().src=`./venues/${places[(at+by)%places.length].site}.webp`
}
// With keys or a pad the line under the board is the chosen one. A mouse passes over others on
// its way, so there a press chooses.
ui.addEventListener('laid',e=>{
 const m=/^town(\d+)$/.exec((e as CustomEvent<HTMLElement>).detail.dataset?.act??'')
 if(app.screen==='cities'&&m&&app.byHand&&+m[1]!==at){at=+m[1];show(m[0])}
})
on('cities',cities)
on('town*',id=>{if(id===at)rideIn(siteOf());else{at=id;show('town'+id)}})
on('town-ride',()=>rideIn(siteOf()))
onScreen('cities',{open:cities})
