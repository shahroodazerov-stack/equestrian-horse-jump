// A page that is one list: the names at the left in wide letters, and the picture and
// the few numbers beneath it are those of the line on which the board lies. No paper
// and no plan of a course: the picture says where it is, the numbers how long.
import {counted,say,tr} from '../../content/text'
import {intro,schooling,type Course} from '../../content/courses'
import {test} from '../../content/tests'
import {parts,wholeOf} from '../../content/stretch'
import {lessons} from '../../content/lessons'
import {create,disciplines,practice,programs} from '../competition'
import {personal} from '../field'
import type {Ride} from '../vault'
import {app,endings} from '../app/state'
import {entryName} from '../app/format'
import {allowed,timeOf} from './names'
import {thousands} from '../show'
import {announce,legend,ui} from '../ui'
import {strength} from './level-page'
import {word} from './level'
import {stepSays} from './ladder-page'
import {groundOf} from './pictures'
import './stage.css'
import './place.css'
import './leaf.css'
export type Line={act:string,name:string,note?:string,on?:boolean,first?:boolean}
type Told={says:string,facts?:[string,string][],picture:string}
const tall=(c:Course)=>Math.max(...c.g.filter(g=>g.k).map(g=>g.h))
// Where a course stands. What has no show of its own stands in the first arena.
export const pictureOf=(c:Course)=>c.circuit?c.circuit.floodlights?'night':String(c.circuit.site):c.land?'land-'+c.land:c.mode===2?'country':c.mode===1?'dressage':c.night?'night':'0'
function facts(c:Course):[string,string][]{
 if(c.mode===1)return [[tr`Movements`,String(test(c.id).length)],[tr`Arena`,'20 × 60 m']]
 const best=personal(app.disk,c),list:[string,string][]=[[tr`Fences`,String(c.g.filter(g=>g.k&&!g.alt).length)],[tr`Length`,thousands(c.len)+' m']]
 if(c.g.some(g=>g.k))list.push([tr`Highest`,tall(c).toFixed(2)+' m'])
 if(c.limit)list.push([tr`Time allowed`,allowed(c)])
 if(best)list.push([tr`Your best`,timeOf(c,best.result.time)])
 return list
}
const course=(c:Course):Told=>({says:say(c.question),facts:facts(c),picture:pictureOf(c)})
const rounds:Record<string,string>={jump:tr`Three qualifiers, then Final A and Final B.`,short:tr`Two rounds under floodlights.`,team:tr`The best three of four count for each nation.`,
 dress:tr`The mean of the three tests decides.`,event:tr`Dressage, cross-country and two rounds of jumping.`}
