// What makes each place itself: the roofs over its rows, the buildings and
// banks that stand nowhere else, the trees it plants and what has to give way.
import type {Course} from '../../content/courses'
import type {Plant} from '../groves'
import type {Fair} from '../village'
import type {Region} from '../estate-styles'
import type {Making} from '../tribunes'
import type {Open} from './surfaces'
import type {Whole} from './real/stage'
import {live} from './lived'
/* @node-static-start */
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
/* @node-static-end */

// A roof over one side. way names the make of the rows in rows.ts.
export type Roofed={build:(m:Making)=>unknown,way?:string,open?:(half:number)=>Open,full?:number,paint?:(x:number,row:number)=>number}
// `whole` builds everything, for a place that is `real` (real/stage.ts). Its `fair` is null: no show village.
export type Setting={/* What grows in the ring itself and must give way when a course goes over it. */shrubs?:(c:Course)=>Plant[],whole?:Whole,roofs?:Record<number,Roofed>,fair?:Partial<Fair>|null,land?:Partial<Pick<Region,'keep'|'sown'|'overgrown'|'distant'|'umbra'|'rooms'|'gloaming'|'afterglow'|'offing'|'dusk'|'thickets'|'pit'|'house'|'block'|'office'|'barn'|'hut'|'plants'|'town'|'built'|'uphill'|'mark'|'quay'|'canal'|'city'|'shallow'|'deep'|'surf'|'breakers'|'beach'|'parasols'|'woods'|'chop'|'crests'|'open'|'crown'|'gloom'|'greens'|'carve'|'spires'|'field'|'earth'|'soil'|'lawn'|'worn'|'barren'|'paving'>>,build?:(m:Making)=>unknown}

// Each venue is code-split into its own lazy chunk and loaded on demand by travel().
// In Vite browser builds, the @node-static block above/below is stripped so zero venues enter the boot bundle;
// in Node/tsx unit tests, the static ESM imports populate settings/roofed synchronously with zero TLA deadlock.
const loaders:Record<string,()=>Promise<Setting>>={
 aachen:()=>import('./real/aachen').then(m=>m.aachen),
 athens:()=>import('./athens').then(m=>m.athens),
 bercy:()=>import('./bercy').then(m=>m.bercy),
 calgary:()=>import('./real/calgary').then(m=>m.calgary),
 chantilly:()=>import('./chantilly').then(m=>m.chantilly),
 doha:()=>import('./shaqab').then(m=>m.doha),
 dublin:()=>import('./real/dublin').then(m=>m.dublin),
 glass:()=>import('./paris').then(m=>m.paris),
 hamburg:()=>import('./real/hamburg').then(m=>m.hamburg),
 hickstead:()=>import('./real/hickstead').then(m=>m.hickstead),
 london:()=>import('./london').then(m=>m.london),
 newyork:()=>import('./newyork').then(m=>m.newyork),
 palexpo:()=>import('./palexpo').then(m=>m.palexpo),
 rome:()=>import('./rome').then(m=>m.rome),
 rio:()=>import('./rio').then(m=>m.rio),
 stockholm:()=>import('./stockholm').then(m=>m.stockholm),
 versailles:()=>import('./versailles').then(m=>m.versailles),
 mexico:()=>import('./mexico').then(m=>m.mexico),
 miami:()=>import('./miami').then(m=>m.miami),
 monaco:()=>import('./monaco').then(m=>m.monaco),
 shanghai:()=>import('./shanghai').then(m=>m.shanghai),
 alula:()=>import('./alula').then(m=>m.alula),
 tokyo:()=>import('./tokyo').then(m=>m.tokyo),
 falsterbo:()=>import('./falsterbo').then(m=>m.falsterbo),
 sydney:()=>import('./sydney').then(m=>m.sydney),
 wellington:()=>import('./wellington').then(m=>m.wellington),
 labaule:()=>import('./labaule').then(m=>m.labaule),
 stgallen:()=>import('./real/stgallen').then(m=>m.stgallen),
 barcelona:()=>import('./barcelona').then(m=>m.barcelona),
 vejer:()=>import('./vejer').then(m=>m.vejer),
 cascais:()=>import('./cascais').then(m=>m.cascais),
 ramatuelle:()=>import('./tropez').then(m=>m.ramatuelle),
 rotterdam:()=>import('./rotterdam').then(m=>m.rotterdam)
}

// A place by its survey, a hall by its scene.
export const settings:Record<string,Setting>={}
export const roofed:Record<string,Record<number,Roofed>|undefined>={}
export const placeKeys:readonly string[]=Object.keys(loaders)

const wrapped=new WeakSet<Setting>()
const pending=new Map<string,Promise<Setting|undefined>>()

// Whatever is built first, the weather of the place has to be known by then.
function register(key:string,v:Setting){
 if(!wrapped.has(v)){
  wrapped.add(v)
  for(const o of [v,...Object.values(v.roofs??{})]){const build=o.build;if(build)o.build=(m:Making)=>{live(m.site,m.low);return build(m)}}
 }
 settings[key]=v
 roofed[key]=v.roofs
 return v
}

/* @node-static-start */
for(const [k,v] of Object.entries({aachen,athens,bercy,calgary,chantilly,doha,dublin,glass:paris,hamburg,hickstead,london,newyork,palexpo,rome,rio,stockholm,versailles,mexico,miami,monaco,shanghai,alula,tokyo,falsterbo,sydney,wellington,labaule,stgallen,barcelona,vejer,cascais,ramatuelle,rotterdam}))register(k,v)
/* @node-static-end */

export function settingKeyFor(stop?:{place?:string,hall?:string,scene?:string}):string|undefined{
 if(!stop)return undefined
 const k=stop.place??stop.hall??stop.scene
 return k&&k in loaders?k:undefined
}

export const settingLoaded=(key:string|undefined):boolean=>!key||!(key in loaders)||key in settings

export function loadSetting(key:string|undefined):Promise<Setting|undefined>{
 if(!key||!(key in loaders))return Promise.resolve(undefined)
 if(key in settings)return Promise.resolve(settings[key])
 let p=pending.get(key)
 if(!p){
  p=loaders[key]().then(v=>register(key,v),err=>{pending.delete(key);throw err})
  pending.set(key,p)
 }
 return p
}

export function prefetchSetting(key:string|undefined):void{
 if(key&&key in loaders&&!(key in settings))void loadSetting(key).catch(()=>{})
}
