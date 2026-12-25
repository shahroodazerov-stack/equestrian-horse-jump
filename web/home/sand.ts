// The sand of a ring that is ridden in every day and harrowed when somebody finds
// the time. A deep track runs along the rail, a second one a horse's length inside
// it, the corners are cut, and where the water stands after rain it stays dark.
import {noise} from '../wild-relief'
// How wet the week is, set before the ring is painted: rain takes the edge off every lane.
export const weather={wet:0}
const {abs,max,min,PI,sin}=Math
// Far from its middle a bell is nothing, and Math.hypot takes ten times as long as a root.
const bell=(t:number)=>{const q=t*t;return q>40?0:Math.exp(-q)}
const hypot=(a:number,b:number)=>Math.sqrt(a*a+b*b)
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
 const f=fresh(x,z),plain=1-.17*track-.20*wet*(1-.6*f)-.26*gate-.05*far;if(!f)return plain
 const u=(x-lanes.x+.16*sin(z*.11)+.07*sin(z*.37+2))/lanes.wide,i=Math.floor(u),seam=bell((u-i-.5)*2.6-1.3)+bell((u-i-.5)*2.6+1.3)
 return plain*(1-f*(weather.wet>.3?.30:1)*(.135+(i%2?.045:-.03)+.02*sin(i*2.4)-.06*seam))
}

// --- what lies there, for web/home/footing.ts ------------------------------------------------
// The ground itself, in metres, without a single print: a trough where the track runs and the
// bank against the boards that comes out of it, wide soft hollows, and places that are level.
export function lie(x:number,z:number){
 const d=inside(x,z)+.5*sin(x*.13+z*.09),slow=noise(x*.055+7,z*.049+2),calm=clip((slow-.34)*3.2)
 const wide=(noise(x*.27+3,z*.23+9)-.5)*.17+(noise(x*.62+12,z*.55+1)-.5)*.085*noise(x*.11,z*.13+6)*2+(noise(x*1.35+2,z*1.22+5)-.5)*.040*clip(noise(x*.21+8,z*.19)*2.2-.7)
 // Where many go the trough is deeper, and nobody rides its edge twice in the same place.
 const worn=.6+.8*noise(z*.06+x*.06,3.3),track=-.105*worn*bell((d-1.75-.25*(noise(x*.4,z*.4)-.5))/.78)-.038*bell((d-4.7)/1.0),bank=.085*bell((d-.25)/.55)+.030*bell((d-3.1)/.6)
 return wide*calm+track+bank-.07*bell(hypot(x+27.5,(z-58.6)*.8)/3.4)
}
// How far the sand has closed since it was last ridden on, by rain and by the roller. Prints
// in there are single ones.
export function closed(x:number,z:number){
 const d=inside(x,z)+.5*sin(x*.13+z*.09),busy=max(bell((d-1.7)/1.5),.7*bell((d-4.7)/1.2),bell(hypot(x+29,(z-58)*.7)/5.5))
 return clip(max(clip((noise(x*.074+21,z*.061+4)*.75+noise(x*.23+2,z*.21+7)*.35-.40)*3.4),.55*fresh(x,z))-1.1*busy)
}
// How deep they have dug it up: the track, the way in at the gate, the corners.
export function churned(x:number,z:number){
 const d=inside(x,z)+.5*sin(x*.13+z*.09)
 return clip((bell((d-1.7)/1.0)*(.55+.75*noise(x*.13+z*.12,6.1))+.45*bell((d-4.7)/.9)*noise(x*.1,z*.1+4)+.8*bell(hypot(x+28,(z-58.5)*.8)/4.2)))
}
// How much of the water ends up here, 0 to 1: in the track, at the gate, in the low places,
// and least where the tines have opened the sand this morning.
export function soaked(x:number,z:number){
 const d=inside(x,z)+.5*sin(x*.13+z*.09)
 return clip(.16+.60*bell((d-1.75)/.85)*(.45+.8*noise(x*.15+z*.13,9.2))+.62*clip((noise(x*.052+11,z*.043+2)*.7+noise(x*.17,z*.15+7)*.3-.50)*3.2)+.5*bell(hypot(x+27,(z-58)*.8)/4)-.22*fresh(x,z))
}
