// The languages of the scenes. Only English for now: German is written once the
// English is finished. Until then everything here answers in English.
import type {Memory} from '../../web/career/facts'
import type {Found,Moment} from '../../web/career/story'
import type {Lang,Notes,Texts} from './text'
import {notebook as notesEn} from './en/notebook'
import {year as yearsEn} from './en/year'
import {brief as briefEn,classes,noteEn,went,wordsEn} from './en/words'
import {en} from './en'

export type Slots=Record<string,string>
export const wordsOf=(_:Lang):((m:Memory,f:Found,o:Moment)=>Slots)=>wordsEn
export const textsOf=(_:Lang):Texts=>en
export const notesOf=(_:Lang):Notes=>notesEn
export const noteSlots=(_:Lang)=>noteEn
export const yearOf=(_:Lang):Record<string,string>=>yearsEn
export const wentOf=(_:Lang)=>went
export const classesOf=(_:Lang)=>classes
// How a round was, in two words.
export const briefOf=(_:Lang)=>briefEn
