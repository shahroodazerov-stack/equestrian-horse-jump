import {saddle} from '../interface/duel'
import {language,say,spelt,tr} from '../../content/text'
import {coursesAt,stops} from '../../content/circuit'
import {landOf,trails} from '../../content/country'
import {atHome} from '../../content/home'
import {Course,label} from '../../content/courses'
import {test} from '../../content/tests'
import {Session} from '../competition'
import {keys} from '../controls'
import {drawn as hasFlag,flag as paintFlag} from '../flags'
import {aid} from '../glyph'
import {thousands} from '../show'
import {RideEvent} from '../sim'
import {announce,btn} from '../ui'
import {lookOf} from '../wardrobe'
import {allowed} from '../interface/names'
import {input} from './input'
import {app} from './state'
export const time=(secs:number)=>{let ticks=Math.round(secs*100);return Math.floor(ticks/6000)+':'+String(Math.floor(ticks%6000/100)).padStart(2,'0')+'.'+String(ticks%100).padStart(2,'0')}
export const primary=(action:string,text:string)=>btn(action,text,'primary','right')
export const hint=(k:string,rider?:boolean)=>aid(input,k,rider)
// On a controller the leg asks for canter and a button of its own steps him back.
export const canterHint=()=>hint(input.device==='pad'&&input.saddle()?'jump':'up')
export const backHint=()=>hint(input.device==='pad'&&input.saddle()?'back':'down')
// Aids are written into the texts by name or by their first keys. Show the
// ones that are in force on the player's own device.
const letters:Record<string,string>={V:'latR',Z:'latL',E:'long',X:'lead',Space:'jump',Shift:'collect'}
// A comma or a full stop stands close to its key.
const close=(key:string,mark:string)=>mark&&key.includes('<')?`<span class="close">${key}${mark}</span>`:key+mark
export const spoken=(text:string)=>say(text).replace(/\{(\w+)\}([,.]?)/g,(_,k,mark)=>close(hint(k)||keys[k as keyof typeof keys][1].split(',')[0].toLowerCase(),mark)).replace(/^[a-z]/,c=>c.toUpperCase())
 .replace(/\b(Hold|with|Use|Touch|press|by) (V|Z|E|X|Space|Shift)\b([,.]?)/g,(_,verb,k,mark)=>verb+' '+close(hint(letters[k]),mark))
