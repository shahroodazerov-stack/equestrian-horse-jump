// The assists. Four sets along the lower edge, seven switches at the left, and the
// picture shows the switch under the board: the hands, the boot, the seat over the
// fence. Beneath the switches stands what the rider does when it is off, with the keys
// that do it. The page opens from the settings, the page before a ride and the pause.
import {announce,legend,ui} from '../ui'
import {ownBody,realAids} from '../ride/core'
import {court} from '../ride/court'
import {newest} from '../riding-core'
import {ridingOn} from '../app/ride/riding'
import {on} from '../app/actions'
import {settings} from '../app/apply'
import {page} from '../app/flow'
import {input} from '../app/input'
import {onScreen} from '../app/screens'
import {app} from '../app/state'
import {saddle} from '../coach'
import {aid as cap,button} from '../glyph'
import {take} from '../focus'
import {aidsOf,change,easeOf,presetAids,presetOf,setAids,sets,working,type Aids,type Preset} from './aids'
import {tr} from '../../content/text'
import {closeup,ready,stage} from './closeups'
import {tryPrompt} from './try-it'
import {giveBack} from './ladder-page'
import './stage.css'
import './aids-page.css'
type Name=keyof Aids
// The aids that do it, what the rider does with them, and what the value of the
// switch does in their place. The first value of `does` is Off.
type Switch={name:string,keys:string[],yours:string,values:string[],does:string[]}
const old=():boolean=>version()<realAids
const about=():Record<Name,Switch>=>({
 line:{name:tr`Line`,keys:['left','right'],yours:tr`Steer to each fence.`,values:[tr`Off`,tr`On`],does:['',tr`The horse keeps to the line.`]},
 eye:{name:tr`Eye`,keys:old()?['short','long']:['collect','jump'],yours:old()?tr`Shorten and lengthen until the distance fits.`:tr`Hand shortens the stride, leg lengthens it.`,values:[tr`Off`,tr`Half`,tr`Full`],
  does:['',tr`The horse makes up half a metre before a fence.`,tr`The horse makes each distance fit.`]},
 takeOff:old()?{name:tr`Take-off`,keys:['jump'],yours:tr`Ask for the jump.`,values:[tr`Off`,tr`On`],does:['',tr`The horse takes off alone.`]}:
  {name:tr`Leg`,keys:own()?['latL','latR']:['jump'],yours:tr`Close the leg once in each stride.`,values:[tr`Off`,tr`On`],does:['',career()?tr`The rider closes the leg in each stride. Over 1.30 m the horse is then less careful.`:tr`The rider closes the leg in each stride.`]},
 balance:old()?{name:tr`Balance`,keys:['collect'],yours:tr`Close both hands before the fence, then let go.`,values:[tr`Off`,tr`On`],does:['',tr`The rider closes both hands before the fence.`]}:
  {name:tr`Hands`,keys:['short','long'],yours:tr`Take with each rein, and give.`,values:[tr`Off`,tr`On`],does:['',tr`The rider takes and gives.`]},
 seat:{name:tr`Seat`,keys:['up'],yours:tr`Go forward at take-off.`,values:[tr`Off`,tr`On`],does:['',tr`The rider goes with the jump.`]},
 turn:{name:tr`Turns`,keys:['latR','short'],yours:tr`To the right: right leg, left rein.`,values:[tr`Off`,tr`On`],does:['',tr`The rider gives inside leg and outside rein, and steadies your line.`]},
 marks:{name:tr`Distance marks`,keys:[],yours:tr`Nothing is drawn in the ring.`,values:[tr`Off`,tr`Approach`,tr`Always`],does:['',tr`Take-off and number in the last strides.`,tr`Take-off and number from fence to fence.`]}
})
// What the rider has in hand with a switch off, for the line under the name of the page.
const hold=():[Name,string][]=>[['line',tr`line`],['eye',tr`distance`],['takeOff',old()?tr`take-off`:tr`legs`],['balance',old()?tr`balance`:tr`reins`],['turn',tr`turns`],['seat',tr`seat`]]
const names=():Record<Preset,string>=>({guided:tr`Guided`,novice:tr`Novice`,club:tr`Club`,expert:tr`Expert`})
let from='settings',at:Name|'set'='set'
// Before a ride the page shows the switches that its riding knows: a weekend of a career
// that was begun on an older one is finished on it.
// A round of the career, where the leg help has its price over 1.30 m.
const career=()=>from==='brief'&&!!app.course.entry
const version=()=>from==='pause'?app.run.version:from==='brief'?ridingOn(app.course):newest(0)
const own=()=>version()>=ownBody
const valueOf=(a:Aids,k:Name)=>about()[k].values[Number(a[k])]
const mine=()=>aidsOf(app.cfg)
// Before a dressage test it also says that the help costs marks, as long as there is some.
const judged=(list:readonly unknown[],works:readonly Name[])=>(from==='pause'||from==='brief'&&!career())&&app.course.mode===1&&version()>=court&&list.length<hold().filter(([k])=>works.includes(k)).length
function yours(a:Aids){
 const works=working(version()) as readonly Name[],list=hold().filter(([k])=>works.includes(k)&&!a[k]).map(q=>q[1])
 const said=!list.length?tr`You set the pace.`:list.length===1?tr`You ride ${list[0]}.`:tr`You ride ${list.slice(0,-1).join(', ')} and ${list.at(-1)!}.`
 return judged(list,works)?said+' '+tr`The judge gives more for what you ride yourself.`:said
}
const ownSet=()=>`<button data-act="preset-own" data-step="set" class="active" aria-pressed="true" data-first>${tr`Your own`}</button>`
const row=(a:Aids)=>{
 const set=presetOf(a),name=names()
 return sets.map(p=>`<button data-act="preset-${p}" data-step="set" class="${set===p?'active':''}" aria-pressed="${set===p}"${set===p?' data-first':''}>${name[p]}</button>`).join('')+(set?'':ownSet())
}
// What stands beneath the switches: off, and what this value does.
function told(a:Aids){
 if(at==='set')return ''
 const q=about()[at],v=Number(a[at]),shown=v||(q.values.length===3?2:1),line=(on:boolean,name:string,text:string)=>`<p class="${on?'now':''}"><b>${name}</b><span>${text}</span></p>`
 return line(!v,q.values[0],`${q.keys.map(k=>cap(input,k,!old(),own())).join('')}${q.yours}`)+line(!!v,q.values[shown],q.does[shown])
}
// The picture of a switch. Where one can see whether it is on there are two.
const shot=(a:Aids)=>at==='set'?'set':at==='line'?'line'+Number(a.line):at==='seat'?'seat'+Number(a.seat):at==='marks'?'marks'+Math.min(1,a.marks):({eye:'eye',takeOff:'leg',balance:'hands',turn:'turn'} as Record<string,string>)[at]
export const arrows=()=>input.device==='pad'?button(input.pad,14)+button(input.pad,15):'<kbd>←</kbd><kbd>→</kbd>'
ui.addEventListener('device',()=>{const how=ui.querySelector('.aidspage .how');if(how)how.innerHTML=arrows()+tr`Change`;const go=ui.querySelector('.aidspage .try i');if(go)go.innerHTML=input.device==='pad'?button(input.pad,3):'<kbd>T</kbd>';if(app.screen==='aids')show()})
export function aidsPage(){
 page('aids',from);at='set'
 const a=mine(),all=about()
 const lines=(working(version()) as readonly Name[]).map(k=>`<button data-act="aid-${k}" data-step="aid-${k}" data-aid="${k}" class="${a[k]?'on':''}" aria-label="${all[k].name}: ${valueOf(a,k)}"><span>${all[k].name}</span><output>${valueOf(a,k)}</output></button>`).join('')
 ui.innerHTML=`<div class="cover stage panel aidspage">${stage(shot(a))}<header><h1>${tr`Assists`}</h1><p id="yours">${yours(a)}</p></header><div class="switches">${lines}</div><aside id="aid" aria-live="polite"></aside>
 <footer class="bar"><div class="actions tabs" id="presets" data-main role="group" aria-label="${tr`All at once`}">${row(a)}</div><div class="legend prompts"><button class="crumb" data-act="back" tabindex="-1"><i>${legend.back}</i>${tr`Back`}</button>${tryPrompt(from)}<div class="how">${arrows()}${tr`Change`}</div></div></footer></div>`
 announce(tr`Assists`+'. '+yours(a));closeup(shot(a));ready(['set','line0','line1','eye','leg','hands','turn','seat0','seat1','marks0','marks1'])
 const root=ui.querySelector<HTMLElement>('.aidspage')!
 // These lines are no settings of web/options.ts, so they answer for themselves.
 const line=(e:Event)=>(e.target as HTMLElement).closest<HTMLElement>('[data-step]')
 root.addEventListener('click',e=>{const l=line(e);if(l?.dataset.aid){e.stopPropagation();step(l,1)}})
 root.addEventListener('step',e=>{const l=line(e);if(!l)return;e.stopPropagation();const by=(e as CustomEvent).detail as number;if(l.dataset.aid)step(l,by);else another(by,l.dataset.act!)})
 root.addEventListener('focusin',e=>{const l=line(e);if(l)stand(l.dataset.aid as Name??'set')})
}
function stand(to:Name|'set'){
 if(to===at)return
 at=to;show()
}
function show(){
 const a=mine(),box=document.getElementById('aid')
 if(box)box.innerHTML=told(a)
 closeup(shot(a))
}
function step(l:HTMLElement,by:number){
 const k=l.dataset.aid as Name,a=mine(),n=about()[k].values.length,v=(Number(a[k])+by+n)%n
 Object.assign(a,{[k]:typeof a[k]==='boolean'?!!v:v});at=k
 keep(a,by);announce(about()[k].name+': '+valueOf(a,k))
}
// Left and right on the lower edge go from set to set. From one's own set they lead to its neighbours in the order.
function another(by:number,on:string){
 const i=sets.indexOf(on.slice(7) as Preset),to=i<0?by>0?0:sets.length-1:Math.max(0,Math.min(sets.length-1,i+by))
 if(to!==i)choose(sets[to],by);else if(by>0)take(ui.querySelector<HTMLElement>('.aidspage .crumb'))
}
function choose(p:Preset,by=sets.indexOf(p)-sets.indexOf(presetOf(mine())!)){
 at='set';keep({...presetAids[p]},by||1);announce(names()[p]+'. '+yours(mine()))
}
const calm=()=>app.cfg.reduced||matchMedia('(prefers-reduced-motion:reduce)').matches
// A value goes out at one side and the new one comes in at the other, and its line
// gives way by a hand. One after the other, so that the eye can count them.
function turnOver(l:HTMLElement,to:string,by:number,nth:number){
 const out=l.querySelector('output')!,was=out.textContent??'';out.textContent=to
 if(calm()||was===to)return
 const way=by<0?-1:1,o={duration:170,delay:nth*26,easing:'cubic-bezier(.2,.8,.3,1)',fill:'backwards'} as const
 out.animate([{transform:`translateX(${way*2.6}rem)`,opacity:0},{transform:'none',opacity:1}],o)
 l.querySelector('span')!.animate([{transform:'none'},{transform:`translateX(${way*.7}rem)`,offset:.35},{transform:'none'}],{...o,duration:210})
}
// The page changes in place, so that the cursor stays where it is.
function keep(a:Aids,by=1){
 setAids(app.cfg,a);settings()
 if(from==='pause'){if(saddle.lesson?.run===app.run)saddle.lesson.help(easeOf(app.cfg));else if(app.lessonAt<0)change(app.run,app.cfg)}
 const top=document.getElementById('presets');if(!top)return
 // The sets stay the same buttons. Only one's own comes and goes.
 const below=top.contains(document.activeElement),set=presetOf(a),mark=(b:HTMLElement,on:boolean)=>{b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));b.toggleAttribute('data-first',on)}
 for(const p of sets)mark(top.querySelector<HTMLElement>(`[data-act=preset-${p}]`)!,p===set)
 const own=top.querySelector('[data-act=preset-own]');if(set)own?.remove();else if(!own)top.insertAdjacentHTML('beforeend',ownSet())
 if(below)top.querySelector<HTMLElement>('[data-first]')?.focus({preventScroll:true})
 document.getElementById('yours')!.textContent=yours(a)
 let nth=0
 for(const l of ui.querySelectorAll<HTMLElement>('[data-aid]')){
  const k=l.dataset.aid as Name,v=valueOf(a,k)
  l.classList.toggle('on',!!a[k])
  if(l.querySelector('output')!.textContent!==v){turnOver(l,v,by,nth++);l.setAttribute('aria-label',about()[k].name+': '+v)}
 }
 show()
}
on('aids',()=>{if(['settings','brief','pause'].includes(app.screen))from=app.screen;if(from==='settings')giveBack();aidsPage()})
on('preset-*',(_,a)=>{const p=a.slice(7) as Preset;if(p in presetAids)choose(p)})
onScreen('aids',{open:aidsPage})
// One aid for the pages that speak of a single one: its name, its keys and what the rider does.
export const aidLine=(k:Name)=>{const q=about()[k];return {name:q.name,keys:q.keys.map(a=>cap(input,a,!old(),own())).join(''),yours:q.yours}}
// The way in from other pages, with what is set in one word.
export const aidsName=()=>{const p=presetOf(mine());return p?names()[p]:tr`Your own`}
