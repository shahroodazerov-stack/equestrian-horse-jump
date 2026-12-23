// How the horse is, small, beside his quarters: never on his outline and never
// under the words. Only what the rider can act on now. From revision 22 on that
// is the power in the canter against what the next fence asks for, on the way to
// it. His strength and his temper speak up when they run low or high. The riding
// before knows balance and how tired he is.
import './condition.css'
import {tr} from '../../content/text'
import type {Course} from '../../content/courses'
import {St} from '../../content/ride-events'
import {app} from '../app/state'
import {clip} from '../mesh'
import {asks} from '../stride'
import {fenceBox,pairBox,touches} from './beside'
import {calm} from './strap'
export const conditionHtml='<div class="condition" id="condition" aria-hidden="true" hidden></div>'
// `need` is the notch on the line. bad is a warning.
export type Measure={name:string,value:number,need?:number,bad:boolean}
const early=45 // metres before a fence at which its notch appears
export function measures(s:Float32Array,version:number,c:Course):Measure[]{
 const all:Measure[]=[]
 if(version<22){
  if(s[12]>.5)all.push({name:tr`Strength`,value:1-clip(s[12]),bad:s[12]>.75})
  if(s[11]<.86)all.push({name:tr`Balance`,value:s[11],bad:s[11]<.72})
  return all
 }
 if(s[St.Heat]>.45)all.push({name:tr`Temper`,value:s[St.Heat],bad:s[St.Heat]>.7})
 if(s[St.Tank]<.5)all.push({name:tr`Strength`,value:s[St.Tank],bad:s[St.Tank]<.25})
 const g=c.g[s[20]],need=s[20]>=0&&s[21]<early&&g?asks(g):0
 if(need){const v=s[St.Impulsion];all.push({name:tr`Power`,value:v,need,bad:s[21]<18&&v<need-.12})}
 return all
}
let names='',x=0,y=0,set=false
export function condition(on:boolean){
 const box=document.getElementById('condition'),run=app.run
 if(!box)return
 const list=on&&!run.judge&&run.s[25]>=0&&!run.s[29]&&run.s[19]<0?measures(run.s,run.version,app.course):[]
 on=list.length>0
 if(box.hidden===on){box.hidden=!on;set=false}
 if(!on)return
 const is=list.map(q=>q.name).join()
 if(is!==names||!box.firstChild){names=is;box.innerHTML=list.map(q=>`<div><span>${q.name}</span><i>${q.need===undefined?'':'<b></b>'}</i></div>`).join('')}
 list.forEach((q,i)=>{const e=box.children[i] as HTMLElement;e.style.setProperty('--v',(100*clip(q.value)).toFixed(0)+'%');if(q.need!==undefined)e.style.setProperty('--need',(100*q.need).toFixed(0)+'%');e.classList.toggle('bad',q.bad);e.classList.toggle('full',q.need!==undefined&&q.value>=q.need);calm(e,(q.bad?'bad':'')+Math.round(clip(q.value)*8))})
}
// After the frame, from its own camera. Left of the horse, down at his hocks:
// the word stands on the right, the prompt higher up.
export function placeCondition(dt:number){
 const box=document.getElementById('condition')
 if(!box||box.hidden)return
 const win={w:innerWidth,h:innerHeight},horse=pairBox(app.run.s,app.view.camera,win)
 const wide=box.offsetWidth,high=box.offsetHeight,strap=document.querySelector('.strap')?.getBoundingClientRect()
 // Without room at the left he does without: in close views and from the saddle.
 const u=horse?horse.l-wide-win.w*.022:0,v=horse?Math.min(horse.b-high*1.15,(strap?.height?strap.top:win.h)-high-win.h*.02):0
 // Nor over a fence: right after the landing its rails lie before the lens,
 // and then nobody looks at him but at the next one.
 const next=app.run.s[24],here={l:u,t:v,r:u+wide,b:v+high},rails=[next-1,next].some(i=>i>=0&&touches(here,fenceBox(app.course,i,app.view.camera,win)))
 const room=!!horse&&!rails&&u>win.w*.03&&horse.r-horse.l<win.w*.4&&v>win.h*.3
 box.classList.toggle('away',!room)
 if(!room){set=false;return}
 const k=set?1-Math.exp(-dt*5):1;x+=(u-x)*(set?1-Math.exp(-dt*12):1);y+=(v-y)*k;set=true
 box.style.transform=`translate(${Math.min(x,horse!.l-wide-6).toFixed(1)}px,${y.toFixed(1)}px)`
}
