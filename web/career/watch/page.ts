// The button on the page before the start. It is there as soon as a round has been found,
// and it stands behind the others, so that nothing moves away under a finger.
import {btn,ui} from '../../ui'
import {on} from '../../app/actions'
import {screenOf} from '../../app/screens'
import {app} from '../../app/state'
import type {Career} from '../../career'
import {onRide} from '../../app/ride/listen'
import {again} from '../../interface/before'
import {old,play,prepare,ready,rest,seen,waiting} from './watch'
import {getsOff} from '../home/turn'

function button(){
 // Before the very first round of a career there is the course and one button.
 const c=app.disk.career!,y=c.state,green=!y?.log.length&&!y?.visit?.live?.me.length
 if(app.screen==='brief')again()
 const q=app.screen==='brief'&&!green&&ready(c),bar=ui.querySelector('[data-act=c-ride]')?.parentElement
 const add=(act:string,q?:{text:string})=>{
  if(!q||!bar||bar.querySelector(`[data-act=${act}]`))return
  const html=btn(act,q.text),link=bar.querySelector('.link')
  if(link)link.insertAdjacentHTML('beforebegin',html);else bar.insertAdjacentHTML('beforeend',html)
 }
 if(q)add('watch-lead',q);add('watch-old',app.screen==='brief'&&!green?old(c):undefined)
}
// Called when that page has been drawn, each time.
export function offer(c:Career){prepare(c,button);button()}
on('watch-lead',()=>void play(app.disk.career!,()=>screenOf('brief')!.open!()))
on('watch-old',()=>void play(app.disk.career!,()=>screenOf('brief')!.open!(),'old'))
onRide({begin:()=>rest()})
// Whoever is still to go and can pass you. As long as that is so nobody names a place.
export const held=()=>!!app.disk.career&&!!waiting(app.disk.career)
// What would give the result away waits as well: an achievement for the win is shown by the
// platform at once. Nothing is lost if the game is closed in these seconds.
let kept:(()=>void)[]=[]
const release=()=>{const all=kept;kept=[];for(const f of all)f()}
export const afterwards=(f:()=>void)=>{if(held())kept.push(f);else f()}
if(typeof addEventListener!=='undefined')addEventListener('pagehide',release)
// Called before the page of the result opens. True while the last fences are shown, and
// `done` opens the page after them. Once for each round. At home it is the guest who is seen
// first: they get off beside their horse, web/career/home/turn.ts.
export function lastToGo(done:()=>void):boolean{
 const q=app.disk.career&&waiting(app.disk.career);if(!q){release();return getsOff(done)}
 const on=()=>{release();done()}
 seen();void import('./play').then(({show})=>show(q.r,q.found,on,q.mine,q.winner),on);return true
}
