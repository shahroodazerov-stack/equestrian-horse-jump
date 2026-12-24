// The assists. Three ways to set them all, and each switch by itself. The page
// opens from the settings, the briefing and the pause, and goes back there.
import {announce,panel,ui} from '../ui'
import {realAids} from '../ride/core'
import {newest} from '../riding-core'
import {on} from '../app/actions'
import {settings} from '../app/apply'
import {page} from '../app/flow'
import {onScreen} from '../app/screens'
import {app} from '../app/state'
import {saddle} from '../coach'
import {aidsOf,change,easeOf,presetAids,presetNames,presetOf,setAids,working,type Aids,type Preset} from './aids'
import {tr} from '../../content/text'
import './aids-page.css'
type Name=keyof Aids
// What a switch does, what its values are called, and what you learn without it.
const about=():Record<Name,{name:string,does:string,learn:string,values:string[]}>=>({
 line:{name:tr`Line`,does:tr`The horse keeps to the planned line. The reins stay yours whenever you use them.`,learn:tr`Off, you learn to see the turn before the fence.`,values:[tr`Off`,tr`On`]},
 eye:{name:tr`Eye`,does:tr`The horse makes his strides fit, so that you arrive at the right distance.`,learn:tr`Off, you learn to see the distance yourself, and to wait for it or ride for it.`,values:[tr`Off`,tr`Half`,tr`Full`]},
 takeOff:version()<realAids?{name:tr`Take-off`,does:tr`The horse jumps by himself when the spot is right.`,learn:tr`Off, you learn when to ask for the jump.`,values:[tr`Off`,tr`On`]}:
  {name:tr`Leg`,does:tr`Your rider keeps the leg on by himself, in the beat of the canter.`,learn:tr`Off, you learn to feel the beat. A leg between two strides only makes him dull.`,values:[tr`Off`,tr`On`]},
 balance:version()<realAids?{name:tr`Balance`,does:tr`Someone else keeps the canter together in front of each fence.`,learn:tr`Off, you learn how much canter a fence needs.`,values:[tr`Off`,tr`On`]}:
  {name:tr`Hands`,does:tr`Your rider takes and gives with both reins by himself. You ask for longer or shorter strides.`,learn:tr`Off, you learn to take him together, and to let go before he leans on you.`,values:[tr`Off`,tr`On`]},
 seat:{name:tr`Seat`,does:tr`Your rider goes with every jump, whatever the horse does.`,learn:tr`Off, you learn to stay with him over the fence.`,values:[tr`Off`,tr`On`]},
 turn:{name:tr`Turns`,does:tr`Your rider holds the outer rein and puts the inner leg on while you look around the turn.`,learn:tr`Off, you ride each turn yourself: weight, inner leg, outer rein. How you mix them is up to you.`,values:[tr`Off`,tr`On`]},
 marks:{name:tr`Distance marks`,does:tr`The number over the next fence, and a mark for each stride that is left before it.`,learn:tr`Off, you learn to count for yourself.`,values:[tr`Off`,tr`On the approach`,tr`All the way`]}
})
const presetName=():Record<Preset,string>=>({guided:tr`Guided`,club:tr`Club`,expert:tr`Expert`})
const presetNote=():Record<Preset,string>=>({
 guided:tr`He follows the line and jumps by himself. You set the pace.`,
 club:version()<realAids?tr`You steer and ask for each jump. The marks show how far it is.`:tr`You steer, and leg and both reins are yours. The marks show how far it is.`,
 expert:tr`You see what a rider sees, and nothing else.`
})
let from='settings'
const version=()=>from==='pause'?app.run.version:newest(0)
const valueOf=(a:Aids,k:Name)=>about()[k].values[Number(a[k])]
const head=(a:Aids)=>{
 const own=presetOf(a),names=presetName()
 return `<div class="tabs" role="group" aria-label="${tr`All at once`}">${presetNames.map(p=>`<button class="tab${own===p?' active':''}" data-act="preset-${p}" aria-pressed="${own===p}">${names[p]}</button>`).join('')}${own?'':`<span class="tab active">${tr`Your own`}</span>`}</div><p class="presetnote">${own?presetNote()[own]:tr`Set switch by switch.`}</p>`
}
export function aidsPage(){
 page('aids',from)
 const a=aidsOf(app.cfg),names=about()
 const rows=working(version()).map(k=>`<button class="opt" data-step="aid-${k}" data-aid="${k}" aria-label="${names[k].name}: ${valueOf(a,k)}"><span>${names[k].name}</span><i class="less"></i><output>${valueOf(a,k)}</output><i class="more"></i></button>`).join('')
 panel(tr`Assists`,'',`<div class="options aids"><div><div id="presets">${head(a)}</div>${rows}<p class="tiny fair">${tr`Assists make a ride easier, and a little less good than a good rider makes it. They change nothing about the other riders: how strong those are is a setting of its own.`}</p></div><aside id="aid" aria-live="polite"></aside></div>`,'',true,tr`Back`,'','aidspage')
 const root=ui.querySelector<HTMLElement>('.aidspage')!
 // These lines are no settings of web/options.ts, so they answer for themselves.
 const line=(e:Event)=>(e.target as HTMLElement).closest<HTMLElement>('[data-aid]')
 root.addEventListener('click',e=>{const l=line(e);if(l){e.stopPropagation();step(l,(e.target as HTMLElement).classList.contains('less')?-1:1)}})
 root.addEventListener('step',e=>{const l=line(e);if(l){e.stopPropagation();step(l,(e as CustomEvent).detail)}})
 for(const kind of ['focusin','pointerover'])root.addEventListener(kind,e=>{const l=line(e);if(l)explain(l.dataset.aid as Name)})
 explain(working(version())[0])
}
function explain(k:Name){
 const box=document.getElementById('aid'),q=about()[k]
 if(box&&box.dataset.of!==k){box.dataset.of=k;box.innerHTML=`<h3>${q.name}</h3><p>${q.does}</p><p class="learn">${q.learn}</p>`}
}
function step(l:HTMLElement,by:number){
 const k=l.dataset.aid as Name,a=aidsOf(app.cfg),n=about()[k].values.length,v=(Number(a[k])+by+n)%n
 Object.assign(a,{[k]:typeof a[k]==='boolean'?!!v:v})
 keep(a);explain(k)
 announce(about()[k].name+': '+valueOf(a,k))
}
// The lines change in place, so that the cursor stays where it is.
function keep(a:Aids){
 setAids(app.cfg,a);settings()
 if(from==='pause'){if(saddle.lesson?.run===app.run)saddle.lesson.help(easeOf(app.cfg));else if(app.lessonAt<0)change(app.run,app.cfg)}
 const top=document.getElementById('presets')!,act=(document.activeElement as HTMLElement)?.dataset.act
 top.innerHTML=head(a)
 if(act?.startsWith('preset-'))top.querySelector<HTMLElement>(`[data-act="${act}"]`)?.focus({preventScroll:true})
 for(const l of ui.querySelectorAll<HTMLElement>('[data-aid]')){
  const k=l.dataset.aid as Name,v=valueOf(a,k)
  l.querySelector('output')!.textContent=v;l.setAttribute('aria-label',about()[k].name+': '+v)
 }
}
on('aids',()=>{if(['settings','brief','pause'].includes(app.screen))from=app.screen;aidsPage()})
on('preset-*',(_,a)=>keep({...presetAids[a.slice(7) as Preset]}))
onScreen('aids',{open:aidsPage})
// The way in from other pages, with what is set in one word.
export const aidsName=()=>{const p=presetOf(aidsOf(app.cfg));return p?presetName()[p]:tr`Your own`}
