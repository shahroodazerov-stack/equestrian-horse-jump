// WHAT IS SHAPED BESIDE THE RIDE WHILE THE LAND IS BUILT. The wings of twenty fences and the banks of a sunken way come out
// of their builders the same at every start, but as a file they would be ninety megabytes a land. So another core shapes them
// (view/second-core.ts) from the moment on when a land is begun, and they lie there when their turn comes.
import type {Course} from '../../content/courses'
import {later,type Later} from '../view/second'
import type {BankDraft} from './bank'
import type {FenceDraft} from './landmarks'
import {toldProps} from './props'
let coming:{c:Course,low:boolean,fences:Later<FenceDraft>,banks:Later<BankDraft[]>}|undefined
export function draftsAhead(c:Course,low:boolean){
 if(c.land)coming={c,low,fences:later('fences',{c,low,props:toldProps()}),banks:later('banks',{c,low})}
}
// A course is copied on its way (content/small.ts), but not its line.
const here=(c:Course,low:boolean)=>coming?.c.route===c.route&&coming.low===low?coming:undefined
// Each is asked for once. Nothing means that nobody has begun with it.
export const fencesOf=(c:Course,low:boolean)=>here(c,low)?.fences.now()
let row:{c:Course,low:boolean,all?:BankDraft[]}|undefined
export function bankOf(c:Course,low:boolean,which:number){
 if(row?.c!==c||row.low!==low)row={c,low,all:here(c,low)?.banks.now()}
 return row.all?.[which]
}
// Whoever builds in parts gives way until they are there.
export const drafting=(c:Course,low:boolean,what:'fences'|'banks')=>{const q=here(c,low);return !!q&&!q[what].there()}
export function draftsAway(){coming=row=undefined}
