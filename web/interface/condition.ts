// How the horse is, small, beside his quarters: never on his outline and never
// under the words. The riding up to revision 21 knows his balance and how tired
// he is. From 22 on it is impulsion, the strength that is left, and heat.
import './condition.css'
import {tr} from '../../content/text'
import {St} from '../../content/ride-events'
import {app} from '../app/state'
import {clip} from '../mesh'
import type {Run} from '../run'
import {fenceBox,pairBox,touches} from './beside'
import {calm} from './strap'
export const conditionHtml='<div class="condition" id="condition" aria-hidden="true" hidden></div>'
// low is worth a look, bad is a warning.
type Measure=[name:string,value:number,low:boolean,bad:boolean]
export function measures(run:Run):Measure[]{
 const s=run.s
 if(run.version>=22)return [[tr`Impulsion`,s[St.Impulsion],s[St.Impulsion]<.6,s[St.Impulsion]<.35],[tr`Strength`,s[St.Tank],s[St.Tank]<.5,s[St.Tank]<.25],[tr`Heat`,s[St.Heat],s[St.Heat]>.4,s[St.Heat]>.7]]
 return [[tr`Balance`,s[11],s[11]<.86,s[11]<.72],[tr`Strength`,1-clip(s[12]),s[12]>.5,s[12]>.75]]
}
let names='',x=0,y=0,set=false
export function condition(run:Run,on:boolean){
 const box=document.getElementById('condition')
 if(!box)return
 on=on&&!run.judge&&run.s[25]>=0&&!run.s[29]
 if(box.hidden===on){box.hidden=!on;set=false}
 if(!on)return
 const list=measures(run),is=list.map(q=>q[0]).join()
 if(is!==names||!box.firstChild){names=is;box.innerHTML=list.map(([n])=>`<div><span>${n}</span><i></i></div>`).join('')}
 list.forEach(([,v,low,bad],i)=>{const e=box.children[i] as HTMLElement;e.style.setProperty('--v',(100*clip(v)).toFixed(0)+'%');e.classList.toggle('bad',bad);e.classList.toggle('low',bad||low);calm(e,(bad?'bad':'')+Math.round(clip(v)*8))})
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
