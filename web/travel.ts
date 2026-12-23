// Fetch what a surveyed venue needs before its scene can be built: the map of
// the place, its horizon and its sky. The two halls arrive with the game.
import type {Course} from '../content/courses'
import {stops} from '../content/circuit'
import {loadPlace,placeOf} from './estate'
import {regions} from './estate-styles'
import {borrowed,loadTrees} from './forest'
import {loadPonies} from './ponies'
import {loadHorizon} from './land'
import {loadPlate,plateFor} from './photo-sky'
import {landReady,loadLandscape} from './wild'

// The dressage court and the open country have scenery of their own.
const placeFor=(c:Course)=>c.mode===1||c.mode===2?undefined:stops[c.circuit?.site??0].place
const key=(c:Course)=>placeFor(c)+' '+plateFor(c)
const there=new Set<string>(),under=new Map<string,Promise<void>>()
export const arrived=(c:Course)=>{if(c.land)return landReady(c.land);const place=placeFor(c);return !place||!!placeOf(place)&&there.has(key(c))}
export function travel(c:Course){
 if(c.land)return loadLandscape(c.land)
 const place=placeFor(c)
 if(!place||arrived(c))return Promise.resolve()
 const k=key(c);let going=under.get(k)
 if(!going)under.set(k,going=Promise.all([loadPlace(place),loadHorizon(place),loadPlate(plateFor(c)),loadPonies(),loadTrees(borrowed(regions[stops[c.circuit?.site??0].region!].woods))]).then(()=>{there.add(k)}).finally(()=>{under.delete(k)}))
 return going
}
