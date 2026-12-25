// The mark printed on the button the player is holding: a key cap for the
// keyboard, the real symbols for a controller.
import {aidButtons,buttonFor,legButtons,keyname,sticks,type Input} from './controls'
const shapes:Record<string,string>={cross:'M7 7l10 10M17 7 7 17',circle:'M12 6.2a5.8 5.8 0 1 1-.01 0Z',square:'M7 7h10v10H7z',triangle:'M12 6l6 10.6H6z'}
type Family='xbox'|'sony'|'nintendo'
export function family(id:string):Family{
 return /xbox|045e|xinput/i.test(id)?'xbox':/054c|dualsense|dualshock|playstation|^wireless controller/i.test(id)?'sony':/057e|nintendo|switch|joy-con/i.test(id)?'nintendo':'xbox'
}
const faces:Record<Family,string[]>={
 xbox:['A','B','X','Y','LB','RB','LT','RT','View','Menu','LS','RS','↑','↓','←','→'],
 sony:['cross','circle','square','triangle','L1','R1','L2','R2','Create','Options','L3','R3','↑','↓','←','→'],
 nintendo:['B','A','Y','X','L','R','ZL','ZR','−','+','LS','RS','↑','↓','←','→']
}
// A stick that is pressed down, and not leaned: an arrow on to a line.
const pressed=' <svg class="down" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v11M7 9.5l5 5 5-5M5 20h14"/></svg>'
export function button(id:string,i:number){
 const name=faces[family(id)][i]
 if(!name)return ''
 return `<kbd class="pad${i<4?' face':''}">${shapes[name]?`<svg viewBox="0 0 24 24" aria-label="${name}"><path d="${shapes[name]}"/></svg>`:name}${i===10||i===11?pressed:''}</kbd>`
}
const touch:Record<string,string>={up:'+',down:'−',left:'◀',right:'▶'}
// What to press for a riding aid. With the aids of a rider a controller has other
// buttons for them (from version 25 on).
export function aid(input:Input,k:string,rider=!!input.saddle(),own=!!input.saddle()?.own){
 if(input.device==='pad'){
  if(k==='left'||k==='right')return `<kbd class="pad">${sticks(input.cfg).steer?'RS':'LS'} ${k==='left'?'←':'→'}</kbd>`
  if(!rider)return button(input.pad,buttonFor(input.cfg,k))
  if(k==='up'||k==='down')return `<kbd class="pad">${sticks(input.cfg).steer?'RS':'LS'} ${k==='up'?'↑':'↓'}</kbd>`
  return (own?legButtons:aidButtons)(input.cfg,k).map(i=>button(input.pad,i)).join('')
 }
 if(input.device==='touch')return touch[k]?'<kbd>'+touch[k]+'</kbd>':''
 return '<kbd>'+keyname(input.cfg.bindings[k])+'</kbd>'
}
