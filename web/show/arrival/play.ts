// Somebody comes to a place for the first time: before the letters of the page there are three
// takes of it, with nothing on them but its name, and the last one ends where the crane of the
// page stands. Once for each show and each evening. Any key, a click or a button goes to the page.
//
//   expect(course)      the page has been written: on a first visit only the name stays on it
//   begin(place)        the arena is built and seen
//   picture(seconds)    the next picture, or nothing as soon as it is over
//
// web/career/arrival is another one: there the horse sees the empty ring the day before.
import {stops} from '../../../content/circuit'
import {landOf} from '../../../content/country'
import type {Course} from '../../../content/courses'
import {atHome} from '../../../content/home'
import {say} from '../../../content/text'
import {input} from '../../app/input'
import {townOf} from '../../app/format'
import {app} from '../../app/state'
import {arenas} from './arenas'
import {country} from './country'
import {takes,type Picture,type Place,type Take} from './takes'
import './arrival.css'
const been=new Set<string>()
// For the pictures of a test, on a machine without a graphics card.
export const trial={always:false}
const visit=(c:Course)=>{const v=c.entry&&app.disk.career?.state?.visit;return [c.land??c.circuit?.site,v?v.season+v.show:''].join('|')}
const calm=()=>app.cfg.reduced||matchMedia('(prefers-reduced-motion:reduce)').matches
let on:Course|undefined,list:Take[]=[],at=0,held=true
const box=()=>document.querySelector<HTMLElement>('.before')
export const arriving=()=>!!on
// Seconds since the first take, also when it is over.
export const gone=()=>at
export function expect(c:Course){
 // The same page may be written twice before anything is seen.
 if(on)off();at=0
 if(app.view.software&&!trial.always||calm()||atHome(c)||!c.land&&!c.circuit||been.has(visit(c)))return
 const page=box();if(!page)return
 on=c;held=true
 const name=c.land?landOf(c)!.name:stops[c.circuit!.site].name
 page.classList.add('arriving');page.insertAdjacentHTML('beforeend',`<div class="place" aria-hidden="true"><b>${townOf(c).toLocaleUpperCase()}</b><span>${say(name)}</span></div>`)
 for(const k of ['keydown','click'])addEventListener(k,press,{capture:true})
}
export function begin(p:Omit<Place,'known'>){
 if(!on)return
 been.add(visit(on));list=takes(on,{...p,known:(on.land?country[on.land]:arenas[stops[on.circuit!.site].city])??[]});at=0
}
export function picture(step:number):Picture|undefined{
 if(!on||!list.length)return
 // The button that opened the page has to be let go before it can go on.
 const down=!!navigator.getGamepads?.()[input.index]?.buttons.some(b=>b.pressed);if(down&&!held){finish();return}
 held=down
 let t=at;at+=step
 for(const q of list){
  if(t<q.long){
   // The last take is yours, and nothing stands on it.
   if(q.name==='rise')box()?.querySelector('.place')?.remove()
   return q.see(t/q.long)
  }
  t-=q.long
 }
 finish();return
}
// Also when somebody leaves for another page.
export function finish(){
 if(!on)return
 been.add(visit(on));off()
}
function off(){
 on=undefined;list=[]
 for(const k of ['keydown','click'])removeEventListener(k,press,{capture:true})
 const page=box();page?.classList.remove('arriving');page?.classList.add('arrived');page?.querySelector('.place')?.remove()
}
function press(e:Event){
 // Not the keys that belong to the computer.
 if(e instanceof KeyboardEvent&&(e.repeat||/^(Shift|Control|Alt|Meta|CapsLock|PrintScreen|F\d+|Audio.*)$/.test(e.key)))return
 e.preventDefault();e.stopImmediatePropagation();finish()
}
