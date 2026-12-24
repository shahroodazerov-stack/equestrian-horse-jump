// The sand of a ring that is ridden in every day and harrowed when somebody finds
// the time. A deep track runs along the rail, a second one a horse's length inside
// it, the corners are cut, and where the water stands after rain it stays dark.
import {noise} from '../wild-relief'
const {abs,hypot,max,min,PI,sin}=Math
const bell=(t:number)=>Math.exp(-t*t)
const clip=(v:number)=>v<0?0:v>1?1:v
// Metres to the rail along the way that is ridden, which rounds the corners.
function inside(x:number,z:number){const u=max(abs(x)-33,0),v=max(abs(z)-48,0);return u||v?12-hypot(u,v):min(45-abs(x),60-abs(z))}
// How much of the harrowing is gone, 0 to 1.
export function used(x:number,z:number){
 const d=inside(x,z)+.5*sin(x*.13+z*.09),track=bell(d-1.7)+.62*bell((d-4.6)/1.3),middle=.55*bell(x/3.2),gate=bell(hypot(x+30,(z-59)*.7)/6)
 return clip(.16+.62*noise(x*.09+3.1,z*.075+8.2)+.34*(noise(x*.31,z*.29+5)-.5)+.8*track+.4*middle*noise(z*.08,2.2)+.9*gate)
}
// What is left of the light on it: dark where it is wet, and in the track, where
// the sand is thin and deep.
export function shade(x:number,z:number){
 const d=inside(x,z)+.5*sin(x*.13+z*.09),track=bell((d-1.7)/1.05),wet=clip((noise(x*.052+11,z*.043+2)*.7+noise(x*.17,z*.15+7)*.3-.52)*3.4),gate=bell(hypot(x+27.5,(z-58.6)*.8)/4.4),far=.5+.5*sin(z*PI/60+.6)
 return 1-.17*track-.20*wet-.26*gate-.05*far
}
