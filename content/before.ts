// The big courses with their fences where they were first drawn. Since version 23
// of the riding they stand to the stride of a horse, see distances.ts. A ride saved
// before that has the old places in it and still has to be found.
import {finals,final} from './masters'
import {rounds} from './tour'
import {marathon} from './challenge'
import {worldCourses} from './world'
import {variant} from './classes'
import {drawnBefore} from './drawn-before'
import {ring,schooling} from './courses'
import type {Course} from './courses'
import {stops} from './circuit'

const lists=new Map<number,Course[]>()
export function courseBefore(site:number,id:string):Course|undefined{
 // A show that has moved to another hall kept its old courses in the one it came from.
 const home=stops[site]?.was;if(home!==undefined)return courseBefore(home,id)
 const drawn=drawnBefore(site),own=drawn.find(c=>c.id===id)??(drawn.length?variant(id,drawn,true):undefined);if(own)return own
 let list=lists.get(site)
 if(!list){const [classic,sprint]=site<finals.length?rounds(site,true):[];lists.set(site,list=classic?[final(site,true),sprint,classic,marathon(site,true)]:worldCourses(site-finals.length,true));list.push(...ring,schooling)}
 return list.find(c=>c.id===id)??variant(id,list,true)
}
