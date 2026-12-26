// Something nobody saw coming, and how a ride at home went. The rules are in ../sudden.ts
// and ../training.ts.
import {tr} from '../../../content/text'
import {tries} from '../../../content/exercises'
import type {Sudden} from '../sudden'
import type {Trained} from '../training'
import type {Question} from '../fork'

const clean=(s:string)=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;')
export const oddBox=(q:Sudden|undefined)=>q?`<div class="talk odd"><div><p class="says">${clean(q.text)}</p><div class="replies">${q.choices.map((a,i)=>`<button data-act="c-odd${i}">${clean(a.say)}${a.note?`<small>${clean(a.note)}</small>`:''}</button>`).join('')}</div></div></div>`:''
// The question of a Sunday evening, under the name of whoever asks it.
export const forkBox=(q:Question,name:string,face='')=>`<div class="talk odd fork${face?' foe':''}">${face}<div><h4>${name}</h4><p class="says">${clean(q.text)}</p><div class="replies">${q.answers.map((a,i)=>`<button data-act="c-fork${i}">${clean(a.say)}<small>${clean(a.note)}</small></button>`).join('')}</div></div></div>`
// How many were right, what the horse has of it, and the one thing that went wrong most.
// The page of the week leaves that thing out, it was read a moment before.
export const sessionEnd=(q:Trained,again=false)=>`<p class="says">${q.done?tr`${q.n} of ${tries}. ${clean(q.gives??'')}`:tr`${q.n} of ${tries}, ${q.need} were asked.`}</p>${q.say&&!again?`<p>${clean(q.say)}</p>`:''}`
