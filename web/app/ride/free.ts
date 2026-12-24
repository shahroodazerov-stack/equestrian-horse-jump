// A ride that nobody judges has an end and a way out of its own. Whoever starts one
// says here what they are. It stands in no file of the ride itself, so that a page can
// have such a ride without the ride knowing the page.
import type {Run} from '../../run'
export type Free={run:Run,over():void,act:string,name():string}
export const free:{now?:Free}={}
export const atLiberty=(run:Run)=>free.now?.run===run?free.now:undefined
