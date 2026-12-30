// Fetch what a surveyed venue needs before its scene can be built: the map of
// the place, its horizon and its sky. The two halls arrive with the game.
import type {Course} from '../content/courses'
import {openPacks,packsOpen,prefetchPacks} from './engine/packs'
import {stops} from '../content/circuit'
import {atHome} from '../content/home'
import {loadPlace,placeOf} from './estate'
import {loadPosed,posedReady} from './people/posed'
import {regions} from './estate-styles'
import {loadFlags} from './flag-film'
import {borrowed,loadTrees} from './forest'
import {loadSetting,prefetchSetting,settingKeyFor,settingLoaded,settings} from './arena/places'
import {homeReady,loadHome} from './home'
import {loadPonies} from './ponies'
import {horizonReady,loadHorizon} from './land'
import {afterTurn} from './light/turn'
import {loadFine,loadPlate,plateFor,plateReady} from './photo-sky'
import {coreForCourse,ensureCore,hasCore} from './riding-core'
import {lookOf} from './wardrobe'
import {loadOthers,loadRingFor,prefetchRingFor,ringReadyFor,saddled,type RingScope} from './view/ring-files'
import {landReady,loadLandscape} from './wild'

// The dressage court and the open country have scenery of their own.
const placeFor=(c:Course)=>c.mode===1||c.mode===2?undefined:stops[c.circuit?.site??0].place
const settingKey=(c:Course)=>c.mode===1||c.mode===2||atHome(c)||c.land?undefined:settingKeyFor(stops[c.circuit?.site??0])
// A ride whose weather turns needs the sky it turns to as well.
const platesFor=(c:Course)=>{const after=afterTurn(c);return [...new Set([plateFor(c),...(after?[plateFor(after)]:[])])]}
// Instant arena entry once base sky plates are resident; upgrade to sharp fine-sky mips in background.
const loadPlates=(c:Course)=>{
 const ids=platesFor(c)
 for(const id of ids)void loadFine(id).catch(()=>{})
 return Promise.all(ids.map(loadPlate)).then(()=>{})
}
const key=(c:Course)=>(settingKey(c)??placeFor(c))+' '+platesFor(c)
const there=new Set<string>(),under=new Map<string,Promise<void>>()
// Who will sit on his horse, by the same rule as pair().
const sits=(c:Course,horse:number)=>c.entry?.rider??lookOf(c.entry?.mount??c.circuit?.mount??horse).who
// The trees of the country round a place, and those that its own ring asks for by name.
const treesOf=(c:Course)=>{const s=stops[c.circuit?.site??0],sk=settingKeyFor(s);return [...new Set([...borrowed(regions[s.region!].woods),...((sk?settings[sk]:settings[s.place??s.scene])?.land?.plants??[]).flatMap(p=>p.name?[p.name]:[])])]}
// Strictly what ring/global assets this course actually needs:
// - active rider only, the two others follow behind (view/ring-files.ts)
// - country/* ONLY on cross-country (c.land || mode===2)
// - seated/rail crowds skipped at home (-21.7 MB); loaded for XC (fence judges + rail spectators) & arenas
// - outdoor base forest skipped in enclosed indoor halls (-10.9 MB)
// - stadium finishes/statues/gear skipped on cross-country & home
function scopeOf(c:Course,horse=saddled.horse()):RingScope{
 const home=atHome(c),rider=sits(c,horse)
 if(home)return {home:true,rider,seated:false,country:false,forest:true,flora:true,arena:false}
 if(c.land||c.mode===2)return {home:false,rider,seated:true,country:true,forest:true,flora:true,arena:false}
 const place=placeFor(c),indoor=!place&&c.mode!==1
 return {home:false,rider,seated:true,country:false,forest:!indoor,flora:true,arena:true}
}
// What the ring itself needs, before anything of the place.
export const ringFor=(c:Course,horse=saddled.horse())=>ringReadyFor(scopeOf(c,horse))
export const fetchRing=(c:Course,horse=saddled.horse())=>loadRingFor(scopeOf(c,horse))
// Whether a place stands already, so that nobody has to open a pack for it. The game says so (app/boot.ts).
export const standing={here:(_c:Course,_horse?:number)=>false}
export const arrived=(c:Course,horse?:number)=>ringFor(c,horse)&&hasCore(coreForCourse(c))&&surveyed(c)&&(atHome(c)||packsOpen(packsOf(c))||standing.here(c,horse))
const surveyed=(c:Course)=>{
 if(atHome(c))return homeReady(c)
 if(c.land)return landReady(c.land)&&platesFor(c).every(plateReady)
 if(c.mode===1||c.mode===2)return true
 const sk=settingKey(c),place=placeFor(c)
 // Also verify settingLoaded (lazy venue chunk) and plateReady (evicted sky plate re-fetch).
 return settingLoaded(sk)&&(!place||!!placeOf(place)&&horizonReady(place)&&platesFor(c).every(plateReady))&&there.has(key(c))&&posedReady(c)
}
// Packed work: what every ring asks for (kept/rings.vault) and what this machine has worked out for this one before.
// What the start had open (kept/start.vault) is asked for again by whoever rides with another rider or over water.
// They stay open until the last of it is taken, some seconds after the start, and then the memory goes back (engine/packs.ts).
function packsOf(c:Course){
 const own='ring '+(c.land??c.circuit?.site??'')+' '+[c.mode,...platesFor(c)].join(' ')
 return ['start',...c.land?['country','land-'+c.land]:['rings'],own.replaceAll(/[^\w-]+/g,'-').toLowerCase()]
}
const packs=(c:Course)=>atHome(c)?Promise.resolve():openPacks(packsOf(c))
export const travel=(c:Course,horse?:number)=>Promise.all([fetchRing(c,horse),ensureCore(coreForCourse(c)),survey(c),packs(c)]).then(()=>{if(!atHome(c))void loadOthers()})
// Predictive background warmup while browsing venue/career menus without interrupting active packs.
export function prefetchCourse(c:Course,horse=saddled.horse()){
 prefetchSetting(settingKey(c))
 void prefetchRingFor(scopeOf(c,horse))
 void ensureCore(coreForCourse(c)).catch(()=>{})
 if(!atHome(c))prefetchPacks(packsOf(c))
 void survey(c).catch(()=>{})
}
function survey(c:Course){
 if(atHome(c))return loadHome(c)
 if(c.land)return Promise.all([loadLandscape(c.land),loadPlates(c)]).then(()=>{})
 if(c.mode===1||c.mode===2)return Promise.resolve()
 if(surveyed(c))return Promise.resolve()
 const sk=settingKey(c),place=placeFor(c),k=key(c)
 let going=under.get(k)
 // The halls came with the game, all but the lazy venue chunk and the horses that wait behind the scenes.
 if(!place){
  if(!going)under.set(k,going=Promise.all([loadSetting(sk),loadPonies(),loadPosed(c)]).then(()=>{there.add(k)}).finally(()=>{under.delete(k)}))
  return going
 }
 if(!going)under.set(k,going=Promise.all([
  loadFlags(),loadPlace(place),loadHorizon(place),loadPlates(c),loadPonies(),
  loadSetting(sk).then(()=>loadTrees(treesOf(c))),loadPosed(c)
 ]).then(()=>{there.add(k)}).finally(()=>{under.delete(k)}))
 return going
}
