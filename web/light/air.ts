// The air of a surveyed venue is true to scale: over 90 metres of ring it hides
// nothing. But dust, pollen and warm turf hang low over a show ground, and a
// long lens looks through all of it. This adds a thin veil that is there after
// a hundred metres and then grows no more, so the hills behind keep their own
// haze. It lifts the dark stands behind a dark horse.
import * as T from 'three'

const veil={share:215,most:.05,reach:75}
// A scene asks for it with a density below zero. The haze itself squares it, so
// the sign changes nothing else. Landscapes have mist of their own.
export const veiled=(haze:number)=>-haze
let hung=false
export function nearAir(){
 if(hung)return
 hung=true
 const line='float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );',chunk=T.ShaderChunk.fog_fragment
 if(!chunk.includes(line))throw Error('Unexpected fog shader')
 T.ShaderChunk.fog_fragment=chunk.replace(line,`${line}
  if(fogDensity<0.)fogFactor=1.-(1.-fogFactor)*(1.-min(-fogDensity*${veil.share}.,${veil.most.toFixed(2)})*(1.-exp(-vFogDepth*${(1/veil.reach).toFixed(5)})));`)
}
