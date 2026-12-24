// The sign in the saddle. When the reins go a notch shorter or longer, or the seat a notch
// lighter or deeper, it stands in the strap for a second and a half, in the place of the
// name: the word, and the notches with the one in use in white. A long rein is a long stroke and a light seat
// a high one, so that the shape says it at the edge of the eye. At the last notch a press
// only knocks against the end. The first times the keys stand at both ends.
import {tr} from '../../content/text'
import type {Settings} from '../controls'
export type Kind='rein'|'seat'
export const stays=1500,taught=3
export const range:Record<Kind,[number,number]>={rein:[-2,2],seat:[0,3]}
// The action that leads to the left end of the row, and the one to the right end.
export const ways:Record<Kind,[string,string]>={rein:['reinOut','reinIn'],seat:['seatIn','seatUp']}
export type Sign={kind:Kind,at:number,end:-1|0|1,until:number}
// Watches one ride. `pressed` says when an action was pressed last and is still down.
export class Notches{
 private was?:Record<Kind,number>;private last:Record<string,number>={};sign?:Sign
 look(is:Record<Kind,number>,pressed:(action:string)=>number|undefined,now:number):Sign|undefined{
  const first=!this.was,was=this.was??is;this.was=is
  for(const kind of ['rein','seat'] as const){
   const at=is[kind],[min,max]=range[kind]
   if(at!==was[kind])this.sign={kind,at,end:0,until:now+stays}
   ways[kind].forEach((k,i)=>{
    const t=pressed(k);if(t===undefined||t===this.last[k])return
    this.last[k]=t
    if(!first&&at===was[kind]&&at===(i?max:min))this.sign={kind,at,end:i?1:-1,until:now+stays}
   })
  }
  if(this.sign&&now>=this.sign.until)this.sign=undefined
  return this.sign
 }
}
const word=(k:Kind)=>k==='rein'?tr`Reins`:tr`Seat`
let shown='',box:HTMLElement|null=null
// Writes it on the strap. `cap` gives the key or the button of an action.
export function drawSign(s:Sign|undefined,cfg:Settings,cap:(action:string)=>string,teach:()=>void){
 const e=document.getElementById('sign');if(!e)return
 if(e!==box){box=e;shown=''}
 const is=s?`${s.kind}${s.at}${s.end}${s.until}`:''
 if(is===shown)return
 const old=shown.startsWith(s?.kind??'-');shown=is
 e.hidden=!s;e.closest('.strap')!.classList.toggle('signed',!!s)
 if(!s)return
 const [min,max]=range[s.kind]
 if(!old){
  const learns=(cfg.signs?.[s.kind]??0)<taught,[a,b]=ways[s.kind].map(k=>learns?cap(k):'')
  e.innerHTML=`<em>${word(s.kind)}</em>${a}<i class="${s.kind}">${Array.from({length:max-min+1},()=>'<b></b>').join('')}</i>${b}`
  if(learns){cfg.signs={...cfg.signs,[s.kind]:(cfg.signs?.[s.kind]??0)+1};teach()}
 }
 e.setAttribute('aria-label',`${word(s.kind)} ${s.at-min+1}/${max-min+1}`)
 const row=e.querySelector('i')!;[...row.children].forEach((b,i)=>b.classList.toggle('now',i===s.at-min))
 row.classList.remove('left','right');if(s.end){void row.offsetWidth;row.classList.add(s.end<0?'left':'right')}
}
export const forget=()=>{shown=''}
