// Who has been heard before. What was said in a scene stands in the memory. What
// was said at the rail is kept in `heard`, where it is dropped after a while,
// so meeting somebody leaves a mark there that stays.
import {dice} from '../../content/people'
import {meetOf,themselves,type Spot} from '../../content/story/meet'
import type {Lang,Line} from '../../content/story/text'
import type {Memory,Who} from './facts'
import {all} from './memory'

export const most=160
export const known=(m:Memory,who:Who,heard:readonly string[]=[])=>heard.includes('met.'+who)||all(m,'said').some(f=>f.who===who)
export function trim(heard:string[]){for(let i=heard.length-most,k=0;i>0&&k<heard.length;)if(heard[k].startsWith('met.'))k++;else{heard.splice(k,1);i--}}
export type Met={where:Spot,take:number}
// Undefined for everybody who has spoken before, and where they introduce themselves.
export function meeting(m:Memory,who:Who,where:string,seed:number,heard:readonly string[]=[],scene?:string):Met|undefined{
 if(known(m,who,heard)||scene!==undefined&&themselves.some(t=>t===scene||t===scene.split('/')[0]))return
 const spot:Spot=where==='letter'?'letter':['after','walk','gate','rail'].includes(where)?'ring':'yard'
 return {where:spot,take:Math.floor(dice(seed,'meet',who)()*meetOf('en')[who][spot].length)}
}
export function line(m:Memory,who:Who,t:Met,h:number|undefined,l:Lang):Line{
 const name=(h===undefined?undefined:m.horses[h]?.name)??(l==='de'?'das Pferd':'the horse')
 return {see:meetOf(l)[who][t.where][t.take].replaceAll('{horses}',/[sxzß]$/.test(name)?name+'’':name+'s').replaceAll('{horse}',name)}
}
