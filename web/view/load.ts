// Everything the picture needs before its first frame. A feature.ts adds its
// own models and pictures with onLoad, so this list need not be touched.
import * as T from 'three'
import {withThree} from '../engine/kept'
import {primeEngineModule} from '../engine/wasm-pool'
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
import {forRider,forRing,loadOthers,loadRingFor,owed,prefetchRingFor} from './ring-files'
import type {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
withThree(T)
const more:(()=>Promise<unknown>)[]=[]
export const onLoad=(load:()=>Promise<unknown>)=>{more.push(load)}
forRider(loadRider)
forRing(loadStanding,true,'standing')
forRing(loadSeated,false,'seated')
forRing(loadCountry,false,'country')
forRing(loadForest,true,'forest')
forRing(loadFlora,true,'flora')
// How far the first files are, from 0 to 1.
let came=0,of=1
export const loaded=()=>came/of
const counted=(all:Promise<unknown>[])=>{came=0;of=all.length;for(const p of all)p.then(()=>{came++},()=>{});return all}
// `menu` opens the first page without what only a ring or countryside needs:
// country/* (7.5 MB), forest trees (10.9 MB), flora (8.6 MB), unused riders (32.5 MB), and
// seated stadium crowds (21.7 MB) are deferred strictly to the venue/screen that needs them.
export async function loadModels(loader:GLTFLoader,menu=false,rider=0){
 primeEngineModule()
 owed(rider)
 const ring=menu?undefined:loadRingFor({home:false,rider,seated:true,country:true,forest:true,flora:true,arena:true})
 // The full mesh is kept for close-ups. Lower geometry density is optional.
 const body=loader.loadAsync('./horse/body.glb').then(withLite)
 const all=[
  body,loadGround(),loadThrown(),loadBlades(),loadHide(),loadTack(),loadHair(),
  loadWear(),loadCloth(),loadSkies(),...more.map(load=>load()),
  ...ring?[ring]:[]
 ]
 await Promise.all(counted(all))
 const {scene}=await body
 // Predictive background prefetch while browsing the menu: the active rider and
 // core home essentials first (never country/* or seated stadium crowds), then the other two riders.
 if(menu)void prefetchRingFor({home:true,rider,seated:false,country:false,forest:true,flora:true,arena:false}).then(loadOthers)
 return scene
}
