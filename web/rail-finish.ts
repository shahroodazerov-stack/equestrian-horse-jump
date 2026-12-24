import * as T from 'three'
import {weathered} from './wear'
import {ageOf} from './arena/wear'

// Gloss enamel on turned timber. Cups rub the ends, hooves the middle.
// How much of both there is depends on how long the poles have been with the place.
export const railFinish=(site?:number)=>weathered(new T.MeshStandardMaterial({name:'Painted jumping pole',vertexColors:true,roughness:.36}),{pole:true,grain:.8,chips:site===undefined?.75:.55+.62*ageOf(site),grime:site===undefined?.45:.28+.38*ageOf(site)})
