import {coursesAt,stops} from '../../content/circuit'
import {landOf} from '../../content/country'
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
import {input} from './input'
import {app} from './state'
export const time=(secs:number)=>{let ticks=Math.round(secs*100);return Math.floor(ticks/6000)+':'+String(Math.floor(ticks%6000/100)).padStart(2,'0')+'.'+String(ticks%100).padStart(2,'0')}
export const primary=(action:string,text:string)=>btn(action,text,'primary','right')
export const hint=(k:string)=>aid(input,k)
// Aids are written into the texts by name or by their first keys. Show the
// ones that are in force on the player's own device.
const letters:Record<string,string>={V:'latR',Z:'latL',E:'long',X:'lead',Space:'jump',Shift:'collect'}
export const spoken=(text:string)=>text.replace(/\{(\w+)\}/g,(_,k)=>hint(k)||keys[k as keyof typeof keys][1].split(',')[0].toLowerCase()).replace(/^[a-z]/,c=>c.toUpperCase())
 .replace(/\b(Hold|with|Use|Touch|press|by) (V|Z|E|X|Space|Shift)\b/g,(_,verb,k)=>verb+' '+hint(letters[k]))
export const stat=(k:string,v:string)=>`<div class="stat"><span class="tiny">${k}</span><strong>${v}</strong></div>`
const flag=(on:boolean)=>on?'checked':''
export const title=(c:Course)=>c.mode===2?'Cross-country':c.mode===1?'Dressage':'Show jumping'
export const detail=(c:Course)=>c.mode===1?test(c.id).length+' movements · 20 × 60 m':c.g.filter(g=>g.k&&!g.alt).length+(c.mode===2?' fences · ':c.id==='intro'?' effort · ':' efforts · ')+thousands(c.len)+' m · '+time(c.limit).slice(0,-3)
export const guideCanvas='<canvas class="minimap" id="course" width="972" height="1140" aria-label="Plan of the course"></canvas>'
const ruleset:Record<string,[string,string][]>={
 'Jumping faults':[['Rail down, or a foot in the water','4'],['First refusal','4'],['Second refusal','Out'],['Time, each 4 s over','1'],['Twice the time allowed','Out']],
 'Dressage marks':[['Line','30%'],['Rhythm','25%'],['Execution','20%'],['Balance','15%'],['Transitions','10%'],['Missed movement','0']],
 'Cross-country penalties':[['First refusal','20'],['Second refusal','40'],['Third refusal','Out'],['Time, each second over','0.4']]
}
const notes:Record<string,string>={
 jump:'After three rounds the best 45 go on, at most three from each nation. Final A begins from zero and the best 20 reach Final B. Equal faults are placed by time.',
 short:'Both rounds count. Equal faults are placed by the time of the second.',
 team:'Four riders, and the best three count.',
 dress:'The mean of three tests decides, then the last test.',
 event:'Dressage counts as 1.5 times the distance from 100%. The best three of five count for the team. The best 25 jump again for the individual places.'
}
// A fold that opens below the edge of its page comes into view.
export const reveal=(e:Event)=>{const d=e.target as HTMLDetailsElement;if(d.open)d.scrollIntoView({block:'nearest',behavior:app.cfg.reduced?'auto':'smooth'})}
// The rules that matter on this course, as the judges would list them.
export const rules=()=>`<table class="rules"><tbody>${ruleset[Object.keys(ruleset)[app.course.mode===3?0:app.course.mode]].map(([a,b])=>`<tr><td>${app.course.mode===3?a.replace('4 s','second'):a}</td><td>${b}</td></tr>`).join('')}</tbody></table><p>${app.course.mode===1?'Movements are weighted by their coefficient.'+(app.course.id==='music'?' In the Freestyle, moving with the music is 14 % of each mark.':''):'Pass every fence with the red flag on your right. After a refusal in a combination, start it again from A. The clock keeps running.'}</p>${app.round?`<p>${notes[app.round.id]}</p>`:''}`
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
// A ride of the career names its own rider and horse.
// Rider, nation and number as entered. A championship keeps the names it began with.
export const entrant=(q:Session|undefined=app.round,m=mountOf(app.course,app.horse))=>{
 const {rider}=lookOf(m)
 if(app.course.entry)return {name:app.course.entry.name,team:app.course.entry.team,bib:rider.number}
 return q?.entrant??{name:rider.name,team:rider.team,bib:rider.number}
}
// At a venue the city is shown on its own, so leave it out of the title.
export const townOf=(c:Course)=>landOf(c)?.city??stops[c.circuit?.site??0].city
export const titleOf=(c:Course)=>c.name.startsWith(townOf(c)+' · ')?c.name.slice(townOf(c).length+3):c.name
export const classes=['Grand Prix','Speed class','Classic','Challenge']
export const kindOf=(c:Course)=>classes[coursesAt(c.circuit!.site).findIndex(q=>q.id===c.id)]??'Class'
export const scenery=(c:Course)=>c.land?'land-'+c.land:c.mode===2?'country':c.mode===1?'dressage':c.night?c.circuit&&c.circuit.site?String(c.circuit.site):'night':String(c.circuit?.site??0)
export function eventLabel(e:RideEvent){
 const name=e.index>=0&&app.course.g[e.index]?label(app.course.g[e.index]):''
 return ({2:'Clock started',3:'Takeoff · '+name,4:'Cleared '+name,5:['Left hind','Left fore','Right hind','Right fore'][e.limb]+' contact · '+name+(e.plane?' back rail':''),6:'Rail down · '+name,7:'Refusal · '+name,8:'Water or ditch · '+name,9:'Finish',10:'Time penalties',11:'Elimination',12:'Landing · '+name,13:'Lead changed',14:'Fixed obstacle',15:'Wrong approach · '+name,16:'Finish crossed early'} as Record<number,string>)[e.type]||'Ride'
}
export const teamFlag=(team:string)=>!hasFlag(team)?'':`<img class="fl" alt="" src="${colours(team)}">`
export function table(headers:string[],rows:string[],name='Results'){
 return `<div class="scroll" tabindex="0" role="region" aria-label="${name}"><table><thead><tr>${headers.map(h=>'<th>'+h+'</th>').join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`
}
export const ordinal=(n:number)=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]??'th')
