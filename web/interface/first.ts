// Minute one. On the very first start there is no menu: a horse looks over the
// door of his box, and one line says to take up the reins. With that press it
// is dark for a moment, and one sits on him on the grass. The next press is
// already riding. The arena is built behind the barn while the player looks. With a card that
// goes in small pieces, and nothing is drawn before the driver has its shaders: on Windows they
// can take a minute, and a picture that waits for them stops the whole screen.
// Without the barn he stands in the arena from the start.
// What matters most can be set with one press on the way.
import {tr} from '../../content/text'
import {choose,language,languages} from '../../content/text'
import {on} from '../app/actions'
import {settings} from '../app/apply'
import {input} from '../app/input'
import {unlock} from '../app/flow'
import {goHome,startLesson} from '../app/pages/home'
import {app} from '../app/state'
import {lessons} from '../../content/lessons'
import {travel} from '../travel'
import {rehearse} from './before-scene'
import {button} from '../glyph'
import {btn,ui} from '../ui'
import {saddle} from '../coach'
import {entryName,spoken} from '../app/format'
import {updateHud} from '../app/ride/hud'
import {aidsOf,easeOf,presetAids,presetNames,presetOf,setAids} from './aids'
import {barnFront} from './barn-front'
import {mark as nameplate} from './brand'
import {eased} from './lesson-words'
import {sound} from './sound'
import './first.css'
const place='last-stride-first'
export const first={on:false,waiting:false,barn:false}
const barn=barnFront()
// '0' is a first minute that began and was not ridden yet, '1' one that is
// behind. Somebody whose settings lie here has been here before there was one.
// Read at once: the start of the game writes the settings.
let seen=true
try{const mark=localStorage.getItem(place);seen=mark==='1'||mark===null&&!!localStorage.getItem('athens-04')||/[?&](speed|menu)\b/.test(location.search)}catch{}
const note=(mark:string)=>{seen=mark==='1';try{localStorage.setItem(place,mark)}catch{}},shown=()=>note('1')
// Nothing ridden, nothing begun, and never been here.
export const firstTime=()=>!seen&&!app.disk.rides.length&&!app.disk.career&&!app.disk.session&&!Object.keys(app.disk.best).length
export function startFirst(){
 mind()
 first.on=first.waiting=was=spoke=true;ask='';app.horse=0;if(!seen)note('0')
 // The photograph of the barn is there at once. The living one comes after the
 // arena, because both draw on the same canvas and share their shaders.
 first.barn=!!document.getElementById('barn')
 if(first.barn){
  document.body.classList.add('barn');document.getElementById('load')?.remove()
  // Something to read before the ride is there. begin() puts its own in this place.
  ui.innerHTML='<div class="hud" id="hud"><div id="note" class="call"></div></div>'
  last=performance.now();requestAnimationFrame(indoors)
  if(!app.view.software){void ahead();return}
 }
 startLesson(0)
}
let far=0
async function ahead(){
 const c=lessons[0];building=true;far=0
 try{await travel(c).catch(()=>{});if(ask!=='skip')await rehearse(c,app.horse,()=>first.on&&ask!=='skip',n=>{far=Math.max(far,n)})}
 catch(e){console.error(e)}
 building=false
 if(!first.on)return
 if(ask==='skip'){ask='';shown();leaveFirst();goHome()}else startLesson(0)
}
// The arena is there, and its first picture is drawn.
const ready=()=>app.screen==='riding'&&!app.startWait&&!app.presentation
let last=0,building=false,ask:''|'take'|'skip'='',asked=0,dusk=false
// While the barn is in front it has the screen for itself. The arena behind it
// draws its first picture and then waits.
function indoors(now:number){
 if(!first.on||!first.barn)return
 const dt=Math.min(.1,(now-last)/1000);last=now
 if(ready()){
  app.lastView=Infinity;app.lastDisplay=performance.now()
  updateHud();firstFrame()
  if(ask==='skip'){ask='';turn.skip();return}
  if(ask==='take'){ask='';take()}
 }else if(app.screen!=='pause'){
  const n=document.getElementById('note'),line=spoken(beckon());if(n&&n.innerHTML!==line){n.innerHTML=line;n.classList.add('call')}
  firstFrame()
 }
 // With a card the photograph stays. The living barn has shaders of its own, and the driver would be
 // at work on them in the very moment in which somebody wants to ride.
 if(ready()&&app.view.software){if(!barn.on)barn.open();barn.frame(now,dt)}
 requestAnimationFrame(indoors)
}
export function take(){
 if(!first.waiting||dusk)return
 answer()
 if(!first.barn){seat();return}
 if(!ready()){if(!ask)asked=performance.now();ask='take';return}
 // Dark, and light again on the grass. Three tenths of a second in all.
 const shade=document.createElement('div');shade.id='dusk';document.body.append(shade);dusk=true
 setTimeout(()=>{
  dusk=false;outside();if(first.waiting)seat()
  const lit=()=>{if(!app.lastView&&app.screen==='riding'){requestAnimationFrame(lit);return}shade.classList.add('gone');setTimeout(()=>shade.remove(),200)}
  requestAnimationFrame(lit)
 },app.cfg.reduced?40:130)
}
// It is the first press of all, so the sound begins with it. A moment later than the hand it
// would belong to nothing, and stays away.
let answered=false
function answer(){
 if(answered)return
 answered=true;const at=performance.now()
 void unlock().then(function heard(){if(app.audio.packs.count('press'))sound('press');else if(performance.now()-at<200)setTimeout(heard,20)})
}
function outside(){
 if(!first.barn)return
 first.barn=false;barn.close();document.body.classList.remove('barn');app.view.reset();app.lastView=0
}
function seat(){
 // The press that takes the reins does nothing else: A would be a squeeze as well, and he walked on at once.
 input.steps.length=0;input.queue=0
 first.waiting=false;shown();app.cam=0;app.view.reset();app.lastView=0;html=''
}
export function leaveFirst(){
 outside();first.on=first.waiting=false;html=''
 document.body.classList.remove('first','waiting')
}
// Her line while nobody has the reins yet.
let told={text:'',until:0}
export const beckon=()=>!first.waiting?'':building&&performance.now()>=told.until?tr`Loading`+` ${Math.round(far*100)} %`:ask==='take'?performance.now()-asked>600?tr`Loading`:'':performance.now()<told.until?told.text:tr`{up} Start riding.`
const sizes=[1,1.15,1.35]
const size=()=>sizes.reduce((a,b,i)=>Math.abs(b-app.cfg.text)<Math.abs(sizes[a]-app.cfg.text)?i:a,0)
// Plain words here: nobody knows the names of the four sets yet.
const helps=()=>[tr`a lot`,tr`a little`,tr`none`]
const help=()=>{const p=presetOf(aidsOf(app.cfg)),i=p?presetNames.indexOf(p):1;return i<0?1:i}
const turn:Record<string,()=>void>={
 language(){const i=languages.findIndex(l=>l.code===language);choose(languages[(i+1)%languages.length].code);location.reload()},
 text(){app.cfg.text=sizes[(size()+1)%sizes.length];settings()},
 // It counts from this stride on, and she says what is different.
 help(){setAids(app.cfg,presetAids[presetNames[(help()+1)%3]]);settings();const l=saddle.lesson,ease=easeOf(app.cfg);told={text:l?l.help(ease):eased[ease](entryName(app.course,app.horse)),until:performance.now()+3200}},
 skip(){if(first.barn&&!ready()&&app.screen!=='pause'){ask='skip';return}shown();leaveFirst();goHome()}
}
let html='',was=true,spoke=true
// Any button of a controller, once it was let go. View and Y carry the row, and LB the language
// for as long as nobody rides: from then on it is an aid.
const other=()=>first.waiting&&languages.length>1,pressed=(i:number)=>[...navigator.getGamepads?.()??[]].some(g=>g?.buttons[i]?.pressed)
const held=()=>[...navigator.getGamepads?.()??[]].some(g=>g?.buttons.some((b,i)=>b.pressed&&i!==3&&i!==8&&!(i===4&&other())))
// The row at the lower edge. It goes when the horse canters: from then on the
// eyes belong to the track.
export function firstFrame(){
 if(!first.on)return
 document.getElementById('load')?.remove()
 const s=app.run?.s,hud=document.getElementById('hud');if(!hud)return
 if(!first.waiting&&(s[5]>=3||s[29])){leaveFirst();document.getElementById('first')?.remove();document.getElementById('masthead')?.remove();return}
 const down=held();if(first.waiting&&down&&!was)take()
 was=down
 const speaks=pressed(4);if(other()&&speaks&&!spoke){spoke=true;turn.language();return}
 spoke=speaks
 document.body.classList.add('first');document.body.classList.toggle('waiting',first.waiting)
 const pad=input.device==='pad',touch=input.device==='touch',mark=(key:string,b:number)=>touch?'':pad?button(input.pad,b):`<kbd>${key}</kbd>`
 const one=(act:string,key:string,b:number,text:string)=>btn('first-'+act,mark(key,b)+text,'plain')
 const row=(other()?one('language','1',4,languages.find(l=>l.code===language)?.name??''):'')+one('text','2',3,[tr`Text normal`,tr`Text large`,tr`Text very large`][size()])+one('help','3',2,tr`Help: ${helps()[help()]}`)+one('skip','4',8,tr`Skip`)
 let bar=document.getElementById('first')
 if(!bar){
  bar=document.createElement('nav');bar.id='first';bar.setAttribute('aria-label',tr`Before you ride`);hud.append(bar);html=''
  const name=document.createElement('div');name.id='masthead';name.innerHTML=nameplate();hud.append(name)
 }
 if(row!==html)bar.innerHTML=html=row
}
// The keys of the row, and any key at all takes up the reins.
window.addEventListener('keydown',e=>{
 if(!first.on||app.screen!=='riding'&&!(first.barn&&app.screen!=='pause')||e.repeat||e.metaKey||e.ctrlKey)return
 const act=({Digit1:other()?'language':'',Digit2:'text',Digit3:'help',Digit4:'skip'} as Record<string,string>)[e.code]
 if(act!==undefined){e.preventDefault();e.stopImmediatePropagation();turn[act]?.();return}
 // Enter is the first thing many press. Once he walks it means nothing yet.
 if(e.code==='Enter'&&!first.waiting){e.preventDefault();e.stopImmediatePropagation();return}
 if(first.waiting&&!['Escape','Tab','ShiftLeft','ShiftRight','AltLeft'].includes(e.code)){e.preventDefault();e.stopImmediatePropagation();input.use('keys');take()}
},true)
// So does a touch or a click on the picture.
window.addEventListener('pointerdown',e=>{if(first.waiting&&(app.screen==='riding'||first.barn&&app.screen!=='pause')&&!(e.target as Element).closest?.('button'))take()})
// On a controller Y, X and View carry them, which mean nothing before the canter. The press that
// takes the reins presses nothing in the row as well, not even while the arena is still being
// built: its first button is the language, and the game would begin anew in another one.
export function firstPad(act:string){
 if(!first.on||input.device!=='pad'||app.screen==='pause')return false
 if(act==='enter'||act==='padstart')return true
 // In the barn he speaks as on a page, in the saddle as on a ride.
 const name=({cam:'text',retry:'skip',...first.barn?{'pad-y':'text','pad-again':'skip'}:{}} as Record<string,string>)[act]
 if(!name)return false
 turn[name]();return true
}
let minds=false
function mind(){if(minds)return;minds=true;const act=input.action;input.action=a=>{if(!firstPad(a))act(a)}}
for(const k of Object.keys(turn))on('first-'+k,()=>turn[k]())
on('first',()=>startFirst())
