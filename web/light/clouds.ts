// Shadows of clouds that drift over ring, stands and hills. They take away
// sun and never the light of the sky, so shade inside them stays as it is.
//
// Every lit material asks in the shared light chunk (web/sun-shadow.ts), without
// a texture and without a uniform of its own: where the clouds are travels in
// the colour of the distant shadow light, which gives no light itself. Red is
// the way they have gone along x and blue along z, in sixteenths of a metre.
// The fraction of red is how much of the sky they cover, the fraction of blue how
// much sun they take. Green is below zero: minus one over their size. A light
// that is black throughout means no clouds at all.
import type * as T from 'three'
import type {Course} from '../../content/courses'
import {plateFor} from '../photo-sky'
import {conditionsOf} from './conditions'
import {spotFor} from './places'
import {closed,skyKind} from './skies'

export type Clouds={
 cover:number                      // share of the ground in shade, about: .35 is a fair summer sky
 depth:number                      // how much of the sun they take, 0 to under 1
 size:number                       // metres, a sixth of the way from one cloud to the next
 drift:[number,number]             // metres a second along x and z
 from:[number,number]              // where they are when the ride starts
}
const fine=16,wrap=16384
// Wide shapes with soft edges: the sun is half a degree across, so nothing a
// kilometre up throws a sharp shadow. JavaScript and shader say the same.
export const cloudShader=`
 float cloudShade(vec3 kind,vec3 at){
  // Below minus eight it is the place of a follow spot, see followSpot in web/sun-shadow.ts.
  if(kind.g>=0.||kind.g<-8.)return 1.;
  vec2 part=fract(kind.rb),p=(floor(kind.rb)*${1/fine}-at.xz)*kind.g;
  p+=vec2(.42*sin(p.y*1.31+.7)+.16*sin(p.y*3.1+p.x*1.2),.38*sin(p.x*1.13+2.1)+.15*sin(p.x*2.9-p.y*1.4));
  float n=.5+.28*sin(p.x+.4*p.y)*cos(p.y*.93)+.22*sin(p.x*.47-p.y*.71+1.9)+.07*sin(p.x*2.3+p.y*1.7)*sin(p.y*2.6-p.x*1.1);
  return 1.-part.y*smoothstep(.87-part.x,1.13-part.x,n);
 }
`
const {sin,cos,floor}=Math
export function cloudShade(k:Clouds,seconds:number,x:number,z:number){
 let u=(x-k.from[0]-k.drift[0]*seconds)/k.size,v=(z-k.from[1]-k.drift[1]*seconds)/k.size
 ;[u,v]=[u+.42*sin(v*1.31+.7)+.16*sin(v*3.1+u*1.2),v+.38*sin(u*1.13+2.1)+.15*sin(u*2.9-v*1.4)]
 const n=.5+.28*sin(u+.4*v)*cos(v*.93)+.22*sin(u*.47-v*.71+1.9)+.07*sin(u*2.3+v*1.7)*sin(v*2.6-u*1.1)
 const t=Math.min(1,Math.max(0,(n-.87+k.cover)/.26))
 return 1-k.depth*t*t*(3-2*t)
}
// Tell every material where the clouds are now. From the time alone, so that a
// seek in a replay finds them where they were.
export function placeClouds(light:T.DirectionalLight,k:Clouds,seconds:number){
 // Whole numbers of a sixteenth keep the fractions exact in 32 bits.
 const pack=(way:number,share:number)=>floor((way%wrap)*fine)+Math.min(.98,Math.max(.02,share))
 light.intensity=1
 light.color.setRGB(pack(k.from[0]+k.drift[0]*seconds,k.cover),-1/k.size,pack(k.from[1]+k.drift[1]*seconds,k.depth))
}
// What the photographed sky shows: how much of it is cloud, and how thick.
//             cover depth
const skies:Record<number,[number,number]>={
 0:[.34,.70],1:[.40,.72],14:[.36,.70]
}
// After a shower the sun comes through in pieces.
const torn:[number,number]=[.42,.74]
const fair:[number,number]=[.36,.70]
export function cloudsOf(c:Course):Clouds|undefined{
 const kind=skyKind(c)
 if(c.night||c.circuit?.hour==='evening'||c.mode===1||closed(kind))return
 const w=conditionsOf(c),id=c.circuit?.site??0,spot=spotFor(c),own=spot?.clouds
 if(own===false&&w.cloud<.25)return
 const [some,depth]=kind?torn:own||(skies[plateFor(c)]??fair),cover=Math.max(some,.1+.7*w.cloud)
 const r=(k:number)=>{const v=sin((w.seed%9973+17*id+(c.land?.length??0)*3.7+1)*k)*4373.13;return v-floor(v)}
 // Up there it blows harder than in the ring, and never not at all.
 const speed=(spot?.blow??3.4)+1.1*w.wind[0],heading=w.wind[0]?w.wind[1]:6.2832*r(12.98)
 return {cover,depth,size:c.mode===2?62:34,drift:[speed*sin(heading),-speed*cos(heading)],from:[8192+700*r(78.23),8192+700*r(37.72)]}
}
