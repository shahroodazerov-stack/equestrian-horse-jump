// Fetch what a surveyed venue needs before its scene can be built: the map of
// the place, its horizon and its sky. The first ten arrive with the game.
import type {Course} from '../content/courses'
import {stops} from '../content/circuit'
import {loadPlace,placeOf} from './estate'
import {loadHorizon} from './land'
import {loadPlate,plateFor} from './photo-sky'
import {landReady,loadLandscape} from './wild'

const there=new Set<string>(),under=new Map<string,Promise<void>>()
export const arrived=(c:Course)=>{if(c.land)return landReady(c.land);const stop=stops[c.circuit?.site??0];return !stop.place||!!placeOf(stop.place)&&there.has(stop.place)}
export function travel(c:Course){
 if(c.land)return loadLandscape(c.land)
 const place=stops[c.circuit?.site??0].place
 if(!place||arrived(c))return Promise.resolve()
 let going=under.get(place)
 if(!going)under.set(place,going=Promise.all([loadPlace(place),loadHorizon(place),loadPlate(plateFor(c))]).then(()=>{there.add(place)}).finally(()=>{under.delete(place)}))
 return going
}
