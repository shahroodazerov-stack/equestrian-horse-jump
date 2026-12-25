// Fetch what a surveyed venue needs before its scene can be built: the map of
// the place, its horizon and its sky. The two halls arrive with the game.
import type {Course} from '../content/courses'
import {stops} from '../content/circuit'
import {atHome} from '../content/home'
import {loadPlace,placeOf} from './estate'
import {regions} from './estate-styles'
import {borrowed,loadTrees} from './forest'
import {homeReady,loadHome} from './home'
import {loadPonies} from './ponies'
import {horizonReady,loadHorizon} from './land'
import {afterTurn} from './light/turn'
import {loadPlate,plateFor,plateReady} from './photo-sky'
import {loadRing,ringHere} from './view/ring-files'
import {landReady,loadLandscape} from './wild'

// The dressage court and the open country have scenery of their own.
const placeFor=(c:Course)=>c.mode===1||c.mode===2?undefined:stops[c.circuit?.site??0].place
// A ride whose weather turns needs the sky it turns to as well.
const platesFor=(c:Course)=>{const after=afterTurn(c);return [...new Set([plateFor(c),...(after?[plateFor(after)]:[])])]}
const loadPlates=(c:Course)=>Promise.all(platesFor(c).map(loadPlate))
const key=(c:Course)=>placeFor(c)+' '+platesFor(c)
const there=new Set<string>(),under=new Map<string,Promise<void>>()
export const arrived=(c:Course)=>ringHere()&&surveyed(c)
const surveyed=(c:Course)=>{if(atHome(c))return homeReady(c);if(c.land)return landReady(c.land)&&platesFor(c).every(plateReady);const place=placeFor(c);return c.mode===1||c.mode===2||(!place||!!placeOf(place)&&horizonReady(place))&&there.has(key(c))}
export const travel=(c:Course)=>Promise.all([loadRing(),survey(c)]).then(()=>{})
function survey(c:Course){
 if(atHome(c))return loadHome(c)
 if(c.land)return Promise.all([loadLandscape(c.land),loadPlates(c)]).then(()=>{})
 const place=placeFor(c)
 if(surveyed(c))return Promise.resolve()
 const k=key(c);let going=under.get(k)
 // The halls came with the game, all but the horses that wait behind the scenes.
 if(!place)return loadPonies().then(()=>{there.add(k)})
 if(!going)under.set(k,going=Promise.all([loadPlace(place),loadHorizon(place),loadPlates(c),loadPonies(),loadTrees(borrowed(regions[stops[c.circuit?.site??0].region!].woods))]).then(()=>{there.add(k)}).finally(()=>{under.delete(k)}))
 return going
}
