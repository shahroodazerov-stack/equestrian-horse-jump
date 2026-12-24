// A page over the barn takes some commands of the keys and the pad for itself
// and passes the others on. They go straight to the game and never to another
// page: two pages that pass on to each other would never come to an end.
import {input} from '../../app/input'

type Action=typeof input.action
const pages=new Set<Action>();let game:Action|undefined
export function takes(mine:Action){if(input.action===mine)return;if(!pages.has(input.action))game=input.action;pages.add(mine);input.action=mine}
export const passOn:Action=a=>game!(a)
