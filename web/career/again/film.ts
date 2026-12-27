// The horse as it is seen in the round of whoever has it now: its own coat and markings, and the
// body it left with, older by the years that have gone and as good as the list says it is.
import {mountOf as bodyOf,type Mount} from '../../../content/horse'
import {horseOf,type Horse} from '../../../content/wardrobe'
import {wardrobe} from '../../wardrobe'
import type {Mount as Listed} from '../../rivals'
import {mountOf} from '../watch/pair'
import type {Old} from './rules'

const whose=(g:Old,own:readonly Listed[])=>own.find(h=>h[0]===g.name)??[g.name,10,60] as Listed
// What it was born with is its own. What it is able to do today is what the list has.
const born=['care','courage','temper','stride','stamina'] as const
export function bodyNow(g:Old,own:readonly Listed[]):Mount{
 const now=mountOf(whose(g,own));if(!g.away.record)return now
 const was=bodyOf(g.away.record);return {...now,...Object.fromEntries(born.map(k=>[k,was[k]]))}
}
// The clothes of the horse are those of its new stable, so only what grows on it is kept.
export const dressOf=(g:Old):{mount:number,horse:Horse}=>({mount:g.look,horse:{...horseOf(wardrobe(),g.look),pad:'#f4f3ee',...g.away.coat,name:g.name} as Horse})
