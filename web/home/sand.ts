// The sand of a ring that is ridden in every day and harrowed when somebody finds
// the time. A deep track runs along the rail, a second one a horse's length inside
// it, the corners are cut, and where the water stands after rain it stays dark.
import {noise} from '../wild-relief'
const {abs,hypot,max,min,PI,sin}=Math
const bell=(t:number)=>Math.exp(-t*t)
const clip=(v:number)=>v<0?0:v>1?1:v
// Metres to the rail along the way that is ridden, which rounds the corners.
function inside(x:number,z:number){const u=max(abs(x)-33,0),v=max(abs(z)-48,0);return u||v?12-hypot(u,v):min(45-abs(x),60-abs(z))}
// Somebody has begun to harrow this morning, up and down between the gate and the far
// end, and has stopped where the tractor stands (web/home/gear.ts). No two lanes begin
// at the same place, and the last one is half done.
export const lanes={x:-26.8,wide:2.15,n:8,from:-51.5} as const
const begin=[29.4,30.6,28.9,31.8,30.1,27.2,29.8,-9.5]
export function fresh(x:number,z:number){
 const u=(x-lanes.x+.16*sin(z*.11)+.07*sin(z*.37+2))/lanes.wide,i=Math.floor(u);if(i<0||i>=lanes.n)return 0
 const side=min(u,lanes.n-u)*lanes.wide,near=begin[i]-z+.5*noise(x*1.9,i),far=z-lanes.from-.8*noise(x*1.3,i+4)
 return clip(min(side*3.4,near*1.5,far*1.2))
}
// How much of the harrowing is gone, 0 to 1.
export function used(x:number,z:number){
 const d=inside(x,z)+.5*sin(x*.13+z*.09),track=bell(d-1.7)+.62*bell((d-4.6)/1.3),middle=.55*bell(x/3.2),gate=bell(hypot(x+30,(z-59)*.7)/6)
 return clip(.16+.62*noise(x*.09+3.1,z*.075+8.2)+.34*(noise(x*.31,z*.29+5)-.5)+.8*track+.4*middle*noise(z*.08,2.2)+.9*gate)*(1-.94*fresh(x,z))
}
// What is left of the light on it: dark where it is wet, and in the track, where
// the sand is thin and deep.
export function shade(x:number,z:number){
 const d=inside(x,z)+.5*sin(x*.13+z*.09),track=bell((d-1.7)/1.05),wet=clip((noise(x*.052+11,z*.043+2)*.7+noise(x*.17,z*.15+7)*.3-.52)*3.4),gate=bell(hypot(x+27.5,(z-58.6)*.8)/4.4),far=.5+.5*sin(z*PI/60+.6)
 // What the tines turn up is damp and darker, and every lane lies the other way.
 const f=fresh(x,z),u=(x-lanes.x+.16*sin(z*.11)+.07*sin(z*.37+2))/lanes.wide,i=Math.floor(u),seam=bell((u-i-.5)*2.6-1.3)+bell((u-i-.5)*2.6+1.3)
 return (1-.17*track-.20*wet*(1-.6*f)-.26*gate-.05*far)*(1-f*(.135+(i%2?.045:-.03)+.02*sin(i*2.4)-.06*seam))
}
