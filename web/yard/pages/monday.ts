// The button at the box that knows the show. One at most, before all the others.
//   data-act="monday-first"   does it
import {first as firstWord,train as trainWord} from '../../../content/yard/monday'
import {answer,answers,on} from '../../app/actions'
import {persist} from '../../app/apply'
import {screenOf} from '../../app/screens'
import {app} from '../../app/state'
import type {Horse} from '../../career'
import {hooks} from '../hooks'
import {agreed,firstThing,type First} from '../monday'
import {front} from './stalls'
import {way} from './ways'
import {peek} from './yard'

const horse=():Horse|undefined=>app.disk?.career?.state?.horses.find(h=>h===front.horse)
const wanted=():First|undefined=>{const h=horse();return h&&firstThing(app.disk.career,h)}
// The ride in the ring belongs to the career. As long as it has none to offer,
// a grid goes into the week instead.
const lesson=(q:First)=>q.do==='fence'?hooks.train?.(horse()!.id,q.kind):undefined
way({act:'monday-first',order:-1,when:()=>!!wanted(),lit:()=>wanted()?.do==='leg',name:()=>{const q=wanted();if(!q)return '';const t=lesson(q);return t?trainWord(t.name,t.seconds):firstWord(q)}})
on('monday-first',()=>{
 const h=horse(),q=wanted();if(!h||!q)return
 if(q.do==='leg'){hand();return}
 const t=lesson(q);if(t&&answers(t.act)){answer(t.act);return}
 agreed(app.disk.career!,h,q);persist();screenOf('yard-box')!.open!()
})
// Somebody who comes for a leg has no brush in the hand.
function hand(){
 answer('yard-do-groom');let n=0
 const look=()=>{const w=peek();if(app.screen!=='yard'||w.mode!=='work'||n++>160)return;if(w.made?.work?.kind==='groom'&&w.running)answer('yard-tool2');else setTimeout(look,80)};setTimeout(look,300)
}
