// The long thread of a season. Each turn has where it stands, in a few words,
// and the one sentence that reminds you of it. What is told about water is told
// about water; everything else a horse minds shares its words and has {at}.
import type {Lang} from './text'
import {extra as moreEn,spine as en} from './en/spine'
import {extra as moreDe,spine as de} from './de/spine'

export type Turn=[stands:string,line:string]|[title:string]
export type Spine=Record<string,Turn[]>
export type Extra=(about:string,num:Record<string,number>)=>Record<string,string>
export const spineOf=(l:Lang):Spine=>l==='de'?de:en
export const extraOf=(l:Lang):Extra=>l==='de'?moreDe:moreEn
