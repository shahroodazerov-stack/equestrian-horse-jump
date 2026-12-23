// Minute one. On the very first start there is no menu: the horse stands
// there, and one line says to take up the reins. The next press is already
// riding. It is the first lesson from its first second, so nothing loads again
// and nothing cuts. What matters most can be set with one press on the way.
import {tr} from '../../content/text'
import {choose,language,languages} from '../../content/text'
import {on} from '../app/actions'
import {settings} from '../app/apply'
import {input} from '../app/input'
import {goHome,startLesson} from '../app/pages/home'
import {app} from '../app/state'
import {button} from '../glyph'
import {btn} from '../ui'
import {aidsOf,presetAids,presetNames,presetOf,setAids} from './aids'
import './first.css'
const place='last-stride-first'
export const first={on:false,waiting:false}
// '0' is a first minute that began and was not ridden yet, '1' one that is
// behind. Somebody whose settings lie here has been here before there was one.
// Read at once: the start of the game writes the settings.
let seen=true
try{const mark=localStorage.getItem(place);seen=mark==='1'||mark===null&&!!localStorage.getItem('athens-04')||/[?&](speed|menu)\b/.test(location.search)}catch{}
const note=(mark:string)=>{seen=mark==='1';try{localStorage.setItem(place,mark)}catch{}},shown=()=>note('1')
// Nothing ridden, nothing begun, and never been here.
export const firstTime=()=>!seen&&!app.disk.rides.length&&!app.disk.career&&!app.disk.session&&!Object.keys(app.disk.best).length
export function startFirst(){
 first.on=first.waiting=was=true;app.horse=0;if(!seen)note('0')
 startLesson(0)
 // He looks at the player until the reins are taken up.
 app.cam=5
}
export function take(){
 if(!first.waiting)return
 first.waiting=false;shown();app.cam=0;app.view.reset();app.lastView=0;html=''
}
export function leaveFirst(){
 first.on=first.waiting=false;html=''
 document.body.classList.remove('first','waiting')
}
// Her line while nobody has the reins yet.
export const beckon=()=>first.waiting?tr`{up} Take up the reins.`:''
const sizes=[1,1.15,1.35]
const size=()=>sizes.reduce((a,b,i)=>Math.abs(b-app.cfg.text)<Math.abs(sizes[a]-app.cfg.text)?i:a,0)
const helps=()=>[tr`Guided`,tr`Club`,tr`Expert`]
const help=()=>{const p=presetOf(aidsOf(app.cfg));return p?presetNames.indexOf(p):1}
const turn:Record<string,()=>void>={
 language(){const i=languages.findIndex(l=>l.code===language);choose(languages[(i+1)%languages.length].code);location.reload()},
 text(){app.cfg.text=sizes[(size()+1)%sizes.length];settings()},
 help(){setAids(app.cfg,presetAids[presetNames[(help()+1)%3]]);settings()},
 skip(){shown();leaveFirst();goHome()}
}
let html='',was=true
// Any button of a controller, once it was let go. View and Y carry the row.
const held=()=>[...navigator.getGamepads?.()??[]].some(g=>g?.buttons.some((b,i)=>b.pressed&&i!==3&&i!==8))
// The row at the lower edge. It goes when the horse canters: from then on the
// eyes belong to the track.
export function firstFrame(){
 if(!first.on)return
 const s=app.run.s,hud=document.getElementById('hud');if(!hud)return
 if(s[5]>=3||s[29]){leaveFirst();document.getElementById('first')?.remove();document.getElementById('masthead')?.remove();return}
 const down=held();if(first.waiting&&down&&!was)take()
 was=down
 document.body.classList.add('first');document.body.classList.toggle('waiting',first.waiting)
 const pad=input.device==='pad',touch=input.device==='touch',mark=(key:string,b:number)=>touch?'':pad?button(input.pad,b):`<kbd>${key}</kbd>`
 const one=(act:string,key:string,b:number,text:string)=>btn('first-'+act,mark(key,b)+text,'plain')
 const row=(languages.length>1?one('language','1',4,languages.find(l=>l.code===language)?.name??''):'')+one('text','2',3,[tr`Text normal`,tr`Text large`,tr`Text very large`][size()])+one('help','3',2,tr`Help: ${helps()[help()]}`)+one('skip','Enter',8,tr`Skip`)
 let bar=document.getElementById('first')
 if(!bar){
  bar=document.createElement('nav');bar.id='first';bar.setAttribute('aria-label',tr`Before you ride`);hud.append(bar);html=''
  const name=document.createElement('div');name.id='masthead';name.innerHTML='<h1>The Last Stride</h1>';hud.append(name)
 }
 if(row!==html)bar.innerHTML=html=row
}
// The keys of the row, and any key at all takes up the reins.
window.addEventListener('keydown',e=>{
 if(!first.on||app.screen!=='riding'||e.repeat||e.metaKey||e.ctrlKey)return
 const act=({Digit1:languages.length>1?'language':'',Digit2:'text',Digit3:'help',Enter:'skip'} as Record<string,string>)[e.code]
 if(act!==undefined){e.preventDefault();e.stopImmediatePropagation();turn[act]?.();return}
 if(first.waiting&&!['Escape','Tab','ShiftLeft','ShiftRight','AltLeft'].includes(e.code)){e.preventDefault();e.stopImmediatePropagation();input.use('keys');take()}
},true)
// So does a touch or a click on the picture.
window.addEventListener('pointerdown',e=>{if(first.waiting&&app.screen==='riding'&&!(e.target as Element).closest?.('button'))take()})
// On a controller Y, X and View carry them, which mean nothing before the canter.
export function firstPad(act:string){
 if(!first.on||input.device!=='pad')return false
 const name=({cam:'text',retry:'skip'} as Record<string,string>)[act]
 if(!name)return false
 turn[name]();return true
}
for(const k of Object.keys(turn))on('first-'+k,()=>turn[k]())
on('first',()=>startFirst())
