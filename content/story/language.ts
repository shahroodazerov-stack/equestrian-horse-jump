// The languages of the scenes. Another one needs a folder like en and a line here.
import type {Memory} from '../../web/career/facts'
import type {Found,Moment} from '../../web/career/story'
import type {Lang,Notes,Texts} from './text'
import {notebook as notesEn} from './en/notebook'
import {notebook as notesDe} from './de/notebook'
import {year as yearsEn} from './en/year'
import {year as yearsDe} from './de/year'
import {brief as briefEn,wordsEn,noteEn,yearEn} from './en/words'
import {brief as briefDe,wordsDe,noteDe,yearDe} from './de/words'
import {en} from './en'
import {de} from './de'

export type Slots=Record<string,string>
export const wordsOf=(l:Lang):((m:Memory,f:Found,o:Moment)=>Slots)=>l==='de'?wordsDe:wordsEn
export const textsOf=(l:Lang):Texts=>l==='de'?de:en
export const notesOf=(l:Lang):Notes=>l==='de'?notesDe:notesEn
export const noteSlots=(l:Lang)=>l==='de'?noteDe:noteEn
export const yearOf=(l:Lang):Record<string,string[]>=>l==='de'?yearsDe:yearsEn
export const yearSlots=(l:Lang)=>l==='de'?yearDe:yearEn
// How a round was, in two words.
export const briefOf=(l:Lang)=>l==='de'?briefDe:briefEn
