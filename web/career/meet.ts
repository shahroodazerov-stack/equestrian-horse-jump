// Who has been heard before. What was said in a scene stands in the memory. What
// was said at the rail is kept in `heard`, where it is dropped after a while,
// so meeting somebody leaves a mark there that stays. The first time that
// somebody speaks, the page writes beside the name what they are to you.
import type {Memory,Who} from './facts'
import {all} from './memory'

export const most=160
export const known=(m:Memory,who:Who,heard:readonly string[]=[])=>heard.includes('met.'+who)||all(m,'said').some(f=>f.who===who)
export function trim(heard:string[]){for(let i=heard.length-most,k=0;i>0&&k<heard.length;)if(heard[k].startsWith('met.'))k++;else{heard.splice(k,1);i--}}
