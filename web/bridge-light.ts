import {beamPitch,bridgeAt,lightLevel} from './palexpo'
import {V} from './mesh'

// Three directional lobes approximate the strongest portions of the
// ceiling from the middle of the course. The key is the right-hand
// end module on the next bridge. The outer modules four rows
// away illuminate the sides of the pair and the lay of the coat.
export const bridgeKey=()=>V(4.9,lightLevel,bridgeAt(-1))
export const bridgeFill=()=>V(-28.9,lightLevel,bridgeAt(4))
export const bridgeRim=()=>V(28.9,lightLevel,bridgeAt(-4))
