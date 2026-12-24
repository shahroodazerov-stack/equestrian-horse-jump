import {say,tr} from '../../../content/text'
import {coursesAt,hours,stops,visit,zones} from '../../../content/circuit'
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
import {classes,ordinal,primary,stat,teamFlag,time} from '../format'
import {minutes} from '../../interface/names'
import {horseAt} from '../../interface/pictures'
import {placeAt,places} from '../../../content/season-plan'
import {onScreen} from '../screens'
import {app} from '../state'
import {pick} from './brief'
import '../../light/choose.css'
// Day, evening or floodlights, as far as the place has them.
const light=()=>hours(app.site).includes(app.hour)?app.hour:hours(app.site)[0]
const fair=()=>visit(coursesAt(app.site)[app.track],app.site,app.mount,app.sand,!app.site&&light()==='night',light()==='evening')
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
const fences=(c:Course)=>c.g.filter(g=>g.k&&!g.alt).length,tallest=(c:Course)=>Math.max(...c.g.filter(g=>g.k).map(g=>g.h)).toFixed(2)
// The season as a list, by parts of the world. A place that counts twice stands once.
const listed=zones.map(([name,sites],z)=>({name,sites:sites.filter(i=>!zones.slice(0,z).some(q=>q[1].includes(i)))}))
const press=(act:string,on:boolean,kind='')=>`<button${kind?` class="${kind}"`:''} data-act="${act}" aria-pressed="${on}">`
function season(){
 if(app.wild>=0)return `<div class="cities">${trails.map((t,i)=>{const l=landOf(t)!,p=places[l.id];return `${press('land'+i,i===app.wild)}${teamFlag(p.flag)||'<span></span>'}<span>${p.flag}</span><b>${l.name}</b><small>${l.city}</small><span>${fences(t)}</span><em>${thousands(t.len)} m</em></button>`}).join('')}</div>`
 return `<div class="cities">${listed.map(z=>`<h4>${say(z.name)}</h4>${z.sites.map(i=>{const q=stops[i],p=placeAt(i);return `${press('city'+i,i===app.site)}${teamFlag(p.flag)||'<span></span>'}<span>${p.flag}</span><b>${q.city}</b><small>${q.name}</small><span>${q.sand?tr`Sand`:tr`Grass`}</span><em>${tallest(coursesAt(i)[0])}</em></button>`}).join('')}`).join('')}</div>`
}
// The chosen place: its classes as rows, then horse, ground, hour and weather.
function stop(){
 const trail=trails[app.wild]
 if(trail){
  const land=landOf(trail)!,best=Math.min(...Object.entries(app.disk.best).filter(([k])=>k.startsWith(trail.id+wetKey(withWeather(trail))+'-')).map(([,v])=>v))
  return `<div><h3>${land.name}</h3><small>${land.city}, ${land.region}</small></div>
 <div class="stats">${stat(tr`Fences`,String(fences(trail)))}${stat(tr`Length`,thousands(trail.len)+' m')}${stat(tr`Time allowed`,minutes(trail.limit))}${isFinite(best)?stat(tr`Your best`,best<10000?minutes(best):tr`${+(Math.floor(best/10000)).toFixed(1)} penalties`):''}</div>
 ${weather(trail)}${primary('enterLand','Enter')}`
 }
 const q=stops[app.site],tracks=coursesAt(app.site),wet=wetKey(enter()),h=hours(app.site)
 const mark=(c:Course)=>{const t=challenge(c)?challengeBest(c,app.mount,wet):Infinity,place=app.disk.career?.places[c.id];return isFinite(t)?!wet&&t<=goldTime(c,app.mount%3)?tr`Gold`:time(t):place?ordinal(place):''}
 return `<div><h3>${q.city}</h3><small>${q.name}</small></div>
 <div class="classes" role="group" aria-label="${tr`Class`}"><div class="head" aria-hidden="true"><span>${tr`Class`}</span><span>${tr`Efforts`}</span><span>${tr`Metres`}</span><span>${tr`Seconds`}</span><em>${tr`Best`}</em></div>${[0,2,1,3].map(i=>{const c=tracks[i];return `${press('class'+i,i===app.track)}<span><b>${c.name}</b><small>${classes[i]}</small></span><span>${fences(c)}</span><span>${Math.round(c.len)}</span><span>${Math.ceil(c.limit)}</span><em>${mark(c)}</em></button>`}).join('')}</div>
 <div class="fit">${btn('stable',`${headOf(app.mount)}<b>${lookOf(app.mount).horse.name}</b>`,'mountchip')}${tabs([tr`Grass`,tr`Sand`],+app.sand,'footing')}${h.length>1?tabs(h.map(k=>({day:tr`Day`,evening:tr`Evening`,night:tr`Floodlights`})[k]),h.indexOf(light()),'lights'):''}${weather(fair())}</div>${primary('enterGP','Enter')}`
}
const picture=()=>app.wild>=0?'land-'+landOf(trails[app.wild])!.id:app.site===0&&light()==='night'?'night':String(app.site)
export function circuit(){
 // Back from the briefing or the stable the same weather still waits.
 if(!['circuit','brief','stable'].includes(app.screen))draw()
 page('circuit')
 app.grandPrix=undefined
 panel(app.wild<0?tr`Grand Prix`:tr`Cross-country`,'',`<div class="season">${season()}</div><div class="stop">${stop()}</div>`,'',true,tr`Back`,picture(),'arrive')
 inSight()
}
// The chosen line stands in the middle of the list.
function inSight(){const b=ui.querySelector<HTMLElement>('.cities [aria-pressed=true]');if(b)b.parentElement!.scrollTop=b.offsetTop-(b.parentElement!.clientHeight-b.offsetHeight)/2}
function choose(act:string,id:number){
 if(act==='city'){app.site=id;app.sand=stops[id].sand}else app.wild=id
}
// With keys or a pad the list turns its own pages: the place under the board is
// the chosen one. With a mouse one passes over other lines on the way, so there
// a press chooses.
ui.addEventListener('laid',e=>{
 const at=(e as CustomEvent<HTMLElement>).detail,m=/^(city|land)(\d+)$/.exec(at.dataset?.act??'')
 if(app.screen!=='circuit'||!m||!app.byHand||at.getAttribute('aria-pressed')==='true')return
 choose(m[1],+m[2])
 for(const q of ui.querySelectorAll('.cities button'))q.setAttribute('aria-pressed',String(q===at))
 ui.querySelector('.stop')!.innerHTML=stop();
 const ground=ui.querySelector<HTMLImageElement>('.ground')!;ground.src=`./venues/${picture()}.webp`;ground.style.setProperty('--hx',String(horseAt(picture())))
})
// What the buttons do.
on('circuit',()=>{if(app.screen==='home')app.wild=-1;circuit()})
on('trails',()=>{app.wild=Math.max(0,app.wild);circuit()})
on('city* land*',(id,a)=>{
 choose(a.slice(0,4),id);circuit()
 ui.querySelector<HTMLButtonElement>('.cities [aria-pressed=true]')?.focus({preventScroll:true})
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
