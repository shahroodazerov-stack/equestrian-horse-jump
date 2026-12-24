// Things that another part of the game adds to a venue: a foal behind the
// rail, a wet surface, a prize table. A feature.ts registers them and they are
// built last, on top of the finished place.
import type * as T from 'three'
import type {Course} from '../../content/courses'
import type {Rails} from '../rail-motion'
export type Place={scene:T.Scene,course:Course,low:boolean,rich:boolean,sun:T.DirectionalLight}
// `change` is called when another course has been set up in the same ring.
export type Part={update?:(s:Float32Array,cam:number,rails?:Rails)=>void,clear?:()=>void,change?:()=>void,dispose?:()=>void}
const makers=new Map<string,(p:Place)=>Part|undefined>()
export function onVenue(name:string,make:(p:Place)=>Part|undefined){
 if(makers.has(name))throw Error('Two parts of a venue named '+name)
 makers.set(name,make)
}
export const parts=(p:Place):Part[]=>[...makers.values()].flatMap(make=>make(p)??[])
