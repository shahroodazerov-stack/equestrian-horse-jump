import {say,tr} from '../../../content/text'
import {coursesAt,floodlit,hours,stops,visit,zones} from '../../../content/circuit'
import {landOf,trails} from '../../../content/country'
import {Course} from '../../../content/courses'
import {challenge,goldTime} from '../../../content/pace'
import {chosen,draw,skies,toRider,underSky,withWeather} from '../../light/choose'
import {conditionsOf,everWet} from '../../light/conditions'
import {headOf} from '../../portraits'
import {thousands} from '../../show'
import {btn,panel,tabs,ui} from '../../ui'
import {lookOf} from '../../wardrobe'
import {on} from '../actions'
import {page} from '../flow'
import {classes,detail,ordinal,primary,stat,time} from '../format'
import {onScreen} from '../screens'
import {app} from '../state'
import {pick} from './brief'
import '../../light/choose.css'
// Day, evening or floodlights, as far as the place has them.
const light=()=>hours(app.site).includes(app.hour)?app.hour:hours(app.site)[0]
const fair=()=>visit(coursesAt(app.site)[app.track],app.site,app.mount,app.sand,light()==='night'&&floodlit(app.site),light()==='evening')
export const enter=()=>withWeather(fair())
// A ride with water in it has a best of its own, see bestKey in web/vault.ts.
const wetKey=(c:Course)=>everWet(conditionsOf(c))?'w':''
// The four kinds of weather and what the chosen one does to the riding.
const weather=(c:Course)=>underSky(c)?`<div class="skies">${tabs(skies,chosen.sky,'weather')}<p aria-live="polite">${toRider(withWeather(c))}</p></div>`:''
// The vault already stores a best per assist and line setting. Keep
// each mount separate and show its quickest clear on either surface.
function challengeBest(c:Course,mount:number,wet=''){
 const prefix=c.id+'m'+mount+wet+'-'
 return Math.min(...Object.entries(app.disk.best).filter(([k,v])=>k.startsWith(prefix)&&v>0&&v<10000).map(([,v])=>v))
}
export function circuit(){
 // Back from the briefing or the stable the same weather still waits.
 if(!['circuit','brief','stable'].includes(app.screen))draw()
 page('circuit')
 app.grandPrix=undefined
 if(app.wild>=0)app.zone=zones.length
 else if(!zones[app.zone]?.[1].includes(app.site))app.zone=zones.findIndex(z=>z[1].includes(app.site))
 const stop=stops[app.site],tracks=coursesAt(app.site),trail=trails[app.wild],land=trail&&landOf(trail)!,ridden=trail?Math.min(...Object.entries(app.disk.best).filter(([k])=>k.startsWith(trail.id+wetKey(withWeather(trail))+'-')).map(([,v])=>v)):0
 const atlas=`<div class="atlas"><div class="zones" role="group" aria-label="${tr`Part of the world`}">${[...zones.map(z=>say(z[0])),tr`Cross-country`].map((n,i)=>`<button data-act="zone${i}" aria-pressed="${i===app.zone}">${n}</button>`).join('')}</div>
 <div class="cities">${stops.map((q,i)=>`<button ${zones[app.zone]?.[1].includes(i)?'':'hidden'} data-act="city${i}" aria-pressed="${app.wild<0&&i===app.site}"><img alt="" loading="lazy" src="./venues/${i}-small.webp"><em></em><b>${q.city}</b><small>${q.name}</small></button>`).join('')}${trails.map((t,i)=>{const l=landOf(t)!;return `<button ${app.zone===zones.length?'':'hidden'} data-act="land${i}" aria-pressed="${i===app.wild}"><img alt="" loading="lazy" src="./venues/land-${l.id}-small.webp"><b>${l.name}</b><small>${tr`${thousands(t.len)} m · ${t.g.filter(g=>g.k&&!g.alt).length} fences`}</small></button>`}).join('')}</div></div>`
 if(trail&&land)panel(land.name,land.city+', '+land.region,`<div class="stop"><p>${say(trail.question)}</p>
 <div class="stats">${stat(tr`Length`,thousands(trail.len)+' m')}${stat(tr`Fences`,String(trail.g.filter(g=>g.k&&!g.alt).length))}${stat(tr`Time allowed`,time(trail.limit).slice(0,-3))}${isFinite(ridden)?stat(tr`Your best`,ridden<10000?tr`Clear, ${time(ridden)}`:tr`${+(Math.floor(ridden/10000)).toFixed(1)} penalties`):''}</div>
 ${weather(trail)}<div class="actions">${primary('enterLand','Enter')}</div></div>${atlas}`,'',true,tr`Back`,'land-'+land.id,'arrive')
 else panel(stop.city,stop.name,`<div class="stop"><p>${say(stop.description)}</p>
 <div class="classes" role="group" aria-label="${tr`Class`}">${[0,2,1,3].map(i=>`<button data-act="class${i}" aria-pressed="${i===app.track}"><b>${tracks[i].name}</b><small>${classes[i]} · ${detail(tracks[i])}</small><em></em></button>`).join('')}</div>
 <div class="fit">${primary('enterGP','Enter')}${btn('stable',`${headOf(app.mount)}<b>${lookOf(app.mount).horse.name}</b>`,'mountchip')}${tabs([tr`Grass`,tr`Sand`],+app.sand,'footing')}${hours(app.site).length>1?tabs(hours(app.site).map(h=>({day:tr`Day`,evening:tr`Evening`,night:tr`Floodlights`})[h]),hours(app.site).indexOf(light()),'lights'):''}${weather(fair())}</div></div>${atlas}`,'',true,tr`Back`,app.site===0&&light()==='night'?'night':String(app.site),'arrive')
 const best=(c:Course,wet='')=>challengeBest(c,app.mount,wet),wet=wetKey(enter())
 ui.querySelectorAll<HTMLElement>('.classes button').forEach(b=>{
  const c=tracks[+b.dataset.act!.slice(5)],t=challenge(c)?best(c,wet):Infinity,place=app.disk.career?.places[c.id]
  b.querySelector('em')!.textContent=isFinite(t)?!wet&&t<=goldTime(c,app.mount%3)?tr`Gold`:time(t):place?ordinal(place):''
 })
 stops.forEach((_,i)=>{const c=coursesAt(i)[3];if(best(c)<=goldTime(c,app.mount%3))ui.querySelector('[data-act=city'+i+'] em')!.textContent=tr`Gold`})
 const b=ui.querySelector<HTMLElement>('.cities [aria-pressed=true]')
 if(b)b.parentElement!.scrollLeft=b.offsetLeft-(b.parentElement!.clientWidth-b.offsetWidth)/2
}
// What the buttons do.
on('circuit',()=>{if(app.screen==='home'||app.screen==='else')app.wild=-1;circuit()})
on('trails',()=>{app.wild=Math.max(0,app.wild);circuit()})
on('city*',id=>{
 app.site=id;app.wild=-1;app.sand=stops[id].sand;circuit()
 ui.querySelector<HTMLButtonElement>('.cities [aria-pressed=true]')?.focus({preventScroll:true})
})
on('land*',id=>{
 app.wild=id;circuit()
 ui.querySelector<HTMLButtonElement>('.cities [aria-pressed=true]')?.focus({preventScroll:true})
})
on('zone*',id=>{
 app.zone=id
 ui.querySelectorAll<HTMLElement>('.zones button').forEach((q,i)=>q.setAttribute('aria-pressed',String(i===id)))
 ui.querySelectorAll<HTMLElement>('.cities button').forEach((q,i)=>q.hidden=i<stops.length?!zones[id]?.[1].includes(i):id!==zones.length)
})
on('class* footing* lights* weather* mount*',(id,a)=>{
 if(a.startsWith('class'))app.track=id
 else if(a.startsWith('footing'))app.sand=!!id
 else if(a.startsWith('weather'))chosen.sky=id
 else if(a.startsWith('lights'))app.hour=hours(app.site)[id]
 else app.mount=id
 circuit()
 ui.querySelector<HTMLElement>('[data-act="'+a+'"]')?.focus()
})
on('jumpOff',()=>{
if(!app.course.circuit)return
 // The class goes on in the weather that it began in.
 const {conditions}=app.course
 ;({site:app.site,mount:app.mount,sand:app.sand}=app.course.circuit)
 app.hour=app.course.circuit.hour??(app.course.circuit.floodlights?'night':'day')
 app.track=1;app.horse=app.mount%3
 pick({...fair(),...(conditions?{conditions}:{})},'circuit')
})
on('enterLand',()=>pick(withWeather(trails[app.wild]),'circuit'))
on('enterGP',()=>{app.horse=app.mount%3;pick(enter(),'circuit')})
onScreen('circuit',{open:circuit})
