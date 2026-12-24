// Where the career asks the yard. The career calls these if somebody has
// written them and goes on without them if not, so that its rules and tests
// stand on their own. web/yard/feature.ts fills them in when the game starts.
import type {HorseRecord} from '../../content/horse'
import type {Kept} from './record'
type Yard={seed:number,week:number,horses:(Kept&{plan:number})[],works:Record<string,number>,yard?:unknown}
type Asks={season:number,cash:number,state?:Yard}
export const hooks:{
 record?:(y:Yard,h:Kept)=>HorseRecord                         // for a horse that has none yet
 week?:(y:Yard,season:number,away:readonly number[])=>void     // the week is over, before the next one begins
 night?:(y:Yard)=>void                                         // a day of a show is over and there is another one
 barred?:(y:Yard,h:Kept,season:number)=>string                 // why a horse has to stay at home, as a sentence
 // The best young horse in the field that somebody might ask for, and its sale.
 sought?:(c:Asks)=>{id:number,name:string,n:number}|undefined
 sold?:(c:Asks,id:number,price:number)=>boolean
 // What the slate says about the last show of this horse, as a word and a line.
 show?:(h:{id?:number,fresh?:number},l:unknown)=>[label:string,text:string]|undefined
 // The leg that came home warm and that nobody has felt yet.
 leg?:(h:{id?:number})=>number|undefined
 // The career fills this one in: a ride of its own for this horse and this kind of
 // fence. `act` starts it.
 train?:(horse:number,fence:string)=>{name:string,seconds:number,act:string}|undefined
}={}
