// A ride that nobody judges has an end and a way out of its own. Whoever starts one
// says here what they are. It stands in no file of the ride itself, so that a page can
// have such a ride without the ride knowing the page.
import type {Today} from '../../career/showday'
import type {Horse} from '../../career'
import type {Run} from '../../run'
export type Free={run:Run,over():void,act:string,name():string,
 // Rows of its own in the pause, above the ones of every ride.
 more?():[act:string,name:string][]}
// `lent` is a horse that stands in no box yet: the ride and its coat are asked for here.
export const free:{now?:Free,lent?:Today&{horse:Horse}}={}
export const atLiberty=(run:Run)=>free.now?.run===run?free.now:undefined
