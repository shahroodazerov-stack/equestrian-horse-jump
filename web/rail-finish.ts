import * as T from 'three'
import {weathered} from './wear'

// Gloss enamel on turned timber. Cups rub the ends, hooves the middle.
export const railFinish=()=>weathered(new T.MeshStandardMaterial({name:'Painted jumping pole',vertexColors:true,roughness:.36}),{pole:true,grain:.8,chips:.75,grime:.45})
