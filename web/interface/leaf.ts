// The paper beside a long list. The flap holds the names, large, and the paper in
// the other hand shows the one on which the plate lies: the plan of its course,
// what it asks and how long it is. A championship shows all its rounds on one
// sheet, a ridden round the line that was ridden. Nothing here can be pressed, and
// on a small window the lines keep their own words and there is no paper.
import {counted,say,tr} from '../../content/text'
import {intro,ring,schooling,xc,type Course} from '../../content/courses'
import {test} from '../../content/tests'
import {linked,sectors,singles} from '../../content/field'
import {lessons} from '../../content/lessons'
import {create,disciplines,practice,programs} from '../competition'
import {personal} from '../field'
import {coreOf,loadCore} from '../riding-core'
import type {Ride} from '../vault'
import {app,endings} from '../app/state'
import {entryName,time,titleOf} from '../app/format'
import {thousands} from '../show'
import {ui} from '../ui'
import {strength} from './level-page'
import {word} from './level'
import {plan} from './plan'
import {trace,type Point} from './trace'
import {manege} from './manege'
import './report.css'
import './leaf.css'
type Leaf={title:string,says:string,figure?:string,facts?:[string,string][],kind?:string,later?:()=>Promise<string|undefined>}
const asked=6
// The way of the course as a line of one ink, five hundred points at most.
function way(c:Course):Point[]{
 const out:Point[]=[],step=Math.max(1,c.len/500);let metres=0,last=-99
 c.route.forEach(([x,y],i)=>{const p=c.route[i-1];if(p)metres+=Math.hypot(x-p[0],y-p[1]);if(metres-last>=step||i===c.route.length-1){out.push({x,y,speed:asked,tick:0,metres});last=metres}})
 return out
}
// The same plan is asked for again and again as the plate goes up and down.
const drawn=new Map<string,string>()
function figure(c:Course,width?:number){
 const key=c.id+c.name+(width??''),was=drawn.get(key);if(was)return was
 const all=c.mode===1?manege():plan(c,way(c),asked,new Map(),width);if(drawn.size>40)drawn.clear();drawn.set(key,all);return all
}
const tall=(c:Course)=>Math.max(...c.g.filter(g=>g.k).map(g=>g.h))
function facts(c:Course):[string,string][]{
 if(c.mode===1)return [[tr`Movements`,String(test(c.id).length)],[tr`Arena`,'20 × 60 m']]
 const best=personal(app.disk,c),list:[string,string][]=[[tr`Fences`,String(c.g.filter(g=>g.k&&!g.alt).length)],[tr`Length`,thousands(c.len)+' m']]
 if(c.g.some(g=>g.k))list.push([tr`Highest`,tall(c).toFixed(2)+' m'])
 if(c.limit)list.push([tr`Time allowed`,time(c.limit).slice(0,-3)])
 if(best)list.push([tr`Your best`,time(best.result.time)])
 return list.slice(0,4)
}
const course=(c:Course):Leaf=>({title:titleOf(c).replace(' · ',', '),says:say(c.question),figure:figure(c),facts:facts(c),kind:c.mode===2?'land':''})
const rounds:Record<string,string>={jump:tr`Three qualifiers, then Final A and Final B.`,short:tr`Two rounds under floodlights.`,team:tr`The best three of four count for each nation.`,
 dress:tr`The mean of the three tests decides.`,event:tr`Dressage, cross-country and two rounds of jumping.`}
