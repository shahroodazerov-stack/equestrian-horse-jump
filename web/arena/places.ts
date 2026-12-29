// What makes each place itself: the roofs over its rows, the buildings and
// banks that stand nowhere else, the trees it plants and what has to give way.
import type {Course} from '../../content/courses'
import type {Plant} from '../groves'
import type {Fair} from '../village'
import type {Region} from '../estate-styles'
import type {Making} from '../tribunes'
import type {Open} from './surfaces'
import type {Whole} from './real/stage'
import {aachen} from './real/aachen'
import {alula} from './alula'
import {athens} from './athens'
import {barcelona} from './barcelona'
import {bercy} from './bercy'
import {calgary} from './real/calgary'
import {cascais} from './cascais'
import {chantilly} from './chantilly'
import {doha} from './shaqab'
import {dublin} from './real/dublin'
import {falsterbo} from './falsterbo'
import {palexpo} from './palexpo'
import {hamburg} from './real/hamburg'
import {hickstead} from './real/hickstead'
import {labaule} from './labaule'
import {live} from './lived'
import {london} from './london'
import {mexico} from './mexico'
import {miami} from './miami'
import {monaco} from './monaco'
import {newyork} from './newyork'
import {paris} from './paris'
import {rio} from './rio'
import {rome} from './rome'
import {rotterdam} from './rotterdam'
import {shanghai} from './shanghai'
import {stgallen} from './real/stgallen'
import {stockholm} from './stockholm'
import {sydney} from './sydney'
import {tokyo} from './tokyo'
import {ramatuelle} from './tropez'
import {vejer} from './vejer'
import {versailles} from './versailles'
import {wellington} from './wellington'

// A roof over one side. way names the make of the rows in rows.ts.
export type Roofed={build:(m:Making)=>unknown,way?:string,open?:(half:number)=>Open,full?:number,paint?:(x:number,row:number)=>number}
// `whole` builds everything, for a place that is `real` (real/stage.ts). Its `fair` is null: no show village.
export type Setting={/* What grows in the ring itself and must give way when a course goes over it. */shrubs?:(c:Course)=>Plant[],whole?:Whole,roofs?:Record<number,Roofed>,fair?:Partial<Fair>|null,land?:Partial<Pick<Region,'keep'|'sown'|'overgrown'|'distant'|'umbra'|'rooms'|'gloaming'|'afterglow'|'offing'|'dusk'|'thickets'|'pit'|'house'|'block'|'office'|'barn'|'hut'|'plants'|'town'|'built'|'uphill'|'mark'|'quay'|'canal'|'city'|'shallow'|'deep'|'surf'|'breakers'|'beach'|'parasols'|'woods'|'chop'|'crests'|'open'|'crown'|'gloom'|'greens'|'carve'|'spires'|'field'|'earth'|'soil'|'lawn'|'worn'|'barren'|'paving'>>,build?:(m:Making)=>unknown}
// A place by its survey, a hall by its scene.
export const settings:Record<string,Setting>={aachen,athens,bercy,calgary,chantilly,doha,dublin,glass:paris,hamburg,hickstead,london,newyork,palexpo,rome,rio,stockholm,versailles,mexico,miami,monaco,shanghai,alula,tokyo,falsterbo,sydney,wellington,labaule,stgallen,barcelona,vejer,cascais,ramatuelle,rotterdam}
export const roofed:Record<string,Record<number,Roofed>|undefined>=Object.fromEntries(Object.entries(settings).map(([k,v])=>[k,v.roofs]))
// Whatever is built first, the weather of the place has to be known by then.
for(const v of Object.values(settings))for(const o of [v,...Object.values(v.roofs??{})]){const build=o.build;if(build)o.build=(m:Making)=>{live(m.site,m.low);return build(m)}}
