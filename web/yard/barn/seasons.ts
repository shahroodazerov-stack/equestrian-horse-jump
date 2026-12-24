// The field through the year without building it again. Everything that grows or
// lies in it has a material of its own, and each of them gets the same few lines
// more: what is green turns to straw, leaves turn, and snow lies on whatever looks
// up. The sky and the sun go along.
import * as T from 'three'
import {plateMap,type Plate} from '../../photo-sky'
import {clip,mix} from '../../mesh'
import {loadSky,type Meadow} from './meadow-set'
import type {Season} from '../years'

const year=`uniform vec4 yearNow;
 vec3 ofYear(vec3 c,vec3 n,float edge){
  float most=max(c.g,1e-4),leaf=smoothstep(.02,.26,(c.g-max(c.r*.96,c.b))/most),l=dot(c,vec3(.30,.60,.10));
  c=mix(c,c*vec3(.80,1.06,.74),leaf*yearNow.y*.55);
  c=mix(c,l*vec3(1.42,1.10,.58),leaf*yearNow.x*.72);
  c=mix(c,l*vec3(2.35,1.18,.34),leaf*yearNow.z*.60);
  float up_=dot(n,(viewMatrix*vec4(0.,1.,0.,0.)).xyz);
  return mix(c,vec3(.80,.835,.885),yearNow.w*smoothstep(.15,.80,up_)*edge);
 }
`
type Shader={uniforms:Record<string,{value:unknown}>,vertexShader:string,fragmentShader:string}
// One more step for a material that is already made.
export function wrap(m:T.Material,key:string,more:(s:Shader)=>void){
 const was=m.onBeforeCompile,name=m.customProgramCacheKey.bind(m)()
 m.onBeforeCompile=(s,r)=>{was.call(m,s,r);more(s as unknown as Shader)};m.customProgramCacheKey=()=>name+key;m.needsUpdate=true
}
export async function seasons(place:Meadow){
 const now={value:new T.Vector4()},{world,outside:o}=place,{rig}=o.sky,dome=world.children.find(c=>c.name==='Sky of the field') as T.Mesh,land=world.children.find(c=>c.name==='Land behind the field') as T.Mesh|undefined
 const sun=world.children.find(c=>c instanceof T.DirectionalLight) as T.DirectionalLight,probe=world.children.find(c=>c instanceof T.LightProbe) as T.LightProbe,had={sun:sun.intensity,tint:sun.color.clone(),probe:probe.intensity,air:(world.fog as T.FogExp2).color.clone(),haze:(world.fog as T.FogExp2).density,exposure:world.userData.exposure as number}
 const root=world.children.find(c=>c.name==='Field')!,seen=new Set<T.Material>()
 root.traverse(q=>{
  if(!(q instanceof T.Mesh))return
  for(const m of [q.material].flat() as T.Material[]){
   if(seen.has(m)||m instanceof T.ShaderMaterial)continue;seen.add(m)
   const crown=/tree|leaves|crown/i.test(q.name)||/leaves/i.test(m.name),blade=!q.name&&m instanceof T.MeshLambertMaterial
   wrap(m,'-year',s=>{
    const at=['#include <lights_lambert_fragment>','#include <lights_physical_fragment>','#include <lights_phong_fragment>'].find(k=>s.fragmentShader.includes(k));if(!at)return
    s.uniforms.yearNow=now;s.fragmentShader=year+s.fragmentShader.replace(at,`diffuseColor.rgb=ofYear(diffuseColor.rgb,${blade?'(viewMatrix*vec4(0.,1.,0.,0.)).xyz':'normal'},${crown?'.45':blade?'.72':'.96'});\n`+at)
   })
  }
 })
 // A closed sky for November, and it comes up from where the wind blows.
 const plate:Plate={id:31,image:await loadSky(31),azimuth:Math.atan2(o.sun.z,o.sun.x),bias:0},sky=dome.material as T.ShaderMaterial
 const cloud=plateMap(plate);sky.defines={...sky.defines,TURNS:''};Object.assign(sky.uniforms,{nextPlate:{value:cloud},nextAzimuth:{value:plate.azimuth},nextBias:{value:0},nextGain:{value:2.1*rig.sky},turned:{value:0},upwind:{value:new T.Vector2(.24,.97)}});sky.needsUpdate=true
 const cold=land&&(land.material as T.ShaderMaterial).uniforms,key=(cold?.key?.value as T.Vector3|undefined)?.clone(),pale=new T.Color(.62,.66,.70)
 return {
  // `clouds` from 0, open sky, to 1, closed.
  set(s:Season,clouds:number){
   now.value.set(s.cold,s.green,s.gold,s.snow);sky.uniforms.turned.value=clip(clouds)
   const shine=mix(1,.16,clouds)*mix(1,.80,s.cold);sun.intensity=had.sun*shine;sun.color.copy(had.tint);sun.color.b*=mix(1.04,.90,s.cold)
   world.environmentIntensity=mix(1,.92,clouds)*mix(1,1.28,s.snow);probe.intensity=had.probe*mix(1,1.05,clouds)*mix(1,1.30,s.snow)
   const fog=world.fog as T.FogExp2;fog.color.copy(had.air).lerp(pale,.55*clouds);fog.density=had.haze*mix(1,2.1,clouds)
   if(cold){if(cold.cold)cold.cold.value=clip(s.cold*.85+.5*s.gold);if(key&&cold.key)(cold.key.value as T.Vector3).copy(key).multiplyScalar(shine)}
   world.userData.exposure=had.exposure*mix(1,1.22,clouds)*mix(1,.80,s.snow)
  },
  dispose(){cloud.dispose()}
 }
}
