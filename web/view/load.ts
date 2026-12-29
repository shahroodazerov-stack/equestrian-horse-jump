// Everything the picture needs before its first frame. A feature.ts adds its
// own models and pictures with onLoad, so this list need not be touched.
import {loadCloth} from '../cloth'
import {loadCountry} from '../country-fence'
import {loadSeated,loadStanding} from '../crowd'
import {loadFlora} from '../flora'
import {loadForest} from '../forest'
import {loadGround} from '../ground-scan'
import {loadHair} from '../hair'
import {loadHide} from '../hide'
import {loadBlades} from '../lawn'
import {withLite} from '../lite'
import {loadRider} from '../rider'
import {loadTack} from '../tack'
import {loadThrown} from '../thrown'
import {loadSkies} from '../weather'
import {loadWear} from '../wear'
import {forRider,forRing,loadRing,owed} from './ring-files'
import type {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
const more:(()=>Promise<unknown>)[]=[]
export const onLoad=(load:()=>Promise<unknown>)=>{more.push(load)}
forRider(loadRider);forRing(loadStanding,true);forRing(loadSeated)
// How far the first files are, from 0 to 1.
let came=0,of=1
export const loaded=()=>came/of
const counted=(all:Promise<unknown>[])=>{came=0;of=all.length;for(const p of all)p.then(()=>{came++},()=>{});return all}
// `menu` opens the first page without what only a ring needs. It is fetched right after.
export async function loadModels(loader:GLTFLoader,menu=false,rider=0){
 owed(rider);const ring=menu?undefined:loadRing()
 // The full mesh is kept for close-ups. Lower geometry density is optional.
 const body=loader.loadAsync('./horse/body.glb').then(withLite),all=[body,loadGround(),loadThrown(),loadBlades(),loadHide(),loadTack(),loadHair(),loadForest(),loadFlora(),loadWear(),loadCloth(),loadSkies(),loadCountry(),...more.map(load=>load()),...ring?[ring]:[]]
 await Promise.all(counted(all));const {scene}=await body
 // Whoever wants a ring asks for them again and hears then if they didn't come.
 if(menu)loadRing().catch(e=>console.warn('Not all is here for a ring: '+(e as Error).message))
 return scene
}
