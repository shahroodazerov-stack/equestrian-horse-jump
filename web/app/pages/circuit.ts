import {say,spelt,tr} from '../../../content/text'
import {coursesAt,firstHour,hourOf,hours,stops,visit,zones} from '../../../content/circuit'
import {byEase,landOf,trails} from '../../../content/country'
import {Course} from '../../../content/courses'
import {challenge} from '../../../content/pace'
import {chosen,draw,skies,toRider,underSky,withWeather} from '../../light/choose'
import {conditionsOf,everWet} from '../../light/conditions'
import {thousands} from '../../show'
import {announce,btn,legend,tabs,ui} from '../../ui'
import {take} from '../../focus'
import {button} from '../../glyph'
import {ribbon} from '../../interface/ribbon'
import {lookOf} from '../../wardrobe'
import {on} from '../actions'
import {lookedAt} from '../coming'
import {action,page,unlock} from '../flow'
import {classes,ordinal,tall,teamFlag} from '../format'
import {minutes,seconds} from '../../interface/names'
import {fencesOf} from '../../interface/clock'
import {bestLine,lastTrail,rankOn,toBeatLine} from '../../interface/wild-page'
import {airOf,horseAt,isWide} from '../../interface/pictures'
import {times} from '../../interface/times'
import {placeAt,places} from '../../../content/season-plan'
import {onScreen} from '../screens'
import {app} from '../state'
import {input} from '../input'
import {pick} from './brief'
import {barn} from './home'
import '../../interface/stage.css'
import '../../interface/place.css'
// Day, evening or floodlights, as far as the place has them. Each place opens in the light that
// it is known for, until the player has turned the light himself. Then his holds everywhere.
let turned=false
const light=()=>hours(app.site).includes(app.hour)?app.hour:firstHour(app.site)
const fair=()=>visit(coursesAt(app.site)[app.track],app.site,app.mount,app.sand,light())
export const enter=()=>withWeather(fair())
// A ride with water in it has a best of its own, see bestKey in web/vault.ts.
const wetKey=(c:Course)=>everWet(conditionsOf(c))?'w':''
// The vault already stores a best per assist and line setting. Keep
// each mount separate and show its quickest clear on either surface.
function challengeBest(c:Course,mount:number,wet=''){
 const prefix=c.id+'m'+mount+wet+'-'
 return Math.min(...Object.entries(app.disk.best).filter(([k,v])=>k.startsWith(prefix)&&v>0&&v<10000).map(([,v])=>v))
}
// As they are numbered on the course: a double is one fence.
// The season in one line, by parts of the world. A place that counts twice stands once.
const order=[...new Set(zones.flatMap(q=>q[1]))]
const press=(act:string,on:boolean,kind='')=>`<button${kind?` class="${kind}"`:''} data-act="${act}" aria-pressed="${on}">`
// What was done in a class: the best place, and the best ride that is still on the disk.
function done(c:Course){
 const place=app.disk.career?.places[c.id]??0,rides=app.disk.rides.filter(r=>r.c.id===c.id&&r.c.circuit?.site===app.site&&r.result.status===1).map(r=>r.result).sort((a,b)=>a.score-b.score||a.time-b.time),best=rides[0]
 const time=challenge(c)?challengeBest(c,app.mount,wetKey(enter())):Infinity
 return {place,best:best?`${+best.score.toFixed(2)} / ${seconds(best.time)}`:isFinite(time)?`0 / ${seconds(time)}`:''}
}
// The time of day stands open under the name of the place, and Q and E or the shoulders of the pad turn it
// from anywhere on the page. A hall without daylight has no time to choose.
const clock=(h=hours(app.site))=>h.length<2?'':tabs(h.map(k=>times[k]),h.indexOf(light()),'lights',true)
// One press takes the next one of a few: horse, ground and weather.
const turn=(act:string,at:number,names:string[])=>names.length<2?'':`<button class="secondary" data-act="${act}${(at+1)%names.length}" aria-label="${names[at]}">${names[at]}</button>`
function classRow(){
 const tracks=coursesAt(app.site)
 return `<div class="events" role="group" aria-label="${tr`Class`}">${[0,2,1,3].map(i=>{const c=tracks[i],q=done(c);return `${press('class'+i,i===app.track)}<b>${classes[i]}</b><span>${tall(c)} m</span><span>${tr`${fencesOf(c)} fences`}</span>${q.place?`<em>${ribbon(q.place)}${ordinal(q.place)}</em>`:''}${q.best?`<em>${q.best}</em>`:''}</button>`}).join('')}</div>`
}
// The name of the place, as large as it goes, and after it the names of the next ones.
function names(){
 const at=Math.max(0,order.indexOf(app.site)),turned=[...order.slice(at),...order.slice(0,at)]
 return `<div class="towns">${turned.map((i,k)=>`<button data-act="city${i}" aria-pressed="${!k}"${k?'':` style="--len:${stops[i].city.length}"`}${k>6?' tabindex="-1"':''}>${spelt(stops[i].city)}</button>`).join('')}</div>`
}
function place(){
 const q=stops[app.site],p=placeAt(app.site),c=fair(),dampened=underSky(c)?toRider(withWeather(c)):''
 return `<div class="body place">${names()}<p class="at">${teamFlag(p.flag)}<b>${q.name}</b>${dampened?`<span aria-live="polite">${dampened}</span>`:''}</p>${clock()}${classRow()}</div>
 <footer class="bar"><div class="actions"><button class="primary" data-act="enterGP" data-step="place" data-first>${tr`Ride`}</button>${btn('stable',lookOf(app.mount).horse.name,'secondary mountchip')}${turn('footing',+app.sand,[tr`Grass`,tr`Sand`])}${underSky(c)?turn('weather',chosen.sky,skies):''}</div>`
}
// Open country: one list at the left, and the picture changes with the line.
function lands(){
 const trail=trails[app.wild],land=landOf(trail)!,best=bestLine(trail),beat=toBeatLine(trail)
 return `<div class="body lines">${byEase.map(i=>`${press('land'+i,i===app.wild)}${say(landOf(trails[i])!.name)}${rankOn(trails[i])?`<small>${rankOn(trails[i])}</small>`:''}</button>`).join('')}</div>
 <aside class="told"><p class="at">${teamFlag(places[land.id].flag)}<b>${say(land.city)}</b><span>${say(land.region)}</span></p><p class="facts"><b>${thousands(trail.len)} m</b><b>${tr`${fencesOf(trail)} fences`}</b><b>${minutes(trail.limit)}</b></p>${[beat,best].map(q=>q?`<p class="best">${q[0]} <b>${q[1]}</b></p>`:'').join('')}${underSky(trail)&&toRider(withWeather(trail))?`<p class="best">${toRider(withWeather(trail))}</p>`:''}</aside>
 <footer class="bar"><div class="actions"><button class="primary" data-act="enterLand">${tr`Ride`}</button>${underSky(trail)?turn('weather',chosen.sky,skies):''}</div>`
}
const picture=()=>app.wild>=0?'land-'+landOf(trails[app.wild])!.id:app.site===0&&light()==='night'?'night':String(app.site)
// Where the horse stands in the picture, and to which side it may step nearer.
const stand=()=>{const x=horseAt(picture());return `--hx:${x};--ox:${x<.5?0:60}%${isWide(picture())?';--zoom:1':''}`}
const air=()=>airOf(app.wild<0?enter():withWeather(trails[app.wild]))
const next=(by:number)=>order[(order.indexOf(app.site)+by+order.length)%order.length]
const inside=()=>app.wild>=0?lands():place()
export function circuit(){
 // Back from the briefing or the stable the same weather still waits.
 if(!['circuit','brief','stable'].includes(app.screen))draw()
 page('circuit')
 app.grandPrix=undefined
 const title=app.wild<0?tr`Grand Prix`:tr`Cross-country`
 ui.innerHTML=`<div class="cover stage panel ${app.wild<0?'tourpage':'lined'} ${air()} arrive"><img class="ground" alt="" style="${stand()}" src="./venues/${picture()}.webp"><header><h1>${title}</h1></header>${foot(inside())}</div>`
 announce(title+(app.wild<0?', '+spelt(stops[app.site].city):''));ahead()
}
const foot=(html:string)=>html+`<div class="legend">${app.wild<0?`<span class="turner"><button data-act="other-1" aria-label="${tr`Previous place`}"><i>←</i></button><button data-act="other1" aria-label="${tr`Next place`}"><i>→</i></button>${tr`Place`}</span>${app.wild<0&&hours(app.site).length>1?`<span class="turner"><i class="k"><kbd>Q</kbd><kbd>E</kbd></i><i class="p">${button(input.pad,4)}${button(input.pad,5)}</i>${tr`Time of day`}</span>`:''}`:`<span>${legend.more}</span>`}<button class="crumb" data-act="back"><i>${legend.back}</i>${tr`Back`}</button></div></footer>`
// The pictures of the next two places are there before anybody goes on.
// And the place itself is built behind its photograph, for the horse that will be ridden there.
const rides=()=>app.wild<0?{c:enter(),horse:app.mount%3}:{c:withWeather(trails[app.wild]),horse:app.horse}
function ahead(){
 lookedAt(rides,()=>barn().rest())
 if(app.wild<0)for(const by of [1,-1])new Image().src=`./venues/${next(by)}.webp`
}
// Another place: the picture cuts, the name comes in from the side one went to.
function show(by=0){
 const root=ui.querySelector<HTMLElement>('.panel'),ground=root?.querySelector<HTMLImageElement>('.ground');if(!root||!ground)return circuit()
 const at=ui.querySelector<HTMLElement>('.here')?.dataset.act??''
 for(const e of [...root.children])if(e!==ground&&e.tagName!=='HEADER')e.remove()
 root.insertAdjacentHTML('beforeend',foot(inside()))
 ground.src=`./venues/${picture()}.webp`;ground.style.cssText=stand()
 root.classList.remove('rainy','floodlit','late','early');const now=air();if(now)root.classList.add(now)
 root.style.setProperty('--from',String(by));root.classList.remove('turned');void root.offsetWidth;if(by)root.classList.add('turned')
 take(ui.querySelector<HTMLElement>(`[data-act="${at}"]`)??ui.querySelector<HTMLElement>('.events [aria-pressed=true]')??ui.querySelector<HTMLElement>('.primary'))
 announce(app.wild<0?spelt(stops[app.site].city):say(landOf(trails[app.wild])!.name));ahead()
}
function choose(act:string,id:number){
 if(act==='city'){app.site=id;app.sand=stops[id].sand;if(!turned)app.hour=firstHour(id)}else app.wild=id
}
const go=(by:number)=>{choose('city',next(by));show(by)}
on('other*',(id,a)=>go(a.endsWith('-1')?-1:1))
// Left and right on RIDE go to another place. A press on it rides.
ui.addEventListener('step',e=>{if((e.target as HTMLElement).dataset?.step!=='place')return;e.stopImmediatePropagation();go((e as CustomEvent).detail)},true)
ui.addEventListener('click',e=>{const b=(e.target as HTMLElement).closest<HTMLElement>('[data-step=place]');if(!b)return;e.stopPropagation();unlock();action('enterGP')},true)
// With keys or a pad the line under the board is the chosen one. With a mouse one
// passes over other lines on the way, so there a press chooses.
ui.addEventListener('laid',e=>{
 const at=(e as CustomEvent<HTMLElement>).detail,m=/^(land|class|lights)(\d+)$/.exec(at.dataset?.act??'')
 if(app.screen!=='circuit'||!m||!app.byHand||at.getAttribute('aria-pressed')==='true')return
 if(m[1]==='lights'){at.click();return}
 if(m[1]==='class'){app.track=+m[2];for(const q of ui.querySelectorAll('.events button'))q.setAttribute('aria-pressed',String(q===at));ahead();return}
 choose(m[1],+m[2]);show()
})
// What the buttons do.
on('circuit',()=>{if(['home','rides'].includes(app.screen))app.wild=-1;circuit()})
on('trails',()=>{if(app.wild<0)app.wild=lastTrail(app.disk);circuit()})
on('city* land*',(id,a)=>{
 const was=order.indexOf(app.site);choose(a.slice(0,4),id)
 if(a.startsWith('city')){show(order.indexOf(id)<was?-1:1);take(ui.querySelector<HTMLElement>('.primary'))}
 else show()
})
on('class* footing* lights* weather* mount*',(id,a)=>{
 if(a.startsWith('class'))app.track=id
 else if(a.startsWith('footing'))app.sand=!!id
 else if(a.startsWith('weather'))chosen.sky=id
 else if(a.startsWith('lights')){app.hour=hours(app.site)[id];turned=true}
 else app.mount=id
 // Horse, ground and weather stand under the same name with another value. Whoever turns the time from
 // another button stays on that one.
 const kind=a.replace(/\d+$/,''),from=ui.querySelector<HTMLElement>('.here')?.dataset.act??'';show()
 if(kind==='lights'&&!from.startsWith(kind))return
 take(ui.querySelector<HTMLElement>(kind!=='footing'&&kind!=='weather'&&kind!=='mount'?`[data-act="${a}"]`:`.actions [data-act^="${kind}"]`))
})
on('jumpOff',()=>{
if(!app.course.circuit)return
 // The class goes on in the weather that it began in.
 const {conditions}=app.course
 ;({site:app.site,mount:app.mount,sand:app.sand}=app.course.circuit)
 app.hour=hourOf(app.course.circuit)
 app.track=1;app.horse=app.mount%3
 pick({...fair(),...(conditions?{conditions}:{})},'circuit')
})
on('enterLand',()=>pick(withWeather(trails[app.wild]),'circuit'))
// Another time on the page before the ride: the same class once more, in the next light.
on('before-time',()=>{const h=hours(app.site);app.hour=h[(h.indexOf(light())+1)%h.length];turned=true;pick(enter(),'circuit')
 const now=()=>ui.querySelector<HTMLElement>('[data-act=before-time]');if(!now())action('before-more');take(now())})
on('enterGP',()=>{app.horse=app.mount%3;pick(enter(),'circuit')})
onScreen('circuit',{open:circuit})
