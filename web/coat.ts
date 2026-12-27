import {clip} from './mesh'

// An envelope reconstructed from the official clock, stride phase and pace.
// Canter and gallop use one respiratory cycle per stride: in while all four feet are off the
// ground and the hind feet come down, out from the first forefoot on. Quieter gaits
// blend into the resting oscillator, which drifts a little between breaths.
// blown is how much it heaves, 0 to 1: after a round it breathes once a second, deep, and
// goes on doing so at the walk. taken is how many breaths that makes by now, where somebody counts them (gasps in horse/afterwards.ts). From riding 26 on it is 75 times a minute (every), as behind a real round.
export function breathing(seconds:number,phase:number,speed:number,blown=0,every=.98,taken=seconds/every){
 const weight=clip((speed-3.1)/1.5)
 const quiet=Math.sin(2*Math.PI*seconds/3.47+.106*Math.sin(.91*seconds))
 const heave=blown?Math.sin(2*Math.PI*taken+.21*Math.sin(.63*seconds)):0
 return (quiet*(1-blown)+heave*blown)*(1-weight)+weight*Math.sin(2*Math.PI*(phase-.03))
}