export const stands=['0','night','0','dressage','country']
const programme=(i:number):Told=>({says:rounds[programs[i].id]??'',facts:[[tr`Rounds`,String(programs[i].stages.length)],[tr`Riders`,String(create(programs[i].id,0).field.length)]],picture:stands[i]??'0'})
function ridden(r:Ride):Told{
 const clear=r.result.status===1
 return {says:r.c.mode===1?'':clear?r.result.score?tr`${counted(+r.result.score.toFixed(1),'fault')} in ${timeOf(r.c,r.result.time)}.`:tr`Clear in ${timeOf(r.c,r.result.time)}.`:say(endings[r.result.status])+'.',
  facts:[[tr`Horse`,entryName(r.c,r.horse)],...facts(r.c).slice(0,3)],picture:pictureOf(r.c)}
}
// Lines without a course of their own, by the page and what they do.
const alone:Record<string,()=>Told>={
 four:()=>({says:tr`The last four ride each other’s horses. The faults of the four rounds are added.`,facts:[[tr`Rounds`,'4'],[tr`Riders`,'4']],picture:'5'}),
 field:()=>({says:tr`Ten questions from the eight courses.`,picture:pictureOf(parts[3])}),
 first:()=>({says:tr`Reins, walk, canter and one jump.`,picture:'0'}),
 level:()=>({says:word(strength())+'.',facts:[[tr`Strength`,String(strength())]],picture:'1'}),
 recovery:()=>({says:'',picture:'country'}),push:()=>({says:'',picture:'country'}),orion:()=>({says:'',picture:'country'}),extension:()=>({says:'',picture:'night'}),salutestudy:()=>({says:'',picture:'dressage'})
}
function toldOf(page:string,act:string):Told|undefined{
 const n=+(act.match(/\d+$/)?.[0]??-1),name=act.replace(/\d+$/,'')
 if(name==='program')return programme(n)
 if(name==='quick')return course(disciplines[app.disc].courses[n])
 if(act==='resume'||act==='standings'){const i=programs.findIndex(p=>p.id===app.disk.session?.id);return i<0?undefined:programme(i)}
 if(name==='lesson')return course(lessons[n])
 if(name==='school')return course([intro,...practice][n])
 if(name==='region'){const c=parts[n],nums=c.g.filter(g=>g.k).map(g=>g.num);return {...course(c),says:tr`${wholeOf(c).name}, fences ${nums[0]} to ${nums.at(-1)!}.`}}
 if(name==='less')return {...course(schooling),says:stepSays(n),picture:'../home-wide'}
 if(name==='watch')return app.disk.rides[n]&&ridden(app.disk.rides[n])
 return alone[act]?.()??(page==='archive'?{says:'',picture:'0'}:undefined)
}
const write=(t:Told|undefined)=>t?`${t.facts?`<dl class="numbers">${t.facts.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`:''}${t.says?`<p>${t.says}</p>`:''}`:''
export function listPage(o:{title:string,groups:[string,Line[]][],tabs?:string,foot?:string,back?:string}){
 const all=o.groups.flatMap(g=>g[1]),at=all.find(l=>l.on)??all.find(l=>l.first)??all[0],told=at&&toldOf(app.screen,at.act)
 const line=(l:Line)=>`<button data-act="${l.act}"${l.on===undefined?'':` aria-pressed="${l.on}"`}${l===(all.find(l=>l.first)??(o.foot?undefined:all[0]))?' data-first':''}>${say(l.name)}${l.note?`<small>${say(l.note)}</small>`:''}</button>`
 ui.innerHTML=`<div class="cover stage panel lined${o.groups.filter(g=>g[1].length).length>1?' two':''} arrive">${groundOf(shown=told?.picture??'0',far)}<header><h1>${o.title}</h1>${o.tabs??''}</header><div class="body columns">${o.groups.filter(g=>g[1].length).map(([name,lines])=>`<section class="lines"${name?` aria-label="${name}"`:''}>${lines.map(line).join('')}</section>`).join('')}</div><aside class="told">${write(told)}</aside>
 <footer class="bar"><div class="actions">${o.foot??''}</div><div class="legend"><span>${legend.more}</span><button class="crumb" data-act="back"><i>${legend.back}</i>${o.back??tr`Back`}</button></div></footer></div>`
 announce(o.title)
}
const far=.7
let shown='',turn=0
// Another line: the numbers at once, the picture as soon as it is there.
export function tellLine(act:string){
 const t=toldOf(app.screen,act),root=ui.querySelector<HTMLElement>('.lined');if(!t||!root)return
 const box=root.querySelector('.told');if(box)box.innerHTML=write(t)
 if(t.picture===shown)return
 shown=t.picture;const mine=++turn,next=new Image();next.onload=()=>{if(mine!==turn||!root.isConnected)return;root.querySelectorAll('.ground').forEach(e=>e.remove());root.insertAdjacentHTML('afterbegin',groundOf(t.picture,far))};next.src=`./venues/${t.picture}.webp`
}
ui.addEventListener('laid',e=>{
 if(!['comp','train','archive','field'].includes(app.screen))return
 const at=(e as CustomEvent<HTMLElement>).detail;if(at.closest('.lines')&&at.dataset.act)tellLine(at.dataset.act)
})
