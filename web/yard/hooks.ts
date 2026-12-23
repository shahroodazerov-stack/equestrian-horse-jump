// Where the career asks the yard. The career calls these if somebody has
// written them and goes on without them if not, so that its rules and tests
// stand on their own. web/yard/feature.ts fills them in when the game starts.
import type {HorseRecord} from '../../content/horse'
import type {Kept} from './record'
export type Showed={horses:number[],rounds:Record<number,number>,tall:Record<number,number>}
type Yard={seed:number,week:number,horses:(Kept&{plan:number})[],works:Record<string,number>,yard?:unknown}
export const hooks:{
 record?:(y:Yard,h:Kept)=>HorseRecord                         // for a horse that has none yet
 week?:(y:Yard,season:number,away:readonly number[])=>void     // the week is over, before the next one begins
 barred?:(y:Yard,h:Kept,season:number)=>string                 // why a horse has to stay at home, as a sentence
}={}
