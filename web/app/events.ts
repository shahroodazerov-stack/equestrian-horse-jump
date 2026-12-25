import {counted,tr} from '../../content/text'
import {take} from '../focus'
import {clip} from '../mesh'
import {shown as optionText} from '../options'
import {icon,panel,ui} from '../ui'
import {rescued} from '../vault'
import {quality,settings} from './apply'
import {action,confirmation,page,unlock} from './flow'
import {primary,toast} from './format'
import {input} from './input'
import {walkFrame} from './pages/brief'
import {applied,explain,preferences,stepOption} from './pages/settings'
import {fieldSchool} from './pages/training'
import {actionStop,seek} from './ride/replay'
import {pause} from './ride/ride'
import {app,canvas} from './state'
document.addEventListener('pointerdown',e=>{app.byHand=false;input.use(e.pointerType==='touch'?'touch':'keys')},true)
document.addEventListener('click',e=>{
 const on=e.target as HTMLElement,line=on.closest<HTMLElement>('[data-step]')
 if(line){stepOption(line,on.classList.contains('less')?-1:1);return}
 let b=on.closest<HTMLElement>('[data-act]')
 if(b){unlock();action(b.dataset.act!)}
})
ui.addEventListener('step',e=>stepOption(e.target as HTMLElement,(e as CustomEvent).detail))
for(const kind of ['focusin','pointerover'])ui.addEventListener(kind,e=>{if(app.screen==='settings')explain((e.target as HTMLElement).closest('[data-line],[data-delay]'))})
ui.addEventListener('input',e=>{
 let b=e.target as HTMLInputElement
 if(b.dataset.pref){
  const key=b.dataset.pref,v=Number(b.value)
  Object.assign(app.cfg,{[key]:v});applied(key)
  const out=b.parentElement!.querySelector('output')
  if(out)out.textContent=key==='offsetMs'?tr`${v} ms`:optionText(key,v)
  b.style.setProperty('--v',(100*(v-Number(b.min))/(Number(b.max)-Number(b.min))).toFixed(1)+'%')
 }
 if(b.id==='seek'){app.play=false;seek(+b.value);ui.querySelector<HTMLElement>('[data-act="play"]')!.innerHTML=icon('ride')}
 if(b.id==='walk'){app.walkPos=+b.value;walkFrame()}
 if(b.id==='speedplay'){app.audio.clear();app.seekSpeed=+b.value}
 if(b.id==='bookmark'&&+b.value>=0){if(['orion','push','extension','stance','rise','rise-old'].includes(app.run.rec.id))actionStop();seek(+b.value);b.value='-1'}
})
ui.addEventListener('change',async e=>{
 let b=e.target as HTMLInputElement
 if(b.id==='regionpick'){app.region=+b.value;fieldSchool()}
 if(b.id==='file'&&b.files?.length){
  app.pending=undefined
  try{
   const {disk,lost}=rescued(JSON.parse(await b.files[0].text()))
   if(lost&&!disk.career&&!disk.rides.length&&!Object.keys(disk.best).length)throw Error('Nothing in it')
   app.pending=disk
   confirmation('import',tr`Replace the save?`,tr`${counted(disk.rides.length,'ride')} in the file. Everything saved here is replaced.`+(lost?' '+tr`Part of the file cannot be read and is left out.`:''),'commit',tr`Replace`,'settings')
  }catch{toast(tr`The file is damaged or from another version.`)}
 }
})
function keyDown(e:KeyboardEvent){
 if(e.metaKey||e.ctrlKey||e.altKey&&e.code!=='AltLeft'||app.screen==='boot')return
 if(!app.audio.a)unlock()
 input.use('keys')
 if(input.capture){
  e.preventDefault()
  if(e.code==='Escape'&&input.capture!=='pause'){input.capture='';preferences();return}
  const old=input.capture,other=Object.keys(app.cfg.bindings).find(k=>app.cfg.bindings[k]===e.code)
  if(other)app.cfg.bindings[other]=app.cfg.bindings[old]
  app.cfg.bindings[old]=e.code
  input.capture='';const top=ui.querySelector('.body')!.scrollTop;settings();preferences();ui.querySelector('.body')!.scrollTop=top
  take(ui.querySelector<HTMLElement>('[data-act="bind-'+old+'"]'));return
 }
 if(app.screen==='riding'){
  const k=input.find(e.code)
  if(k){e.preventDefault();if(!e.repeat)input.press(k,true)}
  return
 }
 const on=document.activeElement as HTMLElement|null
 if(e.key!=='Escape'&&on?.matches('input:not([type=range]):not([type=checkbox]),textarea'))return
 if(e.key==='Escape'||e.code==='Backspace'){e.preventDefault();if(!e.repeat){app.byHand=true;if(app.screen!=='pause'||app.photo)action('back');else action('continue')}return}
 if(on?.matches('select')&&!e.key.startsWith('Arrow'))return
 if(app.screen==='replay'&&!app.photo&&!on?.matches('select')&&(!app.byHand||!on||on===document.body||on.id==='seek'||!e.key.startsWith('Arrow')&&!(on.matches('button')&&e.code==='Space'))){
  const cmd=({Space:'play',ArrowLeft:'prev',ArrowRight:'next',KeyC:'cam',KeyU:'hud',KeyP:'photo',KeyD:'decisive'} as Record<string,string>)[e.code]
  if(cmd){e.preventDefault();if(!e.repeat||cmd==='prev'||cmd==='next')action(cmd);return}
 }
 if(!e.repeat&&e.code==='KeyR'&&app.screen==='results'){action('retry');return}
 if(!e.repeat&&e.code==='KeyP'&&app.screen==='pause'){action('photo');return}
 if(!e.repeat&&(e.code==='KeyQ'||e.code==='KeyE')){action(e.code==='KeyQ'?'tab-prev':'tab-next');return}
 if(e.key.startsWith('Arrow')){e.preventDefault();action('go-'+e.key.slice(5).toLowerCase());return}
 if(e.code==='Enter'&&!on?.matches('button,a,summary')){e.preventDefault();action('enter')}
}
window.addEventListener('keydown',keyDown)
window.addEventListener('keyup',e=>{const k=input.find(e.code);if(k)input.press(k,false)})
let pointer=-1
let drowsy=0
// The pause button waits out of sight until the pointer moves.
window.addEventListener('pointermove',()=>{
 ui.classList.add('awake');clearTimeout(drowsy)
 drowsy=window.setTimeout(()=>ui.classList.remove('awake'),2400)
},{passive:true})
// Where each leg is the rider's own (from version 26 on) the two buttons of the mouse are his
// legs, the wheel is the length of the reins, and the middle button looks around.
const legged=()=>{const at=!app.photo&&input.saddle();return !!at&&!!at.own&&!at.help.takeOff}
const sides:Record<number,string>={0:'latL',2:'latR'}
canvas.onmousedown=e=>{const k=sides[e.button];if(k&&legged()){e.preventDefault();input.press(k,true)}}
window.addEventListener('mouseup',e=>{const k=sides[e.button];if(k&&input.held.has(k))input.press(k,false)})
canvas.oncontextmenu=e=>{if(app.screen==='riding')e.preventDefault()}
let rolled=0
canvas.addEventListener('wheel',e=>{
 if(app.photo||!input.saddle()?.own)return
 rolled=Math.sign(rolled)===Math.sign(e.deltaY)?rolled+e.deltaY:e.deltaY
 if(Math.abs(rolled)<40)return
 input.press(rolled>0?'reinIn':'reinOut',true);rolled=0
},{passive:true})
canvas.onpointerdown=e=>{if(app.photo||e.pointerType==='mouse'&&e.button!==1&&legged())return;if(app.screen==='riding'||app.screen==='replay'){pointer=e.pointerId;canvas.setPointerCapture(pointer);canvas.style.cursor='grabbing'}}
canvas.onpointermove=e=>{if(!app.photo&&e.pointerId===pointer){app.view.rotate(e.movementX*-.005,e.movementY*.009*(app.cfg.invert?-1:1));app.lastView=0}}
canvas.onlostpointercapture=()=>{pointer=-1;canvas.style.cursor='grab'}
canvas.ondblclick=()=>app.view?.reset()
ui.onpointerdown=e=>{let b=(e.target as HTMLElement).closest<HTMLElement>('[data-held]');if(b){b.setPointerCapture(e.pointerId);input.press(b.dataset.held!,true)}}
ui.addEventListener('lostpointercapture',e=>{let a=(e.target as HTMLElement).dataset.held;if(a)input.press(a,false)})
function suspend(){
 input.clear()
 if(app.screen==='riding')pause(tr`The clock is stopped.`)
 if(app.screen==='replay'&&app.play)action('play')
 if(document.hidden)app.audio.a?.suspend().catch(()=>{})
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();else if(app.audio.a)unlock()});
window.addEventListener('blur',suspend)
window.addEventListener('resize',()=>{app.menuDirty=true;app.lastView=0;if(app.screen==='riding'||app.screen==='replay')quality();if(app.screen==='replay')app.bottomInset=clip(1-ui.querySelector('.ride-ui')!.getBoundingClientRect().top/innerHeight,0,.52)})
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();suspend();page('lost');panel(tr`Display interrupted`,'',`<p>${tr`The graphics card stopped answering. The save is not affected.`}</p>`,primary('gl',tr`Restart`),false,'')})
