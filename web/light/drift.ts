// The clouds of the photographed sky drift. They hang in one layer over the place and go with
// the wind that also carries their shadows (clouds.ts): overhead one sees them pass, towards the
// horizon they hardly move, and there they grow together with the hills as they always did.
//
// The sky is a photograph and has no edge from which new clouds could come. So the layer goes
// one way for two and a half minutes, which is longer than a round, and then the same sky comes
// up once more through the old one, where it was at the start. It all follows from the time of the
// ride, so a replay finds each cloud again, and the first picture is the photograph itself.
// Close to the sun nothing moves: the glow in the picture belongs to the sun, and that stands.
import type * as T from 'three'
import type {Course} from '../../content/courses'
import {stops} from '../../content/circuit'
import {windAloft} from './clouds'

export const layer={
 high:1200,     // metres up to the clouds: with the wind it says how fast they go
 lasts:150,     // seconds that the layer goes one way
 fades:45,      // and how many of them it takes to make place for the next one
 still:[11,42]  // degrees from the sun: nothing moves within the first, everything from the second on
} as const
// How far the layer has gone, in heights above the ground, along x and z, and the one that comes
// up behind it; `over` is how much of that one is seen.
export type Drift={gone:[number,number,number,number],over:number}
export function driftAt([x,z]:readonly [number,number],seconds:number,out:Drift={gone:[0,0,0,0],over:0}):Drift{
 const {high,lasts,fades}=layer,t=Math.max(0,seconds)%lasts,k=t/high,l=(t-lasts)/high,u=Math.max(0,(t-lasts+fades)/fades)
 out.gone[0]=x*k;out.gone[1]=z*k;out.gone[2]=x*l;out.gone[3]=z*l;out.over=u*u*(3-2*u)
 return out
}
// The direction in which the photograph has what is seen in the direction d now.
export const driftShader=`
 uniform vec4 gone;uniform float over,aged;
 // On its way a cloud does not stay as it is: heads swell, holes close, a rim runs out. Two slow swells bend what the photograph shows, by less than
 // a degree, and by nothing at the start.
 vec3 swelling(vec3 d){vec3 q=d.yzx*19.+vec3(0.,2.1,4.4),p=d.zxy*43.+vec3(1.3,3.2,5.9);return .0048*(sin(q+aged*.05)-sin(q))+.0021*(sin(p-aged*.083)-sin(p));}
 vec3 drifted(vec3 d,vec3 sun,vec2 way){
  float free=smoothstep(${Math.cos(layer.still[0]*Math.PI/180).toFixed(5)},${Math.cos(layer.still[1]*Math.PI/180).toFixed(5)},dot(d,sun));
  float up=max(0.,d.y);return normalize(vec3(d.x-way.x*free*up,d.y,d.z-way.y*free*up)+swelling(d)*free*smoothstep(.03,.30,up));
 }`
// Not at night, where the lamps of the town are in the photograph and the stars, and not in a hall.
export const drifts=(c:Course)=>!c.night&&stops[c.circuit?.site??0].scene!=='hall'
export function driftSky(scene:T.Scene,c:Course){
 const m=(scene.getObjectByName('Cloud layer') as T.Mesh<T.BufferGeometry,T.ShaderMaterial>|undefined)?.material
 if(m?.name!=='Photographed sky'||!drifts(c))return
 const wind=windAloft(c),now=driftAt(wind,0)
 return (seconds:number)=>{driftAt(wind,seconds,now);m.uniforms.gone.value.set(...now.gone);m.uniforms.over.value=now.over;if(m.uniforms.aged)m.uniforms.aged.value=seconds}
}
