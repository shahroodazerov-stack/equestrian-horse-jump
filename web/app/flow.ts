import {tr} from '../../content/text'
import {land,leave,move,tab as turnTab} from '../focus'
import {pressed} from '../tackroom'
import {goOn,press} from '../show/away'
import {entered} from '../show/entrance'
import {btn,panel,ui} from '../ui'
import {answer,on} from './actions'
import {primary,toast} from './format'
import {input,relabelPage} from './input'
import {career} from './pages/career'
import {goHome} from './pages/home'
import {results} from './pages/results'
import {calibrate} from './pages/settings'
import {closeBarn} from './pages/stable'
import {cancelPreview,discardDraw,finishPresentation} from './preview'
import {tell} from './ride/listen'
import {saveClip,seek} from './ride/replay'
import {stopPulse} from './ride/ride'
import {screenOf} from './screens'
import {later} from './first-page'
import {app,canvas} from './state'
// A page that was opened from the page of all rides leads back there.
const chosen=['cities','circuit','today','comp','train','archive']
let above='home'
export function page(name:string,back='home'){
 if(name==='home'||name==='rides')above=name
 if(back==='home'&&chosen.includes(name))back=above
 if(app.screen==='stable')closeBarn()
 leave(app.screen);app.photo?.end();app.photo=undefined;if(app.filming)void saveClip()
 discardDraw()
 stopPulse()
 cancelPreview()
 if(name!=='brief')app.primed=undefined
 // The ring is still on after the finish, until the page of the result comes.
 if(['riding','away'].includes(app.screen)&&['results','bow'].includes(name))app.audio.endRide()
 if(app.calibrating||name==='riding'||name==='replay'||app.screen==='replay'||app.screen==='salute'||app.screen==='results'||(app.screen==='riding'&&!['results','bow','away'].includes(name))||app.screen==='away'&&name!=='results')app.audio.clear()
 app.calibrating=0
 if(['riding','replay','away'].includes(app.screen)&&!['pause','riding','away'].includes(name))tell.leave()
 app.reel=undefined;if(app.view)app.view.optics.side=0
 if(app.opening)entered()
 app.opening=false;app.openUntil=0;app.directed=undefined
 finishPresentation();app.backPage=back;app.screen=name;input.clear();input.capture='';app.noticeUntil=0;app.modeHint='';canvas.style.cursor='';document.querySelector('.notice')?.remove()}
export function confirmation(name:string,title:string,desc:string,act:string,yes:string,back='pause'){
 page(name,back);panel(title,'',desc?'<p>'+desc+'</p>':'',primary(act,yes)+btn('back',tr`Cancel`),false,'')
}
function go(name:string){
 if(name.startsWith('c-'))career.act(name)
 else (screenOf(name)?.open??goHome)()
}
// After a change of page the cursor of a keyboard or controller waits on the
// line the player is most likely to want.
export function action(a:string){
 if(later(a))return
 const from=app.screen
 perform(a)
 if(app.screen!==from||a.startsWith('tab')&&!a.startsWith('tab-')){
  if(input.device==='pad')relabelPage()
  // In a replay the arrows step through time until Up or Down asks for the controls.
  if(app.screen==='replay')app.byHand=false
  if(app.byHand&&!['riding','walk','boot'].includes(app.screen))land(app.screen)
 }
}
function perform(a:string){
 if(a==='calibrate'){calibrate();return}
 if(!a)return
 if(app.photo){
  if(app.photo.press(a))return
  if(a==='shutter')void app.photo.shutter()
  else if(a==='back'||a==='pause'||a==='padstart'){app.photo.end();app.photo=undefined;app.lastView=0}
  return
 }
 if(app.screen==='bow'){
  if(['back','sheet','enter','padstart','pause'].includes(a))results()
  return
 }
 if(app.screen==='away'){
  if(a==='sheet'||a==='enter')press()
  else if(['back','padstart','pause'].includes(a))goOn()
  else if(a==='pad-again')answer(a)
  return
 }
 // On the lap of honour the buttons of a controller are the reins, and one of them goes on.
 if(app.lap&&a!=='cam'){
  if(['back','enter','padstart','pause','onward'].includes(a))answer('onward')
  return
 }
 if(career.act(a))return
 if(app.screen==='stable'&&/^(fit-|mount\d|horse\d|pad(prev|next))/.test(a)){pressed(a);app.lastView=0;return}
 answer(a)
}
export async function unlock(){await app.audio.unlock();app.audio.set(app.cfg)}
// What the buttons do.
on('enter',()=>{
 // On the very first page every press takes up the reins, interface/first.ts, and none of its buttons
 // is meant: the first of them changes the language.
 if(document.getElementById('first'))return
 let b=document.activeElement as HTMLElement
 if(ui.contains(b)&&b.matches('button,input,select,a.kit'))b.click()
 else (ui.querySelector('.primary') as HTMLButtonElement||ui.querySelector('button:not(.crumb)') as HTMLButtonElement)?.click()
})
on('go-*',(_,a)=>{app.byHand=true;move(a.slice(3) as 'up')})
on('tab-prev tab-next',(_,a)=>{if(app.screen==='replay'&&!app.lesson){if(a==='tab-next')action('decisive');return}app.byHand=true;turnTab(a==='tab-prev'?-1:1)})
on('pad-x pad-y',(_,a)=>{if(app.screen==='replay')action(a==='pad-x'?'play':'cam');else if(a==='pad-y')action('try-it');else if(app.screen==='controls')action('controls-reset')})
on('centre',()=>app.view.reset())
on('padstart',()=>action(app.screen==='pause'?'continue':'enter'))
on('back',()=>{
 if(app.screen==='home'||screenOf(app.screen)?.back?.())return
 if(app.screen==='walk'&&app.guideFrom==='pause'){app.view.draw(app.run.s,0,app.run.s[0]/120,app.cam,true,app.cfg.dist,app.cfg.fov,0,0,app.run.sinceTouchdown(),false,false,app.run.prepared,app.run.leanAt(),app.run.lookAt(),app.run.rec.version,app.run.travelAt(),app.run.shoesAt(),app.run.rails)}
 if(app.screen==='replay'&&app.backPage==='results'){seek(app.run.rec.ticks);app.view.draw(app.run.s,0,app.run.s[0]/120,3,true,app.cfg.dist,app.cfg.fov,0,0,app.run.sinceTouchdown(),false,false,app.run.prepared,app.run.leanAt(),app.run.lookAt(),app.run.rec.version,app.run.travelAt(),app.run.shoesAt(),app.run.rails)}
 go(app.backPage)
})
on('reload',()=>location.reload())
on('gl',()=>{let url=new URL(location.href);url.searchParams.set('graphics','gl');location.replace(url.href)})
on('full',()=>{if(window.desktop)window.desktop.fullscreen();else if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.().catch(()=>toast(tr`Full screen is not available.`))})
on('quit',()=>window.desktop?.quit())
