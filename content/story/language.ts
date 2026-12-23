// The languages of the scenes. Another one needs a folder like en and a line here.
import type {Memory} from '../../web/career/facts'
import type {Found,Moment} from '../../web/career/story'
import type {Lang,Texts} from './text'
import {wordsEn} from './en/words'
import {wordsDe} from './de/words'
import {en} from './en'
import {de} from './de'

export type Slots=Record<string,string>
export const wordsOf=(l:Lang):((m:Memory,f:Found,o:Moment)=>Slots)=>l==='de'?wordsDe:wordsEn
export const textsOf=(l:Lang):Texts=>l==='de'?de:en
