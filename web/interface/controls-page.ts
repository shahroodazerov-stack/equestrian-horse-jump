// The controls. Seven groups along the lower edge, the aids of one group at the left with
// the key and the button that give each, and the picture is the aid itself: the hand on
// the rein, the leg, the seat. A press on a line waits for a key or a button, whichever
// comes, and one that was in use changes places. The page opens from the settings, the
// page before a ride and the pause.
import {announce,legend,ui} from '../ui'
import {on} from '../app/actions'
import {settings} from '../app/apply'
import {page} from '../app/flow'
import {input} from '../app/input'
import {onScreen} from '../app/screens'
import {app} from '../app/state'
import {buttonFor,defaultKeys,keySetOf,keySets,defaults,keyname,keys,layouts,legButtons,moveKey,movePad,padActions,padOf,sticks,tested} from '../controls'
import {button} from '../glyph'
import {rumble} from '../haptics'
import {take} from '../focus'
import {valueOf as optionValue,find} from '../options'
import {tr} from '../../content/text'
import {unpackAssists} from '../../content/ride-events'
import {court} from '../ride/court'
import {aidsOf,helpNow} from './aids'
import {closeup,ready,stage} from './closeups'
import {tryPrompt} from './try-it'
import './stage.css'
import './aids-page.css'
import './controls-page.css'
// `says` is what the aid does, in the measures of the riding. `pic` is another picture
// than that of the group.
type Line={k:string,name:string,says:string,pic?:string}
type Group={id:string,name:string,pic:string,lines:Line[]}
const groups=():Group[]=>[
 {id:'reins',name:tr`Reins`,pic:'reins',lines:[
  {k:'short',name:tr`Left rein`,says:tr`The longer the press, the firmer the hand.`},
  {k:'long',name:tr`Right rein`,says:tr`The longer the press, the firmer the hand.`},
  {k:'collect',name:tr`Both reins`,says:tr`Take, and let go before the horse leans on the hand.`},
  {k:'reinIn',name:tr`Shorter reins`,says:tr`Five notches. The mouse wheel does it too.`,pic:'hands'},
  {k:'reinOut',name:tr`Longer reins`,says:tr`Five notches. The mouse wheel does it too.`,pic:'hands'}]},
 {id:'legs',name:tr`Legs`,pic:'leg',lines:[
  {k:'jump',name:tr`Both legs`,says:tr`Full strength after 0.15 s. Press on the third beat.`},
  {k:'latL',name:tr`Left leg`,says:tr`Turns left with the right rein. Also the left mouse button.`,pic:'legleft'},
  {k:'latR',name:tr`Right leg`,says:tr`Turns right with the left rein. Also the right mouse button.`,pic:'leathers'}]},
 {id:'seat',name:tr`Seat`,pic:'seat1',lines:[
  {k:'left',name:tr`Look left`,says:tr`Alone 29° in 3 s. With left leg and right rein 120°.`,pic:'turn'},
  {k:'right',name:tr`Look right`,says:tr`Alone 29° in 3 s. With right leg and left rein 120°.`,pic:'turn'},
  {k:'up',name:tr`Weight forward`,says:tr`Go forward at take-off.`},
  {k:'down',name:tr`Weight back`,says:tr`Sit deep before the fence.`,pic:'leathers'},
  {k:'seatUp',name:tr`Lighter seat`,says:tr`Four notches, up to 22 cm out of the saddle.`},
  {k:'seatIn',name:tr`Deeper seat`,says:tr`Four notches, the last one in the saddle.`,pic:'leathers'}]},
 {id:'gaits',name:tr`Gaits`,pic:'gaits',lines:[
  {k:'up',name:tr`Walk on`,says:tr`The same key as weight forward. Canter comes from both legs.`},
  {k:'down',name:tr`Slower gait`,says:tr`Canter, trot, walk. The same key as weight back.`},
  {k:'lead',name:tr`Change lead`,says:tr`Changes the leading foreleg in the canter.`,pic:'lead'},
  {k:'halt',name:tr`Halt`,says:tr`From any gait.`},
  {k:'back',name:tr`Step back`,says:tr`Hold it at the halt.`}]},
 {id:'camera',name:tr`Camera`,pic:'camera',lines:[
  {k:'cam',name:tr`Next camera`,says:tr`Follow, tactical, rider and six more.`,pic:'above'},
  {k:'centre',name:tr`Camera ahead`,says:tr`Also a double click on the picture.`},
  {k:'hud',name:tr`Graphics|hud`,says:tr`Name, time and course line, on or off.`}]},
 {id:'game',name:tr`Game`,pic:'gate',lines:[
  {k:'line',name:tr`Follow the line`,says:tr`The horse is steered along the planned line.`,pic:'line1'},
  {k:'map',name:tr`Course guide`,says:tr`The clock stops.`,pic:'above'},
  {k:'retry',name:tr`Restart`,says:tr`From the start line. A championship round asks first.`},
  {k:'pause',name:tr`Pause`,says:tr`The clock stops. A count of three before it goes on.`}]},
 {id:'sticks',name:tr`Sticks`,pic:'turn',lines:[
  {k:'keyset',name:tr`Keys`,says:tr`Everything for a ride under one hand. A new set puts all keys back.`},
  {k:'layout',name:tr`Layout`,says:''},
  {k:'swap',name:tr`Steering stick`,says:tr`The other one looks around.`},
  {k:'curve',name:tr`Response`,says:tr`Higher turns finer near the centre.`},
  {k:'deadzone',name:tr`Dead zone`,says:tr`Raise it if the horse drifts with the stick at rest.`},
  {k:'rumble',name:tr`Vibration`,says:tr`Hooves, take-off, landing, rails.`},
  {k:'invert',name:tr`Invert camera tilt`,says:tr`Stick up looks down.`}]}
]
// What the same keys do in a guided dressage test. Reins and seat have no notches there.
const inTest=():Group[]=>groups().map(g=>({...g,lines:g.lines.filter(l=>!['reinIn','reinOut','seatUp','seatIn','map','line'].includes(l.k)&&!(g.id==='seat'&&['up','down'].includes(l.k))).map(l=>({...l,name:({short:tr`Shorten`,long:tr`Lengthen`,left:tr`Turn left`,right:tr`Turn right`} as Record<string,string>)[l.k]??tested[l.k]??l.name,says:['sticks','game','camera'].includes(g.id)?l.says:''}))}))
let from='settings',at=0,line='',said='',until=0,sure=0
const values=new Set(['keyset','layout','swap','curve','deadzone','rumble','invert'])
// Whoever keeps his own legs rides a test with the keys of the jumping saddle, see web/app/input.ts.
const test=()=>{
 const f=from==='settings'?app.settingFrom:from
 if(f==='pause')return !!app.run?.judge&&(app.run.version<court||unpackAssists(helpNow(app.run)).takeOff)
 return (f==='brief'||f==='guide')&&app.course.mode===1&&aidsOf(app.cfg).takeOff
}
const all=()=>test()?inTest():groups()
const lineOf=(k=line)=>all()[at].lines.find(l=>l.k===k)
const nameOf=(k:string)=>(all()[at].lines.find(l=>l.k===k)??all().flatMap(g=>g.lines).find(l=>l.k===k))?.name??''
const cfg=()=>app.cfg
// Which button of the controller a line gives away, and whether it can move.
const padKey=(k:string)=>{const p=k==='back'?'halt':k;if(test()&&!['cam','retry','pause'].includes(p))return;return (padActions as readonly string[]).includes(p)?p:undefined}
const hasKey=(k:string)=>k in keys
const keyCap=(k:string)=>hasKey(k)?`<kbd>${keyname(cfg().bindings[k])}</kbd>`:''
function padCap(k:string){
 const stick=(s:string)=>`<kbd class="pad">${sticks(cfg()).steer?'RS':'LS'} ${s}</kbd>`
 if(k==='left')return stick('←');if(k==='right')return stick('→')
 if(!test()){if(k==='up')return stick('↑');if(k==='down')return stick('↓')}
 if(test()&&k!=='centre'){const i=buttonFor(cfg(),k);return i<0?'':button(input.pad,i)}
 if(k!=='collect'&&!padKey(k))return ''
 return legButtons(cfg(),k).map(i=>button(input.pad,i)).join('')
}
const moved=()=>{const p=padOf({layout:cfg().layout}),q=padOf(cfg());return padActions.some(k=>p[k]!==q[k])}
export const layoutName=()=>moved()?tr`Your own`:layouts[cfg().layout]?.name??layouts[0].name
const touched=()=>moved()||!!cfg().layout||!!cfg().swap||(['curve','deadzone','rumble','invert'] as const).some(k=>cfg()[k]!==defaults[k])||Object.entries(defaultKeys()).some(([k,v])=>cfg().bindings[k]!==v)
function value(k:string){
 return k==='keyset'?keySets[keySetOf(cfg())]?.name??tr`Your own`:k==='layout'?layoutName():k==='swap'?sticks(cfg()).steer?tr`Right|side`:tr`Left`:optionValue(cfg(),find(k as 'curve'))
}
const label=(l:Line)=>`${l.name}: `+(values.has(l.k)?value(l.k):hasKey(l.k)?keyname(cfg().bindings[l.k]):tr`Controller`)
const cells=(l:Line)=>values.has(l.k)?`<output><i class="less"></i>${value(l.k)}<i class="more"></i></output>`:`<output class="key">${keyCap(l.k)}</output><output class="but">${padCap(l.k)}</output>`
const rows=()=>`${all()[at].id==='sticks'?'':`<p class="cols" aria-hidden="true"><span></span><span>${tr`Key`}</span><span>${tr`Button`}</span></p>`}`+all()[at].lines.map((l,i)=>`<button data-act="${values.has(l.k)?'stick-':'bind-'}${l.k}" data-step="${l.k}" data-bind="${l.k}" aria-label="${label(l)}"${i?'':' data-first'}${values.has(l.k)?' class="val"':''}><span>${l.name}</span>${cells(l)}</button>`).join('')
const tabsRow=()=>all().map((g,i)=>`<button data-act="group-${g.id}" data-step="group" class="${i===at?'active':''}" aria-pressed="${i===at}">${g.name}</button>`).join('')+`<span class="flip">${flip()}</span>`
// The two keys that turn the groups stand at the end of their row.
const flip=()=>input.device==='pad'?button(input.pad,4)+button(input.pad,5):'<kbd>Q</kbd><kbd>E</kbd>'
// Under the lines: what the aid does. While a line waits, how to leave it, and after a
// change both lines that changed.
function told(){
 if(input.capture)return `<p class="now"><span>${padKey(input.capture)?hasKey(input.capture)?tr`Press a key or a button.`:tr`Press a button.`:tr`Press a key.`}</span></p><p><span>${input.capture==='pause'?tr`It stays as it is in ${left()} s.`:tr`${'<kbd>'+tr`Esc`+'</kbd>'}It stays as it is in ${left()} s.`}</span></p>`
 if(said)return said
 const l=lineOf();if(!l)return ''
 if(l.k==='layout')return `<p class="now"><span>${moved()?tr`Buttons moved by hand. A layout puts them back.`:cfg().layout===1?tr`Left leg LT, right leg RT, reins LB and RB.`:cfg().layout===2?tr`Steer with the right stick, look with the left.`:cfg().layout===3?tr`Left stick, both reins LT, legs LB, one leg ← and →, change lead ↓.`:cfg().layout===4?tr`Right stick, both reins RT, legs RB. One leg on the left and the right button, change lead on the lower one.`:tr`Left rein LT, right rein RT, legs LB and RB.`}</span></p>`
 return l.says?`<p class="now"><span>${l.says}</span></p>${l.k==='curve'||l.k==='deadzone'?`<p><span id="stick">${stick()}</span></p>`:''}`:''
}
const left=()=>Math.max(1,Math.ceil((until-performance.now())/1000))
// The stick as it stands now, and what the horse is given of it.
function stick(){
 const pad=input.index>=0?navigator.getGamepads?.()[input.index]:null;if(!pad)return tr`No controller connected`
 const s=sticks(cfg()).steer,x=pad.axes[s]||0,y=pad.axes[s+1]||0,to=input.stick(x,y)
 return tr`Stick ${Math.round(100*Math.min(1,Math.hypot(x,y)))}%, turn ${Math.round(100*Math.hypot(to[0],to[1]))}%`
}
const shot=()=>lineOf()?.pic??all()[at].pic
const device=()=>input.pad?input.pad.replace(/\s*\(.*$/,''):''
const under=()=>test()?tr`In guided dressage`:layoutName()+(device()?', '+device():'')
const legendOf=()=>{const pad=input.device==='pad',b=(i:number)=>button(input.pad,i);return `<button class="crumb" data-act="back" tabindex="-1"><i>${legend.back}</i>${tr`Back`}</button>${tryPrompt(from)}${touched()?`<button class="again" data-act="controls-reset" tabindex="-1"><i>${pad?b(2):'<kbd>R</kbd>'}</i>${performance.now()<sure?tr`Again to reset all`:tr`Reset`}</button>`:''}`}
export function controlsPage(){
 const again=app.screen==='controls';page('controls',from);if(!again)requestAnimationFrame(live);said='';sure=0;input.heard=heardButton
 if(at>=all().length)at=0
 line=all()[at].lines[0].k
 ui.innerHTML=`<div class="cover stage panel aidspage bindpage">${stage(shot())}<header><h1>${tr`Controls`}</h1><p id="under">${under()}</p></header><div class="switches" id="binds">${rows()}</div><aside id="aid" aria-live="polite">${told()}</aside>
 <footer class="bar"><div class="actions tabs" id="presets" data-main role="group">${tabsRow()}</div><div class="legend prompts">${legendOf()}</div></footer></div>`
 announce(tr`Controls`+'. '+all()[at].name);closeup(shot());ready([...new Set(all().flatMap(g=>[g.pic,...g.lines.map(l=>l.pic??g.pic)]))])
 const root=ui.querySelector<HTMLElement>('.bindpage')!,row=(e:Event)=>(e.target as HTMLElement).closest<HTMLElement>('[data-bind]')
 root.addEventListener('click',e=>{
  const l=row(e);if(!l)return;e.stopPropagation();const k=l.dataset.bind!
  if(values.has(k))turn(k,(e.target as HTMLElement).classList.contains('less')?-1:1);else listen(k)
 })
 // Left and right change what has a value. Everywhere else they lead to the next group.
 root.addEventListener('step',e=>{e.stopPropagation();const l=row(e),by=(e as CustomEvent).detail as number,under=[...document.getElementById('presets')!.children].indexOf(e.target as HTMLElement),i=(under<0?at:under)+by;if(l&&values.has(l.dataset.bind!))turn(l.dataset.bind!,by);else if(i<all().length)go(Math.max(0,i),by);else take(root.querySelector<HTMLElement>('.prompts button'))})
 root.addEventListener('focusin',e=>{const l=row(e);if(!l||l.dataset.bind===line)return;if(input.capture)quit();line=l.dataset.bind!;said='';show()})
}
function show(){
 const box=document.getElementById('aid');if(box)box.innerHTML=told()
 closeup(shot())
}
const calm=()=>app.cfg.reduced||matchMedia('(prefers-reduced-motion:reduce)').matches
function go(to:number,by=Math.sign(to-at)){
 if(input.capture)quit()
 if(to===at)return
 const list=document.getElementById('binds')!,row=document.getElementById('presets')!,inRow=row.contains(document.activeElement),nth=[...list.querySelectorAll('button')].indexOf(document.activeElement as HTMLButtonElement)
 at=to;said='';line=all()[at].lines[Math.min(all()[at].lines.length-1,Math.max(0,nth))].k
 list.innerHTML=rows();list.scrollTop=0;row.querySelectorAll('button').forEach((b,i)=>{b.classList.toggle('active',i===at);b.setAttribute('aria-pressed',String(i===at))})
 if(inRow)take(row.querySelector<HTMLElement>('.active'));else take(list.querySelector<HTMLElement>(`[data-bind="${line}"]`))
 if(!calm())[...list.querySelectorAll('button')].forEach((b,i)=>b.animate([{transform:`translateX(${by<0?-2.2:2.2}rem)`,opacity:0},{transform:'none',opacity:1}],{duration:150,delay:i*14,easing:'cubic-bezier(.2,.8,.3,1)',fill:'backwards'}))
 show();announce(all()[at].name)
}
// Writes the lines again where they stand, so that the cursor stays too. What is new comes in from the side.
function redo(){
 for(const b of ui.querySelectorAll<HTMLElement>('#binds [data-bind]')){
  const l=lineOf(b.dataset.bind)!,was=[...b.querySelectorAll('output')].map(o=>o.innerHTML).join(),waited=b.classList.contains('waits')
  b.classList.toggle('waits',input.capture===l.k)
  const now=input.capture===l.k?`<output class="ask">${hasKey(l.k)?padKey(l.k)?tr`Key or button`:tr`Key`:tr`Button`}</output>`:cells(l)
  b.querySelectorAll('output').forEach(o=>o.remove());b.insertAdjacentHTML('beforeend',now);b.setAttribute('aria-label',label(l))
  if(!calm()&&!waited&&input.capture!==l.k&&[...b.querySelectorAll('output')].map(o=>o.innerHTML).join()!==was)b.querySelectorAll('output').forEach(o=>o.animate([{transform:'translateX(1.8rem)',opacity:0},{transform:'none',opacity:1}],{duration:170,easing:'cubic-bezier(.2,.8,.3,1)'}))
 }
 const p=document.getElementById('under');if(p)p.textContent=under()
 const f=ui.querySelector('.bindpage .prompts');if(f)f.innerHTML=legendOf()
 const q=ui.querySelector('.bindpage .flip');if(q)q.innerHTML=flip()
 show()
}
// A line waits for a key or a button. After six seconds it stays as it was, for whoever
// has only a controller in hand has no button left that means "no".
function listen(k:string){
 if(!hasKey(k)&&!padKey(k))return
 line=k;said='';input.capture=k;until=performance.now()+6000;redo();announce(tr`Press a key or a button.`)
}
function quit(){input.capture='';redo()}
const pair=(k:string,cap:string)=>`<p class="now"><b>${nameOf(k)}</b><span>${cap}</span></p>`
function done(k:string,other:string|undefined,cap:(k:string)=>string){
 input.capture='';said=pair(k,cap(k))+(other?pair(other,cap(other)):'');settings();redo();announce(label(lineOf(k)!))
}
export function heardKey(code:string){
 const k=input.capture
 if(app.screen!=='controls'||!k)return
 if(code==='Escape'&&k!=='pause'||!hasKey(k)){if(code==='Escape')quit();return}
 done(k,moveKey(cfg(),k,code),keyCap)
}
const heardButton=(i:number)=>{
 const k=padKey(input.capture)
 if(app.screen!=='controls'||!k)return
 done(input.capture,movePad(cfg(),k,i),padCap);rumble(input.index,'spot',app.cfg.rumble)
}
function turn(k:string,by:number){
 const c=cfg()
 if(k==='keyset')c.bindings=keySets[(keySetOf(c)+(keySetOf(c)<0&&by<0?0:by)+keySets.length)%keySets.length].keys()
 else if(k==='layout'){const own=moved();delete c.pad;c.layout=own?by>0?0:layouts.length-1:(c.layout+by+layouts.length)%layouts.length}
 else if(k==='swap')c.swap=!c.swap
 else if(k==='invert')c.invert=!c.invert
 else{const [min,max,step]=find(k as 'curve').range!,n=Number(c[k as 'curve'])+by*step;Object.assign(c,{[k]:+Math.max(min,Math.min(max,n)).toFixed(3)})}
 line=k;said='';settings();redo();announce(label(lineOf(k)!))
 if(k==='rumble')rumble(input.index,'land',c.rumble)
}
on('controls',()=>{if(app.screen!=='controls')from=app.screen;at=0;controlsPage()})
on('group-*',(_,a)=>{const i=all().findIndex(g=>'group-'+g.id===a);if(i>=0)go(i)})
// Everything at once, but only on the second press.
on('controls-reset',()=>{
 if(!touched())return
 if(performance.now()>sure){sure=performance.now()+3000;redo();return}
 const c=cfg();sure=0;c.bindings=defaultKeys();c.layout=defaults.layout;delete c.pad;delete c.swap;for(const k of ['curve','deadzone','rumble','invert'] as const)Object.assign(c,{[k]:defaults[k]})
 said='';settings();redo();take(ui.querySelector<HTMLElement>(`#binds [data-bind="${line}"]`))
})
ui.addEventListener('device',()=>{if(app.screen==='controls')redo()})
let pad='',second=0
// Counts down while a line waits and shows the stick as it stands.
function live(){
 if(app.screen!=='controls')return
 if(input.capture){if(performance.now()>until)quit();else if(left()!==second){second=left();show()}}
 else if(sure&&performance.now()>sure){sure=0;redo()}
 const s=document.getElementById('stick');if(s){const t=stick();if(s.textContent!==t)s.textContent=t}
 if(pad!==input.pad){pad=input.pad;redo()}
 requestAnimationFrame(live)
}
onScreen('controls',{open:controlsPage,back:()=>{if(!input.capture)return false;quit();return true}})
