import {counted,tr} from '../../content/text'
import {clip} from '../mesh'
import {find,shown as optionText} from '../options'
import {icon,panel,ui} from '../ui'
import {rescued} from '../vault'
import {other,quality,settings} from './apply'
import {action,confirmation,page,unlock} from './flow'
import {primary,toast} from './format'
import {input} from './input'
import {walkFrame} from './pages/brief'
import {applied,explain,stepOption} from './pages/settings'
import {fieldSchool} from './pages/training'
import {heardKey} from '../interface/controls-page'
import {actionStop,seek} from './ride/replay'
import {pause} from './ride/ride'
import {screenOf} from './screens'
import {app,canvas} from './state'
document.addEventListener('pointerdown',e=>{app.byHand=false;input.use(e.pointerType==='touch'?'touch':'keys')},true)
document.addEventListener('click',e=>{
 const on=e.target as HTMLElement,line=on.closest<HTMLElement>('[data-step]')
 // Other pages have lines with steps of their own, and answer to their names.
 if(line&&find(line.dataset.step as 'text')){stepOption(line,on.classList.contains('less')?-1:1);return}
 let b=on.closest<HTMLElement>('[data-act]')
 if(b){unlock();action(b.dataset.act!)}
})
ui.addEventListener('step',e=>{const l=e.target as HTMLElement;if(find(l.dataset.step as 'text'))stepOption(l,(e as CustomEvent).detail)})
for(const kind of ['focusin','pointerover'])ui.addEventListener(kind,e=>{if(app.screen==='settings')explain((e.target as HTMLElement).closest('[data-line],[data-delay],[data-about]'))})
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
 if(!input.capture&&screenOf(app.screen)?.key?.(e,true)){e.preventDefault();return}
 input.use('keys')
 if(input.capture){
  // The Enter that chose the line may still be down.
  e.preventDefault();if(!e.repeat)heardKey(e.code);return
 }
 if(app.screen==='riding'){
  const k=input.find(e.code)
  if(k){e.preventDefault();if(!e.repeat)input.press(k,true,false,e.timeStamp)}
  return
 }
 // Behind the finish the leg is still a leg's key, and there it gives him a pat.
 if(app.screen==='away'&&input.find(e.code)==='jump'){e.preventDefault();if(!e.repeat)action('enter');return}
 const on=document.activeElement as HTMLElement|null
 // A name has one line: up and down mean nothing in it, and lead out of it as from any other row.
 const line=!e.isComposing&&(e.key==='ArrowUp'||e.key==='ArrowDown')&&on?.matches('input:not([type=number])')
 if(e.key!=='Escape'&&!line&&on?.matches('input:not([type=range]):not([type=checkbox]),textarea'))return
 if(e.key==='Escape'||e.code==='Backspace'){e.preventDefault();if(!e.repeat){app.byHand=true;if(app.screen!=='pause'||app.photo)action('back');else action('continue')}return}
 if(on?.matches('select')&&!e.key.startsWith('Arrow'))return
 if(app.screen==='replay'&&!app.photo&&!on?.matches('select')&&(!app.byHand||!on||on===document.body||on.id==='seek'||!e.key.startsWith('Arrow')&&!(on.matches('button')&&e.code==='Space'))){
  const cmd=({Space:'play',ArrowLeft:'prev',ArrowRight:'next',KeyC:'cam',KeyU:'hud',KeyP:'photo',KeyD:'decisive'} as Record<string,string>)[e.code]
  if(cmd){e.preventDefault();if(!e.repeat||cmd==='prev'||cmd==='next')action(cmd);return}
 }
 if(!e.repeat&&e.code==='KeyR'&&app.screen==='results'){action('retry');return}
 if(!e.repeat&&e.code==='KeyP'&&app.screen==='pause'){action('photo');return}
 if(!e.repeat&&e.code==='KeyR'&&app.screen==='controls'){action('controls-reset');return}
 if(!e.repeat&&e.code==='KeyT'&&['aids','controls'].includes(app.screen)){action('try-it');return}
 // The hand that rides stays where it is: the keys for the weight and the sides go through a page
 // as the arrows do, and those of the two reins turn it.
 const hand=e.key.startsWith('Arrow')?e.key.slice(5).toLowerCase():input.find(e.code),turn=e.code==='KeyQ'||hand==='short'?'tab-prev':e.code==='KeyE'||hand==='long'?'tab-next':''
 if(!e.repeat&&turn){action(turn);return}
 if(hand==='up'||hand==='down'||hand==='left'||hand==='right'){e.preventDefault();action('go-'+hand);return}
 if(e.code==='Enter'&&!on?.matches('button,a,summary')){e.preventDefault();action('enter')}
}
window.addEventListener('keydown',keyDown)
window.addEventListener('keyup',e=>{if(screenOf(app.screen)?.key?.(e,false))return;const k=input.find(e.code);if(k)input.press(k,false,false,e.timeStamp)})
let pointer=-1
let drowsy=0
// The pause button waits out of sight until the pointer moves.
window.addEventListener('pointermove',()=>{
 ui.classList.add('awake');clearTimeout(drowsy)
 drowsy=window.setTimeout(()=>ui.classList.remove('awake'),2400)
},{passive:true})
// Where each leg is the rider's own (from version 26 on) the two buttons of the mouse are his
// legs, the wheel is the length of the reins, and the middle button looks around.
const legged=()=>{const at=!app.photo&&input.saddle();return !!at&&!!at.own&&(!at.help.takeOff||!!at.power)}
const sides:Record<number,string>={0:'latL',2:'latR'}
canvas.onmousedown=e=>{const k=sides[e.button];if(k&&legged()){e.preventDefault();input.press(k,true,false,e.timeStamp)}}
window.addEventListener('mouseup',e=>{const k=sides[e.button];if(k&&input.held.has(k))input.press(k,false,false,e.timeStamp)})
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
 screenOf(app.screen)?.away?.()
 if(document.hidden)app.audio.a?.suspend().catch(()=>{})
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();else if(app.audio.a)unlock()});
window.addEventListener('blur',suspend)
// Somebody comes back to a window whose save is older than the store (./windows.ts). A ride is not taken away.
window.addEventListener('focus',()=>{if(other.behind()&&!['riding','pause','replay','results'].includes(app.screen))location.reload()})
window.addEventListener('resize',()=>{app.menuDirty=true;app.lastView=0;if(app.screen==='riding'||app.screen==='replay')quality();if(app.screen==='replay')app.bottomInset=clip(1-ui.querySelector('.ride-ui')!.getBoundingClientRect().top/innerHeight,0,.52)})
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();suspend();page('lost');panel(tr`Display interrupted`,'',`<p>${tr`The graphics card stopped answering. The save is not affected.`}</p>`,primary('gl',tr`Restart`),false,'')})
