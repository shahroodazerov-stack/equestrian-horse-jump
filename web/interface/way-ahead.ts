import type {P} from '../../content/courses'
import type {Judge} from '../dressage'
let of:Judge|undefined,at=-1,way:P[]=[],again:boolean|undefined
// This movement and the next one as one way. The judge counts a circle only where it is ridden as
// one, so whoever has been off it is back at the letter too early and has to go on round. The way
// then leads him round once more, and the next movement comes when this one is nearly done.
export function ahead(j:Judge):P[]{
 const more=j.m?.name.includes('20 m circle')&&Math.abs(j.travel)<1.6*Math.PI
 if(of!==j||at!==j.index||again!==more){of=j;at=j.index;again=more;way=[...j.m?.path??[],...(more?j.m:j.moves[j.index+1])?.path??[]] as P[]}
 return way
}
