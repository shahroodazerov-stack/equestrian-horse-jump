// Mist that lies low: over the river of a park in October, between the trees of
// a rain forest, over a loch, and what rises from wet ground when the sun
// comes back. It is thickest at its foot, thins upwards and drifts in banks.
//
// The pass in web/broadcast.ts that joins beams and contact shade reads it, so
// everything lies in it, also what has a shader of its own. A place without a
// row leaves scene.userData.lowMist empty and pays one comparison.
import * as T from 'three'
import type {Course} from '../../content/courses'
import {riverOf} from '../../content/country'
import {photographed} from '../daylit'
import {spotFor} from './places'

export type LowMist={
 low:T.Vector4          // how thick it is at its foot (a share of the light lost in each metre), metres to a third of that, height of the foot, seconds
 air:T.Color            // its colour in the shade
 key:T.Color            // what the sun adds when one looks towards it
 sun:T.Vector3
}
export function lowMist(sc:T.Scene,c:Course){
 const spot=spotFor(c),row=spot?.low,photo=row&&photographed(c),fog=sc.fog as T.FogExp2|null
 if(!row||!photo||!fog)return
 const sun=(sc.userData.shafts as {sun:T.Vector3}|undefined)?.sun??new T.Vector3(0,1,0),{rig}=photo
 const m:LowMist={low:new T.Vector4(row[0],row[1],(riverOf(c)?.r.level(0)??0)+(row[2]??0),0),air:fog.color.clone(),key:new T.Color(...rig.tint).multiplyScalar(rig.sun*.10),sun}
 sc.userData.lowMist=m
 return {update:(s:Float32Array)=>{m.low.w=s[0]/120},dispose:()=>{delete sc.userData.lowMist}}
}
// Twelve steps along the look, closer together near the lens. The banks are
// fifty and fifteen metres wide and go with a light air.
export const mistShader=`
 uniform vec4 lowMist;uniform vec3 mistAir,mistKey,mistSun;uniform mat4 mistEye;
 float mistHash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float mistNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mistHash(i),mistHash(i+vec2(1.,0.)),f.x),mix(mistHash(i+vec2(0.,1.)),mistHash(i+1.),f.x),f.y);}
 vec3 mistOver(vec2 uv,vec3 c,float raw){
  if(lowMist.x<=0.)return c;
  vec3 way=mat3(mistEye)*(raw<1.?positionAt(uv):vec3((uv*2.-1.+projection[2].xy)/vec2(projection[0][0],projection[1][1]),-1.)*900.);
  float far=length(way),reach=min(far,520.),thick=0.,last=0.,shake=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));vec3 ray=way/max(far,1e-3);
  for(int i=0;i<12;i++){
   float t=(float(i)+shake)/12.,d=reach*t*t,step_=reach*(float(i)*2.+1.)/144.;vec3 p=mistEye[3].xyz+ray*d;
   float bank=mistNoise(p.xz*.019+vec2(lowMist.w*.012,3.))*.66+mistNoise(p.xz*.067-vec2(lowMist.w*.03,p.y*.05))*.34;
   thick+=lowMist.x*exp(-max(p.y-lowMist.z,0.)/(lowMist.y*(.45+1.2*bank)))*smoothstep(.22,.66,bank)*2.*step_*smoothstep(3.,22.,d);
  }
  float toSun=max(0.,dot(ray,mistSun)),glow=.22+.9*pow(toSun,3.)+1.6*pow(toSun,18.);
  return mix(c,mistAir+mistKey*glow,1.-exp(-thick));
 }`
