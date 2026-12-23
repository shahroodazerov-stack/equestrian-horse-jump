// Everything the picture needs before its first frame. A feature.ts adds its
// own models and pictures with onLoad, so this list need not be touched.
import {loadCloth} from '../cloth'
import {loadCountry} from '../country-fence'
import {loadCrowd} from '../crowd'
import {loadFlora} from '../flora'
import {loadForest} from '../forest'
import {loadGround} from '../ground-scan'
import {loadHair} from '../hair'
import {loadHide} from '../hide'
import {loadBlades} from '../lawn'
import {withLite} from '../lite'
import {loadRiders} from '../rider'
import {loadTack} from '../tack'
import {loadThrown} from '../thrown'
import {loadSkies} from '../weather'
import {loadWear} from '../wear'
import type {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
const more:(()=>Promise<unknown>)[]=[]
export const onLoad=(load:()=>Promise<unknown>)=>{more.push(load)}
export async function loadModels(loader:GLTFLoader){
 // The full mesh is kept for close-ups. Lower geometry density is optional.
 const [{scene}]=await Promise.all([loader.loadAsync('./horse/body.glb').then(withLite),loadGround(),loadThrown(),loadBlades(),loadHide(),loadTack(),loadHair(),loadRiders(),loadCrowd(),loadForest(),loadFlora(),loadWear(),loadCloth(),loadSkies(),loadCountry(),...more.map(load=>load())])
 return scene
}
