// What a ride was about, in numbers: the goals of the round and the weekend, something
// nobody saw coming, and how a ride at home went. The rules are in ../horizons.ts,
// ../sudden.ts and ../training.ts.
import {tr} from '../../../content/text'
import {tries} from '../../../content/exercises'
import type {Horizons} from '../horizons'
import type {Sudden} from '../sudden'
import type {Trained} from '../training'

const clean=(s:string)=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;')
// Under the word about a round: what was missing to the next place, and where that puts
// you for the weekend.
export const goalNotes=(q:Horizons)=>[q.round,q.weekend].flatMap(g=>g?[`<p class="noteline">${clean(g.text)}</p>`]:[]).join('')
export const oddBox=(q:Sudden|undefined)=>q?`<div class="talk odd"><div><p class="says">${clean(q.text)}</p><div class="replies">${q.choices.map((a,i)=>`<button data-act="c-odd${i}">${clean(a.say)}${a.note?`<small> · ${clean(a.note)}</small>`:''}</button>`).join('')}</div></div></div>`:''
// How many were right, what the horse has of it, and the one thing that went wrong most.
// The page of the week leaves that thing out, it was read a moment before.
export const sessionEnd=(q:Trained,again=false)=>`<p class="says">${q.done?tr`${q.n} of ${tries}. ${clean(q.gives??'')}`:tr`${q.n} of ${tries}, ${q.need} were asked.`}</p>${q.say&&!again?`<p>${clean(q.say)}</p>`:''}`