export const stat=(k:string,v:string)=>`<div class="stat"><span class="tiny">${say(k)}</span><strong>${v}</strong></div>`
const flag=(on:boolean)=>on?'checked':''
export const title=(c:Course)=>c.mode===2?tr`Cross-country`:c.mode===1?tr`Dressage`:tr`Show jumping`
const counted=(c:Course)=>{const n=c.g.filter(g=>g.k&&!g.alt).length;return c.mode===2?tr`${n} fences`:c.id==='intro'?tr`${n} effort`:tr`${n} efforts`}
export const detail=(c:Course)=>c.mode===1?tr`${test(c.id).length} movements`+' · 20 × 60 m':counted(c)+' · '+thousands(c.len)+' m · '+allowed(c)
const ruleset:Record<string,[string,string][]>={
 'Jumping faults':[[tr`Rail down, or a foot in the water`,'4'],[tr`First refusal`,'4'],[tr`Second refusal`,tr`Out`],[tr`Time, each second over`,'1'],[tr`Twice the time allowed`,tr`Out`]],
 'Dressage marks':[[tr`Line`,'30%'],[tr`Rhythm`,'25%'],[tr`Execution`,'20%'],[tr`Balance`,'15%'],[tr`Transitions`,'10%'],[tr`Missed movement`,'0']],
 'Cross-country penalties':[[tr`First refusal`,'20'],[tr`Second refusal`,'40'],[tr`Third refusal`,tr`Out`],[tr`Time, each second over`,'0.4']]
}
const notes:Record<string,string>={
 jump:tr`Best 45 after three rounds go to Final A, three per nation at most, and start from zero. Best 20 go to Final B. Equal faults: time decides.`,
 short:tr`Both rounds count. Equal faults: time of the second round.`,
 team:tr`Four riders, best three count.`,
 dress:tr`Mean of three tests, then the last test.`,
 event:tr`Dressage penalties are 1.5 times the points missing to 100%. Team: best three of five. Best 25 jump again for the individual places.`
}
// A fold that opens below the edge of its page comes into view.
export const reveal=(e:Event)=>{const d=e.target as HTMLDetailsElement;if(d.open)d.scrollIntoView({block:'nearest',behavior:app.cfg.reduced?'auto':'smooth'})}
// The rules that matter on this course, as the judges would list them.
export const rules=()=>`<table class="rules"><tbody>${[...ruleset[Object.keys(ruleset)[app.course.mode===3?0:app.course.mode]],...(roaming()?[[tr`Walking in after the last fence`,'20']]:[])].map(([a,b])=>`<tr><td>${a}</td><td>${b}</td></tr>`).join('')}</tbody></table><p>${app.course.mode===1?tr`Marks count by their coefficient.${(app.course.id==='music'?` ${tr`Freestyle: 14% of each mark is for the music.`}`:'')}`:tr`Red flag on the right. After a refusal in a combination start again from A. The clock runs on.`}</p>${app.round?`<p>${notes[app.round.id]}</p>`:''}`
export function toast(txt:string){
 document.querySelector('.notice')?.remove()
 let d=document.createElement('div');d.className='notice';d.textContent=txt;document.body.append(d)
 setTimeout(()=>d.remove(),4000);announce(txt)
}
const prints=new Map<string,string>()
export function colours(team:string){
 if(!prints.has(team)){const c=document.createElement('canvas');c.width=180;c.height=120;const x=c.getContext('2d')!;x.scale(3,3);paintFlag(x,team);prints.set(team,c.toDataURL())}
 return prints.get(team)!
}
export const boardLine=()=>{const p=entrant();return p.team+'   '+p.bib+'   '+p.name+'   '+entryName(app.course,app.horse)}
export const mountOf=(c:Course,h:number)=>c.entry?c.entry.mount:c.circuit?c.circuit.mount:h
export const entryName=(c:Course,h:number)=>c.entry?.horse??lookOf(mountOf(c,h)).horse.name
// Two riders on one computer: this ride belongs to one of them and to nobody's career.
export const dueling=()=>!!app.duel&&app.course===app.duel.course
// The short course that is ridden again and again, with four seconds for a rail.
export const clocked=()=>!!app.clock&&app.course===app.clock
// A cross-country course from the main menu, ridden for itself. It has a board of its own.
export const roaming=(c:Course=app.course)=>c.mode===2&&!c.entry&&!app.round&&!app.rehearsal&&app.lessonAt<0&&!dueling()&&trails.some(t=>t.id===c.id)
// A ride of the career names its own rider and horse.
// Rider, nation and number as entered. A championship keeps the names it began with.
export const entrant=(q:Session|undefined=app.round,m=mountOf(app.course,app.horse))=>{
 const {rider}=lookOf(m)
 if(dueling())return {name:app.duel!.setup.sides[saddle(app.duel!)].name,team:rider.team,bib:rider.number}
 if(app.course.entry)return {name:app.course.entry.name,team:app.course.entry.team,bib:rider.number}
 return q?.entrant??{name:rider.name,team:rider.team,bib:rider.number}
}
// At a venue the city is shown on its own, so leave it out of the title.
// What is ridden in the ring at home has no town. Without a ring of its own a course
// would be in Athens, the first of the stops.
const cityOf=(c:Course)=>landOf(c)?.city??stops[c.circuit?.site??0].city
export const townOf=(c:Course)=>atHome(c)?tr`At home`:spelt(cityOf(c))
// The data name a course in English and with its city before it.
const alone=(c:Course)=>!atHome(c)&&c.name.startsWith(cityOf(c)+' · ')?c.name.slice(cityOf(c).length+3):c.name
// A class is called what it is: Grand Prix 1.40 m. Shows give their classes
// names of sponsors, and this game has none. The career writes its own.
export const tall=(c:Course)=>(Math.round(Math.max(...c.g.filter(g=>g.k).map(g=>g.h))*20)/20).toFixed(2)
// A course built lower or higher has the letters of its height behind its own.
const className=(i:number,c:Course)=>classes[i]&&`${classes[i]} ${tall(c)} m`
const plainName=(c:Course)=>c.circuit&&!c.entry?className(coursesAt(c.circuit.site).slice(0,4).findIndex(q=>c.id.startsWith(q.id)),c):undefined
// The second round of a Grand Prix is its jump-off, and not the class that is ridden over the same course.
const ofGrandPrix=(c:Course,first=app.grandPrix?.course)=>first&&c!==first&&!c.entry&&c.circuit?.site===first.circuit?.site?plainName(first):undefined
export const titleOf=(c:Course,first?:Course)=>app.duel&&c===app.duel.course?tr`Jump-off ${tall(c)} m`:app.clock&&c===app.clock?tr`Against the clock`:(p=>p&&tr`${p}, jump-off`)(ofGrandPrix(c,first))||plainName(c)||say(alone(c))
export const classes=[tr`Grand Prix`,tr`Speed class`,tr`Classic`,tr`Speed Derby`]
// The picture of a place under public/venues. At home it is the horse in its box.
export const scenery=(c:Course)=>atHome(c)?'../home-wide':c.land?'land-'+c.land:c.mode===2?'country':c.mode===1?'dressage':c.night?c.circuit&&c.circuit.site?String(c.circuit.site):'night':String(c.circuit?.site??0)
export function eventLabel(e:RideEvent){
 const name=e.index>=0&&app.course.g[e.index]?label(app.course.g[e.index]):''
 return ({2:tr`Clock started`,3:tr`Takeoff · ${name}`,4:tr`Cleared ${name}`,5:[tr`Left hind`,tr`Left fore`,tr`Right hind`,tr`Right fore`][e.limb]+' · '+(e.plane?tr`contact · ${name} back rail`:tr`contact · ${name}`),6:tr`Rail down · ${name}`,7:tr`Refusal · ${name}`,8:tr`Water or ditch · ${name}`,9:tr`Finish`,10:tr`Time penalties`,11:tr`Elimination`,12:tr`Landing · ${name}`,13:tr`Lead changed`,14:tr`Fixed obstacle`,15:e.value?tr`${name} was not next`:tr`Wrong approach · ${name}`,16:tr`Finish crossed early`,
  20:tr`Looks at ${name}`,21:tr`Shies`,22:tr`Short stride · ${name}`,23:tr`Stands off · ${name}`,24:tr`Ducks out · ${name}`,25:tr`Stumbles`,26:tr`Slips`,27:tr`Stirrup lost`,28:tr`Stirrup found`,29:tr`Rider thrown about`,30:tr`Rider falls`,31:tr`Bucks`,32:tr`Landed · ${name}`,33:tr`Out of strength`} as Record<number,string>)[e.type]||tr`Ride`
}
export const teamFlag=(team:string)=>!hasFlag(team)?'':`<img class="fl" alt="" src="${colours(team)}">`
export function table(headers:string[],rows:string[],name=tr`Results`){
 return `<div class="scroll" tabindex="0" role="region" aria-label="${name}"><table><thead><tr>${headers.map(h=>'<th>'+h+'</th>').join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`
}
export {ordinal} from '../../content/text'
