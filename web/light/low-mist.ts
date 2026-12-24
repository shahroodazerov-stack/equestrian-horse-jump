// Mist that lies low: over the river of a park in October, between the trees of
// a rain forest, over a loch, and what rises from wet ground when the sun
// comes back. It is thickest at its foot, thins upwards and drifts in banks.
// The rainbow is here as well: two rings about the point opposite the sun.
//
// The pass in web/broadcast.ts that joins beams and contact shade reads it, so
// everything lies in it, also what has a shader of its own. A place without a
// row leaves scene.userData.lowMist empty and pays one comparison.
import * as T from 'three'
import type {Course} from '../../content/courses'
import {riverOf} from '../../content/country'
import {photographed} from '../daylit'
import {rigFor} from '../photo-sky'
import {illumination} from '../venue/illumination'
import {conditionsOf,steamAt,weather,weatherAt} from './conditions'
import {spotFor} from './places'
import {afterTurn} from './turn'

export type LowMist={
 low:T.Vector4          // how thick it is at its foot (a share of the light lost in each metre), metres to a third of that, height of the foot, seconds
 air:T.Color            // its colour in the shade
 key:T.Color            // what the sun adds when one looks towards it
 sun:T.Vector3
 bow:number             // how strong the rainbow is, 0 none
}
export function lowMist(sc:T.Scene,c:Course){
 const spot=spotFor(c),row=spot?.low,photo=photographed(c),fog=sc.fog as T.FogExp2|null,w=conditionsOf(c),after=afterTurn(c)
 // A shower that ends in sun leaves steam and a rainbow.
 const clears=!!after&&!c.night&&after.conditions!.rain<w.rain&&after.conditions!.cloud<.75
 if(!photo||!fog||!row&&!clears)return
 const sun=illumination(after??c).sun.clone().normalize(),rig=clears?rigFor(after!):photo.rig,now=weather()
 const m:LowMist={low:new T.Vector4(row?.[0]??0,row?.[1]??1.1,(riverOf(c)?.r.level(0)??0)+(row?.[2]??0),0),air:fog.color.clone(),key:new T.Color(...rig.tint).lerp(new T.Color(1,1,1),clears?.62:0).multiplyScalar(rig.sun*.10),sun,bow:0}
 sc.userData.lowMist=m
 return {update:(s:Float32Array)=>{
  const t=m.low.w=s[0]/120
  if(!clears)return
  weatherAt(w,t,now);const steam=steamAt(w,t,now)
  m.low.x=Math.max(row?.[0]??0,(row?0:.0036)*steam);m.bow=Math.min(1,steam*1.5)*Math.min(1,rig.sun/4);m.air.copy(fog.color)
 },dispose:()=>{delete sc.userData.lowMist}}
}
// Twelve steps along the look, closer together near the lens. The banks are
// fifty and fifteen metres wide and go with a light air.
export const mistShader=`
 uniform vec4 lowMist;uniform vec3 mistAir,mistKey,mistSun;uniform mat4 mistEye;uniform float rainbow;
 float mistHash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float mistNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mistHash(i),mistHash(i+vec2(1.,0.)),f.x),mix(mistHash(i+vec2(0.,1.)),mistHash(i+1.),f.x),f.y);}
 vec3 mistOver(vec2 uv,vec3 c,float raw){
  if(lowMist.x<=0.&&rainbow<=0.)return c;
  vec3 way=mat3(mistEye)*(raw<1.?positionAt(uv):vec3((uv*2.-1.+projection[2].xy)/vec2(projection[0][0],projection[1][1]),-1.)*900.);
  float far=length(way),reach=min(far,520.),thick=0.,last=0.,shake=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));vec3 ray=way/max(far,1e-3);
  for(int i=0;i<12;i++){
   float t=(float(i)+shake)/12.,d=reach*t*t,step_=reach*(float(i)*2.+1.)/144.;vec3 p=mistEye[3].xyz+ray*d;
   float bank=mistNoise(p.xz*.019+vec2(lowMist.w*.012,3.))*.66+mistNoise(p.xz*.067-vec2(lowMist.w*.03,p.y*.05))*.34;
   thick+=lowMist.x*exp(-max(p.y-lowMist.z,0.)/(lowMist.y*(.45+1.2*bank)))*smoothstep(.22,.66,bank)*2.*step_*smoothstep(3.,22.,d);
  }
  if(rainbow>0.){
   // Red outside at 42 degrees, violet inside at 40, and a fainter ring the other way round at 51 to 54. Inside it the air is brighter.
   float off=acos(clamp(-dot(ray,mistSun),-1.,1.))*57.29578,much=rainbow*(1.-exp(-min(far,400.)*.006))*smoothstep(-.02,.05,ray.y);
   vec3 one=(off-vec3(42.1,41.4,40.5))/vec3(.62,.60,.66),two=(off-vec3(50.6,51.6,52.8))/vec3(1.1);
   c+=mistKey*much*(exp(-one*one)*vec3(1.5,1.15,1.5)+exp(-two*two)*.30+.16*smoothstep(41.5,38.,off));
  }
  float toSun=max(0.,dot(ray,mistSun)),glow=.22+.9*pow(toSun,3.)+1.6*pow(toSun,18.);
  return mix(c,mistAir+mistKey*glow,1.-exp(-thick));
 }`
