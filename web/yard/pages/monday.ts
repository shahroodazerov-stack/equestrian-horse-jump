// The button at the box that knows the show. One at most, before all the others.
//   data-act="monday-first"   does it
import {first as firstWord} from '../../../content/yard/monday'
import {names} from '../../../content/home-words'
import {showOf} from '../../../content/season-plan'
import {answer,on} from '../../app/actions'
import {persist} from '../../app/apply'
import {action} from '../../app/flow'
import {screenOf} from '../../app/screens'
import {app} from '../../app/state'
import type {Horse} from '../../career'
import {session,type Drill} from '../../career/training'
import {stamp} from '../../rivals'
import {agreed,firstThing,rests,type First} from '../monday'
import {front} from './stalls'
import {goRiding} from './riding-out'
import {way} from './ways'
import {peek} from './yard'

const horse=():Horse|undefined=>app.disk?.career?.state?.horses.find(h=>h===front.horse)
const wanted=():First|undefined=>{const h=horse();return h&&firstThing(app.disk.career,h)}
// The ride at home belongs to the career. It comes after a warm leg and after rest.
// Without one, a grid goes into the week instead.
const lesson=(q:First|undefined)=>{
 const c=app.disk.career,m=c?.state?.memory,h=horse();if(!c||!m||!h||q&&q.do!=='fence'||!q&&rests(c,h))return
 // It is about the last show. Once ridden, or two weeks later, the box has nothing to say about
 // it any more. The page of the week goes on offering it.
 const past=c.state!.past,show=past&&showOf(past.season,past.show),then=past&&show&&stamp(past.season,show.week);if(then===undefined||(h.drill?.at??-1)>=then||stamp(c.season,c.state!.week)-then>2)return
 return session(c,m,h.id)?.id.split('-')[0] as Drill|undefined
}
way({act:'monday-first',order:-1,when:()=>{const q=wanted();return !!q||!!lesson(q)},lit:()=>wanted()?.do==='leg',name:()=>{const q=wanted(),t=lesson(q);return t?names[t]:q?firstWord(q):''}})
on('monday-first',()=>{
 const h=horse(),q=wanted(),t=lesson(q);if(!h)return
 if(q?.do==='leg'){hand();return}
 if(t){goRiding(h,()=>action('c-session'+h.id));return}
 if(!q)return
 agreed(app.disk.career!,h,q);persist();screenOf('yard-box')!.open!()
})
// Somebody who comes for a leg has no brush in the hand.
function hand(){
 answer('yard-do-groom');let n=0
 const look=()=>{const w=peek();if(app.screen!=='yard'||w.mode!=='work'||n++>160)return;if(w.made?.work?.kind==='groom'&&w.running)answer('yard-tool2');else setTimeout(look,80)};setTimeout(look,300)
}
