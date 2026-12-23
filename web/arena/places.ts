// What makes each place itself: the roofs over its rows, the buildings and
// banks that stand nowhere else, the trees it plants and what has to give way.
import type {Fair} from '../village'
import type {Region} from '../estate-styles'
import type {Making} from '../tribunes'
import type {Open} from './surfaces'
import {athens} from './athens'
import {calgary} from './calgary'
import {doha} from './doha'
import {dublin} from './dublin'
import {geneva} from './geneva'
import {hickstead} from './hickstead'
import {newyork} from './newyork'
import {paris} from './paris'
import {rome} from './rome'

// A roof over one side. way names the make of the rows in rows.ts.
export type Roofed={build:(m:Making)=>unknown,way?:string,open?:(half:number)=>Open,full?:number,paint?:(x:number,row:number)=>number}
export type Setting={roofs?:Record<number,Roofed>,fair?:Partial<Fair>,land?:Partial<Pick<Region,'keep'|'plants'|'town'|'built'|'mark'|'quay'>>,build?:(m:Making)=>unknown}
// A place by its survey, a hall by its scene.
export const settings:Record<string,Setting>={athens,calgary,doha,dublin,glass:paris,hall:geneva,hickstead,newyork,rome}
export const roofed:Record<string,Record<number,Roofed>|undefined>=Object.fromEntries(Object.entries(settings).map(([k,v])=>[k,v.roofs]))
