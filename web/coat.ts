import {clip} from './mesh'

// An envelope reconstructed from the official clock, stride phase and pace.
// Canter and gallop use one respiratory cycle per stride. Quieter gaits
// blend into the resting oscillator, which drifts a little between breaths.
export function breathing(seconds:number,phase:number,speed:number){
 const weight=clip((speed-3.1)/1.5)
 const quiet=Math.sin(2*Math.PI*seconds/3.47+.106*Math.sin(.91*seconds))
 return quiet*(1-weight)+weight*Math.sin(2*Math.PI*(phase-.18))
}
