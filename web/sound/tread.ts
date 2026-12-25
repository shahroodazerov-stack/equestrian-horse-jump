// No two horses go alike either. A broad one of six hundred and fifty kilos comes down deep and shakes
// the ground, a small quick one taps it. The recordings are the same for all, so what makes a horse of
// them is how fast the take runs, how much of the drum is under the step and how crisp the ground breaks.
import {mix} from './takes'
import type {Layer} from './layers'
// `drum` and `crisp` in dB.
export type Tread={rate:number,drum:number,crisp:number}
export const plain:Tread={rate:1,drum:0,crisp:0}
// By build, in the order of `mounts` in content/circuit.ts, as in lungs.ts.
const builds:readonly [rate:number,drum:number,crisp:number][]=[[1,0,0],[.95,1,-.5],[1.1,-2.2,1.5],[.87,2.6,-1.4],[1.04,-1,.8],[.91,1.8,-.8]]
export function treadOf(build:number,name:string):Tread{
 let h=11;for(let i=0;i<name.length;i++)h=Math.imul(h,31)+name.charCodeAt(i)|0
 const n=mix(h>>>0),[rate,drum,crisp]=builds[((build%builds.length)+builds.length)%builds.length],a=((n>>>4)%256)/255-.5,b=((n>>>12)%256)/255-.5
 return {rate:rate*(1+.03*a),drum:drum-.8*a,crisp:crisp+.6*b}
}
// Only his own feet. Wood, water and leather sound the same under every horse, and so does a rider who falls.
const ground=new Set(['sand','grass','earth','scuff']),surface=new Set(['sand','turf','road'])
export const treads=(h:{kind:string,how?:string},l:Layer,t:Tread):Layer=>!ground.has(h.kind)||h.how==='body'?l:{...l,rate:l.rate*t.rate,level:l.level+(l.group==='thud'?t.drum:surface.has(l.group)?t.crisp:0)}
