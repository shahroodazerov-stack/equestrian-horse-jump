// The long thread of a season. Each turn has where it stands, in a few words or
// numbers, and one plain line: when it was and what comes next. What is told
// about water may be told in its own words; everything else shares them and has {at}.
import type {Lang} from './text'
import {extra as moreEn,spine as en} from './en/spine'

export type Turn=readonly [string]|readonly [stands:string,line:string]
export type Spine=Record<string,Turn>
export type Extra=(about:string,num:Record<string,number>)=>Record<string,string>
export const spineOf=(_:Lang):Spine=>en
export const extraOf=(_:Lang):Extra=>moreEn