// All rounds of a championship beside each other, in the order they are ridden.
function programme(i:number):Leaf{
 const p=programs[i],n=p.stages.length
 return {title:say(p.name),says:rounds[p.id]??'',kind:'rounds r'+n,figure:p.stages.map((c,k)=>`<figure>${figure(c)}<figcaption><b>${k+1}</b> ${say(c.name)}</figcaption></figure>`).join(''),
  facts:[[tr`Rounds`,String(n)],[tr`Riders`,String(create(p.id,0).field.length)]]}
}
function ridden(r:Ride):Leaf{
 const clear=r.result.status===1
 return {...course(r.c),says:r.c.mode===1?'':clear?r.result.score?tr`${counted(+r.result.score.toFixed(1),'fault')} in ${time(r.result.time)}.`:tr`Clear in ${time(r.result.time)}.`:say(endings[r.result.status])+'.',
  facts:[[tr`Horse`,entryName(r.c,r.horse)],...facts(r.c).slice(0,2)],
  later:r.c.mode===1?undefined:async()=>{await loadCore(r.version);return plan(r.c,trace(r,r.c,coreOf(r.version)).line,asked,new Map())}}
}
const plain=(title:string,says:string,c?:Course):Leaf=>({title,says,...(c?{figure:figure(c),kind:c.mode===2?'land':''}:{})})
function leafOf(page:string,act:string,e:HTMLElement):Leaf|undefined{
 const n=+(act.match(/\d+$/)?.[0]??-1),name=act.replace(/\d+$/,''),own=e.querySelector('h3,strong')?.textContent??'',note=e.querySelector('small')?.textContent??'',words=note.replaceAll(' · ',', '),said=words&&!/[.]$/.test(words)?words+'.':words
 if(page==='comp'){
  if(name==='program')return programme(n)
  if(name==='quick')return course(disciplines[app.disc].courses[n])
  const q=app.disk.session,i=q?programs.findIndex(p=>p.id===q.id):-1
  if((act==='resume'||act==='standings')&&i>=0)return {...programme(i),title:own,says:said}
 }
 if(page==='train'){
  if(name==='lesson')return course(lessons[n])
  if(name==='school')return course([intro,...practice][n])
  if(act==='field')return plain(own,said,xc)
  if(act==='first')return plain(own,said)
  if(act==='level')return {title:own,says:tr`How well the others ride. Your horse and the fences stay as they are.`,facts:[[tr`Strength`,String(strength())],[tr`Level`,word(strength())]]}
 }
 if(page==='field'){
  if(name==='region'||name==='chain')return {...course(linked[n]),title:say(sectors[n].name),says:say(sectors[n].cue)}
  if(name==='single')return course(singles[n])
 }
 if(page==='archive'){
  if(name==='watch')return app.disk.rides[n]&&ridden(app.disk.rides[n])
  const c={demo:schooling,compare:schooling,riderclose:schooling,stance:schooling,rise:schooling,recovery:practice[4],push:linked.find(q=>q.id==='sector4'),orion:linked.find(q=>q.id==='sector4'),extension:ring[0],salutestudy:disciplines[1].courses[0]}[name]
  if(c)return plain(own,said,c)
 }
}
let paper:HTMLElement|undefined,shown='',turn=0
function put(leaf:Leaf,act:string){
 const fresh=!paper?.isConnected,mine=++turn
 if(fresh){paper=document.createElement('aside');paper.className='courseleaf paper';paper.setAttribute('aria-hidden','true');ui.querySelector('.panel')!.append(paper)}
 else if(shown===act)return
 shown=act;paper!.dataset.kind=leaf.kind??'';paper!.classList.toggle('bareleaf',!leaf.figure)
 paper!.innerHTML=`<h3>${leaf.title}</h3>${leaf.says?`<p>${leaf.says}</p>`:''}${leaf.figure?`<div class="drawn">${leaf.figure}</div>`:''}${leaf.facts?`<dl>${leaf.facts.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`:''}`
 // The ridden line has to be ridden again first. That waits until the plate rests.
 const slow=leaf.later;if(slow)setTimeout(()=>{if(mine===turn)slow().then(svg=>{const at=paper?.querySelector('.drawn');if(svg&&at&&mine===turn){at.innerHTML=svg;at.classList.add('ridden')}}).catch(()=>{})},280)
}
ui.addEventListener('laid',e=>{
 if(!['comp','train','archive','field'].includes(app.screen))return
 const at=(e as CustomEvent<HTMLElement>).detail,act=at.dataset?.act??'',leaf=leafOf(app.screen,act,at)
 if(leaf)put(leaf,act)
 // Nothing on this page has a leaf under the plate: take the first line that has.
 else if(!paper?.isConnected)for(const q of ui.querySelectorAll<HTMLElement>('.body [data-act]')){const first=leafOf(app.screen,q.dataset.act!,q);if(first){put(first,q.dataset.act!);break}}
})
