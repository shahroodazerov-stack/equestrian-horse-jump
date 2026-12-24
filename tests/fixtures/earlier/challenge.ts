// The pace challenge of a venue as it stood until December 2026, before the
// fences were set to the stride of a horse. Rides stored on it are still played,
// and the tests of the way a horse moves know its landings to the tick.
import {readFileSync} from 'node:fs'
import {coursesAt,visit} from '../../../content/circuit'
import type {Course,P} from '../../../content/courses'
const fences:P[][]=JSON.parse(readFileSync('tests/fixtures/earlier/challenge-fences.json','utf8'))
export function challengeBefore(site:number,mount:number,sand=false,...light:boolean[]):Course{
 const c=visit(coursesAt(site)[3],site,mount,sand,...light)
 return {...c,g:c.g.map((g,i)=>({...g,p:fences[site][i]}))}
}
