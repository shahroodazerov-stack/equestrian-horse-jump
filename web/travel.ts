// Fetch what a surveyed venue needs before its scene can be built: the map of
// the place, its horizon and its sky. The two halls arrive with the game.
import type {Course} from '../content/courses'
import {openPacks,packsOpen} from './engine/packs'
import {stops} from '../content/circuit'
import {atHome} from '../content/home'
import {loadPlace,placeOf} from './estate'
import {loadPosed,posedReady} from './people/posed'
import {regions} from './estate-styles'
import {loadFlags} from './flag-film'
import {borrowed,loadTrees} from './forest'
import {settings} from './arena/places'
import {homeReady,loadHome} from './home'
import {loadPonies} from './ponies'
import {horizonReady,loadHorizon} from './land'
import {afterTurn} from './light/turn'
import {loadFine,loadPlate,plateFor,plateReady} from './photo-sky'
import {lookOf} from './wardrobe'
import {loadRing,ringHere,saddled} from './view/ring-files'
import {landReady,loadLandscape} from './wild'

// The dressage court and the open country have scenery of their own.
const placeFor=(c:Course)=>c.mode===1||c.mode===2?undefined:stops[c.circuit?.site??0].place
// A ride whose weather turns needs the sky it turns to as well.
const platesFor=(c:Course)=>{const after=afterTurn(c);return [...new Set([plateFor(c),...(after?[plateFor(after)]:[])])]}
const loadPlates=(c:Course)=>Promise.all(platesFor(c).flatMap(id=>[loadPlate(id),loadFine(id)]))
const key=(c:Course)=>placeFor(c)+' '+platesFor(c)
const there=new Set<string>(),under=new Map<string,Promise<void>>()
// Who will sit on his horse, by the same rule as pair().
const sits=(c:Course,horse:number)=>c.entry?.rider??lookOf(c.entry?.mount??c.circuit?.mount??horse).who
// The trees of the country round a place, and those that its own ring asks for by name.
const treesOf=(c:Course)=>{const s=stops[c.circuit?.site??0];return [...new Set([...borrowed(regions[s.region!].woods),...(settings[s.place??s.scene]?.land?.plants??[]).flatMap(p=>p.name?[p.name]:[])])]}
// What the ring itself needs, before anything of the place.
export const ringFor=(c:Course,horse=saddled.horse())=>ringHere(atHome(c),sits(c,horse))
export const fetchRing=(c:Course,horse=saddled.horse())=>loadRing(atHome(c),sits(c,horse))
// Whether a place stands already, so that nobody has to open a pack for it. The game says so (app/boot.ts).
export const standing={here:(_c:Course,_horse?:number)=>false}
export const arrived=(c:Course,horse?:number)=>ringFor(c,horse)&&surveyed(c)&&(atHome(c)||packsOpen(packsOf(c))||standing.here(c,horse))
const surveyed=(c:Course)=>{if(atHome(c))return homeReady(c);if(c.land)return landReady(c.land)&&platesFor(c).every(plateReady);const place=placeFor(c);return c.mode===1||c.mode===2||(!place||!!placeOf(place)&&horizonReady(place))&&there.has(key(c))&&posedReady(c)}
// Packed work: what every ring asks for (kept/rings.vault) and what this machine has worked out for this one before.
// What the start had open (kept/start.vault) is asked for again by whoever rides with another rider or over water.
// They stay open until the last of it is taken, some seconds after the start, and then the memory goes back (engine/packs.ts).
function packsOf(c:Course){
 const own='ring '+(c.land??c.circuit?.site??'')+' '+[c.mode,...platesFor(c)].join(' ')
 return ['start',...c.land?['country','land-'+c.land]:['rings'],own.replaceAll(/[^\w-]+/g,'-').toLowerCase()]
}
const packs=(c:Course)=>atHome(c)?Promise.resolve():openPacks(packsOf(c))
export const travel=(c:Course,horse?:number)=>Promise.all([fetchRing(c,horse),survey(c),packs(c)]).then(()=>{})
function survey(c:Course){
 if(atHome(c))return loadHome(c)
 if(c.land)return Promise.all([loadLandscape(c.land),loadPlates(c)]).then(()=>{})
 const place=placeFor(c)
 if(surveyed(c))return Promise.resolve()
 const k=key(c);let going=under.get(k)
 // The halls came with the game, all but the horses that wait behind the scenes.
 if(!place)return Promise.all([loadPonies(),loadPosed(c)]).then(()=>{there.add(k)})
 if(!going)under.set(k,going=Promise.all([loadFlags(),loadPlace(place),loadHorizon(place),loadPlates(c),loadPonies(),loadTrees(treesOf(c)),loadPosed(c)]).then(()=>{there.add(k)}).finally(()=>{under.delete(k)}))
 return going
}
