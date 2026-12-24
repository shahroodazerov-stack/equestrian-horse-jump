// The button on the page before the start. It is there as soon as a round has been found,
// and it stands behind the others, so that nothing moves away under a finger.
import {btn,ui} from '../../ui'
import {on} from '../../app/actions'
import {screenOf} from '../../app/screens'
import {app} from '../../app/state'
import type {Career} from '../../career'
import {play,prepare,ready} from './watch'

function button(){
 const q=app.screen==='brief'&&ready(app.disk.career!),bar=ui.querySelector('[data-act=c-ride]')?.parentElement
 if(!q||!bar||bar.querySelector('[data-act=watch-lead]'))return
 const html=btn('watch-lead',q.text),link=bar.querySelector('.link')
 if(link)link.insertAdjacentHTML('beforebegin',html);else bar.insertAdjacentHTML('beforeend',html)
}
// Called when that page has been drawn, each time.
export function offer(c:Career){prepare(c,button);button()}
on('watch-lead',()=>void play(app.disk.career!,()=>screenOf('brief')!.open!()))
