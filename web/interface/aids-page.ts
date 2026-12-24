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
// What a switch does and what its values are called.
const about=():Record<Name,{name:string,does:string,values:string[]}>=>({
 line:{name:tr`Line`,does:tr`The horse keeps to the line. Your reins still count.`,values:[tr`Off`,tr`On`]},
 eye:{name:tr`Eye`,does:tr`The horse makes the strides fit the distance.`,values:[tr`Off`,tr`Half`,tr`Full`]},
 takeOff:version()<realAids?{name:tr`Take-off`,does:tr`The horse takes off alone.`,values:[tr`Off`,tr`On`]}:
  {name:tr`Leg`,does:tr`The rider gives the leg in each stride. Off: you do, once a stride. In a career a horse then drops fewer rails over 1.30 m.`,values:[tr`Off`,tr`On`]},
 balance:version()<realAids?{name:tr`Balance`,does:tr`Half-halts before a fence are given for you.`,values:[tr`Off`,tr`On`]}:
  {name:tr`Hands`,does:tr`The rider takes and gives with both reins. Off: you do.`,values:[tr`Off`,tr`On`]},
 seat:{name:tr`Seat`,does:tr`The rider stays with the horse in the air. Off: you fold and give the reins.`,values:[tr`Off`,tr`On`]},
 turn:{name:tr`Turns`,does:tr`The rider holds the outer rein and puts the inner leg on while you look into the turn. Off: you ride the turn.`,values:[tr`Off`,tr`On`]},
 marks:{name:tr`Distance marks`,does:tr`Number over the next fence, and a mark for each stride to it.`,values:[tr`Off`,tr`On the approach`,tr`All the way`]}
})
const presetName=():Record<Preset,string>=>({guided:tr`Guided`,club:tr`Club`,expert:tr`Expert`})
const presetNote=():Record<Preset,string>=>({
 guided:tr`The horse follows the line and jumps. You set the pace.`,
 club:version()<realAids?tr`You steer and ask for the jump. Marks show the distance.`:tr`You steer, and leg and reins are yours. Marks show the distance.`,
 expert:tr`No marks, no plan.`
})
let from='settings'
const version=()=>from==='pause'?app.run.version:newest(0)
const valueOf=(a:Aids,k:Name)=>about()[k].values[Number(a[k])]
const head=(a:Aids)=>{
 const own=presetOf(a),names=presetName()
 return `<div class="tabs" role="group" aria-label="${tr`All at once`}">${presetNames.map(p=>`<button class="tab${own===p?' active':''}" data-act="preset-${p}" aria-pressed="${own===p}">${names[p]}</button>`).join('')}${own?'':`<span class="tab active">${tr`Your own`}</span>`}</div><p class="presetnote">${own?presetNote()[own]:''}</p>`
}
export function aidsPage(){
 page('aids',from)
 const a=aidsOf(app.cfg),names=about()
 const rows=working(version()).map(k=>`<button class="opt" data-step="aid-${k}" data-aid="${k}" aria-label="${names[k].name}: ${valueOf(a,k)}"><span>${names[k].name}</span><i class="less"></i><output>${valueOf(a,k)}</output><i class="more"></i></button>`).join('')
 panel(tr`Assists`,'',`<div class="options aids"><div><div id="presets">${head(a)}</div>${rows}</div><aside id="aid" aria-live="polite"></aside></div>`,'',true,tr`Back`,'','aidspage')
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
 if(box&&box.dataset.of!==k){box.dataset.of=k;box.innerHTML=`<h3>${q.name}</h3><p>${q.does}</p>`}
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
