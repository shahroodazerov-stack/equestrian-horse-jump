// The languages of the scenes. Another one needs a folder like en and a line here.
import type {Memory} from '../../web/career/facts'
import type {Found,Moment} from '../../web/career/story'
import type {Lang,Notes,Texts} from './text'
import {notebook as notesEn} from './en/notebook'
import {notebook as notesDe} from './de/notebook'
import {wordsEn,noteEn} from './en/words'
import {wordsDe,noteDe} from './de/words'
import {en} from './en'
import {de} from './de'

export type Slots=Record<string,string>
export const wordsOf=(l:Lang):((m:Memory,f:Found,o:Moment)=>Slots)=>l==='de'?wordsDe:wordsEn
export const textsOf=(l:Lang):Texts=>l==='de'?de:en
export const notesOf=(l:Lang):Notes=>l==='de'?notesDe:notesEn
export const noteSlots=(l:Lang)=>l==='de'?noteDe:noteEn
